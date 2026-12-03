// Inlines the site's real Europe map (assets/europe.json) into index.template.html -> ../index.html
// Run from the project root:  node src/build.mjs
import fs from "node:fs";

const map = JSON.parse(fs.readFileSync("assets/europe.json", "utf8"));
let tpl = fs.readFileSync("src/index.template.html", "utf8");

const paths = map.countries
  .map((c) => `<path class="land ${c.v ? "v" : "n"}" data-n="${c.n}" d="${c.d}"/>`)
  .join("\n");

const cities = JSON.stringify(map.cities);

const popTimes = [12.0, 12.8, 13.6, 14.4, 15.4, 16.3, 17.2, 18.0, 18.7, 19.4]; // stop arrival times (pop hit is 0.1s into the file)
const pops = popTimes
  .map((t, i) => `<audio id="sfx-pin${i + 1}" src="sfx/pop.mp3" data-start="${(t - 0.2).toFixed(2)}" data-duration="0.72" data-track-index="${26 + i}" data-volume="0.18"></audio>`)
  .join("\n      ");

tpl = tpl.replace("<!--PINSFX-->", pops).replace("<!--COUNTRY_PATHS-->", paths).replace("/*CITIES*/{}", cities);
fs.writeFileSync("index.html", tpl);
console.log(`index.html written: ${map.countries.length} countries, ${Object.keys(map.cities).length} cities, ${(tpl.length / 1024).toFixed(0)} KB`);
