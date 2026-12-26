(async () => {
  const T = await import("three"), F = window.__film, O = F.objects;
  const head = new Set(), legs = new Set(), body = new Set();
  O.head.traverse(m => head.add(m));
  for (const o of [O.bootL, O.bootR, ...O.body.userData.legs]) o.traverse(m => legs.add(m));
  O.body.traverse(m => { if (!head.has(m) && !legs.has(m)) body.add(m); });
  const tag = m => head.has(m) ? "HEAD" : body.has(m) ? "BODY" : legs.has(m) ? "LEGS" : "other";
  const out = [];
  const rc = new T.Raycaster(); rc.params.Points.threshold = 1e-6;
  for (const [f, px] of [[194, [[58, 295], [55, 295], [62, 295], [77, 291], [59, 295], [57, 295]]], [348, [[200, 235], [201, 235], [199, 235]]]]) {
    await F.seek(f / 30, { samples: 1 });
    F.camera.updateMatrixWorld();
    for (const [x, y] of px) {
      const nx = x / 360 * 2 - 1, ny = -(y / 640 * 2 - 1);
      rc.setFromCamera(new T.Vector2(nx, ny), F.camera);
      const hits = rc.intersectObject(window.__dbg.scene, true).filter(h => h.object.isMesh).slice(0, 6).map(h => {
        const g = h.object.geometry, p = g.parameters || {};
        let o = h.object, chain = [];
        while (o && chain.length < 5) { chain.push(o.name || (o === O.head ? "head" : o === O.body ? "body" : o === O.torso ? "torso" : o.type)); o = o.parent; }
        const wp = h.object.getWorldPosition(new T.Vector3());
        return `${tag(h.object)} ${g.type} r${p.radius ?? ""} col#${h.object.material?.color?.getHexString?.()} side${h.object.material?.side} d${h.distance.toFixed(2)} wpos(${wp.x.toFixed(2)},${wp.y.toFixed(2)},${wp.z.toFixed(2)}) [${chain.join("<")}]`;
      });
      out.push([f, x, y, hits]);
    }
  }
  return out;
})()