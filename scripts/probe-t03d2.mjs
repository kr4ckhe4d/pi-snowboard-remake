// probe-t03d2.mjs: offline orientation probe for the size gate (T03d2).
// For the given shots and frames it grid-searches (yaw, boardYaw) - and optionally root x/z -
// with an error that cares about the SIZE of the projected boxes (the fitter only guards absurd
// sizes), so frames whose board reads too big/small because of orientation can be fixed.
// Usage: node scripts/probe-t03d2.mjs s04 78,84,90,102,108,114,119 [--pos]
//   --pos  also search root x and z (default: keep the track values)
// Prints the best few (yaw, boardYaw) per frame with the resulting dx,dy,size of each box.
import * as THREE from "three";
import { makeCapybara } from "../src/models/capybara.js";
import { W, H } from "../src/solve.js";
import { readFileSync } from "node:fs";

const KEYS = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const rider = makeCapybara();

function pixelBox(group, cam) {
  const inv = new THREE.Matrix4().copy(cam.matrixWorld).invert();
  const v = new THREE.Vector3();
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9, any = false;
  group.traverse(o => {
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
  return any ? [x1, y1, x2, y2] : null;
}

function makeCam(fov, pos, look, roll) {
  const c = new THREE.PerspectiveCamera(fov, W / H, 0.1, 600);
  c.position.set(...pos);
  c.up.set(0, 1, 0);
  c.lookAt(...look);
  if (roll) c.rotateZ(roll);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return c;
}

const args = process.argv.slice(2);
const searchPos = args.includes("--pos");
const searchLean = args.includes("--lean");
// argv: shot id, then that shot's frames (comma list), repeated; --pos / --lean are global flags
const perShot = new Map();
for (const a of args) {
  if (/^s\d\d$/i.test(a)) perShot.set(a.toLowerCase(), []);
  else if (/^[\d,]+$/.test(a)) { const k = [...perShot.keys()].pop(); if (k) perShot.get(k).push(...a.split(",").filter(Boolean).map(Number)); }
}
if (!perShot.size) perShot.set("s04", [78, 84, 90, 102, 108, 114, 119]);

for (const [id, frames] of perShot) {
  const mod = (await import(`../src/shots/${id}.js`)).default;
  const list = frames.length ? frames : KEYS.shots.find(s => s.id === mod.id.toUpperCase()).keys;
  console.log(`// ===== ${mod.id.toUpperCase()} fov ${mod.fov}`);
  for (const f of list) {
    const e = KEYS.keys[f];
    if (!e) continue;
    const ref = {};
    for (const n of ["head", "body", "board"]) if (e.boxes[n] && !((e.covered || {})[n])) ref[n] = e.boxes[n];
    if (!Object.keys(ref).length) continue;
    const cam = makeCam(mod.fov, mod.cam.pos(f), mod.cam.look(f), mod.cam.roll ? mod.cam.roll(f) : 0);
    const base = mod.rider.pos(f);
    const set = p => {
      rider.root.position.set(p[0], p[1], p[2]);
      rider.root.rotation.y = p[3];
      rider.body.rotation.z = p[4];
      rider.board.rotation.y = p[5];
      rider.board.rotation.z = p[6];
      rider.board.rotation.x = p[7];
      rider.head.rotation.z = p[8];
      rider.board.position.set(p[9], p[10], p[11]);
      rider.root.updateMatrixWorld(true);
    };
    const g = n => (n === "head" ? rider.head : n === "body" ? rider.body : rider.board);
    const err = p => {
      set(p);
      let s = 0;
      for (const [name, r] of Object.entries(ref)) {
        const m = pixelBox(g(name), cam);
        if (!m) { s += 1e6; continue; }
        const cx = (m[0] + m[2]) / 2, cy = (m[1] + m[3]) / 2;
        const rx = (r[0] + r[2]) / 2, ry = (r[1] + r[3]) / 2;
        s += ((cx - rx) ** 2 + (cy - ry) ** 2) / 100;
        const sz = Math.sqrt((m[2] - m[0]) * (m[3] - m[1]) / ((r[2] - r[0]) * (r[3] - r[1])));
        s += 60 * Math.log(sz) ** 2;
      }
      return s;
    };
    const cur = [
      base[0], base[1], base[2],
      mod.rider.yaw ? mod.rider.yaw(f) : 0,
      mod.rider.lean ? mod.rider.lean(f) : 0,
      mod.rider.boardYaw ? mod.rider.boardYaw(f) : 0,
      mod.rider.boardPitch ? mod.rider.boardPitch(f) : 0,
      mod.rider.boardRoll ? mod.rider.boardRoll(f) : 0,
      mod.rider.headTilt ? mod.rider.headTilt(f) : 0,
      ...(mod.rider.boardOff ? mod.rider.boardOff(f) : [0, 0, 0]),
    ];
    // coarse grid on (yaw, boardYaw[, lean]), then refine
    const cands = [];
    const leanSeed = cur[4];
    const leans = searchLean ? [-1.2, -0.6, 0, 0.6, 1.2] : [leanSeed];
    for (const ln of leans) for (let a = -3.2; a <= 3.21; a += 0.4) for (let b = -3.2; b <= 3.21; b += 0.4) {
      const p = cur.slice(); p[3] = a; p[5] = b; p[4] = ln;
      cands.push([err(p), p]);
    }
    cands.sort((u, v) => u[0] - v[0]);
    let best = cands[0];
    for (const st of [0.15, 0.05, 0.015]) {
      let improved = true;
      while (improved) {
        improved = false;
        for (const i of searchPos ? [0, 2, 3, 5] : searchLean ? [3, 4, 5] : [3, 5]) for (const d of [st, -st]) {
          const p = best[1].slice(); p[i] += d;
          const e2 = err(p);
          if (e2 < best[0]) { best = [e2, p]; improved = true; }
        }
      }
    }
    set(best[1]);
    const diag = [];
    for (const [name, r] of Object.entries(ref)) {
      const m = pixelBox(g(name), cam);
      if (!m) { diag.push(`${name} behind`); continue; }
      const dx = Math.round((m[0] + m[2]) / 2 - (r[0] + r[2]) / 2), dy = Math.round((m[1] + m[3]) / 2 - (r[1] + r[3]) / 2);
      const sz = +Math.sqrt((m[2] - m[0]) * (m[3] - m[1]) / ((r[2] - r[0]) * (r[3] - r[1]))).toFixed(2);
      diag.push(`${name} ${dx >= 0 ? "+" : ""}${dx},${dy >= 0 ? "+" : ""}${dy} x${sz}`);
    }
    const alt = cands.slice(1, 4).map(c => {
      set(c[1]);
      const d2 = [];
      for (const [name, r] of Object.entries(ref)) {
        const m = pixelBox(g(name), cam);
        if (!m) continue;
        const dx = Math.round((m[0] + m[2]) / 2 - (r[0] + r[2]) / 2), dy = Math.round((m[1] + m[3]) / 2 - (r[1] + r[3]) / 2);
        const sz = +Math.sqrt((m[2] - m[0]) * (m[3] - m[1]) / ((r[2] - r[0]) * (r[3] - r[1]))).toFixed(2);
        d2.push(`${dx},${dy} x${sz}`);
      }
      set(best[1]);
      return `(yaw ${c[1][3].toFixed(2)} byaw ${c[1][5].toFixed(2)}${searchLean ? ` lean ${c[1][4].toFixed(2)}` : ""}: ${d2.join(" | ")})`;
    }).join(" ");
    console.log(`f${f}: yaw ${best[1][3].toFixed(2)} boardYaw ${best[1][5].toFixed(2)}` +
      (searchLean ? ` lean ${best[1][4].toFixed(2)}` : "") +
      (searchPos ? ` pos [${best[1][0].toFixed(2)}, ${best[1][2].toFixed(2)}]` : "") +
      `  err ${best[0].toFixed(1)} | ${diag.join(" | ")}  alts ${alt}`);
  }
}