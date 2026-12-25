(async () => {
  const F = window.__film, cam = F.camera;
  const frames = [0,9,21,31,51,54,60,66,72,77,102,120,126,134,180,212,240,249,315,321,327,357,360,444,450,471,477,483,487,498,501,504];
  const out = [];
  const v = new (cam.position.constructor)();
  for (const f of frames) {
    await F.seek(f / 30, { samples: 4 });
    cam.updateMatrixWorld(true);
    const inv = cam.matrixWorld.clone().invert();
    const root = F.objects.head;
    root.updateWorldMatrix(true, true);
    let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
    const drawn = o => [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < .1));
    const walk = o => {
      if (!o.visible) return;
      if (o.isMesh && drawn(o) && o.geometry?.attributes.position) {
        const n = o.geometry.attributes.position.count;
        for (let i = 0; i < n; i++) {
          v.fromBufferAttribute(o.geometry.attributes.position, i);
          v.applyMatrix4(o.matrixWorld).applyMatrix4(inv);
          if (v.z > -cam.near) continue;
          v.applyMatrix4(cam.projectionMatrix);
          const x = (v.x + 1) / 2 * 720, y = (1 - v.y) / 2 * 1280;
          if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
        }
      }
      for (const c of o.children) walk(c);
    };
    walk(root);
    const box = [x1, y1, x2, y2].map(Math.round);
    // face marker (replica of the tool's FACE at)
    const q = root.userData.face;
    q.updateWorldMatrix(true, false);
    const e = q.matrixWorld.elements;
    const c = new (cam.position.constructor)(e[12], e[13], e[14]);
    const p = c.clone().project(cam);
    const at = [Math.round((p.x + 1) * 360), Math.round((1 - p.y) * 640)];
    out.push({ f, box, at });
  }
  return out;
})()