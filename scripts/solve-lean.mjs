#!/usr/bin/env node
// T15v lean solve: for every key frame with `see` in keys.json, turn the board about its own
// length (its local x) until the deck is seen at the original's angle, but never more than EDGE
// degrees off the snow (the gate's edge = asin(|col2.y|); ground refuses > 40) and by no more
// than CAP degrees at a time - the body gates break past ~45-50 deg of roll (run1: S04's 65 deg
// broke legs 94-119). Between the key frames of a shot the turn runs linearly (shortest arc);
// at the shot edges it ramps in from zero (the old roll).
//
// Phase 1 (default) measures inside the real page through tools/film.mjs eval: per see frame the
// board's world quaternion, the flip flag and the gate's own see/edge numbers; then scans the
// flip flag AND the board's nine normalised world columns at EVERY frame 32..525 (the typed
// shots) - out/solve-lean-flips.json and out/solve-lean-cols.json. The columns make the solve
// fully offline: the typed board's rendered orientation at frame f is the baseline columns
// mixed by Rx(d(f)) (the flip post-multiplies the local quaternion and see/edge/turned() are
// flip-invariant, so the flip state never enters the prediction), and the gate's turned() step
// between two frames is computed from the mixed columns exactly as the tool computes it.
// Phase 1b (--solve-only) re-solves offline from the saved measurements (no page seeks).
// Phase 2 (--type) rebuilds the boardRoll/boardYaw/boardPitch tracks of every affected shot:
// the channel turn of frame f is sigma(f)*d(f) with sigma(f) the flip sign MEASURED at that
// frame (the flip mirrors the board's x, so a flip frame turns -d in the channels); the new
// local quaternion is decomposed in YXZ (the board's order) and of the two equal angle sets the
// one nearer the frame before is taken; boardYaw gets bodyTurn added back (applyShot subtracts
// it).
//
// The per-shot DP picks the chain of branch candidates that turns least while, at EVERY frame
// along the interpolated path and the shot-edge ramps:
//   - edge <= EDGE (the gate's number, from the baseline columns),
//   - the raw turn between see frames runs <= 20 deg/frame (45 in the two jump windows),
//   - the per-shot composed total stays within the gate's TURN budget.
// The COMPOSED 3D turning step (baseline orientation composed with the new roll - computed
// offline from the per-frame baseline columns, exactly as the gate's turned() does) is tracked
// per candidate pair: a step over the limit is a "fast" frame (the gate allows 15 of 517) and
// costs 500 in the DP, which carries the fast count as a second state. Flip boundaries are the
// hot spots: turned() reads a pure flip as 0 deg, so a roll crossing one adds |d(f-1) + d(f)| -
// the DP keeps d near zero (or antisymmetric) at the boundaries it can.
// Rungs relax EDGE 35->40, CAP 45->30->180, and the fast budget 8->15 until the shot has a
// chain inside TURN; a frame with no candidate at all keeps its old roll (d = 0, a lean miss).
//
// Usage: node scripts/solve-lean.mjs [--solve-only] [--type]
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEYS = JSON.parse(readFileSync(join(ROOT, "reference/keys.json"), "utf8"));
const seeFrames = Object.keys(KEYS.keys).map(Number).filter(f => KEYS.keys[f].see !== undefined).sort((a, b) => a - b);
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const wrap = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
const arc = (a, b) => wrap(b - a); // the short way from a to b
const wrapDeg = d => Math.abs(((d * R2D + 540) % 360 - 180)); // |d| in degrees, 0..180
const shotOf = f => (KEYS.shots.find(s => f >= s.from && f <= s.to) || {}).id;
// the gate's TURN budgets and per-frame step limits (tools/film.mjs: turn 20, spin 45 in the
// two jump windows, turnShare 0.97 -> at most 15 fast frames of 517)
const TURN = { S01: 90, S02: 90, S03: 100, S04: 300, S05: 90, S06: 220, S07: 480, S08: 180, S09: 130, S10: 850, S11: 130, S12: 270, S13: 90, S14: 100, S15: 330 };
const stepLim = f => ((f >= 346 && f <= 360) || (f >= 193 && f <= 206)) ? 45 : 20;
// the gate's turned() on 9-number normalised-column lists, verbatim (tools/film.mjs line 293)
const turned = (a, b) => { const d = i => a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2], x = d(0), y = d(3), z = d(6); return Math.acos(Math.max(-1, Math.min(1, (Math.max(x + y + z, y - x - z) - 1) / 2))) * 57.29578; };
// the baseline board columns (c0 long axis, c1 deck normal, c2 toe; unit) mixed by a roll d about
// the long axis: col1' = cos d col1 + sin d col2, col2' = -sin d col1 + cos d col2
const mix = (c, d) => { const cd = Math.cos(d), sd = Math.sin(d); return [c[0], c[1], c[2], cd * c[3] + sd * c[6], cd * c[4] + sd * c[7], cd * c[5] + sd * c[8], cd * c[6] - sd * c[3], cd * c[7] - sd * c[4], cd * c[8] - sd * c[5]]; };

// ---- phase 1: measure -----------------------------------------------------------------------
if (!process.argv.includes("--type")) {
  let meas;
  if (process.argv.includes("--solve-only")) {
    const rows = JSON.parse(readFileSync(join(ROOT, "out/solve-lean.json"), "utf8"));
    meas = { frames: rows.map(r => ({ f: r.f, target: r.target, A: r.A, B: r.B, uY: r.uY, wY: r.wY, see: r.see, edge: r.edge, flip: r.flip, qw: r.qw })) };
    meas.flips = JSON.parse(readFileSync(join(ROOT, "out/solve-lean-flips.json"), "utf8"));
    meas.cols = JSON.parse(readFileSync(join(ROOT, "out/solve-lean-cols.json"), "utf8"));
  } else {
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
    const flips = [], cols = [];
    for (let f = 32; f <= 525; f++) {
      await F.seek(f / 30, { samples: 1 });
      flips.push([f, root.userData.flip ? 1 : 0]);
      board.updateWorldMatrix(true, false);
      const m = board.matrixWorld.elements, u = i => { const l = Math.hypot(m[i], m[i + 1], m[i + 2]) || 1e-9; return [m[i] / l, m[i + 1] / l, m[i + 2] / l]; };
      const c0 = u(0), c1 = u(4), c2 = u(8);
      cols.push([f, ...c0.map(x => +x.toFixed(6)), ...c1.map(x => +x.toFixed(6)), ...c2.map(x => +x.toFixed(6))]);
    }
    return { extents: [+X.toFixed(3), +Z.toFixed(3)], frames: out, flips, cols };
  })()`;
    writeFileSync(join(ROOT, "out/solve-lean-page.js"), page);
    let txt;
    try {
      txt = execFileSync("node", [join(ROOT, "tools/film.mjs"), "eval", page], { cwd: ROOT, encoding: "utf8", maxBuffer: 128e6, stdio: ["ignore", "pipe", "pipe"] });
    } catch (e) {
      txt = e.stdout || "";
      if (!txt.trim()) { console.error(e.stderr || e.message); process.exit(1); }
    }
    try { meas = JSON.parse(txt); } catch { console.error("eval did not answer JSON:\n" + txt.slice(0, 3000)); process.exit(1); }
    writeFileSync(join(ROOT, "out/solve-lean-flips.json"), JSON.stringify(meas.flips));
    writeFileSync(join(ROOT, "out/solve-lean-cols.json"), JSON.stringify(meas.cols));
  }
  console.log(`board-space extents X ${meas.extents ? meas.extents[0] : "?"} Z ${meas.extents ? meas.extents[1] : "?"} (long axis ${!meas.extents || meas.extents[0] > meas.extents[1] ? "x" : "z"})`);
  if (meas.extents && meas.extents[0] <= meas.extents[1]) { console.error("the board's long axis is not local x - the solver assumes it"); process.exit(1); }

  // ---- the offline solve --------------------------------------------------------------------
  const cols = new Map(meas.cols.map(c => [c[0], c.slice(1)]));
  const rows = meas.frames.map(r => ({ ...r, cand: [], chosen: null }));
  const seeOf = (r, d) => Math.asin(Math.max(-1, Math.min(1, Math.cos(d) * r.A + Math.sin(d) * r.B))) * R2D;
  const edgeOf = (r, d) => Math.asin(Math.min(1, Math.abs(Math.cos(d) * r.wY - Math.sin(d) * r.uY))) * R2D;
  const edgeAt = (f, d) => { const c = cols.get(f); return Math.asin(Math.min(1, Math.abs(Math.cos(d) * c[7] - Math.sin(d) * c[4]))) * R2D; };
  const RUNGS = [
    { EDGE: 35, CAP: 45, fastMax: 8 },
    { EDGE: 40, CAP: 45, fastMax: 8 },
    { EDGE: 40, CAP: 45, fastMax: 15 },
    { EDGE: 40, CAP: 30, fastMax: 15 },
    { EDGE: 40, CAP: 180, fastMax: 15 },
    // last resorts: no edge constraint (the ground gate allows 7 misses of 242, so a few frames
    // may stay over) - the lean/steady gates matter more than a perfect edge profile
    { EDGE: 180, CAP: 45, fastMax: 15 },
    { EDGE: 180, CAP: 180, fastMax: 15 },
  ];
  const nodeCost = c => 200 * wrapDeg(c.d) + (c.err > 15 ? (c.err - 15) * (c.err - 15) * 1000 + c.err * c.err : c.err * c.err * 0.01);

  function genCands(r, EDGE, CAP) {
    const st = Math.sin(r.target * D2R), R = Math.hypot(r.A, r.B);
    const out = [];
    if (Math.abs(st) <= R) {
      const alpha = Math.acos(Math.min(1, Math.max(-1, st / R))), phi0 = Math.atan2(r.B, r.A);
      for (const d of [wrap(phi0 - alpha), wrap(phi0 + alpha)]) {
        if (wrapDeg(d) > CAP) continue;
        const en = edgeOf(r, d);
        if (en > EDGE) continue;
        out.push({ d, seeNew: seeOf(r, d), edgeNew: en, err: Math.abs(seeOf(r, d) - r.target) });
      }
    }
    // the scan grid joins the exact branches (it does not replace them): a smaller roll with
    // err <= 15 can be a better chain (smaller composed steps at the flip boundaries, less
    // total turning) and the DP's minimal-turn cost makes that trade itself
    const grid = [];
    for (let dd = -Math.round(CAP); dd <= Math.round(CAP); dd += 1) {
      const d = dd * D2R, en = edgeOf(r, d);
      if (en > EDGE) continue;
      grid.push({ d, seeNew: seeOf(r, d), edgeNew: en, err: Math.abs(seeOf(r, d) - r.target), scanned: true });
    }
    if (grid.length) {
      const ok = grid.filter(c => c.err <= 12);
      const pick = ok.length ? ok : grid.sort((a, b) => a.err - b.err || Math.abs(a.d) - Math.abs(b.d)).slice(0, 24);
      for (const c of pick) if (!out.some(o => Math.abs(arc(o.d, c.d)) < 1e-6)) out.push(c);
    }
    if (out.length) return out;
    // nothing inside EDGE and CAP hits the target: keep the old roll (a lean miss)
    return [{ d: 0, seeNew: r.see, edgeNew: r.edge, err: Math.abs(r.see - r.target), hold: true }];
  }

  // the composed metrics of one shot's full d path (ramps + legs), in the gate's own terms
  function pathMetrics(s, mine, chosen) {
    const f0 = mine[0].f, f1 = mine[mine.length - 1].f;
    let total = 0, fast = 0, maxStep = 0, prev = null;
    const edges = new Map(), fastAt = [];
    for (let f = s.from; f <= s.to; f++) {
      let d;
      if (f >= f0 && f <= f1) {
        const i = mine.findIndex(x => x.f === f);
        if (i >= 0) d = chosen[i].d;
        else {
          let a = 0, b = 0;
          for (let k = 0; k < mine.length; k++) { if (mine[k].f <= f) a = k; if (mine[k].f >= f && !b) b = k; }
          d = chosen[a].d + arc(chosen[a].d, chosen[b].d) * (f - mine[a].f) / (mine[b].f - mine[a].f);
        }
      } else if (f < f0) d = chosen[0].d * (f - (s.from - 1)) / (f0 - (s.from - 1));
      else d = chosen[chosen.length - 1].d * (s.to + 1 - f) / (s.to + 1 - f1);
      const c = mix(cols.get(f), d);
      edges.set(f, Math.asin(Math.min(1, Math.abs(c[7]))) * R2D);
      if (prev) {
        const st = turned(prev, c);
        total += st; maxStep = Math.max(maxStep, st);
        if (st > stepLim(f)) { fast++; fastAt.push([f, +st.toFixed(0)]); }
      }
      prev = c;
    }
    return { total, fast, maxStep, edges, fastAt };
  }

  function solveShot(s, rung) {
    const { EDGE, CAP, fastMax } = rung;
    const mine = rows.filter(r => r.f >= s.from && r.f <= s.to);
    if (!mine.length) return { skip: true };
    const f0 = mine[0].f, f1 = mine[mine.length - 1].f;
    const cands = mine.map(r => genCands(r, EDGE, CAP));
    // the ramp at a shot edge runs over (see frame - shot edge + 1) frames from the old roll (d 0)
    // to the first / last turn; its frames must keep edge <= EDGE and the raw ramp rate <= 20
    const rampOK = (dEnd, head) => {
      const span = head ? f0 - (s.from - 1) : (s.to + 1) - f1;
      if (wrapDeg(dEnd) / span > 20) return false;
      for (let f = s.from; f <= (head ? f0 : s.to); f++) {
        const d = head ? dEnd * (f - (s.from - 1)) / span : dEnd * (s.to + 1 - f) / span;
        if (head ? f < f0 : f > f1) { if (edgeAt(f, d) > EDGE) return false; } // the see frame itself is a candidate
      }
      return true;
    };
    if (f0 > s.from) { const ok = cands[0].filter(c => rampOK(c.d, true)); cands[0] = ok.length ? ok : [cands[0].reduce((a, b) => Math.abs(a.d) < Math.abs(b.d) ? a : b)]; }
    if (f1 < s.to) { const ok = cands[mine.length - 1].filter(c => rampOK(c.d, false)); cands[mine.length - 1] = ok.length ? ok : [cands[mine.length - 1].reduce((a, b) => Math.abs(a.d) < Math.abs(b.d) ? a : b)]; }
    // leg legality: every frame between two see frames keeps edge <= EDGE, the raw turn runs
    // <= 20 (45 in the windows) deg/frame; the composed total and fast count come back for the
    // DP (a fast step costs 500, the DP carries the count as a second state)
    const legEval = (a, da, b, db) => {
      const dt = b.f - a.f, run = wrapDeg(arc(da, db));
      if (run / dt > stepLim(a.f + 1) && run / dt > 20) { /* per-frame window below */ }
      const arcD = arc(da, db);
      let total = 0, fast = 0;
      let prev = mix(cols.get(a.f), da);
      for (let f = a.f + 1; f <= b.f; f++) {
        const d = da + arcD * (f - a.f) / dt;
        const cur = mix(cols.get(f), d);
        const st = turned(prev, cur);
        total += st; if (st > stepLim(f)) fast++;
        prev = cur;
      }
      for (let f = a.f + 1; f < b.f; f++) {
        const d = da + arcD * (f - a.f) / dt;
        if (edgeAt(f, d) > EDGE) return { ok: false };
      }
      return { ok: true, total, fast };
    };
    // per-frame raw rate cap inside the leg (20, or 45 only where EVERY frame of the leg is in a window)
    const legRateOK = (a, da, b, db) => {
      const dt = b.f - a.f, run = wrapDeg(arc(da, db));
      let lim = 20; for (let f = a.f + 1; f <= b.f; f++) lim = Math.min(lim, stepLim(f));
      return run / dt <= lim;
    };
    // candidate-pair legs: composed total + fast count (cached across the DP's k states)
    const legTab = [];
    for (let i = 1; i < mine.length; i++) {
      legTab[i] = [];
      for (let k = 0; k < cands[i - 1].length; k++) {
        legTab[i][k] = [];
        for (let j = 0; j < cands[i].length; j++) {
          if (!legRateOK(mine[i - 1], cands[i - 1][k].d, mine[i], cands[i][j].d)) { legTab[i][k][j] = null; continue; }
          const leg = legEval(mine[i - 1], cands[i - 1][k].d, mine[i], cands[i][j].d);
          legTab[i][k][j] = leg.ok ? leg : null;
        }
      }
    }
    // 2D DP over (cost, fast count): dp[i][j][q] = min cost at node i candidate j with q fast frames
    // err dominates at moderate |d| (an exact branch 40 deg away beats a 15-off branch at rest:
    // the lean gate rounds, so err 14.9 is one rendering degree from a miss); 200*|d| keeps the
    // minimal turn among candidates of similar err (body safety + small flip-boundary spikes)
    const nodeCost = c => 60 * c.err * c.err + 200 * wrapDeg(c.d) + (c.err > 15 ? (c.err - 15) * (c.err - 15) * 1000 : 0);
    const m = mine.length;
    const dp = [cands[0].map(c => { const a = new Array(fastMax + 1).fill(Infinity); a[0] = nodeCost(c); return a; })];
    const from = [cands[0].map(() => new Array(fastMax + 1).fill(null))], pick = [null];
    for (let i = 1; i < m; i++) {
      dp[i] = cands[i].map(() => new Array(fastMax + 1).fill(Infinity));
      from[i] = cands[i].map(() => new Array(fastMax + 1).fill(-1));
      pick[i] = cands[i].map(() => new Array(fastMax + 1).fill(null));
      for (let j = 0; j < cands[i].length; j++) {
        const nc = nodeCost(cands[i][j]);
        for (let q = 0; q <= fastMax; q++) {
          let best = Infinity, bk = -1, bq = -1;
          for (let k = 0; k < cands[i - 1].length; k++) {
            const leg = legTab[i][k][j];
            if (!leg) continue;
            for (let p = 0; p <= q; p++) {
              if (dp[i - 1][k][p] === Infinity) continue;
              const nq = p + leg.fast;
              if (nq > q) continue;
              const cost = dp[i - 1][k][p] + nc + leg.total + 500 * leg.fast;
              if (cost < best) { best = cost; bk = k; bq = p; }
            }
          }
          if (best < Infinity) { dp[i][j][q] = best; from[i][j][q] = [bk, bq]; pick[i][j][q] = legTab[i][bk][j]; }
        }
      }
    }
    let bj = 0, bq = 0, bestCost = Infinity;
    for (let j = 0; j < cands[m - 1].length; j++) for (let q = 0; q <= fastMax; q++) if (dp[m - 1][j][q] < bestCost) { bestCost = dp[m - 1][j][q]; bj = j; bq = q; }
    if (bestCost === Infinity) return { ok: false, why: "no legal chain" };
    const path = [], fastPath = [];
    for (let i = m - 1; i >= 0; i--) { path.unshift(bj); fastPath.unshift(bq); if (i > 0) { const f = from[i][bj][bq]; bj = f[0]; bq = f[1]; } }
    const chosen = mine.map((r, i) => cands[i][path[i]]);
    mine.forEach((r, i) => { r.cand = cands[i]; r.chosen = chosen[i]; });
    const met = pathMetrics(s, mine, chosen);
    let gmiss = 0;
    for (const [f, e] of met.edges) if (f % 2 === 0 && f <= 516 && Math.round(e) > 40) gmiss++;
    return { ok: true, ...met, gmiss };
  }

  const fails = [];
  for (const s of KEYS.shots) {
    const mine = rows.filter(r => r.f >= s.from && r.f <= s.to);
    if (!mine.length) continue;
    let solved = null, rung = -1;
    for (let ri = 0; ri < RUNGS.length; ri++) {
      const r = solveShot(s, RUNGS[ri]);
      if (r.skip) { solved = null; break; }
      if (r.ok && r.total <= TURN[s.id] && r.fast <= RUNGS[ri].fastMax) { solved = r; rung = ri; break; }
      if (!solved || (r.ok && r.total < (solved.total ?? Infinity))) solved = r.ok ? r : solved;
    }
    if (!solved || !solved.ok || solved.total > TURN[s.id] || solved.fast > RUNGS[Math.max(0, rung)].fastMax) {
      fails.push(s.id);
      mine.forEach(r => { r.chosen = null; r.cand = []; });
      console.log(`${s.id}: NO CHAIN (best ${solved && solved.ok ? `total ${solved.total.toFixed(0)}/${TURN[s.id]} fast ${solved.fast}` : "-"} at rung ${rung + 1}) - keeping the baseline roll`);
      continue;
    }
    const misses = mine.filter(r => Math.abs(Math.round(r.chosen.seeNew) - r.target) > 15).length;
    console.log(`${s.id}: rung ${rung + 1} (EDGE ${RUNGS[rung].EDGE} CAP ${RUNGS[rung].CAP} fastMax ${RUNGS[rung].fastMax}) total ${solved.total.toFixed(0)}/${TURN[s.id]} fast ${solved.fast}${solved.fastAt.length ? " [" + solved.fastAt.map(([f, st]) => f + ":" + st).join(" ") + "]" : ""} max step ${solved.maxStep.toFixed(1)} lean misses ${misses} ground edge misses ${solved.gmiss}${solved.gmiss ? " (budget 7 global)" : ""}`);
  }
  writeFileSync(join(ROOT, "out/solve-lean.json"), JSON.stringify(rows, null, 1));
  console.log(`solved ${rows.length} frames -> out/solve-lean.json`);
  let misses = 0;
  for (const r of rows) {
    if (!r.chosen) { console.log(`f${String(r.f).padStart(3)} ${shotOf(r.f)} KEPT AT BASELINE (shot had no chain)`); continue; }
    const c = r.chosen, err = Math.abs(c.seeNew - r.target);
    if (err > 15) misses++;
    console.log(`f${String(r.f).padStart(3)} ${shotOf(r.f)} see ${String(r.see).padStart(6)} -> ${String(r.target).padStart(3)}  pick d ${String((c.d * R2D).toFixed(1)).padStart(7)}  see ${String(c.seeNew.toFixed(1)).padStart(6)} (err ${err.toFixed(1)})  edge ${String(c.edgeNew.toFixed(1)).padStart(5)}  flip ${r.flip ? "Y" : "n"}${c.scanned ? "  scanned" : ""}${c.hold ? "  HOLD" : ""}`);
  }
  console.log(`predicted lean misses (err > 15): ${misses} of ${rows.length} (at most 8 may miss)`);
  // global fast-frame budget: the gate allows 15 of 517 across ALL shots - sum the per-shot counts
  let fastAll = 0;
  for (const s of KEYS.shots) {
    const mine2 = rows.filter(r => r.f >= s.from && r.f <= s.to);
    if (!mine2.length) continue;
    const chosen2 = mine2[0].chosen ? mine2.map(r => r.chosen) : mine2.map(() => ({ d: 0 })); // kept at baseline: d = 0
    fastAll += pathMetrics(s, mine2, chosen2).fast;
  }
  console.log(`predicted composed fast frames (gate budget 15): ${fastAll}`);
  // predicted ground misses: even frames 32..516 whose edge along the typed path exceeds 40
  // (the gate rounds the edge; frames 0..31 are S01, untouched baseline)
  const gmiss = [];
  for (let f = 32; f <= 516; f += 2) {
    const s = KEYS.shots.find(sh => f >= sh.from && f <= sh.to);
    if (!s) continue;
    const mine = rows.filter(x => x.f >= s.from && x.f <= s.to);
    if (!mine.length || !mine[0].chosen) continue; // shot kept at baseline: baseline behaviour
    const r = mine.find(x => x.f === f);
    let e;
    if (r) e = r.chosen.edgeNew;
    else {
      const f0 = mine[0].f, f1 = mine[mine.length - 1].f;
      let d;
      if (f >= f0 && f <= f1) {
        let a = 0, b = 0;
        for (let k = 0; k < mine.length; k++) { if (mine[k].f <= f) a = k; if (mine[k].f >= f && !b) b = k; }
        d = mine[a].chosen.d + arc(mine[a].chosen.d, mine[b].chosen.d) * (f - mine[a].f) / (mine[b].f - mine[a].f);
      } else if (f < f0) d = mine[0].chosen.d * (f - (s.from - 1)) / (f0 - (s.from - 1));
      else d = mine[mine.length - 1].chosen.d * (s.to + 1 - f) / (s.to + 1 - f1);
      e = edgeAt(f, d);
    }
    if (Math.round(e) > 40) gmiss.push(f);
  }
  console.log(`predicted ground edge misses (even frames, edge > 40): ${gmiss.length} ${gmiss.join(",")} (at most 7 may miss; baseline had 8)`);
  if (fails.length) console.log(`shots kept at baseline: ${fails.join(", ")}`);
  process.exit(0);
}

// ---- phase 2: type -------------------------------------------------------------------------
const rows = JSON.parse(readFileSync(join(ROOT, "out/solve-lean.json"), "utf8"));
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
const qNorm = q => { const l = Math.hypot(...q) || 1; return q.map(v => v / l); };
// Euler YXZ (matrix = Ry(y) Rx(x) Rz(z)), both equal sets
const eulYXZ = m => {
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
  if (mine.some(x => !x.chosen)) { console.log(`${s.id}: kept at baseline (no chain found)`); continue; }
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