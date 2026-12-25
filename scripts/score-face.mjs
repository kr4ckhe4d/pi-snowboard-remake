// score-face.mjs - replicate the T15p `face` gate offline from a probe-t15p.mjs face dump.
// Usage: node tools/film.mjs eval "$(node scripts/probe-t15p.mjs face)" > /tmp/p-face.json
//        node scripts/score-face.mjs /tmp/p-face.json
// The pass/fail logic is copied verbatim from tools/film.mjs (faceSays + the face rule), so the
// numbers here ARE the check's numbers when the probe's head box / T projection match (they do:
// HEADBOX is byte-identical to MEASURE's head walk). Validate against a full check before trusting.
import { readFileSync } from "node:fs";

const LIMIT = { face: 0.2, faceTilt: 20, faceShare: 0.85 };
const deg = a => `${a > 0 ? "+" : ""}${a}`;

// verbatim faceSays from tools/film.mjs (r = { w, box, at, tilt, front } or "missing")
function faceSays(w, b, q) {
  if (!w || !b || !q || q === "missing") return null;
  if (w === "away") return q.front > 0 ? "shows the face, the original shows the back of the head" : "";
  const x = (q.at[0] - b[0]) / (b[2] - b[0]), y = (q.at[1] - b[1]) / (b[3] - b[1]), say = [],
    side = w[0] < .03 || w[0] > .97, d = w[2] === null ? 0 : ((q.tilt - w[2] + 540) % 360) - 180;
  if (q.front < (side ? -.8 : -.25)) say.push("is turned away");
  else if (Math.abs(x - w[0]) > LIMIT.face || (!side && Math.abs(y - w[1]) > LIMIT.face))
    say.push(`has the T at x${x.toFixed(2)} y${y.toFixed(2)} of the head box instead of x${w[0]} y${w[1]}`);
  if (Math.abs(d) > LIMIT.faceTilt) say.push(`is tilted ${deg(q.tilt)} instead of ${deg(w[2])}`);
  return say.join(" and ");
}

const rows = JSON.parse(readFileSync(process.argv[2], "utf8"));
// the check's denominator: frames with a face key AND a head box (film.mjs line ~471)
const fr = rows.filter(r => r.w && r.box && r.q !== "missing");
const noFace = rows.some(r => r.q === "missing");
const fb = [];
for (const r of fr) { const t = faceSays(r.w, r.box, r.q === "missing" ? null : r); if (t) fb.push([r.f, t, r]); }
const need = (1 - LIMIT.faceShare) * fr.length; // gate: fb.length <= this
const pass = fb.length <= need;
console.log(`face: ${fb.length} of ${fr.length} key frames fail (max allowed ${need.toFixed(2)}; ${pass ? "PASS" : "FAIL"})`);
for (const [f, t, r] of fb) {
  const x = r.at ? ((r.at[0] - r.box[0]) / (r.box[2] - r.box[0])).toFixed(2) : "?";
  const y = r.at ? ((r.at[1] - r.box[1]) / (r.box[3] - r.box[1])).toFixed(2) : "?";
  console.log(`  ${f}  ${t}   [box ${r.box.join(",")} tilt ${r.tilt} front ${r.front}]`);
}
console.log(noFace ? "  (a frame reported the face marker missing!)" : "");