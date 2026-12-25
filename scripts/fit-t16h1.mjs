// fit-t16h1.mjs (T15h1): re-solve the S16 middle cameras (534/537/540/543/546/550) from the
// keys.json boxes. Two tiers, all inside one page session through tools/film.mjs eval:
//   tier 1 - pinhole fit of the camera (cx, h, dz, pitch, lx) onto the STANDING 3D box centres
//            (multi-start grid + coordinate descent); standing = the thing with rotation.x = 0,
//            the lean compensation undone.
//   tier 2 - exact fit on the DRAWN boxes: for each hypothesis the lean is re-applied exactly as
//            applyShot does (rotation.x = -phi about the base + the centre-keeping shift), the
//            vertices are projected with the gate's own walk (drawn rule + stride), and the cost
//            is centre + size + shape against keys.json, with a pitch floor so the horizon stays
//            "above" (is <= 0.02 needs pitch >= ~19.7 deg; we keep >= 22). The centre cost rises
//            quadratically to 170 px and caps at 60 - a hard cap early made the solver trade a
//            650 px centre error for a perfect size on banner2027 (session 87 round 2).
// banner2027 gets two extra unknowns per key: its z offset (the compressed course leaves the
// house->banner2027 gap too short; the offset slides the cloth toward the camera so its box lands
// at the bottom of the frame like the original's) and its scale (the cloth reads ~1.5x too big
// for the S16 middle boxes at the S17 scale; the typed track ramps it back to 0.82 by 554 so the
// join to S17 stays seamless). Typed back as per-key place z + scale keys.
// The result is typed into src/shots/s16.js as pos/look keys. Run: node scripts/fit-t16h1.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const K = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const FRAMES = [534, 537, 540, 543, 546, 550];
// keep in sync with src/shots/s16.js (the typed lean targets, degrees)
const LEAN = { banner2026: 28.1, banner2027: 28.8, wreath: 6.3, stocking: 13.8, snowman: 16.1 };
const TARGET = {};
for (const f of FRAMES) TARGET[f] = K.keys[String(f)].boxes;
// per-thing S16 scales typed BEFORE the run (size ratios of the previous round); the solve sees
// them through the page. banner2027 stays 0.82 (its z offset is solved instead).
const SCALES = { snowman: 0.67, house: 1.65, gift: 0.85, bauble: 0.85, bell: 0.92 };

const payload = `(async () => {
  const F = window.__film, W = 720, H = 1280, BZ = 23.6;
  const FOV = 40.85, FPX = (H / 2) / Math.tan(FOV * Math.PI / 360);
  const LEAN = ${JSON.stringify(LEAN)};
  const TARGET = ${JSON.stringify(TARGET)};
  const D2R = Math.PI / 180;
  const camBasis = (cx, h, dz, pitch, lx) => {
    const t = Math.tan(pitch * D2R);
    const P = [cx, h, BZ + dz], L = [cx + lx, h - dz * t, BZ];
    let f = [L[0] - P[0], L[1] - P[1], L[2] - P[2]];
    const fl = Math.hypot(f[0], f[1], f[2]); f = [f[0] / fl, f[1] / fl, f[2] / fl];
    const z = [-f[0], -f[1], -f[2]];
    let x = [z[2], 0, -z[0]];
    const xl = Math.hypot(x[0], x[2]) || 1; x = [x[0] / xl, 0, x[2] / xl];
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    return { P, x, y, z };
  };
  const proj = (b, w) => {
    const dx = w[0] - b.P[0], dy = w[1] - b.P[1], dz2 = w[2] - b.P[2];
    const depth = -(dx * b.z[0] + dy * b.z[1] + dz2 * b.z[2]);
    if (depth < 0.1) return null;
    return [W / 2 + FPX * (dx * b.x[0] + dy * b.x[1] + dz2 * b.x[2]) / depth,
            H / 2 - FPX * (dx * b.y[0] + dy * b.y[1] + dz2 * b.y[2]) / depth];
  };
  const centre = b => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  const out = {};
  for (const fr of ${JSON.stringify(FRAMES)}) {
    await F.seek(fr / 30, { samples: 1 });
    const tgt = TARGET[fr];
    const names = Object.keys(tgt);
    // ---- capture the typed lean state and the standing geometry
    const cap = {};
    for (const name of names) {
      const g = F.objects[name];
      const a = LEAN[name];
      const phi = a === undefined ? 0 : -g.rotation.x;
      const ly = (g.userData.leanY || 0.4) * g.scale.y;
      const base = [g.position.x, g.position.y - ly * (1 - Math.cos(phi)), g.position.z - ly * Math.sin(phi)];
      const sc = g.scale.x;
      const drawn = o => [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < 0.1));
      let seen = true, top = g;
      for (let p = g; p; p = p.parent) { if (!p.visible) seen = false; top = p; }
      const meshes = [];
      if (seen && top.isScene) g.traverse(o => {
        if (!o.isMesh || !drawn(o) || !o.geometry?.attributes?.position) return;
        const pos = o.geometry.attributes.position, n = pos.count;
        const step = Math.max(1, Math.floor(n / 4000)), ist = Math.min(step, Math.max(1, Math.floor(n / 24)));
        const v = g.position.clone();
        const A = []; // scaled local vertex = sc * (mesh.matrix * v), flattened
        for (let i = 0; i < n; i += ist) {
          if (o.getVertexPosition) o.getVertexPosition(i, v); else v.fromBufferAttribute(pos, i);
          v.applyMatrix4(o.matrix).multiplyScalar(sc);
          A.push(v.x, v.y, v.z);
        }
        meshes.push(A);
      });
      let x1 = 1e9, y1 = 1e9, z1 = 1e9, x2 = -1e9, y2 = -1e9, z2 = -1e9;
      for (const A of meshes) for (let i = 0; i < A.length; i += 3) {
        const x = A[i] + base[0], y = A[i + 1] + base[1], z = A[i + 2] + base[2];
        if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; if (z < z1) z1 = z; if (z > z2) z2 = z;
      }
      cap[name] = { base, ly, phi, meshes, centroid: meshes.length ? [(x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2] : null };
    }
    const cam = F.camera;
    const e = cam.matrixWorld.elements;
    const fy = -e[9];
    const typed = { cx: cam.position.x, h: cam.position.y, dz: cam.position.z - BZ, pitch: -Math.asin(fy) / D2R, lx: 0, bz: 0, bs: 1 };
    const drawnBox = (p, name) => {
      const [cx, h, dz, pitch, lx, bz, bs] = p;
      const b = camBasis(cx, h, dz, pitch, lx);
      const c = cap[name];
      const a = LEAN[name];
      const phi = a === undefined ? 0 : Math.max(0, pitch - a);
      const cp = Math.cos(phi), sp = Math.sin(phi);
      const q = name === "banner2027" ? bs : 1; // scale about the base (the origin)
      const zoff = name === "banner2027" ? bz : 0;
      const px = c.base[0], py = c.base[1] + c.ly * q * (1 - cp), pz = c.base[2] + c.ly * q * sp + zoff;
      let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9, any = false;
      for (const A of c.meshes) for (let i = 0; i < A.length; i += 3) {
        const ux = A[i] * q, uy = A[i + 1] * q, uz = A[i + 2] * q;
        const qq = proj(b, [px + ux, py + uy * cp + uz * sp, pz - uy * sp + uz * cp]);
        if (!qq) continue;
        any = true;
        if (qq[0] < x1) x1 = qq[0]; if (qq[0] > x2) x2 = qq[0]; if (qq[1] < y1) y1 = qq[1]; if (qq[1] > y2) y2 = qq[1];
      }
      if (!any || x2 - x1 < 1 || y2 - y1 < 1) return null;
      return [Math.max(0, x1), Math.max(0, y1), Math.min(W, x2), Math.min(H, y2)];
    };    // ---- tier 1: centroid fit, multi-start (banner2027 centroid at bz = 0; tier 2 refines)
    const cost1 = p => {
      const [cx, h, dz, pitch, lx] = p;
      if (!(dz > 0.8 && dz < 45 && h > 1.5 && h < 32 && pitch > 18 && pitch < 74 && Math.abs(cx) < 1.4 && Math.abs(lx) < 3)) return 1e9;
      const b = camBasis(cx, h, dz, pitch, lx);
      let s = pitch < 22 ? 40 * (22 - pitch) * (22 - pitch) : 0;
      for (const name of names) {
        const c = cap[name]; if (!c.centroid) { s += 25; continue; }
        const q = proj(b, c.centroid), t = centre(tgt[name]);
        s += q ? Math.min(((q[0] - t[0]) ** 2 + (q[1] - t[1]) ** 2) / 625, 16) : 25;
      }
      return s;
    };
    const descend = (f, x0, steps, passes) => {
      let best = x0.slice(), be = f(best);
      for (let pa = 0; pa < passes; pa++) for (const st of steps)
        for (let i = 0; i < best.length; i++) for (const d of [st, -st]) {
          const p = best.slice(); p[i] += d;
          const e2 = f(p); if (e2 < be) { be = e2; best = p; }
        }
      return [best, be];
    };
    const starts1 = [[typed.cx, typed.h, typed.dz, typed.pitch, 0]];
    for (const h of [6, 10, 14, 18, 22]) for (const dz of [3, 6, 9, 12, 16]) for (const pitch of [24, 32, 40, 50, 62])
      starts1.push([-0.29, h, dz, pitch, 0]);
    const scored = starts1.map(s => descend(cost1, s, [3, 1.5, 0.75, 0.4, 0.2], 2)).sort((a, b) => a[1] - b[1]);
    // ---- tier 2: exact drawn-box fit (6 unknowns incl. the banner2027 z offset)
    const cost2 = p => {
      const [cx, h, dz, pitch, lx, bz, bs] = p;
      if (!(dz > 0.8 && dz < 45 && h > 1.5 && h < 32 && pitch > 18 && pitch < 74 && Math.abs(cx) < 1.4 && Math.abs(lx) < 3 && bz > -1.5 && bz < 9 && bs > 0.35 && bs < 1.3)) return 1e9;
      let s = pitch < 22 ? 40 * (22 - pitch) * (22 - pitch) : 0;
      for (const name of names) {
        const m = drawnBox(p, name), t = tgt[name];
        if (!m) { s += 25; continue; }
        const tc = centre(t), mc = [(m[0] + m[2]) / 2, (m[1] + m[3]) / 2];
        const d = Math.hypot(mc[0] - tc[0], mc[1] - tc[1]);
        s += Math.min((d / 22) ** 2, 60);
        const r = Math.sqrt((m[2] - m[0]) * (m[3] - m[1]) / ((t[2] - t[0]) * (t[3] - t[1])));
        const lr = Math.log(Math.max(r, 0.05));
        s += 3 * (Math.max(0, Math.abs(lr) - 0.06) / 0.10) ** 2;
        const k = Math.log(Math.max((m[2] - m[0]) / (m[3] - m[1]) / ((t[2] - t[0]) / (t[3] - t[1])), 0.05));
        s += 2 * (Math.max(0, Math.abs(k) - 0.12) / 0.10) ** 2;
      }
      return s;
    };
    const cands = scored.slice(0, 3).map(x => x[0].concat(0, 1)).concat([[typed.cx, typed.h, typed.dz, typed.pitch, 0, 0, 1]]);
    let best = null, be = 1e18;
    for (const s0 of cands) {
      const [p, e2] = descend(cost2, s0, [2, 1, 0.5, 0.25, 0.12, 0.06, 0.5, 0.25, 0.1, 0.05, 4, 2], 3);
      if (e2 < be) { be = e2; best = p; }
    }
    // restore the typed lean state (purity hygiene; the next seek re-derives anyway)
    for (const name of names) {
      const g = F.objects[name], c = cap[name];
      g.rotation.x = -c.phi;
      g.position.set(c.base[0], c.base[1] + c.ly * (1 - Math.cos(c.phi)), c.base[2] + c.ly * Math.sin(c.phi));
    }
    const boxes = {};
    for (const name of names) { const m = drawnBox(best, name); boxes[name] = m ? m.map(Math.round) : null; }
    out[fr] = { best: best.map(v => +v.toFixed(3)), cost: +be.toFixed(2), typed: Object.fromEntries(Object.entries(typed).map(([k2, v]) => [k2, +v.toFixed(2)])), boxes };
  }
  return out;
})()`;

writeFileSync("/tmp/fit-t16h1-payload.js", payload);
const raw = execFileSync("node", ["tools/film.mjs", "eval", payload], { encoding: "utf8", maxBuffer: 64e6 });
const res = JSON.parse(raw);
writeFileSync(new URL("../out/s16-cams.json", import.meta.url), JSON.stringify(res, null, 1));
for (const [f, r] of Object.entries(res)) {
  const [cx, h, dz, pitch, lx, bz, bs] = r.best;
  console.log(`f${f} cost ${r.cost}  cx=${cx} h=${h} dz=${dz} pitch=${pitch} lx=${lx} bz=${bz} bs=${bs}  (typed pitch ${r.typed.pitch})`);
  console.log(`   pos [${cx}, ${h}, ${(23.6 + dz).toFixed(2)}]  look [${(cx + lx).toFixed(2)}, ${(h - dz * Math.tan(pitch * Math.PI / 180)).toFixed(2)}, 23.6]  banner2027 z ${(23.6 + bz).toFixed(2)} scale ${(0.82 * bs).toFixed(3)}`);
  for (const [n, b] of Object.entries(r.boxes)) {
    const t = TARGET[f][n];
    if (!b) { console.log(`   ${n}: NULL (target ${t})`); continue; }
    const mc = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], tc = [(t[0] + t[2]) / 2, (t[1] + t[3]) / 2];
    const d = Math.hypot(mc[0] - tc[0], mc[1] - tc[1]);
    const s = Math.sqrt((b[2] - b[0]) * (b[3] - b[1]) / ((t[2] - t[0]) * (t[3] - t[1])));
    console.log(`   ${n}: box ${b} vs ${t}  d=${d.toFixed(0)}px size x${s.toFixed(2)}`);
  }
}
console.log("-> out/s16-cams.json");