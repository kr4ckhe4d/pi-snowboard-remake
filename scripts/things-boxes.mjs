// things-boxes.mjs: print an eval payload that measures the remake's boxes (the tool's own
// MEASURE, extracted verbatim from tools/film.mjs) at every key frame, for scripts/things-gate.py.
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../tools/film.mjs", import.meta.url), "utf8");
const m = src.match(/const MEASURE = `([\s\S]*?)`;\n/);
if (!m) throw new Error("MEASURE not found");
const body = m[1].replace(/\$\{JSON\.stringify\(OBJECTS\)\}/g, JSON.stringify(["head", "body", "board", "gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house", "banner2026", "banner2027"]))
  .replace(/\$\{W\}/g, "720").replace(/\$\{H\}/g, "1280");
if (body.includes("${")) throw new Error("unsubstituted template: " + body.match(/\$\{[^}]*\}/)[0]);
const K = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const frames = Object.keys(K.keys).map(Number).sort((a, b) => a - b);
console.log(`(async () => { const out = []; for (const f of ${JSON.stringify(frames)}) { await window.__film.seek(f / 30, { samples: 1 }); const m = ${body}; out.push({ f, boxes: m.boxes }); } return out; })()`);
