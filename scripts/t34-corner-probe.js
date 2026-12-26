(async () => {
  const F = window.__film, cam = F.camera, THREE = window.__dbg.THREE, scene = window.__dbg.scene;
  let dome = null;
  scene.traverse(o => { if (o.isMesh && o.geometry?.type === "SphereGeometry" && o.geometry.parameters?.radius === 480) dome = o; });
  if (!dome) return "no dome";
  const vis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const frames = [9, 40, 60, 84, 110, 126, 144, 180, 200, 220, 246, 262, 276, 300, 315, 330, 339, 345, 358, 370, 495, 510];
  const corners = [["TL", 3, 3], ["TR", 716, 3], ["ML", 3, 512], ["MR", 716, 512]];
  const rc = new THREE.Raycaster();
  rc.params.Points.threshold = 1e-6;
  const out = [];
  for (const f of frames) {
    await F.seek(f / 30, { samples: 1 });
    cam.updateMatrixWorld(true);
    rc.camera = cam;
    const row = [];
    for (const [n, x, y] of corners) {
      const nx = (x + 0.5) / 720 * 2 - 1, ny = 1 - (y + 0.5) / 1280 * 2;
      rc.setFromCamera({ x: nx, y: ny }, cam);
      const hits = rc.intersectObjects(scene.children, true).filter(h => h.object.isMesh && h.object !== dome && vis(h.object));
      const dh = rc.intersectObject(dome, false)[0];
      row.push(hits.length && (!dh || hits[0].distance < dh.distance) ? (hits[0].object.name || hits[0].object.geometry?.type || "mesh") + "@" + hits[0].distance.toFixed(1) : "sky");
    }
    out.push([f, ...row]);
  }
  return JSON.stringify(out);
})()
