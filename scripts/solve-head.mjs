#!/usr/bin/env node
// T15w head solve (session 135 rewrite): for each of the face key frames of keys.json, solve the
// head's (nod, turn, tilt) so the face marker (the T crossbar) lands where the original's T sits
// in the head box, carries the original's screen tilt, and faces the camera - or, on the "away"
// frames, shows the back of the head. Writes out/solve-head.json for type-head.mjs to key into
// src/shots.
//
// WHY THE OLD SOLVE COULD NOT FIT (T15w task text): the rig places the head AFTER the channels,
// so nod/turn/tilt do NOT act in the turned chest frame:
//   1. unifyRider turns the body to the chest angle but keeps the head's WORLD rotation as
//      B * hq, where B = rootWorldQuat * root.userData.baseQuat is the boot-line basis (the ray
//      basis before the chest turn), NOT the body quaternion the old solve used;
//   2. the marker is not straight ahead: faceMark sits at (0, -0.03, 0.198) while the head turns
//      about its middle cHead, so the marker's offset from the head centre is w = m - cHead,
//      not (0, 0, r);
//   3. the head pivots about its MIDDLE: unifyRider puts the head centre (the bbox middle cHead)
//      on the camera ray, so markerWorld = X + sT * (B * hq) * w, with sT the head's world scale
//      (root build x riderScale) and X the head centre - the old solve's sphere was centred on
//      the head ORIGIN with radius |m|.
// All three relations were verified exact in-page at f120 (basis error 0.000 deg, marker
// prediction exact with sT included).
//
// HOW THIS SOLVE RUNS: the real pipeline. For a candidate (nod, turn, tilt) it patches the
// frame's shot module channels (window.__rig.modules), calls F.seek(t, {samples: 1}) - the same
// call the gates measure after - reads the marker's projected pixel and the head box with the
// tool's own MEASURE walk, and refines with a damped Newton step (numerical Jacobian, 3 seeks
// per step). The analytical seed solves the two screen-position equations in one shot from the
// measured (B, X, sT): the ray through the target pixel meets the sphere of radius sT*|w| about
// X at the marker, which fixes the world offset y = s*u - (X - cam); the seed then needs
// (B*hq)*w = y/sT, a direction match solved by Newton in YXZ from a setFromUnitVectors start.
// The box moves when the head turns, so target and seed are re-read every outer iteration
// (fixed point, 4 rounds). Tilt is then scanned through the pipeline (+-1.5 rad, 0.05 steps,
// the wrapped difference - the screen tilt of the head's +y sweeps past 40 deg inside +-0.7 at
// the turned poses, f102 needs z 0.97 for tilt 4) and (nod, turn) get one Newton pass at the
// solved tilt. The marker equation has SEVERAL discrete (nod, turn) branches (the sphere about
// X is met by the ray at two roots and the roll about the face axis moves on); when the nearest
// branch fails the gate's facing or tilt checks, a coarse turn scan with a 1-D Newton on nod
// finds the other branches and the two best (scored by facing, tilt and distance to the
// previous frame's turn) are re-solved in full. Away frames scan turn for front <= -0.4,
// branch nearest the previous turn. Finally every frame is re-verified with the gate's own
// numbers (rounded at/tilt, the 0.13 box fraction, the 15 deg tilt, the facing threshold).
//
// Usage: node scripts/solve-head.mjs [--chunk 14] [--only 120,144]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEYS = JSON.parse(readFileSync(join(ROOT, "reference/keys.json"), "utf8"));
const shotOf = f => { const s = KEYS.shots.find(s => f >= s.from && f <= s.to); return s ? s.id : null; };
const oi = process.argv.indexOf("--only");
const only = oi >= 0 ? process.argv[oi + 1].split(",").map(Number) : null;
const faceFrames = Object.keys(KEYS.keys).map(Number).filter(f => KEYS.keys[f].face && shotOf(f) && (!only || only.includes(f))).sort((a, b) => a - b);
const ci = process.argv.indexOf("--chunk");
const chunkSize = ci >= 0 ? +process.argv[ci + 1] : 14;
if (!only && faceFrames.length !== 85) console.error(`note: ${faceFrames.length} face frames in keys.json, expected 85`);

const page = (FR, PREV) => `(async () => {
  const F = window.__film, W = 720, H = 1280;
  const cam = F.camera, head = F.objects.head, q = head.userData.face;
  const root = head.parent.parent, ud = root.userData;
  const V = cam.position.constructor, Q = head.quaternion.constructor, E = head.rotation.constructor;
  const RIG = window.__rig, FR = ${JSON.stringify(FR)}, PREV = ${JSON.stringify(PREV)};
  const wrap = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  const wrapD = a => ((a + 540) % 360) - 180;
  const res = [];
  let patched = null;
  const setCh = (mod, nod, turn, tilt) => {
    const r = mod.rider;
    if (!patched) patched = { mod, nod: r.headNod, turn: r.headTurn, tilt: r.headTilt };
    r.headNod = () => nod; r.headTurn = () => turn; r.headTilt = () => tilt;
  };
  const restore = () => {
    if (!patched) return;
    const r = patched.mod.rider;
    r.headNod = patched.nod; r.headTurn = patched.turn; r.headTilt = patched.tilt;
    patched = null;
  };

  // the tool's MEASURE walk, head only (replica, verified identical in earlier sessions)
  const boxHead = () => {
    cam.updateMatrixWorld(true);
    const inv = cam.matrixWorld.clone().invert();
    let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
    const v = head.position.clone(), im = head.matrixWorld.clone();
    const drawn = o => [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < .1));
    head.updateWorldMatrix(true, true);
    const walk = o => {
      if (!o.visible) return;
      if (o.isMesh && drawn(o) && o.geometry?.attributes.position) {
        const n = o.geometry.attributes.position.count, inst = o.isInstancedMesh ? o.count : 1;
        const step = Math.max(1, Math.floor(n * inst / 4000)), is = Math.max(1, Math.floor(inst / 400));
        for (let k = 0; k < inst; k += is) {
          if (o.isInstancedMesh) o.getMatrixAt(k, im);
          for (let i = 0; i < n; i += Math.min(step, Math.max(1, Math.floor(n / 24)))) {
            if (o.getVertexPosition) o.getVertexPosition(i, v); else v.fromBufferAttribute(o.geometry.attributes.position, i);
            if (o.isInstancedMesh) v.applyMatrix4(im);
            v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);
            if (v.z > -cam.near) continue;
            v.applyMatrix4(cam.projectionMatrix);
            const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
            if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
          }
        }
      }
      for (const c of o.children) walk(c);
    };
    walk(head);
    x1 = Math.max(0, x1); y1 = Math.max(0, y1); x2 = Math.min(W, x2); y2 = Math.min(H, y2);
    return x2 - x1 > 1 && y2 - y1 > 1 ? [x1, y1, x2, y2].map(Math.round) : null;
  };

  // the gate's FACE read at the current pose (marker pixel, screen tilt, facing)
  const evalPose = () => {
    q.updateWorldMatrix(true, false);
    const e = q.matrixWorld.elements;
    const c = new V(e[12], e[13], e[14]);
    const up = new V(e[4], e[5], e[6]).normalize();
    const o = new V(e[8], e[9], e[10]).normalize();
    const px = p => { const s = p.clone().project(cam); return [(s.x + 1) * W / 2, (1 - s.y) * H / 2]; };
    const a = px(c), b = px(c.clone().addScaledVector(up, .1));
    return { at: a, tilt: Math.atan2(b[0] - a[0], a[1] - b[1]) * 57.29577951308232, front: o.dot(cam.position.clone().sub(c).normalize()) };
  };
  const rayAt = (tx, ty) => new V((tx / W) * 2 - 1, 1 - (ty / H) * 2, .5).unproject(cam).sub(cam.position).normalize();
  const projO = O => { const s = O.clone().project(cam); return [(s.x + 1) * W / 2, (1 - s.y) * H / 2]; };

  // the rig state at the current pose: boot-line basis B, head centre X, world scale sT
  const rigState = () => {
    head.updateWorldMatrix(true, false);
    const rq = new Q(); root.getWorldQuaternion(rq);
    const B = rq.multiply(ud.baseQuat.clone());
    const X = ud.cHead.clone().multiplyScalar(head.scale.x).applyMatrix4(head.matrixWorld);
    const e = head.matrixWorld.elements;
    return { B, X, sT: Math.hypot(e[0], e[1], e[2]) };
  };

  // analytical seed: (B*hq)*w = y/sT, y the world offset of the marker from X that puts it on
  // the ray through T; Newton in YXZ on the direction match, tilt held at tl
  const seedAt = (T, st, tl) => {
    const wv = q.position.clone().sub(ud.cHead);
    const wl = wv.length();
    if (wl < 1e-6) return null;
    const u = rayAt(T[0], T[1]);
    const e = st.X.clone().sub(cam.position);
    const b = u.dot(e), c = e.lengthSq() - (st.sT * wl) ** 2;
    const disc = b * b - c;
    if (disc < 0) return null;
    const sq = Math.sqrt(disc);
    let s = b - sq; if (s <= 1e-4) s = b + sq; if (s <= 1e-4) return null;
    const yb = u.clone().multiplyScalar(s).sub(e).applyQuaternion(st.B.clone().invert()).divideScalar(st.sT);
    const tgt = yb.clone().normalize();
    const wl2 = wv.clone().normalize();
    let hq = new Q().setFromUnitVectors(wl2, tgt);
    let eu = new E().setFromQuaternion(hq, "YXZ");
    const g = (nd, tn) => {
      const h = new Q().setFromEuler(new E(nd, tn, tl, "YXZ"));
      return wv.clone().applyQuaternion(h).addScaledVector(tgt, -wl);
    };
    let nd = eu.x, tn = eu.y;
    for (let it = 0; it < 6; it++) {
      const f0 = g(nd, tn);
      const dn = 1e-3;
      const f1 = g(nd + dn, tn), f2 = g(nd, tn + dn);
      const j = [[(f1.x - f0.x) / dn, (f2.x - f0.x) / dn], [(f1.y - f0.y) / dn, (f2.y - f0.y) / dn], [(f1.z - f0.z) / dn, (f2.z - f0.z) / dn]];
      const a = j[0][0] * j[0][0] + j[1][0] * j[1][0] + j[2][0] * j[2][0];
      const bb = j[0][0] * j[0][1] + j[1][0] * j[1][1] + j[2][0] * j[2][1];
      const d = j[0][1] * j[0][1] + j[1][1] * j[1][1] + j[2][1] * j[2][1];
      const r0 = -(j[0][0] * f0.x + j[1][0] * f0.y + j[2][0] * f0.z);
      const r1 = -(j[0][1] * f0.x + j[1][1] * f0.y + j[2][1] * f0.z);
      const det = a * d - bb * bb;
      if (Math.abs(det) < 1e-12) break;
      let sn = (d * r0 - bb * r1) / det, st2 = (-bb * r0 + a * r1) / det;
      const n = Math.hypot(sn, st2);
      if (n > 0.3) { sn *= 0.3 / n; st2 *= 0.3 / n; }
      nd += sn; tn += st2;
      if (n < 1e-6) break;
    }
    return { nod: nd, turn: tn };
  };

  // 3x3 Gaussian elimination with partial pivoting; null when singular
  const solve3 = (j, r) => {
    const a = [j[0].concat(r[0]), j[1].concat(r[1]), j[2].concat(r[2])];
    for (let c = 0; c < 3; c++) {
      let p = c;
      for (let i = c + 1; i < 3; i++) if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i;
      if (Math.abs(a[p][c]) < 1e-12) return null;
      [a[c], a[p]] = [a[p], a[c]];
      for (let i = c + 1; i < 3; i++) {
        const m = a[i][c] / a[c][c];
        for (let k = c; k < 4; k++) a[i][k] -= m * a[c][k];
      }
    }
    const x = [0, 0, 0];
    for (let i = 2; i >= 0; i--) {
      let s = a[i][3];
      for (let k = i + 1; k < 3; k++) s -= a[i][k] * x[k];
      x[i] = s / a[i][i];
    }
    return x;
  };
  // joint Newton polish on the THREE screen equations (marker x, marker y, the gate's tilt):
  // tilt and the two places trade against each other, so a branch whose tilt curve at fixed
  // (nod, turn) misses the target (f345, f354) still reaches it once nod/turn move together
  const newton3 = async (mod, f, sol, w) => {
    const meas = async () => {
      setCh(mod, sol.nod, sol.turn, sol.tilt);
      await F.seek(f / 30, { samples: 1 });
      const b2 = boxHead();
      if (!b2) return null;
      const e0 = evalPose();
      const T2 = [b2[0] + w[0] * (b2[2] - b2[0]), b2[1] + w[1] * (b2[3] - b2[1])];
      const ex = e0.at[0] - T2[0], ey = e0.at[1] - T2[1], et = wrapD(e0.tilt - sol.wt);
      return { b2, ex, ey, et, at0: e0.at, tilt0: e0.tilt, cost: Math.hypot(ex, ey) + Math.abs(et) * .5 };
    };
    let cur = await meas();
    if (!cur) return false;
    sol.dbg = [ +cur.cost.toFixed(2) ];
    let best = { s: { nod: sol.nod, turn: sol.turn, tilt: sol.tilt }, cost: cur.cost };
    const d = .02;
    for (let it = 0; it < 3; it++) {
      if (Math.hypot(cur.ex, cur.ey) < .8 && Math.abs(cur.et) < 1.5) break;
      setCh(mod, sol.nod + d, sol.turn, sol.tilt);
      await F.seek(f / 30, { samples: 1 });
      const p1 = evalPose();
      setCh(mod, sol.nod, sol.turn + d, sol.tilt);
      await F.seek(f / 30, { samples: 1 });
      const p2 = evalPose();
      setCh(mod, sol.nod, sol.turn, sol.tilt + d);
      await F.seek(f / 30, { samples: 1 });
      const p3 = evalPose();
      const j = [
        [(p1.at[0] - cur.at0[0]) / d, (p2.at[0] - cur.at0[0]) / d, (p3.at[0] - cur.at0[0]) / d],
        [(p1.at[1] - cur.at0[1]) / d, (p2.at[1] - cur.at0[1]) / d, (p3.at[1] - cur.at0[1]) / d],
        [wrapD(p1.tilt - cur.tilt0) / d, wrapD(p2.tilt - cur.tilt0) / d, wrapD(p3.tilt - cur.tilt0) / d],
      ];
      const st = solve3(j, [-cur.ex, -cur.ey, -cur.et]);
      if (!st) break;
      const cl = (v, m) => Math.max(-m, Math.min(m, v));
      sol.nod += cl(st[0], .25); sol.turn += cl(st[1], .25); sol.tilt += cl(st[2], .3);
      cur = await meas();
      if (!cur) break;
      sol.dbg.push(+cur.cost.toFixed(2));
      if (cur.cost < best.cost) best = { s: { nod: sol.nod, turn: sol.turn, tilt: sol.tilt }, cost: cur.cost };
    }
    // never worse than the scan's pose: restore the best measured one
    sol.nod = best.s.nod; sol.turn = best.s.turn; sol.tilt = best.s.tilt;
    setCh(mod, sol.nod, sol.turn, sol.tilt);
    await F.seek(f / 30, { samples: 1 });
    return true;
  };
  // one damped Newton step of the pipeline on the two screen-position equations at a fixed tilt
  const newtonAt = async (mod, f, sol, tl, w) => {
    setCh(mod, sol.nod, sol.turn, tl);
    await F.seek(f / 30, { samples: 1 });
    const b2 = boxHead();
    if (!b2) return { box: null, err: 999 };
    const mp = evalPose().at;
    const T2 = [b2[0] + w[0] * (b2[2] - b2[0]), b2[1] + w[1] * (b2[3] - b2[1])];
    const ex = mp[0] - T2[0], ey = mp[1] - T2[1];
    const err = Math.hypot(ex, ey);
    if (err < .8) return { box: b2, err, fin: evalPose() };
    const dn = .02, dt2 = .02;
    setCh(mod, sol.nod + dn, sol.turn, tl);
    await F.seek(f / 30, { samples: 1 });
    const p1 = evalPose().at;
    setCh(mod, sol.nod, sol.turn + dt2, tl);
    await F.seek(f / 30, { samples: 1 });
    const p2 = evalPose().at;
    const j11 = (p1[0] - mp[0]) / dn, j12 = (p2[0] - mp[0]) / dt2;
    const j21 = (p1[1] - mp[1]) / dn, j22 = (p2[1] - mp[1]) / dt2;
    const det = j11 * j22 - j12 * j21;
    if (Math.abs(det) < 1e-9) return { box: b2, err, step: null };
    let sn = -(j22 * ex - j12 * ey) / det, st2 = -(-j21 * ex + j11 * ey) / det;
    const n = Math.hypot(sn, st2);
    if (n > .25) { sn *= .25 / n; st2 *= .25 / n; }
    sol.nod += sn; sol.turn += st2;
    return { box: b2, err, step: true };
  };

  const solveOne = async (f, w, sid, prev) => {
    const mod = RIG.modules.get(sid);
    if (!mod || !mod.rider) { restore(); return { f, skip: "no shot module" }; }
    await F.seek(f / 30, { samples: 1 });
    if (w === "away") {
      let best = null, worst = null;
      for (let turn = -Math.PI; turn <= Math.PI + 1e-9; turn += .05) {
        setCh(mod, prev.nod, turn, prev.tilt);
        await F.seek(f / 30, { samples: 1 });
        const fr = evalPose().front;
        if (!worst || fr < worst.fr) worst = { turn, fr };
        if (fr <= -.4) {
          const d = prev.turn === null ? 0 : Math.abs(wrap(turn - prev.turn));
          if (!best || d < best.d) best = { turn, fr, d };
        }
      }
      const pick = best || worst;
      setCh(mod, prev.nod, pick.turn, prev.tilt);
      await F.seek(f / 30, { samples: 1 });
      const fin = evalPose();
      restore();
      return { f, away: true, nod: prev.nod, turn: pick.turn, tilt: prev.tilt, front: +fin.front.toFixed(2), pass: fin.front <= 0, note: best ? "away" : "away-weakest" };
    }
    const target = b => [b[0] + w[0] * (b[2] - b[0]), b[1] + w[1] * (b[3] - b[1])];
    const side = w[0] < .03 || w[0] > .97;
    // one full solve from a seed (or a pinned turn from the branch scan), ending in the gate's
    // own verification; returns the record without restoring the channels
    const finish = async pin => {
      let box = boxHead();
      if (!box) return null;
      let sol = pin ? { nod: pin.nod, turn: pin.turn, tilt: prev.tilt }
        : { nod: prev.nod, turn: prev.turn === null ? 0 : prev.turn, tilt: prev.tilt };
      let clamped = 0, lastErr = 999;
      for (let outer = 0; outer < 4; outer++) {
        const st = rigState();
        const T0 = target(box);
        if (!pin) {
          let sd = seedAt(T0, st, sol.tilt);
          if (!sd) {
            // the ray through T misses the marker sphere about X: walk T back toward the head
            // centre's own projection to the closest reachable point
            const po = projO(st.X);
            let lo = 0, hi = 1;
            for (let i = 0; i < 22; i++) {
              const mid = (lo + hi) / 2;
              const px = [po[0] + (T0[0] - po[0]) * mid, po[1] + (T0[1] - po[1]) * mid];
              if (seedAt(px, st, sol.tilt)) lo = mid; else hi = mid;
            }
            const T = [po[0] + (T0[0] - po[0]) * lo, po[1] + (T0[1] - po[1]) * lo];
            clamped = Math.hypot(T[0] - T0[0], T[1] - T0[1]);
            sd = seedAt(T, st, sol.tilt);
            if (!sd) return null;
          }
          sol.nod = sd.nod; sol.turn = sd.turn;
        }
        for (let it = 0; it < 3; it++) {
          const nr = await newtonAt(mod, f, sol, sol.tilt, w);
          box = nr.box; lastErr = nr.err;
          if (!box) return null;
          if (nr.err < .8 || !nr.step) break;
        }
      }
      // tilt: pipeline scan of the head's own z for the screen tilt the gate reads
      let tl = sol.tilt, tlErr = 999;
      if (w[2] !== null) {
        const cands = [];
        for (let z = -1.5; z <= 1.5001; z += .05) {
          setCh(mod, sol.nod, sol.turn, z);
          await F.seek(f / 30, { samples: 1 });
          cands.push({ z, e: Math.abs(wrapD(evalPose().tilt - w[2])) });
        }
        const minE = Math.min(...cands.map(c => c.e));
        const near = cands.filter(c => c.e <= minE + 3).sort((a, b) => Math.abs(a.z - prev.tilt) - Math.abs(b.z - prev.tilt));
        tl = near[0].z; tlErr = near[0].e;
        sol.tilt = tl;
        sol.wt = w[2];
        await newton3(mod, f, sol, w);
        tl = sol.tilt;
      }
      setCh(mod, sol.nod, sol.turn, tl);
      await F.seek(f / 30, { samples: 1 });
      const boxV = boxHead();
      const fin = evalPose();
      let verdict = "", pass = true;
      if (!boxV) { pass = false; verdict = "no head box at the final pose"; }
      else {
        const ax = Math.round(fin.at[0]), ay = Math.round(fin.at[1]);
        const x = (ax - boxV[0]) / (boxV[2] - boxV[0]), y = (ay - boxV[1]) / (boxV[3] - boxV[1]);
        const dT = w[2] === null ? 0 : Math.abs(wrapD(Math.round(fin.tilt) - w[2]));
        if (fin.front < (side ? -.8 : -.25)) { pass = false; verdict += "turned away front " + fin.front.toFixed(2) + "; "; }
        if (Math.abs(x - w[0]) > .13 || (!side && Math.abs(y - w[1]) > .13)) { pass = false; verdict += "T at x" + x.toFixed(2) + " y" + y.toFixed(2) + " instead of x" + w[0] + " y" + w[1] + "; "; }
        if (dT > 15) { pass = false; verdict += "tilted " + Math.round(fin.tilt) + " instead of " + w[2] + "; "; }
      }
      const pen = (fin.front < (side ? -.8 : -.25) ? 2 : 0)
        + (w[2] === null ? 0 : Math.min(3, Math.abs(wrapD(fin.tilt - w[2])) / 15))
        + Math.min(3, lastErr / 8);
      return { f, w, nod: sol.nod, turn: sol.turn, tilt: tl, clamped: +clamped.toFixed(1), tiltErr: +tlErr.toFixed(1), err: +lastErr.toFixed(2), box: boxV, at: [Math.round(fin.at[0]), Math.round(fin.at[1])], tiltS: +fin.tilt.toFixed(1), front: +fin.front.toFixed(2), pass, verdict, pen, dbg: sol.dbg || null, cands: sol.cands || null };
    };

    let rec = await finish(null);
    let candDbg = null;
    if (!rec || !rec.pass) {
      // branch scan: the marker equation has several discrete (nod, turn) branches; find the
      // ones that also keep the face towards the camera and near the gate's tilt, and re-solve
      // the two best in full
      const cands = [];
      for (let turn = -Math.PI; turn <= Math.PI + 1e-9; turn += Math.PI / 8) {
        let nod = prev.nod, err = 999;
        for (let it = 0; it < 6; it++) {
          setCh(mod, nod, turn, prev.tilt);
          await F.seek(f / 30, { samples: 1 });
          const b2 = boxHead();
          if (!b2) break;
          const e0 = evalPose();
          const T2 = target(b2);
          const ex = e0.at[0] - T2[0], ey = e0.at[1] - T2[1];
          err = Math.hypot(ex, ey);
          if (err < 2) break;
          setCh(mod, nod + .02, turn, prev.tilt);
          await F.seek(f / 30, { samples: 1 });
          const e1 = evalPose();
          const j1 = (e1.at[0] - e0.at[0]) / .02, j2 = (e1.at[1] - e0.at[1]) / .02;
          const den = j1 * j1 + j2 * j2;
          if (den < 1e-12) break;
          let sn = -(j1 * ex + j2 * ey) / den;
          if (Math.abs(sn) > .3) sn = Math.sign(sn) * .3;
          nod += sn;
        }
        setCh(mod, nod, turn, prev.tilt);
        await F.seek(f / 30, { samples: 1 });
        const e = evalPose();
        // the tilt the branch CAN reach (the tilt channel moves it): probe three z values
        let tBest = Math.abs(wrapD(e.tilt - (w[2] === null ? 0 : w[2])));
        for (const dz of [-0.6, 0.6]) {
          const zz = Math.max(-1.5, Math.min(1.5, prev.tilt + dz));
          setCh(mod, nod, turn, zz);
          await F.seek(f / 30, { samples: 1 });
          tBest = Math.min(tBest, Math.abs(wrapD(evalPose().tilt - (w[2] === null ? 0 : w[2]))));
        }
        cands.push({ turn: +turn.toFixed(2), nod: +nod.toFixed(2), err: +err.toFixed(1), front: +e.front.toFixed(2), tilt: +tBest.toFixed(1) });
      }
      candDbg = cands;
      const sc = c => Math.abs(wrap(c.turn - (prev.turn === null ? 0 : prev.turn))) * .05
        + Math.max(0, -(c.front + .1)) * 40
        + Math.max(0, Math.abs(wrapD(c.tilt - (w[2] === null ? 0 : w[2]))) - 10) * .3
        + Math.max(0, Math.abs(wrap(c.nod)) - 1.0) * 3
        + Math.min(2, c.err / 10);
      cands.sort((a, b) => sc(a) - sc(b));
      for (const c of cands.slice(0, 3)) {
        const r2 = await finish({ nod: c.nod, turn: c.turn });
        if (r2 && r2.pass) { rec = r2; break; }
        if (r2 && (!rec || r2.pen < rec.pen)) rec = r2;
      }
    }
    if (rec && candDbg) rec.cands = candDbg;
    restore();
    return rec || { f, skip: "no solution" };
  };

  let prev = PREV;
  for (const [f, w, sid] of FR) {
    const r = await solveOne(f, w, sid, prev);
    res.push(r);
    if (!r.skip && r.turn !== undefined && r.nod !== undefined) prev = { nod: r.nod, turn: r.turn, tilt: r.tilt };
  }
  return res;
})()`;

mkdirSync(join(ROOT, "out"), { recursive: true });
let prev = { nod: 0, turn: null, tilt: 0 };
const all = [];
for (let i = 0; i < faceFrames.length; i += chunkSize) {
  const chunk = faceFrames.slice(i, i + chunkSize).map(f => [f, KEYS.keys[f].face, shotOf(f)]);
  const js = page(chunk, prev);
  writeFileSync(join(ROOT, "out/solve-chunk.js"), js);
  let txt;
  try {
    txt = execFileSync("node", [join(ROOT, "tools/film.mjs"), "eval", js], { cwd: ROOT, encoding: "utf8", maxBuffer: 128e6, stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    txt = e.stdout || "";
    if (!txt.trim()) { console.error(e.stderr || e.message); process.exit(1); }
  }
  let r;
  try { r = JSON.parse(txt); } catch { console.error("chunk did not answer JSON:\n" + txt.slice(0, 2000)); process.exit(1); }
  all.push(...r);
  const last = r[r.length - 1];
  if (last && !last.skip && last.turn !== undefined) prev = { nod: last.nod, turn: last.turn, tilt: last.tilt };
  console.error(`chunk ${i / chunkSize + 1}: frames ${chunk[0][0]}-${chunk[chunk.length - 1][0]} solved`);
}
writeFileSync(join(ROOT, "out/solve-head.json"), JSON.stringify(all, null, 1));
const fails = all.filter(r => !r.pass);
const clamped = all.filter(r => r.clamped > 0);
console.log(`solved ${all.length} frames -> out/solve-head.json; predicted gate fails: ${fails.length} of ${all.length} (limit 12)`);
if (clamped.length) console.log(`clamped to the marker sphere: ${clamped.map(r => `f${r.f} ${r.clamped}px`).join(", ")}`);
for (const r of fails) console.log(`  f${r.f} ${r.verdict || r.skip || r.note || "?"}`);