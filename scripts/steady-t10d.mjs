// steady-t10d.mjs: offline replica of the `steady` line of tools/film.mjs check (T10d).
// The board hangs directly under the rider root, and the root only turns about y, so the board's
// world orientation is Ry(rootYaw) * Euler YXZ(boardRoll, boardYaw, boardPitch) - exactly what
// applyShot poses. The length ratio the tool reads is |board col0| / |body col0|, which is
// boardScale / riderScale (the root scale, including the ground trick's k, cancels). Prints the
// same numbers check prints: per-shot turn totals, per-frame turns, fast and odd counts.
// Offline only: reads the shot modules, never reference/. Usage: node scripts/steady-t10d.mjs
import * as THREE from "three";
import { SHOTS, shotOf } from "../src/timeline.js";

// from tools/film.mjs (the gate this replicates)
const LIMIT = { turn: 20, spin: 45, turnShare: 0.97, length: 0.15 };
const TURN = { S01: 90, S02: 90, S03: 90, S04: 300, S05: 90, S06: 220, S07: 350, S08: 180, S09: 100, S10: 700, S11: 90, S12: 270, S13: 90, S14: 100, S15: 270 };
const turned = (a, b) => { const d = i => a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2], x = d(0), y = d(3), z = d(6); return Math.acos(Math.max(-1, Math.min(1, (Math.max(x + y + z, y - x - z) - 1) / 2))) * 57.29578; };
const sorted = a => [...a].sort((x, y) => x - y), pct = (a, p) => { const s = sorted(a); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };

const mods = {};
for (const s of SHOTS) {
  const id = s.id.toLowerCase();
  if (id === "s16" || id === "s17") continue; // the gate only measures f <= 516
  mods[s.id] = (await import(`../src/shots/${id}.js`)).default;
}

const e = new THREE.Euler(), m = new THREE.Matrix4(), rm = new THREE.Matrix4();
const T = [];
for (let f = 0; f <= 516; f++) {
  const mod = mods[shotOf(f).id], r = mod.rider || {};
  const tf = f; // the tracks are keyed in frames; the page uses t * FPS with t = f / FPS
  e.set(r.boardRoll ? r.boardRoll(tf) : 0, r.boardYaw ? r.boardYaw(tf) : 0, r.boardPitch ? r.boardPitch(tf) : 0, "YXZ");
  m.makeRotationFromEuler(e);
  rm.makeRotationY(r.yaw ? r.yaw(tf) : 0);
  m.premultiply(rm);
  const el = m.elements;
  const l = i => Math.hypot(el[i], el[i + 1], el[i + 2]) || 1;
  const bs = r.boardScale ? r.boardScale(tf) : 1, rk = r.riderScale ? r.riderScale(tf) : 1;
  T.push([el[0] / l(0), el[1] / l(0), el[2] / l(0), el[4] / l(4), el[5] / l(4), el[6] / l(4), el[8] / l(8), el[9] / l(8), el[10] / l(8), bs / rk]);
}

const step = T.map((t, f) => (f && shotOf(f).id === shotOf(f - 1).id ? turned(T[f - 1], t) : 0));
const fast = step.map((d, f) => ({ f, d })).filter(q => q.d > (q.f >= 346 && q.f <= 360 ? LIMIT.spin : LIMIT.turn));
const sum = {}; step.forEach((d, f) => { sum[shotOf(f).id] = (sum[shotOf(f).id] || 0) + d; });
const over = Object.entries(TURN).filter(([s, mx]) => sum[s] > mx);
const mid = pct(T.map(t => t[9]), .5);
const odd = T.map((t, f) => ({ f, k: t[9] / mid })).filter(q => Math.abs(Math.log(q.k)) > LIMIT.length);
const perShot = l => Object.entries(l.reduce((o, q) => { (o[shotOf(q.f).id] ??= []).push(q); return o; }, {}));

console.log("totals:  ", over.length ? over.map(([s, mx]) => `${s} ${Math.round(sum[s])} (at most ${mx})`).join(", ") : "all within limits");
console.log("per-shot:", SHOTS.filter(s => s.id in sum).map(s => `${s.id} ${Math.round(sum[s.id])}`).join(" "));
console.log(`fast:     ${fast.length} frames over the per-frame limit (allowance ${Math.floor((1 - LIMIT.turnShare) * T.length)}):`,
  perShot(fast).map(([s, l]) => { const w = l.reduce((a, b) => (b.d > a.d ? b : a)); return `${s} up to ${Math.round(w.d)} at ${w.f}`; }).join(", ") || "none");
console.log(`odd len:  ${odd.length} frames (allowance ${Math.floor((1 - LIMIT.turnShare) * T.length)}), median ratio ${mid.toFixed(3)}:`,
  perShot(odd).map(([s, l]) => { const w = l.reduce((a, b) => (Math.abs(Math.log(b.k)) > Math.abs(Math.log(a.k)) ? b : a)); return `${s} x${w.k.toFixed(2)} at ${w.f} (${l.length} frames)`; }).join(", ") || "none");
const worst = [...step.map((d, f) => ({ f, d }))].sort((a, b) => b.d - a.d).slice(0, 8);
console.log("worst frames:", worst.map(q => `${q.f} ${Math.round(q.d)}`).join(", "));
// per-frame profile of one shot, for the calmest-chain work: node scripts/steady-t10d.mjs S10
if (process.argv[2]) {
  const want = process.argv[2].toUpperCase();
  const s = SHOTS.find(x => x.id === want);
  console.log(`\nframe-by-frame ${want} (${s.from}-${s.to}):`);
  for (let f = s.from; f <= s.to; f++) {
    if (f > 516) break;
    const t = T[f];
    const th = Math.atan2(-t[2], t[0]) * 57.29578; // world yaw of the board's long axis (x)
    console.log(`  f${f}  turn ${step[f].toFixed(1).padStart(6)}  yaw ${th.toFixed(0).padStart(5)}  ratio ${t[9].toFixed(3)}`);
  }
}