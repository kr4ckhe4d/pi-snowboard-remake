// Scratch (T15h2): steep camera re-solve for the five S12 keys whose horizon is "above"
// (405, 414, 426, 435, 444). For a candidate horizon (the "above" margin the tool wants),
// solveStand each anchor thing (beanie/house/wreath at their typed worlds) for the camera
// height h and depth D its measured box implies, then the camera ground = world - off.
// Prints the per-anchor (h, D) and the ground each anchor implies, so one camera per key
// can be picked where the anchors agree. Offline only: reads reference/keys.json.
import { readFileSync } from "node:fs";
import { focal, phiFromHorizon, solveStand, rayDir } from "../src/solve.js";

const K = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const FOV = 40, f = focal(FOV);
const HW = { beanie: 0.79, house: 0.78, wreath: 0.86 };
// typed worlds of the anchors per key (src/shots/s12.js place tracks)
const WORLDS = {
  405: { beanie: [0, 0, 0] },
  414: { beanie: [0, 0, 0] },
  426: { house: [-1.67, -20.64], wreath: [1.82, -46.01] },
  435: { house: [-1.64, -20.7], wreath: [3.26, -45.39] },
  444: { house: [-1.61, -20.54], wreath: [2.77, -40.95] },
};

for (const hz of [-0.02, -0.05, -0.08]) {
  const phi = phiFromHorizon(hz, f);
  console.log(`===== hz ${hz}  phi ${(phi * 57.3).toFixed(1)} deg  (is would measure ${hz})`);
  for (const k of [405, 414, 426, 435, 444]) {
    const e = K.keys[String(k)];
    const lines = [];
    const grounds = [];
    for (const [name, wld] of Object.entries(WORLDS[k])) {
      const box = e.boxes[name];
      if (!box) continue;
      const s = solveStand(box, hz, FOV, HW[name], 0);
      const d = rayDir((box[0] + box[2]) / 2, box[3], f, phi);
      const sc = s.h / -d[1];
      const off = [sc * d[0], sc * d[2]];
      const g = [wld[0] - off[0], wld[1] - off[1]];
      grounds.push(g);
      lines.push(`${name} h=${s.h.toFixed(2)} D=${s.D.toFixed(2)} err=${s.err.toFixed(1)} cam=[${g.map(v => v.toFixed(2))}]`);
    }
    // agreement of the grounds (x, z) and of h
    let spread = "";
    if (grounds.length > 1) {
      const dx = grounds[0][0] - grounds[1][0], dz = grounds[0][1] - grounds[1][1];
      spread = `  spread=${Math.hypot(dx, dz).toFixed(2)}`;
    }
    console.log(`  f${k}: ${lines.join("  ")}${spread}`);
  }
}