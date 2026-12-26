// T15n2 s161: cloth probe positions for all 18 gate frames in ONE eval (seek per frame inside).
// node tools/film.mjs eval "$(cat scripts/t15n2-cloth-all.js)" --t 0
(async () => {
  const F = window.__film, V = F.camera.position.constructor;
  const FR = [21, 49, 90, 162, 222, 258, 300, 309, 321, 399, 471, 477, 483, 492, 498, 504, 507, 510];
  const out = {};
  for (const f of FR) {
    await F.seek(f / 30, { samples: 1 });
    const O = F.objects;
    const h = O.body.userData.hem;
    if (!h?.isObject3D || !O.bootL?.isObject3D || !O.bootR?.isObject3D) { out[f] = null; continue; }
    h.updateWorldMatrix(true, false);
    const H = new V().setFromMatrixPosition(h.matrixWorld);
    const boxOf = o => { o.updateWorldMatrix(true, true); const iv = o.matrixWorld.clone().invert(); const ba = new V(1e9, 1e9, 1e9), bz = new V(-1e9, -1e9, -1e9), vv = new V(); o.traverse(m => { const p = m.isMesh && m.visible && m.geometry?.attributes.position; if (!p) return; for (let i = 0; i < p.count; i++) { vv.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(iv); ba.min(vv); bz.max(vv); } }); return [ba, bz]; };
    const [ha, hz] = boxOf(O.head);
    const e = O.body.matrixWorld.elements, bs = Math.hypot(e[0], e[1], e[2]) || 1;
    const hw = (hz.x - ha.x) * bs;
    const c = ha.clone().add(hz).multiplyScalar(0.5).applyMatrix4(O.head.matrixWorld);
    const side = new V().setFromMatrixColumn(F.camera.matrixWorld, 0);
    const px = p => { const s = p.clone().project(F.camera); return [Math.round((s.x + 1) * 360), Math.round((1 - s.y) * 640)]; };
    const r = { jacket: [], trousers: [], boots: [] };
    for (const s of [-.22, .22]) for (const t of [.15, .3, .45]) r.jacket.push(px(H.clone().lerp(c, t).addScaledVector(side, s * hw)));
    const x = new V().setFromMatrixColumn(O.body.matrixWorld, 0).normalize();
    for (const n of ["L", "R"]) {
      const o = O["boot" + n], [ba, bz] = boxOf(o);
      const at = y => new V((ba.x + bz.x) / 2, ba.y + y * (bz.y - ba.y), (ba.z + bz.z) / 2).applyMatrix4(o.matrixWorld);
      const top = at(1), rel = Math.max(-.25 * hw, Math.min(.25 * hw, top.clone().sub(H).dot(x)));
      r.trousers.push(px(H.clone().addScaledVector(x, rel).lerp(top, .5)));
      r.boots.push(px(at(.55)));
    }
    out[f] = r;
  }
  return out;
})()