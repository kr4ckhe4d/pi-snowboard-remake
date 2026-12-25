// fit-t10c.mjs: offline fitter for the board's direction and side (T10c).
// For every key frame with a measured board box it searches boardYaw / boardRoll / boardPitch
// and the board offset, so the drawn board matches keys.json the way tools/film.mjs measures:
// flat on the snow outside the jumps (tilt <= 7 deg along its length), running the measured way
// across the picture (slope within the 20 deg gate, mod 180 because both ends are alike) and
// showing the measured side (top or underside). The board's Euler order is YXZ (see capybara.js):
// yaw about the vertical keeps the long axis horizontal, roll about the length is the carve.
// Prints fitted keys to type into src/shots/s0X.js. Offline only: reads reference/, never shipped.
import * as THREE from "three";
import { makeCapybara, HIP_Y, LEG_LEN } from "../src/models/capybara.js";
import { W, H } from "../src/solve.js";
import { readFileSync } from "node:fs";

// the board texture draws on a canvas; Node has none, so a no-op 2d context stands in
if (typeof document === "undefined") {
  const ctx = new Proxy({}, {
    get: (t, k) => (k === "measureText" ? () => ({ width: 10 }) : () => undefined),
    set: () => true,
  });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
}
const KEYS = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const rider = makeCapybara();
const RIDER_BASE = rider.root.scale.x;
const JUMPS = [[167, 184], [346, 360], [503, 516]];
const inJumpWin = f => JUMPS.some(([a, b]) => f >= a - 2 && f <= b + 2);
const inAir = f => JUMPS.some(([a, b]) => f >= a + 4 && f <= b - 3);
const circ180 = d => { const m = Math.abs(d) % 180; return m > 90 ? 180 - m : m; };

// ---- the projected pixel box of one group, clipped exactly like the tool's MEASURE
function pixelBox(group, cam, skipBoots) {
  const inv = new THREE.Matrix4().copy(cam.matrixWorld).invert();
  const v = new THREE.Vector3();
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9, any = false;
  const underBoot = o => {
    for (let p = o; p; p = p.parent) if (p === rider.boots.bootL || p === rider.boots.bootR) return true;
    return false;
  };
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
    if (m.isMesh && m.visible && m.geometry?.attributes.position) {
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
  const side = m[4] * (c.x - m[12]) + m[5] * (c.y - m[13]) + m[6] * (c.z - m[14]) > 0 ? "top" : "underside";
  return { low, tilt: Math.round(tilt), slope: Math.round(slope), side, rawSlope: slope };
}

// ---- set the whole rider like applyShot does, with the searched board channels in p
// p = [boardYaw, boardRoll, boardPitch, box, boy, boz]
const DOWN = new THREE.Vector3(0, -1, 0);
function setPose(p, mod, f) {
  const r = mod.rider || {}, t = f;
  rider.root.position.set(...r.pos(t));
  rider.root.rotation.y = r.yaw ? r.yaw(t) : 0;
  rider.root.scale.setScalar(RIDER_BASE);
  rider.board.rotation.set(p[1], p[0], p[2]); // x roll, y yaw, z pitch; order YXZ set in the model
  rider.board.position.set(p[3], p[4], p[5]);
  rider.board.scale.setScalar(r.boardScale ? r.boardScale(t) : 1);
  const rk = r.riderScale ? r.riderScale(t) : 1;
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

// ---- the score of one pose against the key frame's targets; DBG collects the per-term values
let DBG = null;
function err(p, ctx, mod, f) {
  setPose(p, mod, f);
  const cam = ctx.cam;
  const c = contact(cam);
  const bm = pixelBox(rider.board, cam, true);
  const bd = bodyBox(cam);
  const hd = pixelBox(rider.head, cam);
  const terms = {};
  let e = 0;
  const add = (name, v) => { terms[name] = +v.toFixed(2); e += v; };
  // direction across the picture
  if (ctx.slope !== null) add("slope", 0.02 * circ180(c.rawSlope - ctx.slope) ** 2);
  else add("slopePrior", 0.004 * (c.rawSlope - ctx.slopePrior) ** 2);
  // visible side
  if (ctx.side !== null && c.side !== ctx.side) add("side", 6);
  // board box: centre and size against the measured one
  if (!bm) add("board", 1e6);
  else {
    const r = ctx.boardBox;
    let v = (((bm[0] + bm[2]) / 2 - (r[0] + r[2]) / 2) ** 2 + ((bm[1] + bm[3]) / 2 - (r[1] + r[3]) / 2) ** 2) / 100;
    const s = Math.sqrt((bm[2] - bm[0]) * (bm[3] - bm[1]) / ((r[2] - r[0]) * (r[3] - r[1])));
    v += 30 * Math.log(s) ** 2;
    v += 100 * Math.max(0, 0.75 / s - 1) ** 2 + 100 * Math.max(0, s / 1.33 - 1) ** 2;
    add("board", v);
  }
  // body box (with the boots): must not drift while the board turns
  if (!bd) add("body", 1e6);
  else {
    const r = ctx.bodyBox;
    if (r) {
      let v = 0.5 * (((bd[0] + bd[2]) / 2 - (r[0] + r[2]) / 2) ** 2 + ((bd[1] + bd[3]) / 2 - (r[1] + r[3]) / 2) ** 2) / 100;
      const s = Math.sqrt((bd[2] - bd[0]) * (bd[3] - bd[1]) / ((r[2] - r[0]) * (r[3] - r[1])));
      v += 15 * Math.log(s) ** 2;
      add("body", v);
    }
  }
  if (hd && ctx.headBox) {
    const r = ctx.headBox;
    add("head", 0.5 * (((hd[0] + hd[2]) / 2 - (r[0] + r[2]) / 2) ** 2 + ((hd[1] + hd[3]) / 2 - (r[1] + r[3]) / 2) ** 2) / 100);
  }
  // flat on the snow outside the jumps; in the air the board must be above it
  if (!inJumpWin(f)) add("tilt", 5 * Math.max(0, c.tilt - 5.5) ** 2);
  if (inAir(f)) add("low", 20 * Math.max(0, 0.06 - c.low) ** 2);
  else if (!inJumpWin(f)) add("low", 0.5 * Math.max(0, Math.abs(c.low) - 0.25) ** 2);
  // stay near the orientation the shot already draws where nothing targets the board
  if (ctx.priorW > 0) {
    const q = new THREE.Quaternion().setFromRotationMatrix(rider.board.matrixWorld);
    const ang = 2 * Math.acos(Math.min(1, Math.abs(q.dot(ctx.priorQ))));
    add("prior", ctx.priorW * ang ** 2);
  }
  if (ctx.side === null) add("roll", 0.02 * p[1] ** 2); // no side target: a mild roll keeps the carve sane
  if (DBG) DBG.push({ p: p.map(v => +v.toFixed(3)), e: +e.toFixed(1), terms, slope: c.slope, side: c.side, tilt: c.tilt, low: +c.low.toFixed(2) });
  return e;
}

// ---- search
const NAME = ["boardYaw", "boardRoll", "boardPitch", "box", "boy", "boz"];
const RANGE = { 0: [-7, 7], 1: [-1.1, 1.1], 3: [-0.5, 0.5], 4: [-0.3, 0.5], 5: [-0.5, 0.5] };
const argv = process.argv.slice(2);
const DBGf = argv.includes("--dbg") ? +argv[argv.indexOf("--dbg") + 1] : null;
const ARGS = argv.filter(a => !a.startsWith("--") && !(argv[argv.indexOf(a) - 1] === "--dbg"));
const SHOTS = ARGS.length ? ARGS : ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08", "s09", "s10", "s11", "s12", "s13", "s14", "s15"];
for (const id of SHOTS) {
  const mod = (await import(`../src/shots/${id}.js`)).default;
  const keys = KEYS.shots.find(s => s.id === mod.id.toUpperCase()).keys;
  const out = [];
  for (const f of keys) {
    const k = KEYS.keys[f];
    const boardBox = k.boxes?.board;
    if (!boardBox) continue;
    const t = f;
    const cur = [
      mod.rider.boardYaw ? mod.rider.boardYaw(t) : 0,
      mod.rider.boardRoll ? mod.rider.boardRoll(t) : 0,
      mod.rider.boardPitch ? mod.rider.boardPitch(t) : 0,
      ...(mod.rider.boardOff ? mod.rider.boardOff(t) : [0, 0, 0]),
    ];
    // the orientation the shot draws right now (after the YXZ order change): the prior for the
    // frames keys.json gives no direction or side to
    setPose(cur, mod, f);
    const priorQ = new THREE.Quaternion().setFromRotationMatrix(rider.board.matrixWorld);
    const ctx = {
      cam: makeCam(mod, f),
      slope: typeof k.slope === "number" ? k.slope : null,
      slopePrior: contact(makeCam(mod, f)).rawSlope,
      side: k.side ?? null,
      boardBox,
      bodyBox: k.boxes?.body && !k.covered?.body ? k.boxes.body : null,
      headBox: k.boxes?.head && !k.covered?.head ? k.boxes.head : null,
      priorQ,
      priorW: k.slope === undefined || typeof k.slope === "string" ? (k.side ? 0.15 : 0.4) : 0,
    };
    // the gate fails on tilt > 7 ROUNDED degrees: 0.125 rad = 7.17 deg rounds to 7 and passes,
    // 0.13 = 7.45 is the last that rounds to 7; keep the margin small but on the safe side
    const pitchLim = inJumpWin(f) ? [-2.6, 2.6] : [-0.125, 0.125];
    const free = [0, 1, 2, 3, 4, 5];
    const lo = i => (i === 2 ? pitchLim[0] : RANGE[i][0]);
    const hi = i => (i === 2 ? pitchLim[1] : RANGE[i][1]);
    const descend = start => {
      let best = start.slice(), be = err(best, ctx, mod, f);
      for (let pass = 0; pass < 2; pass++)
        for (const st of [0.5, 0.2, 0.08, 0.03, 0.012, 0.005])
          for (const i of free) {
            for (const d of [st, -st]) {
              const p = best.slice();
              p[i] = Math.min(hi(i), Math.max(lo(i), p[i] + d));
              const e2 = err(p, ctx, mod, f);
              if (e2 < be) { be = e2; best = p; }
            }
          }
      return [best, be];
    };
    let best = null, be = 1e18;
    if (DBGf === f) DBG = [];
    const seeds = [];
    for (const dy of [0, Math.PI / 2, -Math.PI / 2, Math.PI])
      for (const rp of [[0, 0], [cur[1], cur[2]]]) seeds.push([cur[0] + dy, rp[0], rp[1], cur[3], cur[4], cur[5]]);
    for (const s of seeds) {
      const [b2, e2] = descend(s);
      if (e2 < be) { be = e2; best = b2; }
    }
    if (DBGf === f) {
      const curE = err(cur, ctx, mod, f);
      const seen = new Map();
      for (const d of DBG) seen.set(d.p.join(","), d);
      console.log(`-- dbg f${f}: cur pose err ${curE.toFixed(1)} terms ${JSON.stringify([...seen.values()].find(d => d.p.join() === cur.map(v => v.toFixed(3)).join())?.terms ?? {})}`);
      for (const d of [...seen.values()].sort((a, b) => a.e - b.e).slice(0, 3))
        console.log(`   p [${d.p.join(", ")}] err ${d.e} slope ${d.slope} ${d.side} tilt ${d.tilt} low ${d.low}  ${JSON.stringify(d.terms)}`);
      DBG = null;
    }
    setPose(best, mod, f);
    const c = contact(ctx.cam);
    const bm = pixelBox(rider.board, ctx.cam, true);
    const s = bm ? Math.sqrt((bm[2] - bm[0]) * (bm[3] - bm[1]) / ((boardBox[2] - boardBox[0]) * (boardBox[3] - boardBox[1]))) : 0;
    const dx = bm ? Math.round((bm[0] + bm[2]) / 2 - (boardBox[0] + boardBox[2]) / 2) : 999;
    const dy = bm ? Math.round((bm[1] + bm[3]) / 2 - (boardBox[1] + boardBox[3]) / 2) : 999;
    const off = ctx.slope === null ? 0 : circ180(c.rawSlope - ctx.slope);
    const sideOk = ctx.side === null ? "-" : c.side === ctx.side ? "ok" : `WANT ${ctx.side}`;
    out.push(`f${f}: boardYaw ${best[0].toFixed(2)} boardRoll ${best[1].toFixed(2)} boardPitch ${best[2].toFixed(2)} boardOff [${best.slice(3).map(v => v.toFixed(2)).join(", ")}]` +
      `   slope ${c.slope >= 0 ? "+" : ""}${c.slope}${ctx.slope === null ? "" : ` want ${ctx.slope >= 0 ? "+" : ""}${ctx.slope} (${off >= 0 ? "+" : ""}${off.toFixed(0)})`}` +
      ` side ${c.side} ${sideOk} tilt ${c.tilt} low ${c.low.toFixed(2)} x${s.toFixed(2)} d(${dx},${dy})  (err ${be.toFixed(1)})`);
  }
  console.log(`// ===== ${mod.id.toUpperCase()}`);
  for (const l of out) console.log(l);
}