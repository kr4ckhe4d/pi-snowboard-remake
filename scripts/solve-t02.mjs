// Offline helper for T02 (and later shots): turns the measured boxes of reference/keys.json
// into the camera and place tracks that get typed into src/shots/*.js.
// A still thing (the "anchor") fixes the camera ground path: cam(k) = anchorWorld - rel(k).
// Usage: node scripts/solve-t02.mjs [S01 S02 ...]
import { readFileSync } from "node:fs";
import { focal, phiFromHorizon, solveStand, clipped, rayDir } from "../src/solve.js";

const K = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url)));
const FOV = { S01: 34, S02: 30, S03: 36, S04: 36, S05: 30, S06: 36, S07: 38, S08: 32 };
// still things that fix the camera path, and the keys where they stand still
const ANCHOR = {
  S01: ["banner2026", [0, 9, 21, 31]], S02: ["board", [32]], S03: ["gift", [57, 60, 66, 72, 77]],
  S04: ["snowman", [96, 102, 108, 114]], S05: ["body", [120]], S06: ["bauble", [135, 138, 144, 150, 156]],
  S07: ["stocking", [192, 198, 204, 211]], S08: ["stocking", [212, 222, 231, 239]],
};
const CH = { S02: 0.2, S05: 0.75 };           // camera height when the rider is the only clue
const REAL = {
  gift: [0.8, 0], snowman: [1.05, 0], bauble: [0.9, 0], stocking: [0.8, 0], bell: [1.3, 0],
  wreath: [0.85, 0], beanie: [0.8, 0], house: [0.9, 0], body: [0.93, 0.07],
};
const med = a => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const r2 = v => +v.toFixed(2);

const shots = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ANCHOR);
for (const id of shots) {
  const sh = K.shots.find(s => s.id === id);
  const fov = FOV[id], f = focal(fov);
  const [an, aKeysAll] = ANCHOR[id];
  // camera height and ground-relative position of every box, per key
  const per = {};
  for (const k of sh.keys) {
    const e = K.keys[String(k)];
    const phi = phiFromHorizon(e.horizon, f);
    let ch = CH[id];
    if (ch === undefined) {
      const hs = [];
      for (const [n, b] of Object.entries(e.boxes))
        if (!n.startsWith("banner") && n !== "head" && !clipped(b) && REAL[n])
          hs.push(solveStand(b, e.horizon, fov, REAL[n][0], REAL[n][1]).h);
      ch = hs.length ? med(hs) : 0.8;
    }
    per[k] = { phi, ch, rel: {} };
    for (const [n, b] of Object.entries(e.boxes)) {
      if (n === "head" || n.startsWith("banner") || clipped(b)) continue;
      const d = rayDir((b[0] + b[2]) / 2, b[3], f, phi);
      if (d[1] >= -1e-6) continue;
      const s = -ch / d[1];
      per[k].rel[n] = [s * d[0], s * d[2]];
    }
    // the banner cloth hangs in the air: solve its distance and bottom height, then its x/z
    for (const [n, b] of Object.entries(e.boxes)) {
      if (!n.startsWith("banner") || clipped(b)) continue;
      const Hc = 0.42;
      const solve = (D, y0) => {
        const c = Math.cos(phi), s = Math.sin(phi);
        const ycb = (y0 - ch) * c + D * s, zcb = (ch - y0) * s + D * c;
        const yct = (y0 + Hc - ch) * c + D * s, zct = (ch - y0 - Hc) * s + D * c;
        return [640 - (f * ycb) / zcb - b[3], 640 - (f * yct) / zct - b[1]];
      };
      let D = 8, y0 = 1.0; const eps = 1e-5;
      for (let it = 0; it < 300; it++) {
        const r0 = solve(D, y0);
        const rD = solve(D + eps, y0), ry = solve(D, y0 + eps);
        const det = ((rD[0] - r0[0]) * (ry[1] - r0[1]) - (ry[0] - r0[0]) * (rD[1] - r0[1])) / (eps * eps);
        if (Math.abs(det) < 1e-14) break;
        const dD = (-r0[0] * (ry[1] - r0[1]) + r0[1] * (ry[0] - r0[0])) / det / eps;
        const dy = (-r0[1] * (rD[0] - r0[0]) + r0[0] * (rD[1] - r0[1])) / det / eps;
        D += dD; y0 += dy;
        if (Math.abs(dD) + Math.abs(dy) < 1e-10) break;
      }
      const d = rayDir((b[0] + b[2]) / 2, b[3], f, phi);
      const s = (y0 - ch) / d[1];
      per[k].rel[n] = [s * d[0], s * d[2]];
      per[k].banner = { bottom: y0, top: y0 + Hc };
    }
  }
  // camera ground path from the anchor: cam = anchorWorld - rel, anchorWorld = mean over its keys
  const aKeys = aKeysAll.filter(k => per[k].rel[an]);
  const aw = [0, 0];
  for (const k of aKeys) { aw[0] += per[k].rel[an][0] / aKeys.length; aw[1] += per[k].rel[an][1] / aKeys.length; }
  console.log(`// ===== ${id} fov ${fov}  anchor ${an} at [${aw.map(r2)}]`);
  const solved = sh.keys.filter(k => per[k].rel[an]);
  const cam = sh.keys.map(k => {
    let kk = k;
    if (!per[k].rel[an]) kk = solved.reduce((a, b) => (Math.abs(b - k) < Math.abs(a - k) ? b : a), solved[0]);
    const cx = aw[0] - per[kk].rel[an][0], cz = aw[1] - per[kk].rel[an][1];
    return [k, [r2(cx), r2(per[k].ch), r2(cz)]];
  });
  console.log("cam pos:", JSON.stringify(cam));
  console.log("cam look:", JSON.stringify(cam.map(([k, p]) => [k, [p[0], r2(p[1] - 10 * Math.sin(per[k].phi)), r2(p[2] - 10 * Math.cos(per[k].phi))]])));
  // world place of everything
  const place = {};
  for (const n of new Set(sh.keys.flatMap(k => Object.keys(per[k].rel)))) {
    if (n === an) continue;
    const ks = sh.keys.filter(k => per[k].rel[n] && per[k].rel[an]);
    place[n] = ks.map(k => [k, [r2(aw[0] - per[k].rel[an][0] + per[k].rel[n][0]), 0, r2(aw[1] - per[k].rel[an][1] + per[k].rel[n][1])]]);
  }
  for (const [n, v] of Object.entries(place)) console.log(`place ${n}:`, JSON.stringify(v));
  // banner cloth heights, for tuning the model
  for (const k of sh.keys) {
    const b = per[k].banner;
    if (b) console.log(`banner f${k}: bottom=${r2(b.bottom)} top=${r2(b.top)}`);
  }
}