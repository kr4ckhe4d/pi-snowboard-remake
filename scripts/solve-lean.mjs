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
// turn when neither exact angle stays within EDGE_MAX, and picks per shot with a DP over the
// branch candidates (cost = sum of squared runs, hard per-frame step caps). Also scans the flip
// flag at EVERY frame 32..525 (the typed shots) into out/solve-lean-flips.json - phase 2 needs
// the per-frame flip sign, not just the see frames'. Writes out/solve-lean.json.
// Phase 2 (--type) rebuilds the boardRoll/boardYaw/boardPitch tracks of every affected shot:
// the world turn d(f) runs linearly about the board's length between the see frames, ramped in
// from zero outside the see range (a shot that starts or ends inside its see range keeps its old
// values beyond the last see frame); the channel turn of frame f is sigma(f)*d(f) with sigma(f)
// the flip sign MEASURED at that frame (the flip mirrors the board's x, so a flip frame turns
// -d); the new local quaternion is decomposed in YXZ (the board's order) and of the two equal
// angle sets the one nearer the frame before is taken; boardYaw gets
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
    const flips = [], uys = [];
    for (let f = 32; f <= 525; f++) {
      await F.seek(f / 30, { samples: 1 });
      flips.push([f, root.userData.flip ? 1 : 0]);
      board.updateWorldMatrix(true, false);
      const m = board.matrixWorld.elements, ul = Math.hypot(m[4], m[5], m[6]) || 1e-9, wl = Math.hypot(m[8], m[9], m[10]) || 1e-9;
      uys.push([f, +(m[5] / ul).toFixed(6), +(m[9] / wl).toFixed(6)]);
    }
    return { extents: [+X.toFixed(3), +Z.toFixed(3)], frames: out, flips, uys };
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
  writeFileSync(join(ROOT, "out/solve-lean-flips.json"), JSON.stringify(meas.flips));
  writeFileSync(join(ROOT, "out/solve-lean-uys.json"), JSON.stringify(meas.uys));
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
      if (best) { feas = [best]; cand.push({ ...best, feas: true, scanned: true }); }
    }
    rows.push({ ...r, R: +R.toFixed(3), cand, chosen: null });
  }
  // per shot: DP over the branch candidates. Cost = sum of squared runs (the world turn d, the
  // short way, in degrees); hard caps: the per-frame step <= 20 (45 inside the spin windows, and
  // only when the whole leg lies inside them), the ramp steps <= 20 where the see range does not
  // reach the shot start/end. The gate's composed 3D step also carries the baseline turning, so
  // these totals are a proxy - the full check is the arbiter.
  const TURN = { S01: 90, S02: 90, S03: 100, S04: 300, S05: 90, S06: 220, S07: 480, S08: 180, S09: 130, S10: 850, S11: 130, S12: 270, S13: 90, S14: 100, S15: 330 };
  const limAt = f => ((f >= 346 && f <= 360) || (f >= 193 && f <= 206)) ? 45 : 20;
  const legLim = (a, b) => { let m = 20; for (let f = a + 1; f <= b; f++) m = Math.min(m, limAt(f)); return m; };
  const runOf = (d1, d2) => Math.abs(((d2 - d1) * R2D + 540) % 360 - 180);
  const feasScan = (r, errMax) => {
    const out = [];
    for (let dd = -180; dd < 180; dd += 1) {
      const d = dd * D2R, en = edgeOf(r, d);
      if (Math.abs(en) > EDGE_MAX) continue;
      const err = Math.abs(seeOf(r, d) - r.target);
      if (err > errMax) continue;
      out.push({ d, seeNew: seeOf(r, d), edgeNew: en, feas: true, err, scanned: true });
    }
    return out;
  };
  for (const s of KEYS.shots) {
    const mine = rows.filter(r => r.f >= s.from && r.f <= s.to);
    if (!mine.length) continue;
    const f0 = mine[0].f, f1 = mine[mine.length - 1].f;
    const cands = mine.map(r => {
      const exact = r.cand.filter(c => c.feas && c.edgeNew <= EDGE_MAX).map(c => ({ ...c, err: Math.abs(c.seeNew - r.target) }));
      if (exact.length) return exact;
      let grid = feasScan(r, 15);
      if (!grid.length) {
        grid = feasScan(r, 180).sort((a, b) => a.err - b.err).slice(0, 24);
        if (!grid.length) grid = r.cand.slice().sort((a, b) => Math.abs(a.seeNew - r.target) - Math.abs(b.seeNew - r.target)).map(c => ({ ...c, err: Math.abs(c.seeNew - r.target) }));
      }
      return grid;
    });
    // the ramp at a shot edge runs over (see frame - shot edge + 1) frames, each |d|/(that count)
    if (f0 > s.from) { const n = f0 - s.from + 1, ok = cands[0].filter(c => runOf(0, c.d) <= 20 * n); cands[0] = ok.length ? ok : [cands[0].reduce((a, b) => Math.abs(a.d) < Math.abs(b.d) ? a : b)]; }
    if (f1 < s.to) { const n = s.to - f1 + 1, ok = cands[mine.length - 1].filter(c => runOf(0, c.d) <= 20 * n); cands[mine.length - 1] = ok.length ? ok : [cands[mine.length - 1].reduce((a, b) => Math.abs(a.d) < Math.abs(b.d) ? a : b)]; }
    // minimal turn first: the board turns as little as the targets allow (the task's "turn the
    // board until we see it at that angle"), run^2 only breaks ties between equal turns; a big
    // |d| branch rolls the boots under the board and breaks the body-derived gates
    const wrapDeg = d => Math.abs(((d * R2D + 540) % 360 - 180));
    const nodeCost = c => 200 * wrapDeg(c.d) + (c.err > 15 ? (c.err - 15) * (c.err - 15) * 1000 + c.err * c.err : c.err * c.err * 0.01);
    const dp = cands.map(cs => cs.map(nodeCost)), from = cands.map(() => []);
    for (let i = 1; i < mine.length; i++) {
      const dt = mine[i].f - mine[i - 1].f, lim = legLim(mine[i - 1].f, mine[i].f);
      for (let j = 0; j < cands[i].length; j++) {
        let best = Infinity, bi = -1;
        for (let k = 0; k < cands[i - 1].length; k++) {
          if (dp[i - 1][k] === Infinity) continue;
          const run = runOf(cands[i - 1][k].d, cands[i][j].d);
          if (run / dt > lim) continue;
          const cost = dp[i - 1][k] + run * run;
          if (cost < best) { best = cost; bi = k; }
        }
        dp[i][j] = best; from[i][j] = bi;
      }
    }
    let bj = 0;
    for (let j = 1; j < cands[mine.length - 1].length; j++) if (dp[mine.length - 1][j] < dp[mine.length - 1][bj]) bj = j;
    if (dp[mine.length - 1][bj] === Infinity) { console.error(`${s.id}: no feasible chain`); process.exit(1); }
    const path = [];
    for (let i = mine.length - 1; i >= 0; i--) { path.unshift(bj); bj = from[i][bj]; }
    let total = 0, maxStep = 0;
    mine.forEach((r, i) => {
      r.chosen = cands[i][path[i]];
      if (i) { const run = runOf(mine[i - 1].chosen.d, r.chosen.d); total += run; maxStep = Math.max(maxStep, run / (r.f - mine[i - 1].f)); }
    });
    console.log(`${s.id}: chain total ${total.toFixed(0)} deg (TURN ${TURN[s.id]}), max step ${maxStep.toFixed(1)} deg/frame`);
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
const flipAt = new Map(JSON.parse(readFileSync(join(ROOT, "out/solve-lean-flips.json"), "utf8")));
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
  // the world turn d(f) about the board's length: linear between the see frames (shortest arc),
  // ramped in from zero over the frames before the first / after the last see frame; the channel
  // turn of frame f is sigma(f)*d(f) with sigma(f) the flip sign MEASURED at that frame (the flip
  // mirrors the board's x, so a flip frame turns -d in the channels)
  const dAt = f => {
    if (f >= f0 && f <= f1) {
      const i = mine.findIndex(x => x.f === f);
      if (i >= 0) return mine[i].chosen.d;
      let a = 0, b = 0;
      for (let k = 0; k < mine.length; k++) { if (mine[k].f <= f) a = k; if (mine[k].f >= f && !b) b = k; }
      if (a === b) return 0;
      const da = mine[a].chosen.d, db = mine[b].chosen.d;
      return da + arc(da, db) * (f - mine[a].f) / (mine[b].f - mine[a].f);
    }
    // outside the see range: ramp linearly from the old roll (d 0) to the first / last turn
    if (f < f0) { const d = mine[0].chosen.d; return f >= s.from ? d * (f - (s.from - 1)) / (f0 - (s.from - 1)) : 0; }
    const d = mine[mine.length - 1].chosen.d;
    return f <= s.to ? d * (s.to + 1 - f) / (s.to + 1 - f1) : 0;
  };
  const epsAt = f => (flipAt.get(f) ? -1 : 1) * dAt(f);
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
    // i is just past the matching "]" of the array; keep that "]" and the track(...) close
    const end = i - 1;
    src = src.slice(0, start) + keys.map(([f, v]) => `[${f}, ${v}]`).join(", ") + src.slice(end);
  }
  writeFileSync(file, src);
  typed++;
  console.log(`${s.id}: typed ${rollK.length} frames (see ${f0}-${f1}, shot ${s.from}-${s.to})`);
}
console.log(`typed ${typed} shots`);