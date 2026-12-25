#!/usr/bin/env node
// T15v lean solve: for every key frame with `see` in keys.json, turn the board about its own
// length (its local x) until the deck is seen at the original's angle, but never more than 35
// degrees off the snow (EDGE_MAX; the ground gate refuses more than 40). The turn is a rotation
// about the board's own long axis, so its direction (slope), its place and its length do not
// change.
//
// Phase 1 (default) measures inside the real page through tools/film.mjs eval: per frame the
// board's world quaternion, the flip flag (unifyRider's half turn) and the gate's own see/edge
// numbers; solves the two equal turn angles (cos(d - phi0) = sin(see)/R), scans for a feasible
// turn when neither exact angle stays within EDGE_MAX, and picks per shot the chain of branches
// whose runs are calmest (greedy, shortest arc). Writes out/solve-lean.json.
// Phase 2 (--type) rebuilds the boardRoll/boardYaw/boardPitch tracks of every affected shot:
// the turn runs linearly about the board's length between the see frames, ramped in from zero
// outside the see range (a shot that starts or ends inside its see range keeps its old values
// beyond the last see frame); the new local quaternion is decomposed in YXZ (the board's order)
// and of the two equal angle sets the one nearer the frame before is taken; boardYaw gets
// bodyTurn added back (applyShot subtracts it).
//
// Usage: node scripts/solve-lean.mjs [--type]
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEYS = JSON.parse(readFileSync(join(ROOT, "reference/keys.json"), "utf8"));
const seeFrames = Object.keys(KEYS.keys).map(Number).filter(f => KEYS.keys[f].see !== undefined).sort((a, b) => a - b);
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const EDGE_MAX = 35; // degrees off the snow, the task's cap
const wrap = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
const arc = (a, b) => wrap(b - a); // the short way from a to b
const shotOf = f => (KEYS.shots.find(s => f >= s.from && f <= s.to) || {}).id;

// ---- phase 1: measure + solve -------------------------------------------------------------
if (!process.argv.includes("--type")) {
  const page = `(async () => {
    const F = window.__film, board = F.objects.board, root = board.parent;
    const FR = ${JSON.stringify(seeFrames.map(f => [f, KEYS.keys[f].see]))};
    const out = [];
    board.updateWorldMatrix(true, false);
    const inv = board.matrixWorld.clone().invert(), v = board.position.clone();
    let X = 0, Z = 0;
    board.traverse(m => { const p = m.isMesh && m.visible && m.geometry?.attributes.position; if (!p) return;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); X = Math.max(X, Math.abs(v.x)); Z = Math.max(Z, Math.abs(v.z)); } });
    for (const [f, target] of FR) {
      await F.seek(f / 30, { samples: 1 });
      board.updateWorldMatrix(true, false);
      const m = board.matrixWorld.elements, c = F.camera.position;
      const cx = c.x - m[12], cy = c.y - m[13], cz = c.z - m[14], cl = Math.hypot(cx, cy, cz) || 1e-9;
      const ul = Math.hypot(m[4], m[5], m[6]) || 1e-9, wl = Math.hypot(m[8], m[9], m[10]) || 1e-9;
      const A = (m[4] * cx + m[5] * cy + m[6] * cz) / (ul * cl);
      const B = (m[8] * cx + m[9] * cy + m[10] * cz) / (wl * cl);
      const see = Math.asin(Math.max(-1, Math.min(1, A))) * ${R2D};
      const edge = Math.asin(Math.min(1, Math.abs(m[9]) / wl)) * ${R2D};
      const q = new (board.quaternion.constructor)();
      board.matrixWorld.decompose(v, q, new (v.constructor)());
      out.push({ f, target, A, B, uY: +(m[5] / ul).toFixed(6), wY: +(m[9] / wl).toFixed(6), see: +see.toFixed(2), edge: +edge.toFixed(2), flip: !!root.userData.flip,
        qw: [+q.x.toFixed(6), +q.y.toFixed(6), +q.z.toFixed(6), +q.w.toFixed(6)] });
    }
    return { extents: [+X.toFixed(3), +Z.toFixed(3)], frames: out };
  })()`;
  writeFileSync(join(ROOT, "out/solve-lean-page.js"), page);
  let txt;
  try {
    txt = execFileSync("node", [join(ROOT, "tools/film.mjs"), "eval", page], { cwd: ROOT, encoding: "utf8", maxBuffer: 128e6, stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    txt = e.stdout || "";
    if (!txt.trim()) { console.error(e.stderr || e.message); process.exit(1); }
  }
  let meas;
  try { meas = JSON.parse(txt); } catch { console.error("eval did not answer JSON:\n" + txt.slice(0, 3000)); process.exit(1); }
  console.log(`board-space extents X ${meas.extents[0]} Z ${meas.extents[1]} (long axis ${meas.extents[0] > meas.extents[1] ? "x" : "z"})`);
  if (meas.extents[0] <= meas.extents[1]) { console.error("the board's long axis is not local x - the solver assumes it"); process.exit(1); }

  const seeOf = (r, d) => Math.asin(Math.max(-1, Math.min(1, Math.cos(d) * r.A + Math.sin(d) * r.B))) * R2D;
  const edgeOf = (r, d) => Math.asin(Math.min(1, Math.abs(Math.cos(d) * r.wY - Math.sin(d) * r.uY))) * R2D;
  const rows = [];
  for (const r of meas.frames) {
    const st = Math.sin(r.target * D2R), R = Math.hypot(r.A, r.B);
    const cand = [];
    if (Math.abs(st) <= R) {
      const alpha = Math.acos(Math.min(1, Math.max(-1, st / R))), phi0 = Math.atan2(r.B, r.A);
      for (const d of [wrap(phi0 - alpha), wrap(phi0 + alpha)]) cand.push({ d, seeNew: seeOf(r, d), edgeNew: edgeOf(r, d), feas: Math.abs(edgeOf(r, d)) <= EDGE_MAX });
    }
    let feas = cand.filter(c => c.feas);
    if (!feas.length) {
      // neither exact angle stays within EDGE_MAX: scan for the feasible turn nearest the target
      let best = null;
      for (let dd = -180; dd < 180; dd += 0.25) {
        const d = dd * D2R, en = edgeOf(r, d);
        if (Math.abs(en) > EDGE_MAX) continue;
        const err = Math.abs(seeOf(r, d) - r.target);
        if (!best || err < best.err - 1e-9 || (Math.abs(err - best.err) < 1e-9 && Math.abs(d) < Math.abs(best.d))) best = { d, seeNew: seeOf(r, d), edgeNew: en, feas: true, err };
      }
      if (best) { feas = [best]; cand.push({ ...best, feas: false, scanned: true }); }
    }
    rows.push({ ...r, R: +R.toFixed(3), cand, chosen: null });
  }
  // per shot: chain the branches, greedy from the first see frame (feasible, calmest edge,
  // then the smallest turn), each next one the feasible branch nearest the previous by the short arc
  for (const s of KEYS.shots) {
    const mine = rows.filter(r => r.f >= s.from && r.f <= s.to);
    let prev = null;
    for (const r of mine) {
      const feas = r.cand.filter(c => c.feas);
      let pick;
      if (!feas.length) pick = r.cand.slice().sort((a, b) => Math.abs(a.seeNew - r.target) - Math.abs(b.seeNew - r.target))[0];
      else if (prev === null) pick = feas.slice().sort((a, b) => Math.abs(a.edgeNew) - Math.abs(b.edgeNew) || Math.abs(a.d) - Math.abs(b.d))[0];
      else pick = feas.slice().sort((a, b) => Math.abs(arc(prev, a.d)) - Math.abs(arc(prev, b.d)))[0];
      r.chosen = pick; prev = pick.d;
    }
  }
  writeFileSync(join(ROOT, "out/solve-lean.json"), JSON.stringify(rows, null, 1));
  console.log(`solved ${rows.length} frames -> out/solve-lean.json`);
  let misses = 0;
  for (const r of rows) {
    const c = r.chosen, err = Math.abs(c.seeNew - r.target);
    if (err > 15) misses++;
    console.log(`f${String(r.f).padStart(3)} ${shotOf(r.f)} see ${String(r.see).padStart(6)} -> ${String(r.target).padStart(3)}  pick d ${String((c.d * R2D).toFixed(1)).padStart(7)}  see ${String(c.seeNew.toFixed(1)).padStart(6)} (err ${err.toFixed(1)})  edge ${String(c.edgeNew.toFixed(1)).padStart(5)}  flip ${r.flip ? "Y" : "n"}${c.scanned ? "  scanned" : ""}${c.feas ? "" : "  INFEASIBLE"}`);
  }
  console.log(`predicted lean misses (err > 15): ${misses} of ${rows.length} (at most 8 may miss)`);
  process.exit(0);
}

// ---- phase 2: type -------------------------------------------------------------------------
const rows = JSON.parse(readFileSync(join(ROOT, "out/solve-lean.json"), "utf8"));
const byFrame = new Map(rows.map(r => [r.f, r]));
const { track } = await import(join(ROOT, "src/timeline.js"));

// quaternion helpers (the page's THREE is not importable from Node; the math is small)
const qMul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const qFromAxis = (axis, ang) => [axis[0] * Math.sin(ang / 2), axis[1] * Math.sin(ang / 2), axis[2] * Math.sin(ang / 2), Math.cos(ang / 2)];
const qConj = q => [-q[0], -q[1], -q[2], q[3]];
const qNorm = q => { const l = Math.hypot(...q) || 1; return q.map(v => v / l); };
// Euler YXZ (matrix = Ry(y) Rx(x) Rz(z)), both equal sets
const eulYXZ = m => {
  // m is row-major [r0c0..r2c2]; R = Ry Rx Rz:
  // r12 = -sin(x); r02 = sin(y)cos(x); r22 = cos(y)cos(x); r10 = sin(z)cos(x); r11 = cos(z)cos(x)
  const x1 = Math.asin(Math.max(-1, Math.min(1, -m[1][2])));
  const y1 = Math.atan2(m[0][2], m[2][2]), z1 = Math.atan2(m[1][0], m[1][1]);
  const wrapA = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  return [{ x: wrapA(x1), y: wrapA(y1), z: wrapA(z1) }, { x: wrapA(Math.PI - x1), y: wrapA(y1 + Math.PI), z: wrapA(z1 + Math.PI) }];
};
const qToMat = q => {
  const [x, y, z, w] = q;
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
    [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
    [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
  ];
};

const A_FLIP = qFromAxis([0, 1, 0], Math.PI); // the board's own upright: unifyRider's half turn
const chanQuat = (roll, yawLocal, pitch) => qMul(qMul(qFromAxis([0, 1, 0], yawLocal), qFromAxis([1, 0, 0], roll)), qFromAxis([0, 0, 1], pitch));

let typed = 0;
for (const s of KEYS.shots) {
  const file = join(ROOT, "src/shots", s.id.toLowerCase() + ".js");
  let src = readFileSync(file, "utf8");
  const mod = (await import("file://" + file)).default;
  const r = mod.rider || {};
  if (typeof r.boardRoll !== "function") continue; // S01/S16/S17: no roll channel, no see frames
  const mine = rows.filter(x => x.f >= s.from && x.f <= s.to);
  if (!mine.length) continue;
  const f0 = mine[0].f, f1 = mine[mine.length - 1].f;
  // the turn eps(f) about the board's length: linear between the see frames (shortest arc),
  // ramped in from zero over the frames before the first / after the last see frame; the sign
  // follows the flip (the flip mirrors the board's x, so a flip frame turns -d in the channels)
  const epsAt = f => {
    if (f >= f0 && f <= f1) {
      const i = mine.findIndex(x => x.f === f);
      if (i >= 0) return mine[i].chosen.d * (mine[i].flip ? -1 : 1);
      let a = 0, b = 0;
      for (let k = 0; k < mine.length; k++) { if (mine[k].f <= f) a = k; if (mine[k].f >= f && !b) b = k; }
      if (a === b) return 0;
      const da = mine[a].chosen.d * (mine[a].flip ? -1 : 1), db = mine[b].chosen.d * (mine[b].flip ? -1 : 1);
      return da + arc(da, db) * (f - mine[a].f) / (mine[b].f - mine[a].f);
    }
    // outside the see range: ramp linearly from the old roll (eps 0) to the first / last turn
    if (f < f0) { const d = mine[0].chosen.d * (mine[0].flip ? -1 : 1); return f >= s.from ? d * (f - (s.from - 1)) / (f0 - (s.from - 1)) : 0; }
    const d = mine[mine.length - 1].chosen.d * (mine[mine.length - 1].flip ? -1 : 1);
    return f <= s.to ? d * (s.to + 1 - f) / (s.to + 1 - f1) : 0;
  };
  const rollK = [], yawK = [], pitchK = [];
  let prev = null;
  for (let f = s.from; f <= s.to; f++) {
    const bt = typeof r.bodyTurn === "function" ? r.bodyTurn(f) : 0;
    const oldRoll = r.boardRoll(f), oldYaw = r.boardYaw(f) - bt, oldPitch = r.boardPitch ? r.boardPitch(f) : 0;
    const eps = epsAt(f);
    let roll = oldRoll, yaw = oldYaw, pitch = oldPitch;
    if (Math.abs(eps) > 1e-4) {
      const qn = qNorm(qMul(chanQuat(oldRoll, oldYaw, oldPitch), qFromAxis([1, 0, 0], eps)));
      const [e1, e2] = eulYXZ(qToMat(qn));
      let pick = e1;
      if (prev) {
        const cost = e => Math.abs(arc(prev[0], e.x)) + Math.abs(arc(prev[1], e.y)) + Math.abs(arc(prev[2], e.z));
        if (cost(e2) < cost(e1)) pick = e2;
      }
      roll = pick.x; yaw = pick.y; pitch = pick.z;
    }
    prev = [roll, yaw, pitch];
    rollK.push([f, +roll.toFixed(4)]);
    yawK.push([f, +(yaw + bt).toFixed(4)]);
    pitchK.push([f, +pitch.toFixed(4)]);
  }
  const fmt = (name, keys) => `${name}: track(${JSON.stringify(keys.map(([f, v]) => [f, v]).map(a => "[" + a[0] + ", " + a[1] + "]")).join(", ")})`;
  // replace the three channel tracks in the file (they are single-line arrays)
  for (const [name, keys] of [["boardRoll", rollK], ["boardYaw", yawK], ["boardPitch", pitchK]]) {
    const re = new RegExp("(\\n\\s*)" + name + ": track\\(\\[", "m");
    const m = src.match(re);
    if (!m) { console.error(`${s.id}: no ${name} track found`); process.exit(1); }
    // find the matching close: the track ends with "])),\n" - take from the match to the first "\n" followed by a keyword or "},"
    const start = m.index + m[0].length;
    let depth = 1, i = start;
    while (depth > 0 && i < src.length) { if (src[i] === "[") depth++; else if (src[i] === "]") depth--; i++; }
    // i is just past the matching "]"; the track(...) close follows
    while (src[i] !== ")") i++;
    const end = i + 1;
    src = src.slice(0, start) + keys.map(([f, v]) => `[${f}, ${v}]`).join(", ") + src.slice(end);
  }
  writeFileSync(file, src);
  typed++;
  console.log(`${s.id}: typed ${rollK.length} frames (see ${f0}-${f1}, shot ${s.from}-${s.to})`);
}
console.log(`typed ${typed} shots`);