// T15q probe: screen-space boxes of the things that stand in front of the rider
// (bauble S06, bell S10, banner2027 S15) beside the rider's own boxes, at the
// frames the `front` gate samples. Run: node scripts/probe-t15q.mjs [frameList]
// Prints per frame: world pos + screen bbox of each named object and of the rider.
import { execFileSync } from "node:child_process";

const frames = process.argv[2] ? process.argv[2].split(",").map(Number) : [152, 154, 156, 158, 160, 162, 164, 166, 168, 288, 291, 294, 296, 300, 508, 510, 513, 514, 516];
const names = process.argv[3] ? process.argv[3].split(",") : ["bauble", "bell", "banner2027", "body", "board", "head"];

const js = `(async () => {
  const F = window.__film, cam = F.camera, V = cam.position.constructor;
  const box = root => {
    root.updateWorldMatrix(true, true);
    const inv = cam.matrixWorld.clone().invert();
    let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9, n = 0;
    const v = new V();
    root.traverse(o => {
      if (!o.isMesh || !o.visible || !o.geometry?.attributes.position) return;
      const p = o.geometry.attributes.position, step = Math.max(1, Math.floor(p.count / 400));
      for (let i = 0; i < p.count; i += step) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
        if (v.z > -cam.near) continue;
        v.applyMatrix4(cam.projectionMatrix);
        const x = (v.x + 1) / 2 * 720, y = (1 - v.y) / 2 * 1280;
        x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y); y2 = Math.max(y2, y); n++;
      }
    });
    const w = new V().setFromMatrixPosition(root.matrixWorld);
    return n ? { b: [x1, y1, x2, y2].map(Math.round), w: [w.x, w.y, w.z].map(q => +q.toFixed(2)) } : null;
  };
  const out = [];
  for (const f of ${JSON.stringify(frames)}) {
    await F.seek(f / 30, { samples: 1 });
    cam.updateMatrixWorld(true);
    const r = { f };
    for (const n of ${JSON.stringify(names)}) { const o = F.objects?.[n]; r[n] = o && o.isObject3D ? box(o) : null; }
    out.push(r);
  }
  return out;
})()`;

const res = JSON.parse(execFileSync("node", ["tools/film.mjs", "eval", js], { encoding: "utf8", maxBuffer: 1 << 28 }));
for (const r of res) {
  const parts = [];
  for (const [n, v] of Object.entries(r)) {
    if (n === "f" || !v) continue;
    parts.push(`${n} b[${v.b.join(",")}] w[${v.w.join(",")}]`);
  }
  console.log(r.f, parts.join(" | "));
}