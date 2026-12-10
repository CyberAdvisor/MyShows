// Computes the SHA-256 hash of every inline <script> in the published pages,
// for the content security policy in worker.js.
//   node scripts/csp-hashes.mjs          checks csp-hashes.json is current
//   node scripts/csp-hashes.mjs --write  rewrites csp-hashes.json
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGES = ["index.html", "myshows/index.html", "guide/index.html", "changelog/index.html"];
const OUT = path.join(root, "csp-hashes.json");

const hashes = new Set();
for (const page of PAGES) {
  const html = readFileSync(path.join(root, page), "utf8");
  // Inline scripts only: a tag with no src attribute, up to its </script>.
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc\s*=/.test(m[1])) continue;
    hashes.add("sha256-" + createHash("sha256").update(m[2], "utf8").digest("base64"));
  }
}
const wanted = JSON.stringify({ script: [...hashes].sort() }, null, 2) + "\n";

if (process.argv.includes("--write")) {
  writeFileSync(OUT, wanted);
  console.log("csp-hashes.json written (" + hashes.size + " inline scripts).");
} else {
  let current = "";
  try { current = readFileSync(OUT, "utf8"); } catch { /* missing */ }
  if (current !== wanted) {
    console.error("csp-hashes.json is out of date: run npm run csp.");
    process.exit(1);
  }
  console.log("csp-hashes.json is current (" + hashes.size + " inline scripts).");
}
