// Copies kit/ into every video that already has a kit/ folder, so each project stays self-contained.
// Run from the repo root:  node scripts/sync-kit.mjs      (add --check to only report drift)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = ["motion-kit.js", "motion-kit.css"];
const check = process.argv.includes("--check");
let drift = 0;

for (const name of fs.readdirSync(path.join(root, "videos"))) {
  const dest = path.join(root, "videos", name, "kit");
  if (!fs.existsSync(dest)) continue;
  for (const f of files) {
    const src = fs.readFileSync(path.join(root, "kit", f));
    const target = path.join(dest, f);
    const same = fs.existsSync(target) && fs.readFileSync(target).equals(src);
    if (same) continue;
    drift++;
    if (check) console.log(`out of date: videos/${name}/kit/${f}`);
    else { fs.writeFileSync(target, src); console.log(`updated: videos/${name}/kit/${f}`); }
  }
}
if (!drift) console.log("kit copies are up to date");
if (check && drift) process.exit(1);
