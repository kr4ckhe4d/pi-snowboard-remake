// T88: turns reference/sky.json (the original's open sky: NINE picture colours per key frame -
// left, middle, right edge at y 0, 224 and 448 of 1280, red green blue 0-255 as they are to be
// SEEN in the finished picture) into src/sky-corners.js, the SKY_GRID the sky dome blends.
//
// The film does this to every colour it draws: times 1.1 (exposure), the ACES curve, contrast
// 1.02 about .5, saturation 1.05, then the sRGB curve (src/film.js COMP_FRAG; uR is 0 outside
// the closing map, so the last pow stage is the identity for every frame in S01-S15). This
// script turns that round NUMERICALLY, colour by colour: sRGB decode, saturation undo,
// contrast undo, the ACES quadratic solved in closed form, exposure divide - and then takes the
// CUBE ROOT, because the dome blends cube roots in straight lines (src/sky.js).
//
// Run: node scripts/make-sky-grid.mjs   (writes src/sky-corners.js; prints the verification)
import { readFileSync, writeFileSync } from "node:fs";
import { SHOTS, shotOf } from "../src/timeline.js";

const LUM = [0.2126, 0.7152, 0.0722];
const lum = c => LUM[0] * c[0] + LUM[1] * c[1] + LUM[2] * c[2];

// sRGB encode (film.js): mix(c*12.92, 1.055*c^(1/2.4)-0.055, c >= 0.0031308)
const invSrgb = p => (p <= 0.0031308 ? p / 12.92 : Math.pow((p + 0.055) / 1.055, 2.4));

// ACES (film.js): y = (x(2.51x+0.03))/(x(2.43x+0.59)+0.14), clamped to [0,1].
// Invert: (2.51-2.43y)x^2 + (0.03-0.59y)x - 0.14y = 0, positive root. aces reaches 1 at
// x = (0.56+sqrt(0.3136+0.0448))/0.16 = 7.2417; at or above that the output is clipped.
const ACES_MAX = (0.56 + Math.sqrt(0.3136 + 0.0448)) / 0.16;
function invAces(y) {
  if (y <= 0) return 0;
  if (y >= 1) return ACES_MAX;
  const a = 2.51 - 2.43 * y, b = 0.03 - 0.59 * y, cc = -0.14 * y;
  return (-b + Math.sqrt(b * b - 4 * a * cc)) / (2 * a);
}

// picture colour (0-255 each) -> the unlit LINEAR colour the dome must emit
function invert(pix) {
  let c = pix.map(v => invSrgb(v / 255));            // sRGB decode
  const l = lum(c);                                   // saturation keeps the luminance
  c = c.map(v => l + (v - l) / 1.05);                 // saturation undo (1.05)
  c = c.map(v => (v - 0.5) / 1.02 + 0.5);             // contrast undo (1.02 about .5)
  c = c.map(invAces);                                 // ACES undo
  return c.map(v => v / 1.1);                         // exposure undo (1.1)
}

// forward, for the verification print
function forward(L) {
  let c = L.map(v => v * 1.1);
  const aces = x => Math.min(1, Math.max(0, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)));
  c = c.map(aces);
  c = c.map(v => (v - 0.5) * 1.02 + 0.5);
  const l = lum(c);
  c = c.map(v => l + (v - l) * 1.05);
  const srgb = v => (v >= 0.0031308 ? 1.055 * Math.pow(v, 1 / 2.4) - 0.055 : v * 12.92);
  return c.map(v => Math.round(Math.min(1, Math.max(0, srgb(v))) * 255));
}

// ---- verify the round trip against the two examples in the task
const ex1 = invert([236, 236, 236]), ex2 = invert([250, 243, 226]);
console.log("task example 236 236 236 ->", ex1.map(v => v.toFixed(3)).join(" "), "(task: 1.047 1.047 1.047)");
console.log("task example 250 243 226 ->", ex2.map(v => v.toFixed(3)).join(" "), "(task: 2.44 1.48 .76)");
console.log("round trip 236:", forward(ex1).join(" "), " 250 243 226:", forward(ex2).join(" "));
if (Math.abs(ex1[0] - 1.047) > 0.01 || Math.abs(ex2[0] - 2.44) > 0.01 || Math.abs(ex2[1] - 1.48) > 0.01 || Math.abs(ex2[2] - 0.76) > 0.01) {
  console.error("the inverse does not reproduce the task's examples - stop");
  process.exit(1);
}

// ---- build the grid
const src = JSON.parse(readFileSync("reference/sky.json", "utf8"));
const frames = Object.keys(src.keys).map(Number).sort((a, b) => a - b);
const grid = {};
let minL = Infinity, maxL = -Infinity, worstRound = 0;
for (const f of frames) {
  const pix = src.keys[String(f)];
  if (pix.length !== 9) { console.error(`frame ${f}: ${pix.length} colours, expected 9`); process.exit(1); }
  const shot = shotOf(f).id;
  if (shot === "S16" || shot === "S17") { console.error(`frame ${f} is in ${shot} - the grid is for S01-S15 only`); process.exit(1); }
  const roots = pix.map(p => {
    const L = invert(p);
    for (const v of L) { minL = Math.min(minL, v); maxL = Math.max(maxL, v); }
    const rt = forward(L); // the film must turn L back into the measured picture colour
    worstRound = Math.max(worstRound, ...rt.map((v, i) => Math.abs(v - p[i])));
    return L.map(v => +Math.cbrt(v).toFixed(5));
  });
  (grid[shot] ??= []).push([f, roots]);
}
console.log(`frames ${frames.length}, linear range ${minL.toFixed(3)} .. ${maxL.toFixed(3)}, worst round-trip step ${worstRound}`);
for (const s of SHOTS) if (grid[s.id]) console.log(`  ${s.id}: ${grid[s.id].length} keys, frames ${grid[s.id].map(k => k[0]).join(" ")}`);

// ---- write src/sky-corners.js
const lines = [
  "// T88: the sky of the whole film as the original has it - NINE picture colours per key frame",
  "// (left, middle, right edge at y 0, 224 and 448 of 1280), stored as the CUBE ROOTS of the",
  "// unlit linear colours the dome must emit, so src/sky.js can blend them in straight lines",
  "// across the picture, down it and in time and cube the result. The dome emits linear light;",
  "// the film turns it into the picture with exposure 1.1, ACES, contrast 1.02, saturation",
  "// 1.05 and the sRGB curve (src/film.js) - this file is that round solved numerically per",
  "// colour. GENERATED by scripts/make-sky-grid.mjs from reference/sky.json - do not edit by",
  "// hand; run the script and commit what it writes. Scenes 1 to 15 only (S12 has the frames",
  "// 393 and 396, its sky is out of the picture after that); S16/S17 keep the gradient.",
  "export const SKY_GRID = {",
];
for (const s of SHOTS) {
  const g = grid[s.id];
  if (!g) continue;
  lines.push(`  ${s.id}: [`);
  for (const [f, roots] of g) {
    const flat = roots.map(c => `[${c.map(v => v.toFixed(5)).join(", ")}]`).join(", ");
    lines.push(`    [${f}, [${flat}]],`);
  }
  lines.push("  ],");
}
lines.push("};", "");
writeFileSync("src/sky-corners.js", lines.join("\n"));
console.log("wrote src/sky-corners.js");