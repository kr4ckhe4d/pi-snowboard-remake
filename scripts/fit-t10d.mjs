// fit-t10d.mjs: offline fitter for the calm board chain (T10d).
// For every key frame with a measured board box it lists the orientations (world yaw theta mod
// 180, roll, pitch, board offset) that pass the tool's own slope / side / end-on / box / tilt /
// height filters, refines the survivors against the real geometry, then takes through each shot
// the chain that turns least (dynamic programming; a step costs (angle between the two
// orientations / frames between them)^2 plus a linear term; both ends look alike, so turned()
// already treats a half turn about the board's upright axis as no turn). Prints the boardYaw /
// boardRoll / boardPitch / boardOff keys to type into src/shots/s0X.js, with boardScale =
// riderScale so the board keeps its length beside the rider.
// The board's world orientation is Ry(rootYaw) * Euler YXZ(roll, yaw, pitch); rootYaw is fixed
// (the pose fit owns it), so boardYaw = theta - rootYaw at the keys and on dense frames where the
// root yaw runs fast. Offline only: reads reference/, never shipped.
// Usage: node scripts/fit-t10d.mjs [s03 s04 ...] [--wq 1] [--wl 2] [--type out/t10d-typed.txt] [--dbg [f]]
// --dbg prints every refined candidate of every key (or of one frame when a number follows),
// without the diversity cap, to see what a key could have taken.
import * as THREE from "three";
import { makeCapybara, HIP_Y, LEG_LEN } from "../src/models/capybara.js";
import { W, H } from "../src/solve.js";
import { readFileSync, writeFileSync } from "node:fs";

// the board texture draws on a canvas; Node has none, so a no-op 2d context stands in
if (typeof document === "undefined") {
  const ctx = new Proxy({}, { get: (t, k) => (k === "measureText" ? () => ({ width: 10 }) : () => undefined), set: () => true });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
}
const KEYS = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const rider = makeCapybara();
const RIDER_BASE = rider.root.scale.x;
const JUMPS = [[167, 184], [346, 360], [503, 516]];
const inJumpWin = f => JUMPS.some(([a, b]) => f >= a - 2 && f <= b + 2);
const inAir = f => JUMPS.some(([a, b]) => f >= a + 4 && f <= b - 3);
// the ground gate samples every 2nd frame and reads tilt = asin(|sin(pitch)*cos(roll)|) on the
// snow (<= 7 deg); a jump-window key whose +-1 frame is on the snow must keep a flat pitch or
// the interpolation steepens the board over an onSnow frame (S15 f500: pitch -0.38 -> 15 deg)
const onSnowF = f => f >= 0 && f < 501 && !inJumpWin(f);
const nearSnow = f => onSnowF(f - 1) || onSnowF(f + 1);
const circ180 = d => { const m = Math.abs(d) % 180; return m > 90 ? 180 - m : m; };
const TURN = { S01: 90, S02: 90, S03: 90, S04: 300, S05: 90, S06: 220, S07: 350, S08: 180, S09: 100, S10: 700, S11: 90, S12: 270, S13: 90, S14: 100, S15: 270 };

// the turned() of the gate, on two board orientations built from (theta, roll, pitch)
const turnedOP = (t1, r1, p1, t2, r2, p2) => {
  const o = (t, r, p) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r, t, p, "YXZ"));
  const a = o(t1, r1, p1), b = o(t2, r2, p2);
  const ae = a.elements, be = b.elements;
  const n = m => { const e = m.elements, l = i => Math.hypot(e[i], e[i + 1], e[i + 2]) || 1; return [0, 4, 8].flatMap(i => [e[i] / l(i), e[i + 1] / l(i), e[i + 2] / l(i)]); };
  const A = n(a), B = n(b);
  const d = i => A[i] * B[i] + A[i + 1] * B[i + 1] + A[i + 2] * B[i + 2], x = d(0), y = d(3), z = d(6);
  return Math.acos(Math.max(-1, Math.min(1, (Math.max(x + y + z, y - x - z) - 1) / 2))) * 57.29578;
};

// ---- the board mesh's vertices in the board group's own frame (boots excluded, as the tool does)
const underBoot = o => { for (let p = o; p; p = p.parent) if (p === rider.boots.bootL || p === rider.boots.bootR) return true; return false; };
rider.root.updateMatrixWorld(true);
const boardInv = new THREE.Matrix4().copy(rider.board.matrixWorld).invert();
const BV = [];
{
  const v = new THREE.Vector3();
  rider.board.traverse(o => {
    if (!o.isMesh || underBoot(o)) return;
    const p = o.geometry.attributes.position;
    const m = new THREE.Matrix4().multiplyMatrices(boardInv, o.matrixWorld);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); BV.push(v.x, v.y, v.z); }
  });
}
let BX0 = 1e9, BX1 = -1e9, BY0 = 1e9, BY1 = -1e9, BZ0 = 1e9, BZ1 = -1e9, BEXT = 0;
for (let i = 0; i < BV.length; i += 3) {
  BX0 = Math.min(BX0, BV[i]); BX1 = Math.max(BX1, BV[i]);
  BY0 = Math.min(BY0, BV[i + 1]); BY1 = Math.max(BY1, BV[i + 1]);
  BZ0 = Math.min(BZ0, BV[i + 2]); BZ1 = Math.max(BZ1, BV[i + 2]);
}
BEXT = Math.max(Math.max(Math.abs(BX0), Math.abs(BX1)), Math.max(Math.abs(BZ0), Math.abs(BZ1))); // the tool's hl
const CORNERS = [];
for (const x of [BX0, BX1]) for (const y of [BY0, BY1]) for (const z of [BZ0, BZ1]) CORNERS.push(new THREE.Vector3(x, y, z));

// ---- the projected pixel box of one group, clipped exactly like the tool's MEASURE
function pixelBox(group, cam, skipBoots) {
  const inv = new THREE.Matrix4().copy(cam.matrixWorld).invert();
  const v = new THREE.Vector3();
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9, any = false;
  group.traverse(o => {
    if (skipBoots && underBoot(o)) return;
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
      if (v.z > -cam.near) continue;
      v.applyMatrix4(cam.projectionMatrix);
      const x = ((v.x + 1) / 2) * W, y = ((1 - v.y) / 2) * H;
      any = true;
      if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
    }
  });
  if (!any) return null;
  return [Math.max(0, x1), Math.max(0, y1), Math.min(W, x2), Math.min(H, y2)];
}
function bodyBox(cam) {
  let b = pixelBox(rider.body, cam);
  for (const n of ["bootL", "bootR"]) {
    const q = pixelBox(rider.boots[n], cam);
    if (!q) continue;
    if (!b) { b = q; continue; }
    b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])];
  }
  return b;
}

// ---- the board numbers the tool's CONTACT measures (same formulas), from the posed rider
const _v = new THREE.Vector3(), _q = new THREE.Vector3();
function contact(cam) {
  const b = rider.board;
  b.updateWorldMatrix(true, true);
  const inv = b.matrixWorld.clone().invert();
  let low = 1e9, X = 0, Z = 0;
  const walk = m => {
    for (let p = m; p; p = p.parent) if (p === rider.boots.bootL || p === rider.boots.bootR) return;
    if (m.isMesh && m.visible && m.geometry?.attributes?.position) {
      const p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        _v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
        if (_v.y < low) low = _v.y;
        _q.copy(_v).applyMatrix4(inv);
        X = Math.max(X, Math.abs(_q.x)); Z = Math.max(Z, Math.abs(_q.z));
      }
    }
    for (const c of m.children) walk(c);
  };
  walk(b);
  const hl = Math.max(X, Z);
  const camInv = new THREE.Matrix4().copy(cam.matrixWorld).invert();
  const e = [-0.6, 0.6].map(k => {
    _v.set(X > Z ? k * hl : 0, 0, X > Z ? 0 : k * hl).applyMatrix4(b.matrixWorld);
    const h = _v.y, g = [_v.x, _v.z];
    _v.applyMatrix4(camInv).applyMatrix4(cam.projectionMatrix);
    return { h, g, x: _v.x * W, y: -_v.y * H };
  });
  const tilt = Math.abs(Math.atan2(e[1].h - e[0].h, Math.hypot(e[1].g[0] - e[0].g[0], e[1].g[1] - e[0].g[1]))) * 57.29578;
  let slope = Math.atan2(e[1].y - e[0].y, e[1].x - e[0].x) * 57.29578;
  if (slope > 90) slope -= 180; if (slope <= -90) slope += 180;
  const m = b.matrixWorld.elements, c = cam.position;
  const dx = c.x - m[12], dz = c.z - m[14], ux = e[1].g[0] - e[0].g[0], uz = e[1].g[1] - e[0].g[1];
  const end = Math.round(Math.acos(Math.min(1, Math.abs(ux * dx + uz * dz) / (Math.hypot(ux, uz) * Math.hypot(dx, dz) || 1))) * 57.29578);
  const side = m[4] * (c.x - m[12]) + m[5] * (c.y - m[13]) + m[6] * (c.z - m[14]) > 0 ? "top" : "underside";
  return { low, tilt: Math.round(tilt), slope: Math.round(slope), side, end, rawSlope: slope };
}

// ---- set the whole rider like applyShot does (minus the ground trick, which only scales about
// the camera and so moves no projection), with the searched board channels in p.
// p = [boardYaw, boardRoll, boardPitch, box, boy, boz]; boardScale is riderScale (T10d).
const DOWN = new THREE.Vector3(0, -1, 0);
function setPose(p, mod, f) {
  const r = mod.rider || {}, t = f;
  rider.root.position.set(...r.pos(t));
  rider.root.rotation.y = r.yaw ? r.yaw(t) : 0;
  rider.root.scale.setScalar(RIDER_BASE);
  rider.board.rotation.set(p[1], p[0], p[2]);
  rider.board.position.set(p[3], p[4], p[5]);
  const rk = r.riderScale ? r.riderScale(t) : 1;
  rider.board.scale.setScalar(rk);
  rider.body.scale.setScalar(rk);
  rider.body.position.y = 0.57 - 0.5 * rk;
  rider.body.rotation.z = r.lean ? r.lean(t) : 0;
  rider.head.rotation.z = r.headTilt ? r.headTilt(t) : 0;
  rider.head.rotation.y = r.headTurn ? r.headTurn(t) : 0;
  rider.head.scale.setScalar(r.headScale ? r.headScale(t) : 1);
  for (const [name, s] of [["armL", -1], ["armR", 1]]) {
    const a = r[name] ? r[name](t) : [0.16, 0, 0];
    const arm = rider.arms[name];
    arm.rotation.set(a[1] ?? 0, a[2] ?? 0, s * (a[0] ?? 0.16));
  }
  rider.root.updateMatrixWorld(true);
  const v = new THREE.Vector3(), d = new THREE.Vector3();
  for (const name of ["legL", "legR"]) {
    const boot = rider.boots[name === "legL" ? "bootL" : "bootR"];
    const lg = rider.legs[name];
    const hx = name === "legL" ? -0.11 : 0.11;
    boot.localToWorld(v.set(0, 0.185, 0));
    rider.body.worldToLocal(v);
    d.set(v.x - hx, v.y - HIP_Y, v.z);
    const L = d.length() || 1e-6;
    lg.position.set(hx, HIP_Y, 0);
    lg.quaternion.setFromUnitVectors(DOWN, d.multiplyScalar(1 / L));
    lg.scale.set(1, L / LEG_LEN, 1);
  }
  rider.root.updateMatrixWorld(true);
}

function makeCam(mod, f) {
  const c = new THREE.PerspectiveCamera(mod.fov, W / H, 0.1, 600);
  c.position.set(...mod.cam.pos(f));
  c.up.set(0, 1, 0);
  c.lookAt(...mod.cam.look(f));
  if (mod.cam.roll) c.rotateZ(mod.cam.roll(f));
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return c;
}

// ---- the score of one refined pose against the key frame's targets
function err(p, ctx, mod, f) {
  setPose(p, mod, f);
  const cam = ctx.cam;
  const c = contact(cam);
  const bm = pixelBox(rider.board, cam, true);
  const bd = bodyBox(cam);
  const hd = pixelBox(rider.head, cam);
  let e = 0;
  const add = v => { e += v; };
  if (ctx.slope !== null) add(0.02 * circ180(c.rawSlope - ctx.slope) ** 2);
  if (ctx.endOn !== null && c.end > 25) add(2 * (c.end - 25) ** 2);
  if (ctx.side !== null && c.side !== ctx.side) add(6);
  if (!bm) add(1e6);
  else {
    const r = ctx.boardBox;
    add((((bm[0] + bm[2]) / 2 - (r[0] + r[2]) / 2) ** 2 + ((bm[1] + bm[3]) / 2 - (r[1] + r[3]) / 2) ** 2) / 100);
    const s = Math.sqrt((bm[2] - bm[0]) * (bm[3] - bm[1]) / ((r[2] - r[0]) * (r[3] - r[1])));
    add(30 * Math.log(s) ** 2);
    add(100 * Math.max(0, 0.75 / s - 1) ** 2 + 100 * Math.max(0, s / 1.33 - 1) ** 2);
  }
  if (!bd) add(1e6);
  else if (ctx.bodyBox) {
    const r = ctx.bodyBox;
    add(0.5 * (((bd[0] + bd[2]) / 2 - (r[0] + r[2]) / 2) ** 2 + ((bd[1] + bd[3]) / 2 - (r[1] + r[3]) / 2) ** 2) / 100);
    const s = Math.sqrt((bd[2] - bd[0]) * (bd[3] - bd[1]) / ((r[2] - r[0]) * (r[3] - r[1])));
    add(15 * Math.log(s) ** 2);
  }
  if (hd && ctx.headBox) {
    const r = ctx.headBox;
    add(0.5 * (((hd[0] + hd[2]) / 2 - (r[0] + r[2]) / 2) ** 2 + ((hd[1] + hd[3]) / 2 - (r[1] + r[3]) / 2) ** 2) / 100);
  }
  if (!inJumpWin(f)) add(5 * Math.max(0, c.tilt - 5.5) ** 2);
  if (inAir(f)) add(20 * Math.max(0, 0.06 - c.low) ** 2);
  else if (!inJumpWin(f)) add(0.5 * Math.max(0, Math.abs(c.low) - 0.25) ** 2);
  if (ctx.priorQ) {
    const q = new THREE.Quaternion().setFromRotationMatrix(rider.board.matrixWorld);
    const ang = 2 * Math.acos(Math.min(1, Math.abs(q.dot(ctx.priorQ))));
    add(ctx.priorW * ang ** 2);
  }
  if (ctx.side === null) add(0.02 * p[1] ** 2);
  return e;
}

// ---- the analytic pre-filter: slope / side / end / tilt / height / box from the orientation
// alone (no vertex walk), so the grid stays cheap. theta in radians mod pi, roll, pitch, off.
const _R = new THREE.Matrix4();
let DBGQ = false; // when true, rejected candidates carry the first failed filter as `why`
const rej = w => (DBGQ ? { sc: 1e9, why: w } : null);
// prefilter strictness ladder: level 0 is the working margin, 1/2 loosen slope/height/box limits
// until a key whose feasible set looks empty (f426: the far camera makes the board 82x33 px)
// still yields candidates to refine; the real gates are only re-checked by err() and the check
const LV = [
  { slope: 14, slopeJ: 20, end: 25, side: true, tilt: 5.5, height: 0.35, centre: 32, sizeLo: 0.75, sizeHi: 1.33 },
  { slope: 20, slopeJ: 26, end: 35, side: true, tilt: 8, height: 0.5, centre: 48, sizeLo: 0.7, sizeHi: 1.45 },
  { slope: 90, slopeJ: 90, end: 90, side: false, tilt: 12, height: 0.8, centre: 1e9, sizeLo: 0.6, sizeHi: 1.6 },
];
function quickScore(theta, roll, pitch, off, ctx, mod, f, lvl = 0) {
  const r = mod.rider || {};
  const rk = r.riderScale ? r.riderScale(f) : 1;
  const rootYaw = r.yaw ? r.yaw(f) : 0;
  const pos = r.pos ? r.pos(f) : [0, 0, 0];
  // session 53 fix (a): the refine seeds boardYaw = theta - rootYaw, so the seeded WORLD yaw is
  // theta; evaluate the prefilter at the same world yaw (was rootYaw + theta, a mismatch)
  _R.makeRotationFromEuler(new THREE.Euler(roll, theta - rootYaw, pitch, "YXZ"));
  // board world (no ground trick) = T(pos) Ry(rootYaw) S(BASE) T(off) R S(rk)
  const root = new THREE.Matrix4().makeRotationY(rootYaw);
  root.scale(new THREE.Vector3(RIDER_BASE, RIDER_BASE, RIDER_BASE));
  root.setPosition(pos[0], pos[1], pos[2]);
  const M = root.clone()
    .multiply(new THREE.Matrix4().makeTranslation(off[0], off[1], off[2]))
    .multiply(_R);
  M.scale(new THREE.Vector3(rk, rk, rk));
  const me = M.elements;
  // board origin, the local-x image (col0) and the two endpoints of the long axis at +/-0.6 BEXT
  const org = new THREE.Vector3(me[12], me[13], me[14]);
  const col0 = new THREE.Vector3(me[0], me[1], me[2]);
  const axis = col0.clone().normalize();
  const p0 = org.clone().addScaledVector(col0, -0.6 * BEXT), p1 = org.clone().addScaledVector(col0, 0.6 * BEXT);
  const camInv = new THREE.Matrix4().copy(ctx.cam.matrixWorld).invert();
  const pr = v => { const q = v.clone().applyMatrix4(camInv).applyMatrix4(ctx.cam.projectionMatrix); return { x: ((q.x + 1) / 2) * W, y: ((1 - q.y) / 2) * H }; };
  const q0 = pr(p0), q1 = pr(p1);
  let slope = Math.atan2(q1.y - q0.y, q1.x - q0.x) * 57.29578;
  if (slope > 90) slope -= 180; if (slope <= -90) slope += 180;
  const tilt = Math.abs(Math.atan2(p1.y - p0.y, Math.hypot(p1.x - p0.x, p1.z - p0.z))) * 57.29578;
  const cam = ctx.cam.position;
  const up = new THREE.Vector3(me[4], me[5], me[6]);
  const side = up.x * (cam.x - org.x) + up.y * (cam.y - org.y) + up.z * (cam.z - org.z) > 0 ? "top" : "underside";
  const dx = cam.x - org.x, dz = cam.z - org.z;
  const end = Math.acos(Math.min(1, Math.abs(axis.x * dx + axis.z * dz) / (Math.hypot(axis.x, axis.z) * Math.hypot(dx, dz) || 1))) * 57.29578;
  let h = 1e9, x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
  const w = new THREE.Vector3();
  for (const c of CORNERS) {
    w.copy(c).applyMatrix4(M);
    h = Math.min(h, w.y);
    const s = pr(w);
    x1 = Math.min(x1, s.x); x2 = Math.max(x2, s.x); y1 = Math.min(y1, s.y); y2 = Math.max(y2, s.y);
  }
  const rb = ctx.boardBox;
  const cx = (x1 + x2) / 2 - (rb[0] + rb[2]) / 2, cy = (y1 + y2) / 2 - (rb[1] + rb[3]) / 2;
  const sz = Math.sqrt((x2 - x1) * (y2 - y1) / ((rb[2] - rb[0]) * (rb[3] - rb[1])));
  let sc = 0;
  const L = LV[lvl];
  const sl = inJumpWin(f) ? L.slopeJ : L.slope;
  if (ctx.slope !== null) { const d = circ180(slope - ctx.slope); if (d > sl) return rej("slope"); sc += 0.02 * d * d; }
  if (ctx.endOn !== null) { if (end > L.end) return rej("end"); sc += 0.02 * (end - 25) ** 2; }
  if (ctx.side !== null && side !== ctx.side && L.side) return rej("side");
  if (!inJumpWin(f) && tilt > L.tilt) return rej("tilt");
  if (inAir(f)) { if (h < 0.05) return rej("air-low"); }
  else if (!inJumpWin(f)) { if (Math.abs(h) > L.height) return rej("height"); }
  const dxc = cx * cx + cy * cy;
  if (dxc > L.centre * L.centre) return rej("box-centre"); // the place gate's median limit (2.5% of 1280)
  // END-key size relax (T10d): at an END key of an endsoft shot a side-on board projects sz ~1.5-1.7,
  // outside every level's band, so it was rejected and the chain had to pay the end-on swing. Widen
  // the band here and let err()'s box penalties (30*log(s)^2 + the 0.75/1.33 range term) and the size
  // gate's own failure budget decide; the centre limit stays so the board still lands on the box.
  const sizeLo = ctx.endSoft ? 0.55 : L.sizeLo, sizeHi = ctx.endSoft ? 1.8 : L.sizeHi;
  if (sz < sizeLo || sz > sizeHi) return rej("box-size"); // the size gate's own limits
  sc += dxc / 100 + 30 * Math.log(sz) ** 2 + 100 * Math.max(0, 0.75 / sz - 1) ** 2 + 100 * Math.max(0, sz / 1.33 - 1) ** 2;
  return { sc, slope, side, end, tilt, h, sz, cx: Math.round(cx), cy: Math.round(cy) };
}

// ---- descent on the real geometry, from a candidate seed
const RANGE = { 0: [-7, 7], 1: [-1.1, 1.1], 3: [-0.5, 0.5], 4: [-0.3, 0.5], 5: [-0.5, 0.5] };
function descend(start, ctx, mod, f) {
  const pitchLim = inJumpWin(f) ? (nearSnow(f) ? [-0.12, 0.12] : [-2.6, 2.6]) : [-0.12, 0.12];
  const lo = i => (i === 2 ? pitchLim[0] : RANGE[i][0]);
  const hi = i => (i === 2 ? pitchLim[1] : RANGE[i][1]);
  let best = start.slice(), be = err(best, ctx, mod, f);
  for (let pass = 0; pass < 2; pass++)
    for (const st of [0.4, 0.15, 0.05, 0.018, 0.006])
      for (const i of [0, 1, 2, 3, 4, 5])
        for (const d of [st, -st]) {
          const p = best.slice();
          p[i] = Math.min(hi(i), Math.max(lo(i), p[i] + d));
          const e2 = err(p, ctx, mod, f);
          if (e2 < be) { be = e2; best = p; }
        }
  return [best, be];
}

// ---- run
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf("--" + n); return i >= 0 ? +argv[i + 1] : d; };
const WQ = opt("wq", 1), WL = opt("wl", 3), TYPE = argv.includes("--type") ? argv[argv.indexOf("--type") + 1] : null;
const WROLL = opt("wroll", 0.25);
const SRATE = opt("srate", null);
const PRIORJ = opt("priorJ", 0.15); // prior weight inside the jump windows (the old pose drags the landing fit)
const ALLLVL = argv.includes("--all-lvl"); // refine levels 0 AND 1 for every key, not only when 0 is empty
const HARDSIDE = argv.includes("--hardside"); // drop refined candidates that fail the gate's own limits (side / slope 20 / end 35) when a legal one exists - the gates' failure budgets stay for the other shots
// --endsoft[=s03,s15]: drop the end-on condition of the END keys for those shots (bare --endsoft:
// for all). The slope gate counts an END key as "end <= 35" inside its 10% failure budget; where the
// faithful end-on swing would push the shot's turn total over TURN (S15 498-501: the original's board
// really turns side-on -> end-on -> side-on, ~160 deg of yaw inside the shot), spending one or two of
// that budget on a side-on board is cheaper for `steady` than the swing, and the side-on board's box
// still lands inside the size/place limits. The look cost is logged: check the strips.
const _es = argv.find(a => a.startsWith("--endsoft="));
const ENDSOFT = _es ? new Set(_es.slice(10).split(",").map(x => x.toUpperCase())) : argv.includes("--endsoft") ? null : new Set();
const endsoftShot = id => ENDSOFT === null || ENDSOFT.has(id);
// the gate's own limits on ONE refined candidate: side must match, slope within 20 (circ180),
// END keys end <= 35. A candidate failing these would spend the gate's 10% failure budget.
const gateLegal = (c, ctx) =>
  (ctx.side === null || c.side === ctx.side) &&
  (ctx.slope === null || Math.min(Math.abs(c.slope - ctx.slope) % 180, 180 - (Math.abs(c.slope - ctx.slope) % 180)) <= 20) &&
  (ctx.endOn === null || c.end <= 35);
// session 53 fix (b): the refined WORLD yaw of a candidate (rootYaw + descended boardYaw). The
// grid `th` is only the seed; the typed orientation must run through `wth`, not `th`.
const wOf = c => c.wth ?? c.th;
const DBG = argv.includes("--dbg");
const DBG_F = (() => { const i = argv.indexOf("--dbg"); const n = i >= 0 ? argv[i + 1] : null; return n && /^\d+$/.test(n) ? +n : null; })();
// the one full spin of the original (346-360): the board must turn with the rider, so the legs
// inside the window are asked for ~28 deg/frame instead of the calmest 0 (a 180 deg jump about
// the upright costs the gate nothing per key, but reads as no spin at all on the strip)
const SPIN = { S10: { a: 345, b: 360, rate: 28 } };
const SHOTS = argv.filter(a => /^s\d{2}$/i.test(a) && !(DBG && a.toLowerCase() === String(DBG_F)));
const ids = SHOTS.length ? SHOTS : ["s03", "s04", "s06", "s07", "s08", "s09", "s10", "s12", "s14", "s15"];
const outLines = [];
for (const id of ids) {
  const mod = (await import(`../src/shots/${id}.js`)).default;
  const shot = KEYS.shots.find(s => s.id === mod.id.toUpperCase());
  const r = mod.rider || {};
  const rootYawAt = f => (r.yaw ? r.yaw(f) : 0);
  const curOff = f => (r.boardOff ? r.boardOff(f) : [0, 0, 0]);
  const curByaw = f => (r.boardYaw ? r.boardYaw(f) : 0);
  const keys = shot.keys.filter(f => KEYS.keys[f]?.boxes?.board);
  // ---- enumerate candidates per key
  const perKey = new Map();
  for (const f of keys) {
    const k = KEYS.keys[f];
    const ctx = {
      cam: makeCam(mod, f),
      slope: typeof k.slope === "number" ? k.slope : null,
      endOn: typeof k.slope === "string" && !endsoftShot(mod.id.toUpperCase()) ? true : null,
      // an END key of an endsoft shot: no end constraint anywhere (endOn null), and quickScore
      // widens its size band so a side-on board (sz ~1.5-1.7) can be the chain's choice instead of
      // the expensive end-on swing (T10d S15 f498/f501)
      endSoft: typeof k.slope === "string" && endsoftShot(mod.id.toUpperCase()),
      side: k.side ?? null,
      boardBox: k.boxes.board,
      bodyBox: k.boxes.body && !k.covered?.body ? k.boxes.body : null,
      headBox: k.boxes.head && !k.covered?.head ? k.boxes.head : null,
    };
    const rejected = [];
    setPose([curByaw(f), r.boardRoll ? r.boardRoll(f) : 0, r.boardPitch ? r.boardPitch(f) : 0, ...curOff(f)], mod, f);
    ctx.priorQ = new THREE.Quaternion().setFromRotationMatrix(rider.board.matrixWorld);
    ctx.priorW = inJumpWin(f) ? PRIORJ : (k.slope === undefined ? 0.4 : 0.15);
    const cands = [];
    const wasDbg = DBG && (DBG_F === null || DBG_F === f);
    let refined = [], kept = [], lastLvl = 0;
    const levels = ALLLVL ? [0, 1] : [0];
    for (const lvl of levels) {
      lastLvl = lvl;
      cands.length = 0; rejected.length = 0;
      DBGQ = wasDbg;
      const pitches = inJumpWin(f) ? [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4] : [0];
      for (let th = 0; th < Math.PI; th += Math.PI / 90)
        for (const roll of [-0.9, -0.6, -0.35, -0.12, 0, 0.12, 0.35, 0.6, 0.9])
          for (const pitch of pitches) {
            const q = quickScore(th, roll, pitch, curOff(f), ctx, mod, f, lvl);
            if (q) { if (q.why) rejected.push({ th, roll, pitch, why: q.why }); else cands.push({ th, roll, pitch, q }); }
          }
      DBGQ = false;
      // keep a diverse set: best per 30-degree theta sector AND roll sign band AND roll magnitude
      // band (an END key has a narrow theta range, so theta buckets alone dropped every negative
      // roll there - the f77 flip; and the magnitude buckets stop one roll value from monopolising
      // a bucket, which is what made the roll path wobble: f66 could only ever be -0.50)
      cands.sort((a, b) => a.q.sc - b.q.sc);
      kept = [];
      // END keys get 15-degree theta sectors: the gate's own END allowance is end <= 35, i.e. the
      // board may sit up to 35 deg off the camera line, and at 30-degree sectors the best-scoring
      // th (end ~2, straight at the camera) monopolised the bucket and dropped the end 25-35
      // candidates that shorten the neighbouring legs (S15 f498)
      const secW = typeof k.slope === "string" ? 15 : 30;
      for (const c of cands) {
        const rb = c.roll < -0.05 ? 0 : c.roll > 0.05 ? 2 : 1;
        const rm = Math.abs(c.roll) < 0.2 ? 0 : Math.abs(c.roll) < 0.45 ? 1 : 2;
        const b = (Math.floor((c.th * 180 / Math.PI) / secW) * 3 + rb) * 3 + rm;
        if (!kept.some(x => x.b === b)) { kept.push({ ...c, b }); if (kept.length >= 30) break; }
      }
      // refine each with the real geometry
      const ref = [];
      for (const c of kept) {
        const byaw = c.th - rootYawAt(f); // lift handled later; err is lift-invariant except the prior
        const [p, e] = descend([byaw, c.roll, c.pitch, ...curOff(f)], ctx, mod, f);
        const cc = contact(ctx.cam);
        ref.push({ th: c.th, wth: rootYawAt(f) + p[0], roll: p[1], pitch: p[2], off: p.slice(3), err: e, slope: cc.slope, side: cc.side, end: cc.end, tilt: cc.tilt, low: +cc.low.toFixed(2) });
      }
      if (HARDSIDE) {
        // the gate's own limits: side must match, slope within 20 (circ180), END keys end <= 35.
        // A key whose whole set fails (S08 f222: the tall box fits no slope steeper than -12)
        // keeps its best candidate and spends one unit of the gate's 10% budget instead
        const ok = ref.filter(c => gateLegal(c, ctx));
        if (ok.length) ref.length = 0, ref.push(...ok);
      }
      if (ALLLVL) {
        // merge with the other level's refined set, dropping near-duplicates
        // near-duplicate merge: tight enough that a 7-deg roll difference (which the chain legs
        // cost) survives - a loose 0.15-rad roll window collapsed the S14 f471 -0.52 candidate
        for (const c of ref) if (!refined.some(x => Math.abs(x.th - c.th) < 0.04 && Math.abs(x.roll - c.roll) < 0.05 && Math.abs(x.pitch - c.pitch) < 0.08)) refined.push(c);
        refined.sort((a, b) => a.err - b.err);
        if (refined.length > 48) refined.length = 48;
      } else {
        refined = ref;
        refined.sort((a, b) => a.err - b.err);
        if (refined.length || lvl === LV.length - 1) break;
      }
    }
    // post-merge hardside: the --all-lvl merge can RECOMBINE an illegal candidate from a level where
    // no legal one existed at that strictness (S08 f212: the underside th 128 from level 0, while
    // level 1 holds a legal top th 88). The per-level filter above cannot see that; drop it now that
    // the whole set is known - a legal candidate exists, so the illegal one must go, or the DP
    // trades side correctness for a calmer leg (th 128->118 is 10 deg, th 88->118 is 30).
    if (HARDSIDE && refined.length > 1) {
      const okAll = refined.filter(c => gateLegal(c, ctx));
      if (okAll.length) refined = okAll;
    }
    if (!refined.length) {
      // last resort: the currently typed pose, which passes the real gates by construction of
      // the baseline, refined from itself (keeps the chain alive instead of crashing)
      const cur = [(curByaw(f) + rootYawAt(f)) % Math.PI, r.boardRoll ? r.boardRoll(f) : 0, r.boardPitch ? r.boardPitch(f) : 0, ...curOff(f)];
      const [p, e] = descend(cur, ctx, mod, f);
      const cc = contact(ctx.cam);
      refined = [{ th: ((curByaw(f) + rootYawAt(f)) % Math.PI + Math.PI) % Math.PI, wth: rootYawAt(f) + p[0], roll: p[1], pitch: p[2], off: p.slice(3), err: e, slope: cc.slope, side: cc.side, end: cc.end, tilt: cc.tilt, low: +cc.low.toFixed(2) }];
      console.log(`f${f}: NO CANDIDATES at any level - fell back to the current pose (err ${e.toFixed(1)})`);
    }
    perKey.set(f, refined);
    console.log(`f${f}: lvl${lastLvl} ${cands.length} raw -> ${kept.length} kept -> refined; best err ${refined[0]?.err.toFixed(1)} slope ${refined[0]?.slope} (want ${ctx.slope ?? "END"}) ${refined[0]?.side} end ${refined[0]?.end} tilt ${refined[0]?.tilt} low ${refined[0]?.low}`);
    if (DBG && (DBG_F === null || DBG_F === f)) for (const [i, c] of refined.entries())
      console.log(`    #${i} th ${(c.th * 180 / Math.PI).toFixed(0).padStart(4)} wth ${((c.wth ?? c.th) * 180 / Math.PI).toFixed(0).padStart(4)} roll ${c.roll.toFixed(2).padStart(5)} pitch ${c.pitch.toFixed(2).padStart(5)} err ${c.err.toFixed(1).padStart(6)} slope ${String(c.slope).padStart(4)} ${c.side} end ${c.end} tilt ${c.tilt} low ${c.low}`);
    if (wasDbg && rejected.length) {
      const bySign = { neg: {}, zero: {}, pos: {} };
      for (const r of rejected) { const s = r.roll < -0.05 ? "neg" : r.roll > 0.05 ? "pos" : "zero"; bySign[s][r.why] = (bySign[s][r.why] || 0) + 1; }
      console.log(`    rejected ${rejected.length}: neg ${JSON.stringify(bySign.neg)} zero ${JSON.stringify(bySign.zero)} pos ${JSON.stringify(bySign.pos)}`);
      const near = rejected.filter(r => r.roll <= -0.35 && r.th * 180 / Math.PI > 85 && r.th * 180 / Math.PI < 135).slice(0, 12);
      for (const r of near) console.log(`      neg-roll th ${(r.th * 180 / Math.PI).toFixed(0)} roll ${r.roll} pitch ${r.pitch} -> ${r.why}`);
      const bySec = {};
      for (const r of rejected) { const s = Math.floor(r.th * 180 / Math.PI / 15) * 15; (bySec[s] ??= {})[r.why] = (bySec[s][r.why] || 0) + 1; }
      for (const s of Object.keys(bySec).sort((a, b) => a - b)) console.log(`      sec ${s}: ${JSON.stringify(bySec[s])}`);
    }
  }
  // ---- dynamic programming over the keys of this shot
  const kf = [...perKey.keys()].sort((a, b) => a - b);
  if (!kf.length) { console.log(`// ${mod.id}: no board-box keys, nothing to fit`); continue; }
  const N = kf.length;
  const sp = SPIN[mod.id.toUpperCase()] ? (SRATE ? { ...SPIN[mod.id.toUpperCase()], rate: SRATE } : SPIN[mod.id.toUpperCase()]) : null;
  // the lift of (th2 - th1) mod 180 that the typing will use: the one closest to the target
  // advance (0 for a calm leg, the spin rate inside the jump window). Spin legs are costed by
  // how far their per-frame RATE misses the target - a 180 deg upright flip is no turn to the
  // gate but reads as no spin at all, and the plain (angle/frames)^2 term would hide it
  const legDelta = (th1, th2, f1, f2) => {
    const d = th2 - th1;
    const isSpin = !!(sp && f1 >= sp.a && f2 <= sp.b);
    const target = isSpin ? sp.rate * (f2 - f1) * Math.PI / 180 : 0;
    let best = d, bd = Infinity;
    // session 53: lift by the multiple of 180 closest to the target advance, then correct the
    // side. An ODD multiple of 180 flips the board's SIDE (side is not invariant to a 180 yaw
    // flip when roll != 0), but the equivalence Euler(roll, yaw, pitch) ~ Euler(-roll, yaw+180,
    // -pitch) is the SAME physical board, so an odd lift is made side-safe by negating that
    // leg's roll AND pitch (flagged via `flip`); the DP's leg cost and the typed roll/pitch then
    // both use the flipped values, and the gate's mod-180 turn stays small.
    for (let k = -3; k <= 3; k++) { const v = d + k * Math.PI, e = Math.abs(v - target); if (e < bd) { bd = e; best = v; } }
    const flip = ((Math.round(best / Math.PI) % 2) + 2) % 2 === 1;
    return { delta: best, isSpin, flip, rate: Math.abs(best) * 180 / Math.PI / (f2 - f1) };
  };
  const dp = kf.map(f => perKey.get(f).map(c => c.err));
  const back = kf.map(() => []);
  for (let i = 1; i < N; i++) {
    const df = kf[i] - kf[i - 1];
    dp[i] = dp[i].map((e, j) => {
      let best = Infinity, bi = 0;
      for (let m = 0; m < dp[i - 1].length; m++) {
        const a = turnedOP(wOf(perKey.get(kf[i - 1])[m]), perKey.get(kf[i - 1])[m].roll, perKey.get(kf[i - 1])[m].pitch,
          wOf(perKey.get(kf[i])[j]), perKey.get(kf[i])[j].roll, perKey.get(kf[i])[j].pitch);
        const { isSpin, rate } = legDelta(wOf(perKey.get(kf[i - 1])[m]), wOf(perKey.get(kf[i])[j]), kf[i - 1], kf[i]);
        // roll is the carve edge: flipping its sign mid-shot is what the gate reads as the board
        // turning back and forth, so legs are also costed by the roll they change
        const droll = Math.abs(perKey.get(kf[i])[j].roll - perKey.get(kf[i - 1])[m].roll) * 57.29578;
        // Spin legs were costed by the rate match ONLY, so the spin could tumble: the gate sums the
        // per-frame 3D path and a wild roll/pitch swing adds ~100 deg on top of the yaw (S10 read
        // 711 > 700). A snowboard spin is mostly yaw, so cost the spin's roll/pitch change too -
        // gently (a fifth of the carve weight) so the rate match still leads and the box-fit pitch
        // (which the jump boxes require) is not fought, only the free roll swings.
        const c = dp[i - 1][m] + (isSpin ? 3 * (rate - sp.rate) ** 2 + WROLL * 0.2 * (droll * droll)
          : WQ * (a / df) ** 2 + WL * a + WROLL * droll * droll);
        if (c < best) { best = c; bi = m; }
      }
      back[i][j] = bi;
      return e + best;
    });
  }
  let bj = 0;
  for (let j = 0; j < dp[N - 1].length; j++) if (dp[N - 1][j] < dp[N - 1][bj]) bj = j;
  const path = new Array(N);
  path[N - 1] = bj;
  for (let i = N - 1; i > 0; i--) path[i - 1] = back[i][path[i]];
  // ---- report the chain and type it
  console.log(`// ===== ${mod.id.toUpperCase()}  (chain cost ${dp[N - 1][bj].toFixed(1)})`);
  const chain = kf.map((f, i) => ({ f, c: perKey.get(f)[path[i]] }));
  let total = 0;
  for (let i = 0; i < chain.length; i++) {
    const { f, c } = chain[i];
    const leg = i ? turnedOP(wOf(chain[i - 1].c), chain[i - 1].c.roll, chain[i - 1].c.pitch, wOf(c), c.roll, c.pitch) : 0;
    total += leg;
    console.log(`  f${f}  th ${(c.th * 180 / Math.PI).toFixed(0).padStart(4)}  wth ${((c.wth ?? c.th) * 180 / Math.PI).toFixed(0).padStart(4)}  rootYaw ${(rootYawAt(f) * 180 / Math.PI).toFixed(0).padStart(4)}  roll ${c.roll.toFixed(2).padStart(5)}  pitch ${c.pitch.toFixed(2).padStart(5)}  off [${c.off.map(v => v.toFixed(2)).join(", ")}]  leg ${leg.toFixed(0).padStart(3)} (${(leg / (i ? f - chain[i - 1].f : 1)).toFixed(1)}/f)  err ${c.err.toFixed(1)}  slope ${c.slope} ${c.side} end ${c.end} tilt ${c.tilt} low ${c.low}`);
  }
  console.log(`  chain total ${total.toFixed(0)} deg (limit ${TURN[mod.id.toUpperCase()]})`);
  // typed values: the chain thetas lifted to run on continuously (first key closest to the
  // current board's world theta, then each leg by the same lift rule the DP cost used); the
  // theta_target is the piecewise-linear path through them and boardYaw = theta_target - rootYaw
  // is keyed at EVERY frame of the shot, so theta(f) equals the calm target exactly at every
  // measured frame (the root yaw's S-curves are cancelled by construction, not by the Hermite)
  const typed = [];
  const typedSign = []; // physical branch of each chain key: +1 / -1 (TH == wth mod 360 / mod 180)
  let TH = (() => {
    const cur = curByaw(kf[0]) + rootYawAt(kf[0]);
    const w0 = wOf(chain[0].c);
    let best = w0, bd = Infinity;
    for (let k = -3; k <= 3; k++) { const v = w0 + k * Math.PI, e = Math.abs(v - cur); if (e < bd) { bd = e; best = v; } }
    return best;
  })();
  typed.push([kf[0], TH]);
  typedSign.push(((Math.round((TH - wOf(chain[0].c)) / Math.PI) % 2) + 2) % 2 === 0 ? 1 : -1);
  for (let i = 1; i < chain.length; i++) {
    const { delta } = legDelta(wOf(chain[i - 1].c), wOf(chain[i].c), chain[i - 1].f, chain[i].f);
    TH += delta;
    typed.push([chain[i].f, TH]);
    typedSign.push(((Math.round((TH - wOf(chain[i].c)) / Math.PI) % 2) + 2) % 2 === 0 ? 1 : -1);
  }
  const thetaAt = f => {
    if (f <= typed[0][0]) return typed[0][1];
    for (let i = 1; i < typed.length; i++) if (f <= typed[i][0]) {
      const [f0, t0] = typed[i - 1], [f1, t1] = typed[i];
      return t0 + (t1 - t0) * (f - f0) / (f1 - f0);
    }
    return typed[typed.length - 1][1];
  };
  const dense = [];
  for (let f = Math.min(shot.from, typed[0][0]); f <= Math.min(shot.to, 516); f++)
    dense.push([f, thetaAt(f) - rootYawAt(f)]);
  // roll/pitch/off keyed at EVERY frame too, linearly between the chain keys: the Hermite of a
  // sparse track peaks at 1.5x the leg average mid-leg, which is what pushes the per-frame turn
  // over the 20 deg gate between keys; linear keeps every frame at or below the leg's average.
  // Each chain key carries the physical branch sign (typedSign): an odd-180 lift is made
  // side-safe by negating that key's roll AND pitch, so the interpolation runs in the same
  // physical branch on both sides of the leg.
  const denseRoll = [], densePitch = [], denseOff = [];
  for (let f = Math.min(shot.from, chain[0].f); f <= Math.min(shot.to, 516); f++) {
    let i = 0; while (i < chain.length - 1 && chain[i + 1].f <= f) i++;
    const a = chain[i], b = chain[Math.min(i + 1, chain.length - 1)];
    const sa = typedSign[i], sb = typedSign[Math.min(i + 1, chain.length - 1)];
    const u = f <= a.f || b.f === a.f ? 0 : f >= b.f ? 1 : (f - a.f) / (b.f - a.f);
    const mix = (x, y) => x + (y - x) * u;
    denseRoll.push([f, mix(sa * a.c.roll, sb * b.c.roll)]);
    densePitch.push([f, mix(sa * a.c.pitch, sb * b.c.pitch)]);
    denseOff.push([f, a.c.off.map((v, j) => mix(v, b.c.off[j]))]);
  }
  console.log("  typed theta: " + typed.map(([f, t]) => `f${f}:${(t * 180 / Math.PI).toFixed(0)}`).join(" "));
  const num = v => Array.isArray(v) ? `[${v.map(x => (+x).toFixed(3)).join(", ")}]` : (+v).toFixed(3);
  const fmt = (ch, vals) => `${ch}: track([${vals.map(([f, v]) => `[${f}, ${num(v)}]`).join(", ")}]),`;
  outLines.push(`// ===== ${mod.id.toUpperCase()}`);
  outLines.push("    " + fmt("boardYaw", dense));
  outLines.push("    " + fmt("boardRoll", denseRoll));
  outLines.push("    " + fmt("boardPitch", densePitch));
  outLines.push("    " + fmt("boardOff", denseOff));
}
if (TYPE) { writeFileSync(TYPE, outLines.join("\n") + "\n"); console.log(`-> ${TYPE}`); }