// Scaffolds videos/<name> from templates/starter with the motion kit copied in.
// Run from the repo root:  node scripts/new-video.mjs my-video
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const name = process.argv[2];
if (!name || !/^[a-z0-9][a-z0-9-]*$/.test(name)) {
  console.error("usage: node scripts/new-video.mjs <name>   (lowercase letters, digits and dashes)");
  process.exit(1);
}
const dest = path.join(root, "videos", name);
if (fs.existsSync(dest)) { console.error(`videos/${name} already exists`); process.exit(1); }

const CLI = "hyperframes@0.9.106";
fs.mkdirSync(path.join(dest, "kit"), { recursive: true });
fs.mkdirSync(path.join(dest, "assets"));
const html = fs.readFileSync(path.join(root, "templates/starter/index.html"), "utf8").replaceAll("__NAME__", name);
fs.writeFileSync(path.join(dest, "index.html"), html);
for (const f of ["motion-kit.js", "motion-kit.css"]) fs.copyFileSync(path.join(root, "kit", f), path.join(dest, "kit", f));
const write = (file, data) => fs.writeFileSync(path.join(dest, file), JSON.stringify(data, null, 2) + "\n");
write("package.json", {
  name, private: true, type: "module",
  scripts: { dev: `npx --yes ${CLI} preview`, check: `npx --yes ${CLI} check`, render: `npx --yes ${CLI} render` },
});
write("hyperframes.json", {
  $schema: "https://hyperframes.heygen.com/schema/hyperframes.json",
  registry: "https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry",
  paths: { blocks: "compositions", components: "compositions/components", assets: "assets" },
  media: { autoProxy: true },
});
write("meta.json", { id: name, name, createdAt: new Date().toISOString() });
console.log(`created videos/${name}\n  cd videos/${name}\n  npm run dev      # preview\n  npm run check    # lint and validate\n  npm run render   # MP4 in renders/`);
