// make-t49-data.mjs: T49 - type the measured pose table out of reference/keys.json into
// src/pose.js (the page must never load reference/), and patch the jump / heads measurements
// into the tables that already exist (headcalm.js CALM, riderdata.js CHEST_S10 / HANDS_S10,
// hemtrack.js HEM). The page never reads this script's input; the numbers live in src/ once.
//
// Run: node scripts/make-t49-data.mjs   (idempotent - it rewrites the same content)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import * as THREE from "three";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEYS = JSON.parse(readFileSync(join(ROOT, "reference/keys.json"), "utf8"));
const DEG = Math.PI / 180;
const fmt = v => JSON.stringify(v);
const shotOf = f => { for (const s of KEYS.shots) if (f >= s.from && f <= s.to) return s.id; return null; };

// ---------------------------------------------------------------- src/pose.js
// rows: [frame, headX, headY, headScale, boardX, boardY, boardScale, turn, pitch, roll]
const POSE = {};
for (const [id, rows] of Object.entries(KEYS.pose)) POSE[id] = rows.map(r => r.slice());
// unwrap the turn column against its predecessor (already continuous in keys.json; be safe)
for (const rows of Object.values(POSE)) {
  for (let i = 1; i < rows.length; i++) {
    while (rows[i][7] - rows[i - 1][7] > 180) rows[i][7] -= 360;
    while (rows[i - 1][7] - rows[i][7] > 180) rows[i][7] += 360;
  }
}

// T86: the task's measured pose rows are the truth and override keys.json for these three shots;
// the table below is applied AFTER the keys.json generation so a re-run reproduces src/pose.js
// byte for byte (the header of that file says the same).
const T86_POSE = {
  S05: [[120,370,596,1046,331,1197,1000,300,-6.2,-15],[126,366,612,1060,508,1308,1090,308.5,-6,-6.3],[129,362,604,1060,605,1270,1130,308,-6,11.5],[134,354,597,1060,668,1226,1120,306,-6.2,18]],
  S14: [[464,90,524,343,103.2,727.9,303.1,323.4,-7.7,-25.5],[466,90,524,343,103.2,727.9,303.1,323.4,-7.7,-25.5],[467,152,517,346,162.3,734.7,335,321.3,-8.3,-20.7],[468,227,514,357,245,745,388,315,-9.2,-6],[469,249,517,357,272,752,400,312,-9.8,-1],[470,260,521,359,295.3,760.6,409.1,309.3,-10.1,3.5],[471,262,522,359,295.3,760.6,409.1,309.3,-10.1,3.5],[477,250,537,342,322.4,743.3,391.1,309.3,-17.7,34.4],[483,362,569,400,498.5,769.3,438.7,321.1,-13,47.1],[487,468,547,408,607.5,792.4,417.9,318.9,-8.6,34.2]],
  S15: [[488,576,538,344,655.4,782.3,359.2,245,-2.1,30],[492,504,564,341,570.1,794,354.5,204.9,-3.8,30.8],[493,131,573,342,180,813,370,207,-6,28],[494,66,578,343,114,818,378,213,-6.5,22],[495,43,577,344,74,823,384,221,-6.5,14],[496,43,577,344,74,823,384,221,-6.5,14],[497,137,575,346,176,833,408,250,-6.5,3],[498,272,571,387,337.2,896.4,434.5,271.8,-0.7,-0.3],[501,264,606,483,352.9,932,521.1,273.6,-7.9,1.7],[503,328,553,480,362,866,484,302,-4,-5],[504,332,532,478,363.3,849.3,469.9,310.3,-2,-8.4],[507,369,504,489,422.4,835.3,483.4,325.6,1.5,-15],[508,452,467,504,500,823,486,338,7,-17.5],[509,486,457,513,520,824,487,341.5,8.5,-18],[510,516,452,522,537.2,825,486.9,343.2,9,-18],[512,602,436,540,606,828,505,343.2,9,-18],[514,744,414,610,743,867,570,343.2,3,-16],[516,836,400,655,830,900,610,343.2,0,-12],[517,928,392,670,917,930,625,343.2,0,-11],[518,1065,386,685,1050,950,640,343.2,0,-10],[519,1200,380,700,1180,960,650,343.2,0,-10],[525,1500,380,720,1470,980,670,343.2,2.1,-8]],
};
for (const [id, rows] of Object.entries(T86_POSE)) POSE[id] = rows.map(r => r.slice());

// T90 (s405): the close-up's measured rows - 15 rows at 32 to 49 (the original repeats a picture
// at 35/36, 40/41 and 45/46, so the rows sit at 35.5, 40.5 and 45.5); they replace the three
// keys.json rows of S02. reference/start.json scene2.pose, typed here so a re-run reproduces it.
const T90_POSE = {
  S02: [[32,200.6,307,715.6,297.8,809.9,712.6,321.7,-0.1,1.1],[33,203.5,302.9,721,303.1,813.1,724.2,319.5,0,0.5],[34,209.4,298,727.5,308.3,816.2,735.9,318,0.1,0],[35.5,213.4,293.4,739.1,313.5,819.3,753.4,316.7,0.1,-0.4],[37,208.6,285,752.9,314.9,822.7,770.7,316.5,0,-0.5],[38,205.7,281.8,763.1,314.8,826.3,782.2,317,-0.1,-0.5],[39,204.8,279.4,774.2,314.7,829.9,793.4,317.8,-0.1,-0.5],[40.5,202.9,275.8,792.1,314.6,831.6,810,319.6,-0.1,-0.5],[42,199.2,267.2,811.4,314.5,833.3,826.1,322,-0.1,-0.7],[43,197,262,825,314.2,836.3,836.6,323.9,0,-0.9],[44,196.1,254.6,839.1,313.9,839.3,846.7,325.9,0.2,-1.3],[45.5,195.5,244.8,861.1,314.3,844.6,861.2,329.1,0.6,-2.3],[47,189.1,235.8,883.8,311.3,850.2,874.9,332.3,1.2,-3.8],[48,182.6,229.5,899.2,310.9,851.2,883.6,334.4,1.8,-5.2],[49,174.9,222.6,914.9,312.1,852.4,891.7,336.4,2.4,-6.9]],
};
for (const [id, rows] of Object.entries(T90_POSE)) POSE[id] = rows.map(r => r.slice());

// s395: the rows of these six shots in src/pose.js differ from keys.json - hand-typed
// refinements made after T49 (they are the truth the film runs with, the pose/compare gates
// pass on them); like the T86 rows above they override keys.json so a re-run reproduces the file.
const TYPED_POSE = {
  S01: [[0,320,587,211,341.1,780.2,239.4,268.4,-3,-4.1],[9,315,572,272,340.5,795,287.9,271,-8,1],[21,304,552,324,343.6,835,362.8,270.5,-7.9,0.8],[31,302,534,360,348.1,837,408.9,270.3,-8.8,6.4]],
  S04: [[78,394,540,339,452,751.3,348.7,220.4,-4.2,34],[84,372,522,354,391.7,769.1,369.9,190.2,-2.2,8],[90,276,514,336,300.3,757.6,354.8,191.3,-2.1,-23.3],[102,320,583,355,187.5,728.9,347.1,265.9,0.8,-34.9],[108,364,588,318,215.4,727.2,313.5,273.8,0,-34.2],[114,391,591,307,251.1,714.3,321.6,303.7,-4.1,-33.7],[119,352,540,318,275.8,736.9,326,343.6,-5.1,-27.9]],
  S06: [[144,344,540,357,483.5,765.5,370.4,295,-6.6,38.2],[150,359,540,333,485,777.7,349.8,262.5,-2.9,36.4],[156,414,531,341,464.4,774.3,353.9,224.8,-8.2,34.1],[162,447,539,358,434.6,810.5,391.7,186.2,-1.4,14],[169,386,441,423,392.1,714.2,427.9,200.5,20.7,21.8]],
  S07: [[170,334,378,390,365.3,660,411.7,202.7,35.6,23.9],[174,269,360,460,322.6,626.3,448.3,226.9,34.8,7.1],[180,195,482,439,229.9,756.7,436.2,216.9,-3.2,-25.9],[192,96,545,362,223.3,732,338.3,145.1,-14.7,-12],[194,142,530,323,225,726.8,297.6,131.4,-21.1,8.4],[196,215,528,303,222.9,720.3,307.2,103.8,-18,20.1],[198,264,527,294,208,714.1,294,65.2,-19.6,-16.7],[201,285,537,335,205.4,721,310,19.5,-20.1,-13.3],[204,304,546,345,231.7,736.9,419.4,-24.2,-7.5,-13.3],[211,284,528,376,239.2,746.6,394.1,-31.3,-6.6,-27.1]],
  S10: [[273,324,568,362,493.7,734.7,361.8,315.8,-4.2,36.8],[282,316,594,315,521.7,734.9,327.5,262.1,-0.1,37],[291,397,590,297,491.1,718.7,307,216.6,-7.3,34.4],[300,417,528,283,447.3,742.4,326,199.2,-6,18.9],[305,349,525,308,370,758,336,197.8,-6,-9],[309,296,522,329,308.7,746.9,342.8,196.7,-6.1,-27.1],[315,206,536,349,225.5,735,362.4,210.2,-2.9,-39.4],[321,210,536,359,178.1,747.9,382.2,244.2,-5.9,-39.9],[327,240,526,357,199.2,766,354.3,275.7,0.2,-36.3],[333,261,572,422,190.7,769.9,435.9,319,-5.6,-32.3],[339,226,626,490,179,817.9,469.3,368,-4.2,-12.3],[342,203,615,508,211.3,843.8,456.6,368.6,1,-3.7],[345,202,587,518,235,853.7,481.9,369.9,-0.4,-3.6],[346,205,445,535,266,768,505,367,10,-4],[347,233,388,560,290,722,538,389,14,-3],[348,300,357,614,305,689,508,395,17,-8],[350,376,341,615,314.7,679.6,618,434,11.8,-3.6],[351,454,342,567,351,676.8,560,471,4,-1.2],[352,494,394,500,367,664,589,520,7,3],[353,455,420,500,376,661,569,542,10,-1],[354,410,428,449,396,656.9,524,565.5,13.5,4.8],[356,386,433,432,429.1,650.5,492,595,14.2,7.2],[357,340,428,385,472,637.2,393.5,654.8,5.3,-26.2],[358,350,424,385,498,654,427,668,8,-1],[360,398,487,471,567.6,741.4,470.5,687.7,-1.8,24.3]],
  S12: [[393,436,556,338,557.2,759.4,368.7,262.3,-13.6,36.2],[399,466,546,238,532.3,713.9,292.5,247.8,-16.8,32.9],[405,468,569,121,487.1,652.8,142.4,228.5,-21.1,15.9],[414,413,595,89,418.6,654.5,94.9,218.3,-18.9,-16.5],[426,230,597,80,240.7,636.6,92,206.4,-13.5,-42],[444,177,588,144,184.1,655.6,178.2,245.1,-18.6,-44.7],[450,170,570,238,165.3,704,224,279,-10.7,-34.9],[454,164,558,264,157.9,703.5,274.5,294.8,-18,-29.1]],
};
for (const [id, rows] of Object.entries(TYPED_POSE)) POSE[id] = rows.map(r => r.slice());

// T91 (s412): scene 1's measured rows (reference/start.json scene1.pose) replace the four S01
// rows - the board slopes ~15 deg towards us (turn ~-17) and sits higher (boardY lower) so the
// deck is seen from above. Applied after TYPED_POSE so a re-run reproduces src/pose.js.
const T91_POSE = {
  S01: [[0,320,587,211,341.1,752,239.4,268.4,-17,-4.1],[9,315,572,272,340.5,769,287.9,271,-17,1],[21,304,552,324,343.6,803,362.8,270.5,-17,0.8],[31,302,534,360,348.1,801,408.9,270.3,-18,6.4]],
};
for (const [id, rows] of Object.entries(T91_POSE)) POSE[id] = rows.map(r => r.slice());

// T98 (s443): scene 6 gains the six measured rows f163-168 from reference/liftoff.json (read-only;
// the numbers only) between the 162 and 169 rows - the board stays on the snow until f166 and
// lifts off at f167. Applied after TYPED_POSE so a re-run reproduces src/pose.js.
const T98_POSE = {
  S06: [[144,344,540,357,483.5,765.5,370.4,295,-6.6,38.2],[150,359,540,333,485,777.7,349.8,262.5,-2.9,36.4],[156,414,531,341,464.4,774.3,353.9,224.8,-8.2,34.1],[162,447,539,358,434.6,810.5,391.7,186.2,-1.4,14],[163,440.5,539,359.3,432.1,813.5,392.4,186.5,-1,14.2],[164,430.5,540,361.2,426.6,818.5,393.5,186.9,-0.3,14.4],[165,409,549,364.5,409.6,832.5,395.3,187.6,0.8,14.8],[166,409,549,364.5,409.6,832.5,395.3,187.6,0.8,14.8],[167,420,503,387.2,400.6,790.5,408,192.6,8.5,17.5],[168,410.5,467,406.8,394.6,748.5,418.8,196.9,15.2,19.9],[169,386,441,423,392.1,714.2,427.9,200.5,20.7,21.8]],
};
for (const [id, rows] of Object.entries(T98_POSE)) POSE[id] = rows.map(r => r.slice());

// T99r item 2 (s477): the rider's rows in src/pose.js begin at 144 (S06) and end at 264 (S09),
// and outside the rows the values stand still - so f135-143 stand where f144 stands (up to 110 px
// too far right, instead of coming out from behind the bauble) and f265-272 stand where f264
// stands (up to 115 px too far left, instead of gliding behind the bell). The five rows before
// and the five rows after are the task's measured rows (reference/last-round.json "rider_rows",
// read-only; the numbers typed here): they PREPEND to S06 and APPEND to S09 - no other row
// changes. Applied after T98_POSE so a re-run reproduces src/pose.js.
const T99R_POSE = {
  S06: [[135,269,541,357,428,764,371,308,-6.6,38.2],[137,296,541,357,456,764,371,306,-6.6,38.2],[138,323,541,357,476,765,371,304.5,-6.6,38.2],[140,343,540,357,488,765.5,371,303,-6.6,38.2],[142,344,540,357,486,765.5,371,301,-6.6,38.2]],
  S09: [[266,420.5,582,229,480.4,693.8,231.1,342.3,-3.5,39.9],[268,428,583,229,493,693,231.1,342.3,-3.5,39.9],[269,434,585,229,499,692,231.1,342.3,-3.5,39.9],[270,446,589,229,512,690,231.1,342.3,-3.5,39.9],[272,460,592,229,523,690,231.1,342.3,-3.5,39.9]],
};
POSE.S06 = [...T99R_POSE.S06.map(r => r.slice()), ...POSE.S06.map(r => r.slice())];
POSE.S09 = [...POSE.S09.map(r => r.slice()), ...T99R_POSE.S09.map(r => r.slice())];

let poseSrc = `// pose.js (GENERATED by scripts/make-t49-data.mjs from reference/keys.json - do not edit
// by hand): T49 - the measured place, size and turning of the rider's head and board, per shot.
// T86 (s390): POSE_S05, POSE_S14 and POSE_S15 below are HAND-TYPED from the task's measured
// rows (they differ from keys.json: S05 f126/f134 board centre up to ~180 px, S14 gains the
// 466-470 approach, S15 gains the 493-497 left swing and the 503-519 fly-past); the task's rows
// are the measured truth and override keys.json. scripts/make-t49-data.mjs carries them as an
// explicit override table so a re-run reproduces this file.
// Rows of [frame, headX, headY, headScale, boardX, boardY, boardScale, turn, pitch, roll]: x and
// y are pixels of the 720 x 1280 picture (y down); the head's point is its middle, the board's
// the middle of the deck; a scale is how many pixels one unit of the rider's model (before its
// own scale) measures there; angles in degrees. Between two rows every value runs smoothly and
// never beyond its two neighbours (a cubic whose slope at a row is the harmonic mean of the two
// piece slopes beside it, 0 when one rises and the other falls; at a shot's first/last row the
// slope of that piece); before the first row and after the last one: that row. S16 and S17 have
// no rows. poseAt(id, f) -> [hx, hy, hs, bx, by, bs, turn, pitch, roll] or null.
`;
for (const id of Object.keys(POSE).sort()) poseSrc += `export const POSE_${id} = ${fmt(POSE[id])};\n`;
poseSrc += `
const TABLES = { ${Object.keys(POSE).sort().map(id => `${id}: POSE_${id}`).join(", ")} };

// the shared evaluator: monotone cubic Hermite over one column of one shot's rows
function colFn(rows, col) {
  const n = rows.length;
  if (n === 1) return () => rows[0][col];
  const f = rows.map(r => r[0]), v = rows.map(r => r[col]);
  const seg = [];
  for (let i = 0; i < n - 1; i++) seg.push((v[i + 1] - v[i]) / (f[i + 1] - f[i]));
  const m = new Array(n);
  m[0] = seg[0];
  m[n - 1] = seg[n - 2];
  for (let i = 1; i < n - 1; i++) {
    const a = seg[i - 1], b = seg[i];
    m[i] = a * b > 0 ? (2 * a * b) / (a + b) : 0;
  }
  return t => {
    if (t <= f[0]) return v[0];
    if (t >= f[n - 1]) return v[n - 1];
    let i = 0;
    while (i < n - 2 && f[i + 1] < t) i++;
    const h = f[i + 1] - f[i], u = (t - f[i]) / h;
    const u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    return h00 * v[i] + h10 * h * m[i] + h01 * v[i + 1] + h11 * h * m[i + 1];
  };
}

const EVALS = {};
for (const [id, rows] of Object.entries(TABLES)) {
  EVALS[id] = [];
  for (let c = 1; c <= 9; c++) EVALS[id].push(colFn(rows, c));
}

// the pose of shot id at (fractional) frame f, or null where the shot has no rows (S16/S17)
export function poseAt(id, f) {
  const e = EVALS[id];
  if (!e) return null;
  return [e[0](f), e[1](f), e[2](f), e[3](f), e[4](f), e[5](f), e[6](f), e[7](f), e[8](f)];
}
`;
writeFileSync(join(ROOT, "src/pose.js"), poseSrc);
console.log("src/pose.js written");

// ---------------------------------------------------------------- headcalm.js CALM
const qOf = ([turn, nod, tilt]) => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(nod * DEG, turn * DEG, tilt * DEG, "YXZ"));
  return [q.x, q.y, q.z, q.w];
};
const newCalm = {};
for (const [f, v] of Object.entries(KEYS.heads)) newCalm[+f] = qOf(v);
for (const j of KEYS.jump) newCalm[j.f] = qOf(j.face);

const calmPath = join(ROOT, "src/headcalm.js");
let calm = readFileSync(calmPath, "utf8");
const old = {};
const blockRe = /(export const CALM = \{)(\n)([\s\S]*?)(\n\};)/;
const mBlock = calm.match(blockRe);
if (!mBlock) throw new Error("CALM block not found");
for (const m of mBlock[3].matchAll(/^  (\d+): \[([^\]]+)\],$/gm)) old[+m[1]] = m[2];
const merged = { ...old };
for (const [f, q] of Object.entries(newCalm)) merged[f] = q.map(String).join(", ");
// s395: these seven CALM anchors in src/headcalm.js are hand-typed after T49 (rounded values,
// and 358 takes the other quaternion branch); they are the truth the film runs with and
// override keys.json, so a re-run reproduces the file. The T49 block comment the generator
// used to insert is not in the typed file and is not re-inserted.
const TYPED_CALM = {
  169: [-0.067, -0.297, 0.039, 0.952],
  170: [-0.051, -0.349, 0.04, 0.935],
  174: [-0.096, -0.305, -0.012, 0.947],
  192: [0.086, -0.659, 0.038, 0.746],
  204: [0.097, 0.785, -0.105, 0.602],
  211: [0.04, 0.475, -0.064, 0.877],
  358: [-0.09, -0.124, 0.076, 0.985],
};
for (const [f, q] of Object.entries(TYPED_CALM)) merged[f] = q.join(", ");
// T90 (s405): the close-up's headDirection (reference/start.json scene2.headDirection) replaces
// the four S02 anchors - he looks 44 deg to the picture's right, nearly level, tilted 9 to 7 deg
const T90_CALM = {
  32: [-0.0582, 0.3711, -0.0777, 0.9235],
  39: [-0.0511, 0.3719, -0.0707, 0.9242],
  45: [-0.0455, 0.3724, -0.0651, 0.9247],
  49: [-0.0411, 0.3728, -0.0607, 0.925],
};
for (const [f, q] of Object.entries(T90_CALM)) merged[f] = q.join(", ");
const lines = Object.keys(merged).map(Number).sort((a, b) => a - b)
  .map(f => `  ${f}: [${merged[f]}],`);
calm = calm.replace(blockRe, `$1$2${lines.join("\n")}$4`);
// the half-frame room bug: a time like 31.000000000000004 is later than the shot's last frame 31
calm = calm.replaceAll("SHOTS.find(s => f >= s.from && f <= s.to)",
  "SHOTS.find(s => f >= s.from - 0.5 && f <= s.to + 0.5)");
writeFileSync(calmPath, calm);
console.log("src/headcalm.js patched (CALM + half-frame room)");

// ---------------------------------------------------------------- riderdata.js
const poseOf = f => POSE[shotOf(f)].find(r => r[0] === f);
const rdPath = join(ROOT, "src/riderdata.js");
let rd = readFileSync(rdPath, "utf8");
const chestOld = JSON.parse(rd.match(/export const CHEST_S10 = (\[\[.*\]\]);/)[1]);
const handsOld = JSON.parse(rd.match(/export const HANDS_S10 = (\[\[.*\]\]);/)[1]);
const chestNew = chestOld.filter(r => r[0] < 346).concat(KEYS.jump.map(j => [j.f, j.chest]));
const handsNew = handsOld.filter(r => r[0] < 346).concat(KEYS.jump.map(j => {
  const p = poseOf(j.f);
  return [j.f, j.hands[0] || null, j.hands[1] || null, [p[1], p[2]], +(0.404 * p[3]).toFixed(3)];
}));
rd = rd.replace(/export const CHEST_S10 = \[\[.*\]\];/, `export const CHEST_S10 = ${fmt(chestNew)};`)
  .replace(/export const HANDS_S10 = \[\[.*\]\];/, `export const HANDS_S10 = ${fmt(handsNew)};`);
writeFileSync(rdPath, rd);
console.log("src/riderdata.js patched (CHEST_S10, HANDS_S10)");

// ---------------------------------------------------------------- hemtrack.js
const hemPath = join(ROOT, "src/hemtrack.js");
let hem = readFileSync(hemPath, "utf8");
const hemBlockRe = /(  \/\/ S10 \(273-360\)\n)([\s\S]*?)(  \/\/ S11 \(361-392\))/;
const mHem = hem.match(hemBlockRe);
if (!mHem) throw new Error("HEM S10 block not found");
// s395: rows 350-358 of the typed file carry a 4th column (the big air's lean-away angle a,
// T73 PART 10) under a comment line; keys.json has only three columns, so the typed 4th
// columns and the comment are carried through as overrides and a re-run reproduces the file.
const hemOld = [];
for (const m of mHem[2].matchAll(/^  \[(\d+), ([-\d.]+), ([-\d.]+)(?:, ([-\d.]+))?\],$/gm)) hemOld.push([+m[1], +m[2], +m[3], m[4] === undefined ? null : +m[4]]);
const hemExtra = {};
for (const r of hemOld) if (r[3] !== null) hemExtra[r[0]] = r[3];
const hemNew = hemOld.filter(r => r[0] < 346).concat(KEYS.jump.map(j => [j.f, j.hem[0], j.hem[1], hemExtra[j.f] ?? null]));
const hemLines = [];
let hemNoteDone = false;
for (const r of hemNew) {
  if (r[3] !== null && !hemNoteDone) { hemLines.push("  // the big air's lean-away angle a (degrees, T73 PART 10); every other row is 0"); hemNoteDone = true; }
  hemLines.push(r[3] === null ? `  [${r[0]}, ${r[1]}, ${r[2]}],` : `  [${r[0]}, ${r[1]}, ${r[2]}, ${r[3]}],`);
}
hem = hem.replace(hemBlockRe, `$1${hemLines.join("\n")}\n$3`);
writeFileSync(hemPath, hem);
console.log("src/hemtrack.js patched (HEM S10)");