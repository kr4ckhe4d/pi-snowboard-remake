// Scratch (T15h2): least-squares steep camera solve for S12 405-444.
// Unknowns per key: camera ground (gx, gz), height h, yaw, pitch (pitch >= PITCH_MIN deg).
// Residuals: for every anchor thing (beanie/house/wreath at typed worlds) the measured box
// centre (cx, cy) and the upright segment's projected height (the model's real height),
// pixel errors. Optional: free the wreath world (wx, wz) with a small penalty (the typed
// layout was fitted to the old shallow cameras; a steep camera implies a different layout).
// Coordinate descent from the current typed camera. Offline only.
import { readFileSync } from "node:fs";
import { focal, phiFromHorizon, solveStand, rayDir } from "../src/solve.js";

const K = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const FOV = 40, W = 720, H = 1280, f = focal(FOV);
const PITCH_MIN = 21; // deg, margin over the gate's 19.3
const HW = { beanie: 0.79, house: 0.78, wreath: 0.86 };
const WORLDS = {
  405: { beanie: [0, 0] },
  414: { beanie: [0, 0] },
  426: { house: [-1.67, -20.64], wreath: [1.82, -46.01] },
  435: { house: [-1.64, -20.7], wreath: [3.26, -45.39] },
  444: { house: [-1.61, -20.54], wreath: [2.77, -40.95] },
};
// current typed cameras (src/shots/s12.js) as the starting point
const CUR = {
  405: [-0.52, 3.55, 15.72, -0.52, 2.45, 10.84],
  414: [-3.41, 5.3, 23.23, -3.41, 4.12, 18.37],
  426: [0.97, 4.8, -3.84, 0.97, 3.53, -8.84],
  435: [-0.48, 4.48, -5.38, -0.48, 3.14, -10.38],
  444: [-1.24, 3.04, -10.9, -1.24, 1.63, -15.9],
};

function project(cam, x, y, z) {
  // cam = [gx, h, gz, yaw, pitch]; return [px, py]
  const [gx, h, gz, yaw, phi] = cam;
  const dx = x - gx, dy = y - h, dz = z - gz;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  // camera space: forward = (-sin yaw cos phi, -sin phi, -cos yaw cos phi)
  const fx = -sy * Math.cos(phi), fy = -Math.sin(phi), fz = -cy * Math.cos(phi);
  const rx = cy, ry = 0, rz = -sy; // right
  const ux = -sy * Math.sin(phi), uy = Math.cos(phi), uz = -cy * Math.sin(phi); // up = right x forward
  const a = dx * rx + dy * ry + dz * rz;
  const b = dx * ux + dy * uy + dz * uz;
  const c = dx * fx + dy * fy + dz * fz;
  if (c < 0.1) return null;
  return [W / 2 + (f * a) / c, H / 2 - (f * b) / c];
}

function err(cam, k, worlds, wp) {
  const e = K.keys[String(k)];
  let s = 0;
  for (const [name, w0] of Object.entries(WORLDS[k])) {
    const box = e.boxes[name];
    if (!box) continue;
    const w = name === "wreath" && wp ? [worlds.wreath[0], worlds.wreath[1]] : w0;
    const p0 = project(cam, w[0], 0, w[1]);
    const p1 = project(cam, w[0], HW[name], w[1]);
    if (!p0 || !p1) return 1e6;
    const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, ch = box[3] - box[1];
    const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, mh = Math.abs(p1[1] - p0[1]);
    s += ((mx - cx) / 25) ** 2 + ((my - cy) / 25) ** 2 + ((mh - ch) / 25) ** 2;
  }
  const pitchDeg = cam[4] * 57.3;
  if (pitchDeg < PITCH_MIN) s += 100 * (PITCH_MIN - pitchDeg) ** 2;
  if (wp) s += 0.02 * ((worlds.wreath[0] - WORLDS[k].wreath[0]) ** 2 + (worlds.wreath[1] - WORLDS[k].wreath[1]) ** 2);
  return s;
}

for (const k of [405, 414, 426, 435, 444]) {
  const [gx, h, gz, lx, ly, lz] = CUR[k];
  const dx = lx - gx, dz = lz - gz;
  let cam = [gx, h, gz, Math.atan2(-dx, -dz), Math.atan2(h - ly, Math.hypot(dx, dz))];
  let worlds = { wreath: [...WORLDS[k].wreath || [0, 0]] };
  const freeW = !!WORLDS[k].wreath;
  let best = err(cam, k, worlds, freeW);
  const steps = [[0.5, 0.5, 0.5, 0.05, 0.03], [0.2, 0.2, 0.2, 0.02, 0.015], [0.08, 0.08, 0.08, 0.008, 0.006], [0.03, 0.03, 0.03, 0.003, 0.002]];
  for (let pass = 0; pass < 6; pass++)
    for (const [sx, sh, sz, sy, sp] of steps)
      for (let i = 0; i < 5; i++)
        for (const d of [1, -1]) {
          const c2 = cam.slice(); c2[i] += d * (i < 3 ? [sx, sh, sz][i] : i === 3 ? sy : sp);
          let w2 = worlds;
          if (freeW && i >= 3) { /* world steps handled below */ }
          const e2 = err(c2, k, w2, freeW);
          if (e2 < best) { best = e2; cam = c2; }
        }
  if (freeW)
    for (let pass = 0; pass < 4; pass++)
      for (const s of [1.0, 0.4, 0.15, 0.05])
        for (const i of [0, 1])
          for (const d of [1, -1]) {
            const w2 = { wreath: [worlds.wreath[0] + (i === 0 ? d * s : 0), worlds.wreath[1] + (i === 1 ? d * s : 0)] };
            const e2 = err(cam, k, w2, true);
            if (e2 < best) { best = e2; worlds = w2; }
          }
  // re-descent of the camera with the wreath world fixed at the found value
  for (let pass = 0; pass < 3; pass++)
    for (const [sx, sh, sz, sy, sp] of steps)
      for (let i = 0; i < 5; i++)
        for (const d of [1, -1]) {
          const c2 = cam.slice(); c2[i] += d * (i < 3 ? [sx, sh, sz][i] : i === 3 ? sy : sp);
          const e2 = err(c2, k, worlds, freeW);
          if (e2 < best) { best = e2; cam = c2; }
        }
  {
    const e2 = K.keys[String(k)];
    for (const [name, w0] of Object.entries(WORLDS[k])) {
      const box = e2.boxes[name]; if (!box) continue;
      const w = name === "wreath" && worlds.wreath ? worlds.wreath : w0;
      const p0 = project(cam, w[0], 0, w[1]), p1 = project(cam, w[0], HW[name], w[1]);
      const cx = (box[0]+box[2])/2, cy = (box[1]+box[3])/2, ch = box[3]-box[1];
      const mx=(p0[0]+p1[0])/2, my=(p0[1]+p1[1])/2, mh=Math.abs(p1[1]-p0[1]);
      console.log(`    ${name}: d=(${(mx-cx).toFixed(1)},${(my-cy).toFixed(1)}) px  h ${mh.toFixed(0)} vs ${ch}`);
    }
  }
  const look = [cam[0] - Math.sin(cam[3]) * Math.cos(cam[4]) * 10, cam[1] - Math.sin(cam[4]) * 10, cam[2] - Math.cos(cam[3]) * Math.cos(cam[4]) * 10];
  console.log(`f${k}  err ${best.toFixed(2)}  cam pos [${cam.map(v => v.toFixed(2))}]  pitch ${(cam[4] * 57.3).toFixed(1)}  look [${look.map(v => v.toFixed(2))}]` + (freeW ? `  wreath world [${worlds.wreath.map(v => v.toFixed(2))}]` : ""));
}