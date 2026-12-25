// solve-t03f.mjs: T03f camera re-solve with the horizon as a FIXED condition.
// For each key frame of S15/S16 the camera pitch comes from the measured horizon of keys.json;
// the camera height/distance (and the banner scale that makes the size gate pass) come from the
// measured banner2027 box. Prints cam pos/look and the banner scale to type into the shot file.
//   node scripts/solve-t03f.mjs s15 498,501,504,507,516,522,525 [--covered 510,513]
//   node scripts/solve-t03f.mjs s16 531
// Covered frames (banner partly hidden by the rider) solve only the centre row; their distance is
// interpolated between the solved neighbours and passed with --dist.
import * as THREE from "three";
import { readFileSync } from "node:fs";

const KEYS = JSON.parse(readFileSync(new URL("../reference/keys.json", import.meta.url), "utf8"));
const W = 720, H = 1280;
const argv = process.argv.slice(2);
const covered = new Set(((argv.find(a => a.startsWith("--covered")) || "").split("=")[1] || "").split(",").filter(Boolean).map(Number));
const distArg = (argv.find(a => a.startsWith("--dist")) || "").split("=")[1];
const positional = argv.filter(a => !a.startsWith("--"));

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

function makeCam(fov, pos, look) {
  const c = new THREE.PerspectiveCamera(fov, W / H, 0.1, 600);
  c.position.set(...pos);
  c.up.set(0, 1, 0);
  c.lookAt(...look);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return c;
}

// the measured box is the cloth (the digits sit inside it): same geometry as props.js makeBanner
const banner = new THREE.Group();
const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.81, 0.42, 0.04), new THREE.MeshBasicMaterial());
cloth.position.y = 1.36;
banner.add(cloth);
banner.userData.clothParts = [cloth];

for (const id of positional.slice(0, 1)) {
  const mod = (await import(`../src/shots/${id}.js`)).default;
  const frames = positional[1].split(",").map(Number);
  const dists = distArg ? Object.fromEntries(distArg.split(";").map(s => s.split(":").map(Number))) : {};
  const half = Math.tan((mod.fov * Math.PI) / 360);
  console.log(`// ===== ${mod.id} fov ${mod.fov}`);
  for (const f of frames) {
    const e = KEYS.keys[String(f)];
    const box = e.boxes.banner2027 || (e.covered || {}).banner2027;
    if (!box) { console.log(`f${f}: no banner box`); continue; }
    const hz = e.horizon;
    const pitch = hz === undefined ? null : Math.atan((1 - 2 * hz) * half); // + = down
    const place = mod.place?.banner2027 ? mod.place.banner2027(f) : [-0.29, 0, 23.6];
    banner.position.set(place[0], place[1], place[2]);
    banner.updateMatrixWorld(true);
    const bx = place[0];
    const ocx = (box[0] + box[2]) / 2, ocy = (box[1] + box[3]) / 2, oh = box[3] - box[1];
    const fixedD = dists[f];
    // unknowns: cam x offset, cam y, cam z (yaw 0, pitch from horizon); scale folded in after
    const measure = (dx, y, z, s) => {
      for (const m of banner.userData.clothParts) m.scale.setScalar(s);
      banner.updateMatrixWorld(true);
      const cx = bx + dx;
      const look = pitch === null ? [cx, y - 3, z - 10] : [cx, y - Math.sin(pitch) * 10, z - Math.cos(pitch) * 10];
      const cam = makeCam(mod.fov, [cx, y, z], look);
      return pixelBox(banner, cam);
    };
    let dx = 0, y = 1.0, z = 28.0, s = 1;
    const isCov = covered.has(f);
    const resid = () => {
      const m = measure(dx, y, z, s);
      if (!m) return [1e5, 1e5, 1e5];
      // covered boxes are trimmed where the rider hides the cloth: only the centre row is true
      return [isCov ? 0 : (m[0] + m[2]) / 2 - ocx, (m[1] + m[3]) / 2 - ocy, isCov ? 0 : (m[3] - m[1]) * s - oh];
    };
    for (let it = 0; it < 80; it++) {
      const cur = [dx, y, z];
      const [a0, b0, c0] = resid();
      let best = cur.slice(), be = a0 * a0 + b0 * b0 + c0 * c0;
      for (const st of [0.4, 0.15, 0.05, 0.015, 0.004])
        for (const i of [0, 1, 2])
          for (const d of [st, -st]) {
            const p = best.slice(); p[i] += d;
            if (i === 2 && fixedD !== undefined) p[2] = place[2] + fixedD;
            dx = p[0]; y = p[1]; z = p[2];
            const [a, b, c] = resid();
            const e2 = a * a + b * b + c * c;
            if (e2 < be - 1e-9) { be = e2; best = p; }
          }
      const moved = best[0] !== cur[0] || best[1] !== cur[1] || best[2] !== cur[2];
      dx = best[0]; y = best[1]; z = best[2];
      if (fixedD !== undefined) z = place[2] + fixedD;
      if (!moved) break;
    }
    // covered frames: only the centre row is trusted, height was not in the residual
    const m1 = measure(dx, y, z, 1);
    s = isCov ? 1 : oh / (m1[3] - m1[1]);
    const m2 = measure(dx, y, z, s);
    const cx = bx + dx;
    const lookY = pitch === null ? y - 3 : y - Math.sin(pitch) * 10;
    const lookZ = pitch === null ? z - 10 : z - Math.cos(pitch) * 10;
    const deg = pitch === null ? "free" : ((pitch * 180) / Math.PI).toFixed(2);
    console.log(
      `f${f} hz ${hz} pitch ${deg}deg | pos [${cx.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}]` +
      ` look [${cx.toFixed(2)}, ${lookY.toFixed(2)}, ${lookZ.toFixed(2)}] | scale ${s.toFixed(3)}` +
      ` | box now [${m2.map(v => Math.round(v)).join(",")}] want [${box.join(",")}]` +
      (fixedD !== undefined ? ` | D fixed ${fixedD}` : "")
    );
  }
}