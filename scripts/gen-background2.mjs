// T89: turns reference/background2.json (the original's trees, hills and the far edge of the
// snow per scene, scenes 3 to 11 and 13 to 15) into src/background-data2.js. Nothing from
// reference/ may end up in the film, so the numbers are TYPED into code here and the page
// loads only the generated file. Regenerate with: node scripts/gen-background2.mjs
//
// The colours (farSnow, hillLight, hillShade) are red green blue 0-255 AS SEEN in the finished
// picture. The film turns every colour it draws through exposure 1.1, ACES, contrast 1.02 about
// .5, saturation 1.05 and the sRGB curve (src/film.js COMP_FRAG; uR is 0 outside the closing
// map), so the unlit LINEAR colour a material must emit is this round solved numerically per
// colour - the same inversion scripts/make-sky-grid.mjs uses for the sky (T88). Both the picture
// colour and the solved linear triple are written, so the runtime can check itself.
//
// Per shot the script also types two anchors background.js needs and must not re-derive by
// hand: footRef (the mean of the foot track, the reference the tree and hill heights are built
// from - the band of trees and hills is ONE RIGID piece that slides up and down with the foot
// edge, it does not grow and shrink: verified on the original's frames 273/309/327, where the
// tree band moves but every tree keeps its size) and topMax (the tallest tree's listed top
// angle, the tree the `tops` pixel correction is measured on).
import { readFileSync, writeFileSync } from "node:fs";

const LUM = [0.2126, 0.7152, 0.0722];
const lum = c => LUM[0] * c[0] + LUM[1] * c[1] + LUM[2] * c[2];
const invSrgb = p => (p <= 0.0031308 ? p / 12.92 : Math.pow((p + 0.055) / 1.055, 2.4));
const ACES_MAX = (0.56 + Math.sqrt(0.3136 + 0.0448)) / 0.16;
function invAces(y) {
  if (y <= 0) return 0;
  if (y >= 1) return ACES_MAX;
  const a = 2.51 - 2.43 * y, b = 0.03 - 0.59 * y, cc = -0.14 * y;
  return (-b + Math.sqrt(b * b - 4 * a * cc)) / (2 * a);
}
// picture colour (0-255 each) -> the unlit LINEAR colour the material must emit (T88's round)
function invert(pix) {
  let c = pix.map(v => invSrgb(v / 255));
  const l = lum(c);
  c = c.map(v => l + (v - l) / 1.05);
  c = c.map(v => (v - 0.5) / 1.02 + 0.5);
  c = c.map(invAces);
  return c.map(v => v / 1.1);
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

const src = JSON.parse(readFileSync(new URL("../reference/background2.json", import.meta.url), "utf8"));
const order = ["S03", "S04", "S05", "S06", "S07", "S08", "S09", "S10", "S11", "S13", "S14", "S15"];
// s401: two typed correction tables, measured this session from the original's frames against the
// remake's own rendered foot line (out/t89-s401/profiles.txt):
// footFix: a narrow bump on the foot track at the frames where the measured foot line was more
//   than 12 px off (degrees, smooth track through the bump, 0 at its edges).
// HILL_FROMTO_FIX: per-shot override of the hill shading range (S03's dome read flat against the
//   sky: the original's shade side reaches ~195 while ours stayed ~213).
// s403 (T89b): re-typed per frame from the grid-parity foot errors (out/t89-s401/sweep.mjs +
// grid.py). The tree TOPS already sit on the original's (f327: both ~205 px), only the FOOT is
// low, so these are foot-only corrections (raise the foot, keep the tops - the s401 bumps that
// passed 69/69 at f189/f388 were foot-only too; compensating `tops` would push the already-correct
// tops up). Degrees added to the json foot track; positive = the foot edge moves UP. The s401
// S05 bump (f146-154) was dead code (f150 is S06, not S05) and the S13 -0.76 bump over-corrected
// f463, so both are gone; S06 now owns f150 and S13 keeps the json foot.
// T99q item 2: the tree line stood 18 to 54 px too high BETWEEN the key frames of S04, S06 and
// S10 - there the measured json foot rows alone are right, so those three bumps are out. S11's
// bump moves to 369-392 (0.6 at both ends, the line low across the whole sweep); S13 gets a new
// -0.5 dip at 455 and 463 ON TOP of T99g's FOOT_KEYS_FIX.S13 (which stays - that is the foot
// track, not the json one). S07 and S09 stay. footRef does not move: it is the mean of the FOOT
// track and footFix is not in that mean.
const FOOT_FIX = {
  S07: [[185, 0], [189, 0.87], [193, 0]],
  S09: [[260, 0], [264, 0.714], [268, 0]],
  S11: [[369, 0], [373, 0.6], [392, 0.6]],
  S13: [[455, -0.5], [463, -0.5]],
};
const HILL_FROMTO_FIX = { S03: [0.0, 0.45] };
// s404 (T93): the S14 band stands too tall with its foot too low. Measured with out/t93/probe.mjs
// (per-tree foot/top/width projection) against gridded crops of the original (out/t89-s401/grid.py):
// at f484 our left-cluster trees stand 1.4-1.5x the original's heights with the foot ~45 px low;
// at f466 the foot is ~15 px high. k(f) separates the two knobs - the foot keys move the foot
// line, the tops keys scale the heights - so both tracks are re-typed per frame here; tree 12's
// top is lowered so the thin left-cluster tree matches the original's small one. S15 needs
// nothing: f505/f522 feet are +3/-11 px (within 12) and the visible left-cluster masses match
// (the tree tops hide behind the 2027 banner in both pictures at f522).
const FOOT_KEYS_FIX = {};
// T99g: the tree line was up to 130 pixels too low in the fast turn - the task's measured foot
// rows (frame, degrees) replace the json tracks for S13 and S14 (the foot is where ALL the tree
// feet stand and the whole band slides with it; footRef is re-derived as the mean, as always).
// S14's s404 rows are superseded by the task's per-frame track.
FOOT_KEYS_FIX.S13 = [[455, 0.99], [457, 0.62], [459, 0.35], [461, 0.58], [463, 0.62]];
FOOT_KEYS_FIX.S14 = [[464, -0.56], [466, -1.38], [467, -1.12], [468, -0.15], [469, 0.9], [470, 1.3],
  [471, 1.53], [472, 2.25], [473, 2.67], [474, 2.09], [475, 1.11], [476, 0.35], [477, 0.56],
  [478, 2.37], [480, 4.7], [482, 2.1], [483, 0.86], [484, 0.3], [485, -0.04], [486, 0.65], [487, 1.22]];
// s404 re-typed S14's tops to compensate ITS foot (json's, up to 2.25 deg below the task's at
// f487). T99g replaced the foot with the task's measured row - a foot-only correction, the s403
// rule - so the s404 tops keys now over-shrink the band (k 0.718 at f487: the laden cluster of
// f483-487 stood 44-94 px under the original's). The json tops track applies again; verified on
// the f483-487 bands (out/t99g-band-*.jpg) and by the tree-top probe (out/t99g-treeprobe.js).
const TOPS_FIX = {};
const TREE_TOP_FIX = { S14: { 12: 3.4 } };
// T99g: T99f typed the four snow-laden firs of S11 (the trees that begin 9.75 / 2.71 / 3.55 /
// 6.17) into the GENERATED file by hand; regenerating for T99g wiped them. They live here now so
// the marks survive every regeneration (the json is read-only and carries no kind for them).
const TREE_KIND_FIX = { S11: { 0: "laden", 5: "laden", 6: "laden", 8: "laden" } };
const fixedTrees = (id, s) => s.trees.map((t, i) => {
  const top = TREE_TOP_FIX[id] && TREE_TOP_FIX[id][i] != null ? TREE_TOP_FIX[id][i] : t[1];
  const kind = TREE_KIND_FIX[id] && TREE_KIND_FIX[id][i] != null ? TREE_KIND_FIX[id][i] : t[3];
  return kind === undefined ? [t[0], top, t[2]] : [t[0], top, t[2], kind];
});
const num = v => (typeof v === "string" ? JSON.stringify(v) : Number.isInteger(v) ? String(v) : String(Math.round(v * 10000) / 10000));
const vec = v => `[${v.map(num).join(", ")}]`;
const list = l => `[${l.map(vec).join(", ")}]`;
const lin = c => `[${invert(c).map(v => v.toFixed(5)).join(", ")}]`;

let worst = 0;
const check = (name, pix) => {
  const L = invert(pix);
  const rt = forward(L);
  worst = Math.max(worst, ...rt.map((v, i) => Math.abs(v - pix[i])));
  return L;
};

let out = `// T89: where the trees, the hills and the far edge of the snow stand in scenes 3 to 11 and 13
// to 15 - GENERATED by scripts/gen-background2.mjs from reference/background2.json; do not edit
// by hand, regenerate. The page never loads reference/: these are the numbers typed into code.
// Angles in degrees as in background-data.js: direction 0 = straight ahead, + = right; top =
// angle of the tree's top above the horizontal through the camera; half = half width.
// turn: [frame, degrees] - how far the whole band has slid (the camera turns).
// foot: [frame, degrees] - the height of the far edge of the snow (minus = below the horizontal
//   through the camera); the feet of ALL trees stand exactly there, and the band slides with it.
// tops: [frame, pixels] - how much LOWER than its listed height the top of the tallest tree
//   (topMax) stands at that frame (minus = higher).
// farSnow / hillLight / hillShade: [r, g, b] 0-255 as SEEN, and the same colour with the film's
//   round solved back (exposure 1.1, ACES, contrast 1.02, saturation 1.05, sRGB) as the unlit
//   LINEAR triple a MeshBasicMaterial must emit - use the linear one (see T88's SKY_GRID).
// hillFromTo: [low, high] - the light value (see background.js) at which a hill point is all
//   shade / all light; between them a soft S-curve.
// small: trees whose height above their foot (top - footRef) is below this many degrees are the
//   small variant (fewer, bigger parts). trees' fourth entry: none = the normal tree,
//   "shade" = the same tree in the wood's shadow, "laden" = under heavy snow (S14/S15 right).
// footRef / topMax: the anchors the heights are built from (the mean of the foot track, and the
//   tallest tree's listed top) - typed here so background.js and the fitters agree.
export const BG2 = {
`;
for (const id of order) {
  const s = src[id];
  if (!s) { console.error(`${id} missing from background2.json`); process.exit(1); }
  const footTrack = FOOT_KEYS_FIX[id] ?? s.foot;
  const topsTrack = TOPS_FIX[id] ?? s.tops;
  const trees = fixedTrees(id, s);
  const footRef = footTrack.reduce((t, p) => t + p[1], 0) / footTrack.length;
  const topMax = Math.max(...trees.map(t => t[1]));
  const fromTo = HILL_FROMTO_FIX[id] ?? s.hillFromTo;
  const far = check(`${id} farSnow`, s.farSnow);
  const hl = check(`${id} hillLight`, s.hillLight);
  const hs = check(`${id} hillShade`, s.hillShade);
  out += `  ${id}: {\n`;
  out += `    distance: ${num(s.distance)},\n`;
  out += `    turn: ${list(s.turn)},\n`;
  out += `    foot: ${list(footTrack)},\n`;
  out += `    tops: ${list(topsTrack)},\n`;
  out += `    footRef: ${num(Math.round(footRef * 10000) / 10000)},\n`;
  out += `    topMax: ${num(topMax)},\n`;
  out += `    small: ${num(s.small)},\n`;
  if (FOOT_FIX[id]) out += `    footFix: ${list(FOOT_FIX[id])},\n`;
  out += `    hillFromTo: ${vec(fromTo)},\n`;
  out += `    farSnow: ${vec(s.farSnow)}, farSnowLin: ${lin(s.farSnow)},\n`;
  out += `    hillLight: ${vec(s.hillLight)}, hillLightLin: ${lin(s.hillLight)},\n`;
  out += `    hillShade: ${vec(s.hillShade)}, hillShadeLin: ${lin(s.hillShade)},\n`;
  out += `    hills: ${list(s.hills)},\n`;
  out += `    trees: ${list(trees)},\n`;
  out += `  },\n`;
  void far; void hl; void hs;
}
out += `};\n`;
writeFileSync(new URL("../src/background-data2.js", import.meta.url), out);
console.log(`wrote src/background-data2.js: ${order.length} shots; worst colour round-trip step ${worst}`);
for (const id of order) {
  const s = src[id];
  const balls = s.hills.filter(h => h[2] < h[1]).length;
  const trees = fixedTrees(id, s);
  const ft = FOOT_KEYS_FIX[id] ?? s.foot;
  console.log(`  ${id}: ${trees.length} trees (${trees.filter(t => t[3] === "shade").length} shade, ${trees.filter(t => t[3] === "laden").length} laden), ${s.hills.length} hills (${balls} balls), footRef ${(ft.reduce((t, p) => t + p[1], 0) / ft.length).toFixed(2)}`);
}