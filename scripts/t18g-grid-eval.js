(async () => {
  const T = await import("three"), F = window.__film, O = F.objects;
  const head = new Set(), legs = new Set(), body = new Set();
  O.head.traverse(m => head.add(m));
  for (const o of [O.bootL, O.bootR, ...O.body.userData.legs]) o.traverse(m => legs.add(m));
  O.body.traverse(m => { if (!head.has(m) && !legs.has(m)) body.add(m); });
  const tag = m => head.has(m) ? "H" : body.has(m) ? "B" : legs.has(m) ? "L" : "o";
  const list = [];
  O.head.traverse(m => { if (m.isMesh) { const g = m.geometry, p = g.parameters || {}; list.push(`HEAD ${g.type} r${p.radius ?? "?"} col#${m.material?.color?.getHexString?.()} pos(${m.position.x.toFixed(3)},${m.position.y.toFixed(3)},${m.position.z.toFixed(3)}) scl(${m.scale.x.toFixed(2)},${m.scale.y.toFixed(2)},${m.scale.z.toFixed(2)})`); } });
  O.body.traverse(m => { if (m.isMesh && !legs.has(m)) { const g = m.geometry, p = g.parameters || {}; list.push(`BODY ${g.type} r${p.radius ?? "?"} col#${m.material?.color?.getHexString?.()} pos(${m.position.x.toFixed(3)},${m.position.y.toFixed(3)},${m.position.z.toFixed(3)})`); } });
  await F.seek(194 / 30, { samples: 1 });
  F.camera.updateMatrixWorld();
  const rc = new T.Raycaster(); rc.params.Points.threshold = 1e-6;
  const rows = [];
  for (let y = 286; y <= 300; y++) {
    let row = `y${y}: `;
    for (let x = 48; x <= 70; x++) {
      rc.setFromCamera(new T.Vector2(x / 360 * 2 - 1, -(y / 640 * 2 - 1)), F.camera);
      const h = rc.intersectObject(window.__dbg.scene, true).filter(q => q.object.isMesh)[0];
      if (!h) { row += "."; continue; }
      const g = h.object.geometry, p = g.parameters || {};
      row += tag(h.object) + (g.type === "SphereGeometry" ? `s${p.radius}` : g.type === "LatheGeometry" ? "L" : g.type === "TubeGeometry" ? "T" : g.type === "BufferGeometry" ? (h.object.material.side === 2 ? "N" : "Bf") : g.type[0].toLowerCase()) ;
    }
    rows.push(row);
  }
  return { list, rows };
})()