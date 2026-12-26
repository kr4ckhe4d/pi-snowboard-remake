#!/usr/bin/env node
// Generates the eval expression that dumps my measured boxes (the check's MEASURE)
// for every key frame <= 516, into out/t15t-boxes-input.js. Run with:
//   node tools/film.mjs eval "$(cat out/t15t-boxes-input.js)" --t f0 > out/t15t-boxes.json
// T15t's offline alike replica (scripts/t15t-alike.py) needs my boxes per frame.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(ROOT, "tools/film.mjs"), "utf8");
const K = JSON.parse(readFileSync(join(ROOT, "reference/keys.json"), "utf8"));

// MEASURE is a template literal in film.mjs with ${JSON.stringify(OBJECTS)}, ${W}, ${H}
const m = src.match(/const MEASURE = `([\s\S]*?)`;\n/);
if (!m) { console.error("MEASURE not found in tools/film.mjs"); process.exit(1); }
const OBJECTS = JSON.parse(src.match(/const OBJECTS = (\[[^\]]*\]);/)[1]);
const measure = m[1].replaceAll("${JSON.stringify(OBJECTS)}", JSON.stringify(OBJECTS)).replaceAll("${W}", "720").replaceAll("${H}", "1280");

const frames = K.shots.flatMap(s => s.keys).filter(f => f <= 516);
const expr = `(async () => { const out = {}; for (const f of ${JSON.stringify(frames)}) { await window.__film.seek(f / 30, { samples: 1 }); out[f] = (${measure}).boxes; } return out; })()`;
mkdirSync(join(ROOT, "out"), { recursive: true });
writeFileSync(join(ROOT, "out/t15t-boxes-input.js"), expr);
console.log(`out/t15t-boxes-input.js: ${frames.length} frames`);