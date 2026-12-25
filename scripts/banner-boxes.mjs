// banner-boxes.mjs: print an eval payload that measures the remake's banner boxes (the tool's own
// MEASURE, extracted verbatim from tools/film.mjs) at the map frames, for T15h3.
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../tools/film.mjs", import.meta.url), "utf8");
const m = src.match(/const MEASURE = `([\s\S]*?)`;\n/);
if (!m) throw new Error("MEASURE not found");
const body = m[1].replace(/\$\{JSON\.stringify\(OBJECTS\)\}/g, JSON.stringify(["banner2026", "banner2027"]))
  .replace(/\$\{W\}/g, "720").replace(/\$\{H\}/g, "1280");
if (body.includes("${")) throw new Error("unsubstituted template: " + body.match(/\$\{[^}]*\}/)[0]);
// T15h4: frames can be passed as argv (default = the map frames); world-shot probes pass their own
const FRAMES = process.argv.length > 2
  ? process.argv.slice(2).map(Number)
  : [526, 531, 534, 537, 540, 543, 546, 550, 554, 560, 594];
console.log(`(async () => { const out = []; for (const f of ${JSON.stringify(FRAMES)}) { await window.__film.seek(f / 30, { samples: 1 }); const m = ${body}; out.push({ f, boxes: m.boxes }); } return out; })()`);