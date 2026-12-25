// Scratch (T03a): camera height and distance of the still things at their anchor keys,
// plus the ground ray offsets (rel) of every measured box at every key, printed per shot.
// rel[n] = ground point of the box bottom-centre MINUS the camera ground point, so
// camGround(key) = thingWorld - rel[thing] at an anchor key. Not shipped.
import { readFileSync } from "node:fs";
import { focal, phiFromHorizon, solveStand, rayDir, clipped } from "../src/solve.js";

const K = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const REAL = {
  gift: [0.8, 0], snowman: [1.05, 0], bauble: [0.9, 0], stocking: [0.8, 0], bell: [1.3, 0],
  wreath: [0.85, 0], beanie: [0.8, 0], house: [0.9, 0],
};
const FOV = { S09: 40, S10: 36, S11: 34 };
const ANCH = {
  S09: [["stocking", [240]], ["bell", [272]]],
  S10: [["bell", [273]]],
  S11: [["beanie", [372, 384, 392]]],
};
for (const id of Object.keys(ANCH)) {
  const sh = K.shots.find(s => s.id === id);
  const fov = FOV[id], f = focal(fov);
  console.log(`===== ${id} fov ${fov} f=${f.toFixed(0)}`);
  for (const [name, keys] of ANCH[id])
    for (const k of keys) {
      const e = K.keys[String(k)];
      const b = e.boxes[name];
      if (!b || (e.covered || {})[name] || clipped(b)) { console.log(`  ${name}@${k}: skipped`); continue; }
      const s = solveStand(b, e.horizon, fov, REAL[name][0], REAL[name][1]);
      const phi = phiFromHorizon(e.horizon, f);
      const d = rayDir((b[0] + b[2]) / 2, b[3], f, phi);
      const sc = -s.h / d[1];
      console.log(`  ${name}@${k}: h=${s.h.toFixed(2)} D=${s.D.toFixed(2)} err=${s.err.toFixed(2)} rel=[${(sc * d[0]).toFixed(2)}, ${(sc * d[2]).toFixed(2)}] phi=${(phi * 57.3).toFixed(1)}deg`);
    }
  // every other measured box: rel ground offset per key (for place sanity and background props)
  for (const k of sh.keys) {
    const e = K.keys[String(k)];
    const phi = phiFromHorizon(e.horizon, f);
    const ch = 1.0; // placeholder height for rel (rel scales with ch); anchors use their own h
    const rel = {};
    for (const [n, b] of Object.entries(e.boxes)) {
      if (n === "head" || clipped(b)) continue;
      const d = rayDir((b[0] + b[2]) / 2, b[3], f, phi);
      if (d[1] >= -1e-6) continue;
      const s = -ch / d[1];
      rel[n] = [s * d[0], s * d[2]].map(v => +v.toFixed(2));
    }
    console.log(`  f${k} hz=${e.horizon} phi=${(phi * 57.3).toFixed(1)} rel(ch=1):`, JSON.stringify(rel));
  }
}
