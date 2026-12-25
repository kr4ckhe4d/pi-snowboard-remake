// Scratch (T03b): camera solve for S12/S13/S14.
// phi from the measured horizon (linear interpolation where the field ends off-picture),
// camera height h and depth D per still thing from solveStand on its measured box,
// camera ground = thingWorld - off (off = horizontal offset of the ray through the box
// bottom centre). Thing worlds are anchored per contiguous group (beanie for the early S12
// keys, house/wreath for the rest); the implied world of the other things is printed too.
// Not shipped.
import { readFileSync } from "node:fs";
import { focal, phiFromHorizon, solveStand, rayDir } from "../src/solve.js";

const K = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const HW = { beanie: 0.79, house: 0.78, wreath: 0.86 };
const FOV = { S12: 40, S13: 34, S14: 36 };
// horizon where keys.json has none (field ends off-picture): linear between the two neighbours
const HZ = {
  S12: { 393: 0.295, 399: 0.205, 450: 0.08, 454: 0.14 },
  S13: {}, S14: {},
};
const ANCH = {
  S12: { beanie: [0, 0], house: [-1.6, -0.3] }, // world of the anchor things, typed by hand
  S13: { house: [-1.6, -0.3] }, // wreath implied from this camera
  S14: { wreath: [0, -18.7] },
};

function horizonOf(id, keys) {
  const hz = {};
  for (const k of keys) if (K.keys[String(k)].horizon != null) hz[k] = K.keys[String(k)].horizon;
  Object.assign(hz, HZ[id]);
  const ks = keys.filter(k => hz[k] !== undefined).sort((a, b) => a - b);
  const out = {};
  for (const k of keys) {
    if (hz[k] !== undefined) { out[k] = hz[k]; continue; }
    const prev = [...ks].reverse().find(a => a < k), next = ks.find(a => a > k);
    out[k] = hz[prev] + (hz[next] - hz[prev]) * ((k - prev) / (next - prev));
  }
  return out;
}

for (const id of ["S12", "S13", "S14"]) {
  const sh = K.shots.find(s => s.id === id);
  const f = focal(FOV[id]);
  const hzs = horizonOf(id, sh.keys);
  console.log(`===== ${id} fov ${FOV[id]} f=${f.toFixed(0)}`);
  for (const k of sh.keys) {
    const e = K.keys[String(k)];
    const phi = phiFromHorizon(hzs[k], f);
    const info = [];
    const offs = {};
    for (const [name, box] of Object.entries(e.boxes)) {
      if (!(name in HW) || (e.covered || {})[name]) continue;
      const s = solveStand(box, hzs[k], FOV[id], HW[name], 0);
      const d = rayDir((box[0] + box[2]) / 2, box[3], f, phi);
      const sc = s.h / -d[1];
      offs[name] = [sc * d[0], sc * d[2]];
      info.push(`${name} h=${s.h.toFixed(2)} D=${s.D.toFixed(2)} err=${s.err.toFixed(1)} off=[${offs[name].map(v => v.toFixed(2))}]`);
    }
    // camera ground from each anchor thing visible at this key
    const cams = [];
    for (const [name, world] of Object.entries(ANCH[id])) {
      if (!offs[name]) continue;
      const w = world === null ? null : world;
      if (w === null) { cams.push(`${name}: NEEDS WORLD`); continue; }
      cams.push(`${name}@[${(w[0] - offs[name][0]).toFixed(2)}, ${(w[1] - offs[name][1]).toFixed(2)}]`);
    }
    // implied worlds of non-anchor things (for continuity across shots)
    let camg = null;
    for (const [name, world] of Object.entries(ANCH[id])) {
      if (offs[name] && world) { camg = [world[0] - offs[name][0], world[1] - offs[name][1]]; break; }
    }
    const impl = [];
    if (camg) for (const [name, off] of Object.entries(offs))
      if (!ANCH[id][name]) impl.push(`${name}->[${(camg[0] + off[0]).toFixed(2)}, ${(camg[1] + off[1]).toFixed(2)}]`);
    // rider ground seed from the board box bottom centre at the camera height
    let seed = "";
    const bb = e.boxes.board;
    const hs = Object.entries(offs).map(([n]) => solveStand(e.boxes[n], hzs[k], FOV[id], HW[n], 0).h);
    if (bb && camg && hs.length) {
      const h = hs.reduce((a, b) => a + b) / hs.length;
      const d = rayDir((bb[0] + bb[2]) / 2, bb[3], f, phi);
      const sc = h / -d[1];
      seed = `boardSeed=[${(camg[0] + sc * d[0]).toFixed(2)}, ${(camg[1] + sc * d[2]).toFixed(2)}] (h ${h.toFixed(2)})`;
    }
    console.log(`  f${k} hz=${hzs[k].toFixed(3)} phi=${(phi * 57.3).toFixed(1)}  ${info.join("  ")}  cam=${cams.join(" ")} ${impl.join(" ")} ${seed}`);
  }
}