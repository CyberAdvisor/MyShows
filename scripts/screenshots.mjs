// Takes the app screenshots used on the landing page (images/) and in the
// README (screenshots/), in dark mode at iPhone size, from a running copy:
//
//   npm run screenshots -- http://127.0.0.1:8787
//
// It seeds a v1 list (imported on first run, as for a real v1 user) and
// uses live TVmaze data, so episode names and dates change over time.
// GoatCounter counts are answered here, so the run isn't counted.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright"); // from NODE_PATH, as in check-site.mjs

const base = (process.argv[2] || "").replace(/\/$/, "");
if (!/^https?:\/\//.test(base)) {
  console.error("Usage: npm run screenshots -- <base URL>");
  process.exit(2);
}
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const V1_LIST = [
  { showId: 45039, platform: "Apple TV+", watchedThrough: { season: 4, number: 5 } }, // Slow Horses
  { showId: 44933, platform: "Apple TV+", watchedThrough: { season: 2, number: 10 } }, // Severance (Waiting)
  { showId: 52341, platform: "Disney+", watchedThrough: { season: 1, number: 7 } },   // Andor
  { showId: 54198, platform: "Hulu", watchedThrough: { season: 2, number: 4 } },      // The Bear
  { showId: 30770, platform: "HBO Max", watchedThrough: { season: 1, number: 5 } }    // Chernobyl (Done)
];

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true
});
await context.route("https://myshowsfyi.goatcounter.com/**", (r) => r.fulfill({ status: 200, contentType: "image/gif", body: "" }));
await context.addInitScript((list) => {
  if (!localStorage.getItem("my-shows-v1-imported")) localStorage.setItem("my-shows-library-v1", JSON.stringify(list));
}, V1_LIST);
const page = await context.newPage();

async function shot(names) {
  await page.waitForTimeout(600); // posters and episode images
  for (const n of names) await page.screenshot({ path: join(root, n) });
  console.log("  " + names.join(", "));
}

await page.goto(base + "/myshows/");
await page.waitForSelector("#row-45039", { timeout: 30000 });
await page.waitForFunction(() => !document.getElementById("loading-line"), null, { timeout: 30000 });
await shot(["images/app-list.png", "screenshots/list.png"]);

await page.click("#row-45039 .row-title");
await page.waitForSelector(".detail-title");
await shot(["images/app-show.png", "screenshots/show.png"]);

// A Done show: details table, Notes and About the show.
await page.goto(base + "/myshows/");
await page.click('[data-segment="done"]');
await page.click("#row-30770 .row-title");
await page.waitForSelector("#notes-edit-btn");
await page.click("#notes-edit-btn");
await page.fill("#notes-input", "Watch again with the podcast.");
await page.click("#notes-save-btn");
await page.waitForSelector("#notes-text");
await page.locator("#notes-text").scrollIntoViewIfNeeded();
await shot(["screenshots/done.png"]);

await page.click("#tab-add");
await page.fill("#search-input", "the last of us");
await page.waitForSelector(".search-result", { timeout: 20000 });
await page.click(".search-result:not(.in-library)");
await page.locator("#search-input").blur();
await shot(["screenshots/add.png"]);

await page.click("#tab-settings");
await shot(["screenshots/settings.png"]);

await browser.close();
console.log("Screenshots saved.");
