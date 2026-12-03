// Runs one npm script in every video project, in turn, and prints a summary.
// Run from the repo root:  node scripts/all.mjs check      (or render)
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const script = process.argv[2] || "check";
const results = [];
for (const name of fs.readdirSync(path.join(root, "videos")).sort()) {
  const dir = path.join(root, "videos", name);
  const pkg = path.join(dir, "package.json");
  if (!fs.existsSync(pkg) || !JSON.parse(fs.readFileSync(pkg, "utf8")).scripts?.[script]) continue;
  console.log(`\n=== ${name}: npm run ${script}`);
  const r = spawnSync("npm", ["run", script], { cwd: dir, stdio: "inherit", shell: true });
  results.push([name, r.status === 0]);
}
console.log("\n" + results.map(([n, ok]) => `${ok ? "ok  " : "FAIL"} ${n}`).join("\n"));
process.exit(results.every(([, ok]) => ok) ? 0 : 1);
