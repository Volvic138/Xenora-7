import { readFileSync, writeFileSync } from "node:fs";
const text = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const js = text("spiel.js").replaceAll(/<\/script/gi, "<\\/script");
const html = text("index.html").replace(
  '<script src="spiel.js"></script>',
  () =>
    `<!--\n${text("node_modules/three/LICENSE")}\n-->\n<script>${js}</script>`,
);
if (!html.includes(js)) throw Error("Skript konnte nicht eingebettet werden");
writeFileSync(
  new URL("../Xenora-7 - Der verlorene Planet.html", import.meta.url),
  html,
);
