// Checks a running copy of the site (wrangler dev or a deployed draft) in
// Playwright Chromium and WebKit:
//   NODE_PATH=~/.local/share/myshows-test-deps/node_modules node scripts/check-site.mjs <base URL>
// - every page loads with the security headers and no content security
//   policy violations;
// - repo files (README, tests, Worker code, notes) are not published;
// - a v1 list saved on the site is imported by the app, and the v1 key is
//   left as it was;
// - Add Show search reaches TVmaze and shows results with images;
// - the logo and icons are published; each page sends one GoatCounter count (answered by a stub, so checks are
//   not counted); Cloudflare's Insights script is refused by the policy.
// Uses live TVmaze data.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium, webkit } = require("playwright");

const base = (process.argv[2] || "").replace(/\/$/, "");
if (!/^https?:\/\//.test(base)) {
  console.error("Usage: node scripts/check-site.mjs <base URL>");
  process.exit(2);
}

const PAGES = ["/", "/guide/", "/changelog/", "/myshows/"];
const ICONS = ["/images/logo.svg", "/images/favicon-32.png", "/images/apple-touch-icon.png"];
const NOT_PUBLISHED = ["/README.md", "/LICENSE", "/CNAME", "/CLAUDE.md", "/docs/v3-plan.md", "/worker.js",
  "/wrangler.jsonc", "/package.json", "/csp-hashes.json", "/.assetsignore", "/.gitignore", "/.git/config",
  "/myshows/app.test.js", "/myshows/logic.test.js", "/scripts/check-site.mjs", "/screenshots/list.png",
  "/js/goatcounter/PINNED.md"];
const HEADERS = ["strict-transport-security", "x-content-type-options", "referrer-policy", "permissions-policy", "content-security-policy"];
const INSIGHTS = "https://static.cloudflareinsights.com/beacon.min.js";
const V1_LIST = [
  { showId: 251, platform: "Peacock", watchedEpisodeId: 20864 },  // Downton Abbey
  { showId: 169, watchedThrough: { season: 1, number: 3 } }       // Breaking Bad, oldest v1 format, no platform
];

let failures = 0;
function check(ok, label) {
  console.log((ok ? "  ok   " : "  FAIL ") + label);
  if (!ok) failures++;
}

// Records CSP violations on every page, before any page script runs.
const RECORD_VIOLATIONS = () => {
  window.__violations = [];
  document.addEventListener("securitypolicyviolation", (e) => {
    window.__violations.push(e.violatedDirective + " " + String(e.blockedURI).split("?")[0]);
  });
};

async function run(browserType) {
  console.log("\n" + browserType.name() + " — " + base);
  const browser = await browserType.launch();
  const context = await browser.newContext();
  await context.addInitScript(RECORD_VIOLATIONS);
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().replace(/\?[^\s'"]*/g, "?…").slice(0, 200)); });
  // GoatCounter: answer counts here so check runs aren't counted, and let
  // count.js count on a local address too (it skips localhost otherwise).
  const counts = [];
  await context.route("https://myshowsfyi.goatcounter.com/**", (route) => {
    counts.push(new URL(route.request().url()).searchParams.get("p"));
    return route.fulfill({ status: 200, contentType: "image/gif", body: "" });
  });
  await context.addInitScript(() => { window.goatcounter = { allow_local: true }; });

  for (const p of PAGES) {
    const res = await page.goto(base + p, { waitUntil: "load" });
    check(res && res.status() === 200, p + " loads (" + (res && res.status()) + ")");
    const h = res ? res.headers() : {};
    check(HEADERS.every((name) => h[name]), p + " has the security headers");
    check(!(h["content-security-policy"] || "").includes("cloudflareinsights"), p + " policy does not allow Cloudflare Insights");
    await page.waitForTimeout(1500);
    const violations = await page.evaluate(() => window.__violations);
    check(violations.length === 0, p + " has no policy violations" + (violations.length ? ": " + violations.join(", ") : ""));
  }
  check(["/", "/myshows/"].every((p) => counts.includes(p)), "GoatCounter counted the landing page and the app (" + counts.join(", ") + ")");

  for (const p of ICONS) {
    const res = await context.request.get(base + p);
    check(res.status() === 200, p + " is published (" + res.status() + ")");
  }

  for (const p of NOT_PUBLISHED) {
    const res = await context.request.get(base + p, { maxRedirects: 0 });
    check(res.status() === 404, p + " is not published (" + res.status() + ")");
  }

  // Cloudflare's Insights script must be refused.
  await page.goto(base + "/", { waitUntil: "load" });
  const refused = await page.evaluate((src) => new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => resolve(false);
    s.onerror = () => resolve(window.__violations.some((v) => v.includes("cloudflareinsights")));
    document.head.appendChild(s);
  }), INSIGHTS);
  check(refused, "Cloudflare Insights script is refused by the policy");

  // v1 list saved on this site -> imported on first open of the app.
  await page.evaluate((list) => { localStorage.clear(); localStorage.setItem("my-shows-library-v1", JSON.stringify(list)); }, V1_LIST);
  await page.goto(base + "/myshows/", { waitUntil: "load" });
  await page.waitForSelector(".row-title", { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const titles = await page.$$eval(".row-title", (els) => els.map((e) => e.childNodes[0].textContent.trim()));
  check(titles.includes("Downton Abbey") && titles.includes("Breaking Bad"), "v1 list imported: " + titles.join(", "));
  const subs = await page.$$eval(".row-sub", (els) => els.map((e) => e.textContent));
  check(subs.some((s) => s.includes("S01E04")), "watchedThrough S1E3 converted: Breaking Bad next is S01E04");
  const v1After = await page.evaluate(() => localStorage.getItem("my-shows-library-v1"));
  check(v1After === JSON.stringify(V1_LIST), "v1 key left unchanged");
  check(await page.evaluate(() => !!localStorage.getItem("my-shows-v1-imported")), "import recorded");
  check(!(await page.$("#sync-indicator")), "no sync indicator (sync is off)");

  // Add Show search reaches TVmaze, with result images.
  await page.click("#tab-add");
  await page.fill("#search-input", "Severance");
  await page.waitForSelector(".search-result", { timeout: 20000 }).catch(() => {});
  const results = await page.$$eval(".search-result .search-result-name", (els) => els.map((e) => e.textContent));
  check(results.some((r) => r.includes("Severance")), "search finds Severance (" + results.length + " results)");
  await page.waitForTimeout(1500);
  const imagesLoaded = await page.$$eval(".search-result img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth > 0).length);
  check(imagesLoaded > 0, "result images load from TVmaze (" + imagesLoaded + ")");

  // Sync needs api.github.com; a public endpoint shows the policy allows it.
  const github = await page.evaluate(() => fetch("https://api.github.com/rate_limit", { cache: "no-store" })
    .then((r) => r.status, (e) => String(e)));
  check(github === 200, "the app may reach api.github.com for sync (" + github + ")");

  const violations = await page.evaluate(() => window.__violations.filter((v) => !v.includes("cloudflareinsights")));
  check(violations.length === 0, "app has no policy violations" + (violations.length ? ": " + violations.join(", ") : ""));
  const otherErrors = consoleErrors.filter((e) => !/cloudflareinsights/i.test(e));
  check(otherErrors.length === 0, "no console errors except the expected Insights one" + (otherErrors.length ? ": " + otherErrors.join(" | ") : ""));

  await page.evaluate(() => localStorage.clear());
  await browser.close();
}

for (const type of [chromium, webkit]) await run(type);
console.log(failures ? "\n" + failures + " check(s) failed." : "\nAll site checks passed.");
process.exit(failures ? 1 : 0);
