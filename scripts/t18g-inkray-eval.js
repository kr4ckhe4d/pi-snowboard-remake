(async () => {
  const T = await import("three"), F = window.__film, O = F.objects;
  const head = new Set(), legs = new Set(), body = new Set(), all = [];
  O.head.traverse(m => head.add(m));
  for (const o of [O.bootL, O.bootR, ...O.body.userData.legs]) o.traverse(m => legs.add(m));
  O.body.traverse(m => { if (!head.has(m) && !legs.has(m)) body.add(m); });
  let root = O.body; while (root.parent) root = root.parent;
  root.traverse(m => { if (m.isMesh) all.push([m, m.layers.mask, m.material]); });
  const ink = c => new T.MeshBasicMaterial({ color: c, fog: false, side: 2 });
  const red = ink(0xff0000), blue = ink(0x0000ff);
  const cv = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  const g = document.createElement("canvas"); g.width = 360; g.height = 640;
  const ctx = g.getContext("2d", { willReadFrequently: true });
  const out = [];
  try {
    for (const [m] of all) { const a = head.has(m), b = body.has(m); m.layers.mask = a || b ? 1 : 0; if (a) m.material = red; else if (b) m.material = blue; }
    for (const f of [194]) {
      await F.seek(f / 30, { samples: 1 });
      for (const [m] of all) if (!head.has(m) && !body.has(m)) m.layers.mask = 0;
      ctx.clearRect(0, 0, 360, 640); ctx.drawImage(cv, 0, 0, 360, 640);
      const d = ctx.getImageData(0, 0, 360, 640).data;
      const rc = new T.Raycaster(); rc.params.Points.threshold = 1e-6;
      F.camera.updateMatrixWorld();
      for (const y of [288, 290, 292, 294, 295]) {
        let row = `y${y} px:`;
        for (let x = 48; x <= 70; x++) {
          const i = 4 * (y * 360 + x), c = Math.max(d[i], d[i + 2]);
          const on = c > 80 && d[i + 1] < .5 * c;
          const px = on ? (d[i] > d[i + 2] ? "R" : "B") : ".";
          rc.setFromCamera(new T.Vector2(x / 360 * 2 - 1, -(y / 640 * 2 - 1)), F.camera);
          const h = rc.intersectObject(window.__dbg.scene, true).filter(q => q.object.isMesh)[0];
          const tg = h ? (head.has(h.object) ? "h" : body.has(h.object) ? "b" : "o") : "-";
          row += `${px}${tg}`;
        }
        out.push(row);
      }
    }
    return out;
  } finally { for (const [m, l, k] of all) { m.layers.mask = l; m.material = k; } }
})()