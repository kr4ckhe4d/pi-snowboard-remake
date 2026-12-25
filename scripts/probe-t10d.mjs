// probe-t10d.mjs: pose the rider at any frame from a shot module (or from the typed tracks in a
// file) and print the board numbers the tool's ground/slope/side gates read, plus the ground
// trick's k. Offline only: reads src/shots (and optionally out/t10d-typed2.txt), never reference/.
// Usage: node scripts/probe-t10d.mjs s08 222 [s08 231 ...]        current src tracks
//        node scripts/probe-t10d.mjs --typed 222 231 ...           board channels from the typed file
//        node scripts/probe-t10d.mjs --all                        every 2nd frame 0..516, violations only
import * as THREE from "three";
import { makeCapybara } from "../src/models/capybara.js";
import { SHOTS, shotOf } from "../src/timeline.js";
import { readFileSync } from "node:fs";

if (typeof document === "undefined") {
  const ctx = new Proxy({}, { get: (t, k) => (k === "measureText" ? () => ({ width: 10 }) : () => undefined), set: () => true });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
}
const rider = makeCapybara();
const RIDER_BASE = rider.root.scale.x;
const JUMPS = [[167, 184], [346, 360], [503, 516]];
const inJumpWin = f => JUMPS.some(([a, b]) => f >= a - 2 && f <= b + 2);
const onSnowF = f => f >= 0 && f < 501 && !inJumpWin(f);
const inAir = f => JUMPS.some(([a, b]) => f >= a + 4 && f <= b - 3);

// typed tracks (dense boardYaw/roll/pitch/off per shot) override the shot's own channels
const TYPED = process.argv.includes("--typed");
let typed = {};
if (TYPED) {
  const txt = readFileSync(new URL("../out/t10d-typed2.txt", import.meta.url), "utf8");
  for (const sec of txt.split("// ===== ").slice(1)) {
    const id = sec.slice(0, 3);
    const get = ch => { const m = sec.match(new RegExp(ch + ": track\\(\\[(.*)\\]\\),")); return m ? JSON.parse("[" + m[1] + "]") : null; };
    const tr = keys => { const f = keys.map(k => k[0]), v = keys.map(k => k[1]); return t => { if (t <= f[0]) return v[0]; if (t >= f[f.length - 1]) return v[v.length - 1]; let i = 0; while (f[i + 1] <= t) i++; const u = (t - f[i]) / (f[i + 1] - f[i]); const a = v[i], b = v[i + 1]; return Array.isArray(a) ? a.map((x, j) => x + (b[j] - x) * u) : a + (b - a) * u; }; };
    typed[id] = { boardYaw: tr(get("boardYaw")), boardRoll: tr(get("boardRoll")), boardPitch: tr(get("boardPitch")), boardOff: tr(get("boardOff")) };
  }
}

const mods = {};
for (const s of SHOTS) { const id = s.id.toLowerCase(); if (id === "s16" || id === "s17") continue; mods[id] = (await import(`../src/shots/${id}.js`)).default; }

const DOWN = new THREE.Vector3(0, -1, 0);
function setPose(mod, f, board) {
  const r = mod.rider || {};
  rider.root.position.set(...r.pos(f));
  rider.root.rotation.y = r.yaw ? r.yaw(f) : 0;
  rider.root.scale.setScalar(RIDER_BASE);
  rider.board.rotation.set(board[1], board[0], board[2]);
  rider.board.position.set(board[3], board[4], board[5]);
  rider.board.scale.setScalar(r.boardScale ? r.boardScale(f) : 1);
  const rk = r.riderScale ? r.riderScale(f) : 1;
  rider.body.scale.setScalar(rk);
  rider.body.position.y = 0.57 - 0.5 * rk;
  rider.body.rotation.z = r.lean ? r.lean(f) : 0;
  rider.head.rotation.z = r.headTilt ? r.headTilt(f) : 0;
  rider.head.rotation.y = r.headTurn ? r.headTurn(f) : 0;
  rider.head.scale.setScalar(r.headScale ? r.headScale(f) : 1);
  for (const [name, s] of [["armL", -1], ["armR", 1]]) {
    const a = r[name] ? r[name](f) : [0.16, 0, 0];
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
    d.set(v.x - hx, v.y - 0.57, v.z);
    const L = d.length() || 1e-6;
    lg.position.set(hx, 0.57, 0);
    lg.quaternion.setFromUnitVectors(DOWN, d.multiplyScalar(1 / L));
    lg.scale.set(1, L / 0.62, 1);
  }
  rider.root.updateMatrixWorld(true);
}

// the tool's CONTACT, copied from tools/film.mjs (the gate this replicates)
function contact() {
  const b = rider.board;
  b.updateWorldMatrix(true, true);
  const cam = camera;
  const inv = b.matrixWorld.clone().invert();
  let low = 1e9, X = 0, Z = 0;
  const walk = m => {
    for (let p = m; p; p = p.parent) if (p === rider.boots.bootL || p === rider.boots.bootR) return;
    if (m.isMesh && m.visible && m.geometry?.attributes?.position) {
      const p = m.geometry.attributes.position;
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
        if (v.y < low) low = v.y;
        const q = v.clone().applyMatrix4(inv);
        X = Math.max(X, Math.abs(q.x)); Z = Math.max(Z, Math.abs(q.z));
      }
    }
    for (const c of m.children) walk(c);
  };
  walk(b);
  const hl = Math.max(X, Z);
  const e = [-0.6, 0.6].map(k => {
    const v = new THREE.Vector3(X > Z ? k * hl : 0, 0, X > Z ? 0 : k * hl).applyMatrix4(b.matrixWorld);
    return { h: v.y, g: [v.x, v.z] };
  });
  const tilt = Math.abs(Math.atan2(e[1].h - e[0].h, Math.hypot(e[1].g[0] - e[0].g[0], e[1].g[1] - e[0].g[1]))) * 57.29578;
  return { low, tilt: Math.round(tilt), rawTilt: tilt };
}

let camera;
function makeCam(mod, f) {
  const c = new THREE.PerspectiveCamera(mod.fov, 1280 / 720, 0.1, 600);
  c.position.set(...mod.cam.pos(f));
  c.up.set(0, 1, 0);
  c.lookAt(...mod.cam.look(f));
  if (mod.cam.roll) c.rotateZ(mod.cam.roll(f));
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return c;
}

function report(id, f) {
  const mod = mods[id], r = mod.rider || {};
  camera = makeCam(mod, f);
  const t = typed[id.toUpperCase()] && TYPED ? typed[id.toUpperCase()] : {};
  const board = [
    (t.boardYaw ?? r.boardYaw ?? (() => 0))(f),
    (t.boardRoll ?? r.boardRoll ?? (() => 0))(f),
    (t.boardPitch ?? r.boardPitch ?? (() => 0))(f),
    ...((t.boardOff ?? r.boardOff ?? (() => [0, 0, 0]))(f)),
  ];
  setPose(mod, f, board);
  const c = contact();
  // the ground trick: k = (H - a)/(H - h), a = 0 on the snow / own track in the jumps
  const p = r.pos(f);
  const off = board[4];
  const h = p[1] + off - 0.03;
  const H = camera.position.y;
  let k = H / (H - h);
  const kBad = !(k > 0.3) || k > 3;
  if (kBad) k = 1;
  const bad = [];
  if (onSnowF(f)) {
    if (c.tilt > 7) bad.push(`tilt ${c.tilt}`);
    if (c.low > 0.02 || c.low < -0.1) bad.push(`low ${c.low.toFixed(2)}`);
  }
  if (inAir(f) && c.low < 0.05) bad.push(`air-low ${c.low.toFixed(2)}`);
  if (kBad) bad.push(`k ${k.toFixed(2)} OUT OF CLAMP`);
  return { f, tilt: c.tilt, rawTilt: +c.rawTilt.toFixed(1), low: +c.low.toFixed(2), k: +k.toFixed(2), bad };
}

const argv = process.argv.slice(2);
if (argv.includes("--all")) {
  let n = 0;
  for (let f = 0; f <= 516; f += 2) {
    const s = shotOf(f);
    const id = s.id.toLowerCase();
    if (id === "s16" || id === "s17") continue;
    const q = report(id, f);
    if (q.bad.length) { console.log(`${s.id} f${q.f}: ${q.bad.join(", ")}  (tilt ${q.tilt} low ${q.low} k ${q.k})`); n++; }
  }
  console.log(n ? `${n} violations` : "all even frames 0..516 pass ground/air/k");
} else {
  for (let i = 0; i < argv.length; i++)
    if (/^s\d\d$/i.test(argv[i])) {
      const q = report(argv[i].toLowerCase(), +argv[i + 1]);
      console.log(`${q.f}: tilt ${q.tilt} (raw ${q.rawTilt})  low ${q.low}  k ${q.k}  ${q.bad.length ? "<<< " + q.bad.join(", ") : "ok"}`);
    }
}