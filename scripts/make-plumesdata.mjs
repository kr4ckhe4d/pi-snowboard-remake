// T96b: writes src/plumesdata.js from reference/plumes.json (the read-only reference; the
// numbers only), plus the lift-off puff of scene 6 from reference/liftoff.json (T98), plus
// T99i's re-measured S13 "under the board" row and the new S13 banks and S12 thrown-snow rows.
// Run: node scripts/make-plumesdata.mjs  (needs reference/plumes.json on disk)
import { readFileSync, writeFileSync } from "node:fs";
const d = JSON.parse(readFileSync("reference/plumes.json", "utf8"));
// T99i item 1: the S13 "under the board" row STAYS at its place in the table and becomes the
// task's numbers (its noise seed is its place, so moving it would change every later row)
{
  const ub = d.plumes.find(r => r.shot === "S13" && r.name === "under the board");
  if (!ub) throw new Error("T99i: the S13 'under the board' row is gone from plumes.json");
  ub.light = "#756f7c"; ub.shade = "#5a5561"; ub.bright = 0; ub.crumbs = 0.3;
  ub.spots = 0.1; ub.soft = 0.5;
  ub.frames = [[455, 140, 754, 34, 9, 0.55, 0.18], [458, 128, 760, 42, 10, 0.55, 0.12],
    [461, 104, 766, 60, 13, 0.75, 0.08], [464, 70, 779, 106, 16, 0.85, 0.05]];
}
// T99j item 5: the white strip under the board at f335-345 - the S10 "burst, on the snow" rows
// before 346 become the task's six (the 337/338 rows go and the strengths drop, so the strip no
// longer reads as a white band); from 346 on it stays. In place: the row's noise seed is its
// place in the table
{
  const b = d.plumes.find(r => r.shot === "S10" && r.name === "burst, on the snow");
  if (!b) throw new Error("T99j: the S10 'burst, on the snow' row is gone from plumes.json");
  b.frames = [[339, 125, 836, 120, 10, 0], [340, 180, 842, 80, 11, 0.3], [341, 180, 842, 80, 11, 0.3],
    [342, 130, 860, 105, 11, 0.3], [344, 110, 870, 92, 10, 0.3], [345, 110, 870, 92, 10, 0.4]]
    .concat(b.frames.filter(f => f[0] >= 346));
}
// T99o item 7: the S11 "ridge along the edge" row's last four rows become the task's (in place:
// the row's noise seed is its place in the table, and the rows before 378 stay)
{
  const r = d.plumes.find(r => r.shot === "S11" && r.name === "ridge along the edge");
  if (!r) throw new Error("T99o: the S11 'ridge along the edge' row is gone from plumes.json");
  r.frames = r.frames.filter(f => f[0] < 378)
    .concat([[378, 470, 788, 94, 10, 0.95, 0.34], [384, 468, 790, 80, 11, 0.9, 0.4],
      [391, 464, 789, 70, 11, 0.8, 0.44], [392.9, 464, 789, 70, 11, 0.75, 0.44]]);
}
// T99q item 5: from f398 to f410 scene 12's plume covered two to three times the area it has in
// the original and read almost twice as bright - the two S12 rows that begin at frame 392
// ("fan at the hat") and at frame 398 ("foot of the fan") get the frames of
// reference/far-things.json "plume12" (measured in the original); everything else in the rows
// stays. In place: a row's noise seed is its place in the table, so the rows above keep theirs.
{
  const ft = JSON.parse(readFileSync("reference/far-things.json", "utf8"));
  const [p0, p1] = ft.plume12;
  const fan = d.plumes.find(r => r.shot === "S12" && r.name === "fan at the hat");
  const foot = d.plumes.find(r => r.shot === "S12" && r.name === "foot of the fan");
  if (!fan || !foot) throw new Error("T99q: the S12 fan rows are gone from plumes.json");
  fan.frames = p0;
  foot.frames = p1;
}
// T99r item 4: the S06 "puff at the lift-off" row (reference/liftoff.json, read-only; the
// numbers only) gets the task's light and side - the bank he throws up at the lift-off keeps a
// warmer light and a stronger side asymmetry, so its right flank reads in the shade like the
// original's; everything else in the row stays. In place: the row sits at the END of the table
// and its noise comes from its place (s461), so the rows above keep theirs
let LIFT_PLUME = null;
try {
  const L = JSON.parse(readFileSync("reference/liftoff.json", "utf8"));
  if (L.plume) {
    const p = L.plume;
    if (p.shot === "S06" && p.name === "puff at the lift-off") {
      p.light = [1.12, 0.89, 0.84];
      p.side = [1.6, 0.55];
    }
    LIFT_PLUME = p;
  }
} catch { /* no liftoff.json: the plumes.json rows only */ }
const j = v => (Array.isArray(v) ? "[" + v.map(j).join(", ") + "]"
  : typeof v === "number" && Number.isInteger(v) ? String(v) : JSON.stringify(v));
const rowOf = r => {
  const out = [];
  out.push(`  { shot: ${j(r.shot)}, name: ${j(r.name)}, front: ${j(r.front)}, light: ${j(r.light)}, shade: ${j(r.shade)}, bright: ${j(r.bright)}, low: ${j(r.low)}, side: ${j(r.side)}, crumbs: ${j(r.crumbs)}, core: ${r.core === null ? "null" : j(r.core)}, spots: ${j(r.spots)}, soft: ${j(r.soft)}, grainScale: ${j(r.grainScale)}, drift: ${j(r.drift)},`);
  out.push(`    frames: [${r.frames.map(f => j(f)).join(", ")}] },`);
  return out;
};
const out = [
  "// plumesdata.js: T96b - the 31 plume rows of the original, typed from",
  "// reference/plumes.json, plus T98's lift-off puff of scene 6 from",
  "// reference/liftoff.json, plus T99i's S13 banks and the S12 snow thrown at the end of",
  "// scene 12 (read-only reference; the numbers only). One row per",
  "// picture-space plume: shot, name, front (metres: + in front of the board's",
  "// middle, - behind), light/shade colours (hex sRGB or three numbers in linear",
  "// light), bright, low, side (light asymmetry, picture ellipse units, y down),",
  "// crumbs, core, spots, soft, grainScale, drift, and the frames",
  "// [frame, x, y, half width, half height, strength S, slope of the long axis] -",
  "// slope 0 where the row has no seventh number. Pixels of the 720x1280 picture,",
  "// y from the top. Generated by scripts/make-plumesdata.mjs; do not edit by hand.",
  "export const PLUMES = [",
];
for (const r of d.plumes) out.push(...rowOf(r));
// T98: the puff at the lift-off sits at the END of the table - a row's noise comes from its
// place in the table (uSeed = 3.7 + idx * 11.13), so the rows above keep the noise they had
// (the row itself and the T99r item 4 overlay are loaded above, before the formatter)
if (LIFT_PLUME && LIFT_PLUME.frames) { out.push(...rowOf(LIFT_PLUME)); console.log("liftoff.json plume appended"); }
// T99i: the two S13 banks and the five S12 rows go at the END of the table - a row's noise comes
// from its place in the table (uSeed = 3.7 + idx * 11.13), so the rows above keep the noise they had
{
  const s12 = { bright: 0.6, low: 0.35, side: [-0.6, 0.2], crumbs: 0.6, core: 0, spots: 0.25, soft: 1, grainScale: 1, drift: [0, 0], light: [1.5, 1.36, 1.3], shade: [1.05, 0.95, 0.98] };
  const newRows = [
    { shot: "S13", name: "bank, left", front: -0.06, light: "#afa6b0", shade: "#7b7482", bright: 0.05, low: 0.35, side: [-0.1, 0.6], crumbs: 1.62, core: 0, spots: 0.3, soft: 0, grainScale: 1, drift: [0, 0],
      frames: [[455, 122, 734, 66, 26, 0.9, 0.36], [457, 124, 738, 68, 26, 0.9, 0.32], [459, 126, 740, 72, 25, 0.85, 0.28], [461, 124, 744, 72, 19, 0.7, 0.26], [464, 130, 748, 60, 10, 0.35, 0.24]] },
    { shot: "S13", name: "bank, right", front: -0.05, light: "#b096a8", shade: "#7a5c74", bright: 0, low: 0.35, side: [-0.1, 0.6], crumbs: 1.62, core: 0, spots: 0.2, soft: 0, grainScale: 1, drift: [0, 0],
      frames: [[455, 200, 764, 52, 17, 0.8, 0.32], [457, 210, 766, 56, 17, 0.8, 0.28], [459, 218, 767, 60, 16, 0.75, 0.24], [461, 222, 768, 58, 12, 0.6, 0.22], [464, 226, 768, 56, 8, 0.3, 0.2]] },
    { shot: "S12", name: "streak behind the head", front: -0.12, ...s12,
      frames: [[442, 230, 604, 5, 20, 0], [444, 225, 594, 8, 32, 0.6], [447, 219, 600, 10, 36, 0.65], [448.4, 215, 604, 11, 38, 0.65], [449, 200, 620, 12, 34, 0]] },
    { shot: "S12", name: "crescent, top", front: -0.32, ...s12,
      frames: [[448.5, 152, 624, 8, 18, 0], [449, 144, 622, 11, 30, 0.55], [451, 118, 604, 13, 32, 0.65], [454, 86, 616, 14, 34, 0.7]] },
    { shot: "S12", name: "crescent, middle", front: -0.32, ...s12,
      frames: [[448.5, 150, 650, 9, 20, 0], [449, 142, 650, 12, 30, 0.55], [451, 114, 636, 14, 34, 0.65], [454, 80, 652, 15, 36, 0.7]] },
    { shot: "S12", name: "crescent, foot", front: -0.32, ...s12,
      frames: [[448.5, 160, 680, 9, 18, 0], [449, 153, 680, 13, 26, 0.55], [451, 134, 672, 16, 28, 0.65], [454, 101, 690, 18, 32, 0.7]] },
    { shot: "S12", name: "crescent, haze", front: -0.32, ...s12, light: [1.3, 1.18, 1.16], shade: [1, 0.92, 0.96], side: [0, 0.4], crumbs: 0.2, spots: 0,
      frames: [[448.5, 165, 648, 20, 40, 0], [449, 158, 650, 30, 60, 0.3], [451, 134, 636, 36, 66, 0.38], [454, 106, 652, 40, 72, 0.4]] },
  ];
  for (const r of newRows) out.push(...rowOf(r));
}
out.push("];", "");
writeFileSync("src/plumesdata.js", out.join("\n"));
console.log("wrote", d.plumes.length, "+ liftoff + T99i rows");
