// Scratch (T03c): camera solves for S15/S16/S17. Not shipped.
// A: the map camera of S17 (and the end of S16). The map.json pixels are unprojected onto the
//    snow for a chosen camera (height h, depth cz, pitch phi, yaw 0, looking along -z with the
//    2026 banner far at the top of the picture); the stand-in boxes are then projected back and
//    the camera is descended so they land on the measured keys.json boxes of frame 560.
// B: per-key camera for a shot from the measured banner2027 cloth box alone: unknowns are the
//    camera height, its +z depth behind the banner and the look height; used for S15 and S16.
import * as THREE from "three";
const ctx2d = {
  font: "", fillStyle: "", textAlign: "", textBaseline: "",
  measureText: t => ({ width: String(t).length * 55 }),
  fillText: () => {},
};
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

import { makeGift, makeSnowman, makeBauble, makeStocking, makeBell, makeWreath, makeBeanie, makeHouse, makeBanner } from "../src/models/props.js";
import { makeCapybara } from "../src/models/capybara.js";
const riderRig = makeCapybara();
import { W, H, focal, rayGround } from "../src/solve.js";
import { readFileSync } from "node:fs";

const MAP = JSON.parse(readFileSync(new URL("../reference/map.json", import.meta.url), "utf8"));
const K = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const ORN = {
  gift: makeGift, snowman: makeSnowman, bauble: makeBauble, stocking: makeStocking,
  bell: makeBell, wreath: makeWreath, beanie: makeBeanie, house: makeHouse,
  banner2026: () => makeBanner(2026), banner2027: () => makeBanner(2027),
};

function makeCam(fov, pos, look) {
  const c = new THREE.PerspectiveCamera(fov, W / H, 0.1, 600);
  c.position.set(...pos);
  c.up.set(0, 1, 0);
  c.lookAt(...look);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return c;
}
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
const clipBox = m => {
  if (!m) return null;
  const [x1, y1, x2, y2] = [Math.max(0, m[0]), Math.max(0, m[1]), Math.min(W, m[2]), Math.min(H, m[3])];
  return x2 - x1 > 1 && y2 - y1 > 1 ? [x1, y1, x2, y2] : null;
};
// centre distance; with a weak size guard (the size gate is T03d's, here only to keep the
// descent from trading everything for a degenerate scale)
function boxErr(m, r, wSize = 6) {
  let e = 0;
  const cx = (m[0] + m[2]) / 2, cy = (m[1] + m[3]) / 2, rx = (r[0] + r[2]) / 2, ry = (r[1] + r[3]) / 2;
  e += ((cx - rx) ** 2 + (cy - ry) ** 2) / 100;
  const s = Math.sqrt((m[2] - m[0]) * (m[3] - m[1]) / ((r[2] - r[0]) * (r[3] - r[1])));
  e += wSize * (Math.log(Math.max(s, 0.2)) ** 2);
  return e;
}

function descend(f, x0, steps) {
  let best = x0.slice(), be = f(best);
  for (const st of steps)
    for (let i = 0; i < best.length; i++)
      for (const d of [st, -st]) {
        const p = best.slice(); p[i] += d;
        const e = f(p);
        if (e < be) { be = e; best = p; }
      }
  return [best, be];
}

// ---------- Part A: the map camera ----------
const FOVA = 40;
function worldLayout(h, cz, phi, fov = FOVA) {
  const f = focal(fov), cam = [0, h, cz], w = {};
  for (const [n, o] of Object.entries(MAP.ornaments)) w[n] = rayGround(o.base[0], o.base[1], cam, f, phi);
  w.banner2026 = rayGround(MAP.trail[0][0], MAP.trail[0][1], cam, f, phi);
  w.banner2027 = rayGround(MAP.trail[MAP.trail.length - 1][0], MAP.trail[MAP.trail.length - 1][1], cam, f, phi);
  return w;
}
function errA(p) {
  const [h, cz, phi, fov] = p;
  if (!(h > 1 && cz > -20 && phi > 0.2 && phi < 1.45 && fov > 20 && fov < 70)) return 1e9;
  const w = worldLayout(h, cz, phi, fov);
  const cam = makeCam(fov, [0, h, cz], [0, h - Math.sin(phi), cz - Math.cos(phi)]);
  let e = 0;
  const diag = [];
  let sum = 0;
  for (const [n, r] of Object.entries(K.keys["560"].boxes)) {
    const g = ORN[n]();
    g.position.set(w[n][0], 0, w[n][2]);
    g.updateMatrixWorld(true);
    const m = pixelBox(g, cam);
    if (!m) { e += 1e6; diag.push(`${n} missing`); continue; }
    e += boxErr(m, r);
    const s = Math.sqrt((m[2] - m[0]) * (m[3] - m[1]) / ((r[2] - r[0]) * (r[3] - r[1])));
    const d = Math.hypot((m[0] + m[2]) / 2 - (r[0] + r[2]) / 2, (m[1] + m[3]) / 2 - (r[1] + r[3]) / 2);
    sum += d;
    diag.push(`${n} x${s.toFixed(2)} d[${Math.round((m[0] + m[2]) / 2 - (r[0] + r[2]) / 2)},${Math.round((m[1] + m[3]) / 2 - (r[1] + r[3]) / 2)}]`);
  }
  return { e, diag, w, mean: sum / 10 };
}
const fa = p => errA(p).e;
let WORLD = null, WORLD_FOV = 40;
let BESTA = [22.15, 26.5, (68.8 * Math.PI) / 180, 40.85];
{
  let best = null, be = 1e18;
  for (const seed of [[40, 26, 1.0, 40], [15, 12, 1.2, 40], [60, 45, 0.9, 30], [30, 20, 1.35, 50], [80, 60, 1.1, 25], [25, 16, 1.15, 34], [50, 35, 1.25, 45]]) {
    const [b2, e2] = descend(fa, seed, [8, 4, 2, 8, 4, 2, 1, 0.5, 0.25, 0.1]);
    if (e2 < be) { be = e2; best = b2; }
  }
  const r = errA(best);
  WORLD = r.w;
  WORLD_FOV = best[3];
  BESTA = [best[0], best[1], best[2], best[3]];
  console.log(`===== A map camera: h=${best[0].toFixed(2)} cz=${best[1].toFixed(2)} phi=${(best[2] * 57.3).toFixed(1)}deg fov=${best[3].toFixed(1)} err=${r.e.toFixed(1)} mean place ${r.mean.toFixed(1)}px`);
  console.log("  " + r.diag.join("  "));
  const L = Math.hypot(r.w.banner2026[0] - r.w.banner2027[0], r.w.banner2026[2] - r.w.banner2027[2]);
  console.log(`  course length ${L.toFixed(1)} m`);
  for (const [n, w] of Object.entries(r.w)) console.log(`  ${n}: [${w[0].toFixed(2)}, ${w[2].toFixed(2)}]`);
  console.log("  trail world (every 10th):");
  const f = focal(FOVA);
  for (let i = 0; i < MAP.trail.length; i += 10) {
    const g = rayGround(MAP.trail[i][0], MAP.trail[i][1], [0, best[0], best[1]], f, best[2]);
    console.log(`    [${i}] [${g[0].toFixed(2)}, ${g[2].toFixed(2)}]`);
  }
}

// ---------- Part D: S15 joint camera+rider solve ----------
// per key: unknowns [h, dz, ly, rx, rz]; the banner box (clipped compared) and the rider
// body+board boxes of a neutral standing rider must land together. Neutral pose only fixes the
// basin; scripts/fit-t02.mjs refines the pose afterwards.
function riderCamErr(f, fov) {
  const e = K.keys[String(f)];
  return p => {
    const [h, dz, ly, rx, rz] = p;
    if (!(h > 0.2 && ly > -2 && ly < 6 && Math.abs(rx) < 8 && rz > 5 && rz < 45)) return 1e9;
    const cam = makeCam(fov, [-0.29, h, 23.6 + dz], [-0.29, ly, 23.6]);
    let err = 0;
    const b = e.boxes.banner2027;
    if (b) {
      const g = ORN.banner2027();
      g.position.set(-0.29, 0, 23.6);
      g.updateMatrixWorld(true);
      const m = clipBox(pixelBox(g, cam));
      err += m ? boxErr(m, b, 2) : 1e6;
    }
    riderRig.root.position.set(rx, 0, rz);
    riderRig.root.rotation.y = 0;
    riderRig.body.rotation.z = 0;
    riderRig.board.rotation.set(0, 0, 0);
    riderRig.head.rotation.z = 0;
    riderRig.board.position.set(0, 0, 0);
    riderRig.root.updateMatrixWorld(true);
    for (const [name, grp] of [["body", riderRig.body], ["board", riderRig.board]]) {
      const r = e.boxes[name];
      if (!r) continue;
      const m = pixelBox(grp, cam);
      err += m ? boxErr(m, r, 2) : 1e6;
    }
    return err;
  };
}
{
  console.log("===== D S15 joint solve");
  for (const f of [488, 492, 498, 501, 504, 507, 510, 513, 516, 522, 525]) {
    const e = K.keys[String(f)];
    if (!e.boxes.board && !e.boxes.banner2027) continue;
    const fe = riderCamErr(f, 40);
    let best = null, be = 1e18;
    for (const h of [0.8, 1.6, 2.6])
      for (const dz of [1.6, 3.5, 6, 9])
        for (const ly of [0.6, 1.4])
          for (const rx of [-0.6, 0, 0.6])
            for (const rz of [24.5, 26, 28]) {
              const seed = [h, dz, ly, rx, rz];
              const [b2, e2] = descend(fe, seed, [0.5, 1.5, 0.8, 0.6, 1.5, 0.5, 0.3, 0.15]);
              if (e2 < be) { be = e2; best = b2; }
            }
    console.log(`  f${f} h=${best[0].toFixed(2)} dz=${best[1].toFixed(2)} ly=${best[2].toFixed(2)} rider [${best[3].toFixed(2)}, ${best[4].toFixed(2)}] err=${be.toFixed(1)} boxes=${JSON.stringify(e.boxes)}`);
  }
}

// ---------- Part C: the side tree rows of the map, for the decor of S15-S17 ----------
{
  const [h, cz, phi, fov] = BESTA;
  const f = focal(fov);
  const rows = [];
  for (const [x1, y1, x2, y2] of MAP.trees) {
    const g = rayGround((x1 + x2) / 2, y2, [0, h, cz], f, phi);
    if (!g) continue;
    const D = Math.hypot(g[0] - 0, g[2] - cz, h);
    const worldH = ((y2 - y1) / f) * D;
    const s = worldH / 1.95;
    rows.push(`{ t: "tree", p: [${g[0].toFixed(1)}, ${g[2].toFixed(1)}], s: ${s.toFixed(2)}, y: ${(-0.3 * s).toFixed(2)} },`);
  }
  console.log("===== C tree decor (paste into s16/s17 with f window):");
  for (const r of rows) console.log("  " + r);
}

// ---------- Part B: per-key camera from the banner cloth box ----------
// unknowns [h, dz, ly]: camera at (bx, h, bz+dz) looking at (bx, ly, bz)
function bannerCamErr(box, bw, fov) {
  return p => {
    const [h, dz, ly] = p;
    if (!(h > 0.2 && dz > 0.5 && ly > -1 && ly < 6)) return 1e9;
    const cam = makeCam(fov, [bw[0], h, bw[2] + dz], [bw[0], ly, bw[2]]);
    const g = ORN.banner2027();
    g.position.set(bw[0], 0, bw[2]);
    g.updateMatrixWorld(true);
    const m = clipBox(pixelBox(g, cam));
    if (!m) return 1e6;
    return boxErr(m, box);
  };
}
for (const [id, frames] of [["S15", [498, 501, 504, 507, 516, 522, 525]], ["S16", [526, 531, 534, 540, 546, 554]]]) {
  const fov = id === "S16" ? WORLD_FOV : 40;
  const bw = WORLD.banner2027;
  console.log(`===== B ${id} fov ${fov}, banner2027 world [${bw[0].toFixed(2)}, ${bw[2].toFixed(2)}]`);
  for (const f of frames) {
    const box = K.keys[String(f)].boxes.banner2027;
    if (!box) continue;
    const fe = bannerCamErr(box, bw, fov);
    let best = null, be = 1e18;
    for (const seed of [[1.6, 5, 1.4], [1.2, 2.5, 2.5], [2.5, 10, 1.6], [4, 20, 2.5], [8, 35, 4]]) {
      const [b2, e2] = descend(fe, seed, [0.8, 2, 0.5, 0.2, 0.1]);
      if (e2 < be) { be = e2; best = b2; }
    }
    const cam = makeCam(fov, [bw[0], best[0], bw[2] + best[1]], [bw[0], best[2], bw[2]]);
    const g = ORN.banner2027();
    g.position.set(bw[0], 0, bw[2]);
    g.updateMatrixWorld(true);
    const m = pixelBox(g, cam);
    console.log(`  f${f} box[${box}] -> h=${best[0].toFixed(2)} dz=${best[1].toFixed(2)} ly=${best[2].toFixed(2)} err=${be.toFixed(1)} proj[${m.map(v => Math.round(v))}]`);
  }
}
// ---------- Part E: the S16 middle cameras from top-down seeds ----------
// Part B's descent fell into ground-level cameras staring up at the sky: the banner box alone
// does not pin the pitch. Same unknowns [h, dz, ly], but a penalty unless the view looks down
// by at least 38 deg (the original 531-547 is a high pull-back over the course) and high seeds.
function topDownCamErr(box, bw, fov) {
  const base = bannerCamErr(box, bw, fov);
  return p => {
    const [h, dz, ly] = p;
    if (!(h > 0.5 && dz > 0.5 && ly > -6 && ly < h)) return 1e9;
    const pitch = Math.atan2(h - ly, dz) * 180 / Math.PI;
    return base(p) + 0.4 * Math.max(0, 38 - pitch) ** 2;
  };
}
console.log("===== E S16 top-down middle cameras");
for (const f of [531, 534, 540, 546]) {
  const box = K.keys[String(f)].boxes.banner2027;
  if (!box) continue;
  const fe = topDownCamErr(box, WORLD.banner2027, WORLD_FOV);
  let best = null, be = 1e18;
  for (const seed of [[3, 3, 0.8], [6, 5, 1.5], [10, 7, 3], [14, 9, 5], [18, 11, 7]]) {
    const [b2, e2] = descend(fe, seed, [0.8, 2, 0.5, 0.2, 0.1]);
    if (e2 < be) { be = e2; best = b2; }
  }
  const cam = makeCam(WORLD_FOV, [WORLD.banner2027[0], best[0], WORLD.banner2027[2] + best[1]], [WORLD.banner2027[0], best[2], WORLD.banner2027[2]]);
  const g = ORN.banner2027();
  g.position.set(WORLD.banner2027[0], 0, WORLD.banner2027[2]);
  g.updateMatrixWorld(true);
  const m = pixelBox(g, cam);
  console.log(`  f${f} box[${box.map(v => Math.round(v))}] -> h=${best[0].toFixed(2)} dz=${best[1].toFixed(2)} ly=${best[2].toFixed(2)} err=${be.toFixed(1)} proj[${m.map(v => Math.round(v))}]`);
}
