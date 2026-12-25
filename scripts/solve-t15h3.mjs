// solve-t15h3.mjs (T15h4 update): eval payload that, per map key frame and banner, solves the
// state (scaleRoot q about the base, clothY fy on the cloth) whose projected cloth box matches
// the original box in keys.json in BOTH width and height. Since T15h4 the trim/studs/digits are
// children of the cloth, so the candidate walk is the page's own matrixWorld (set the candidate
// state on the live objects, updateWorldMatrix, walk with o.matrixWorld like MEASURE does) -
// the old flattened per-mesh walk no longer sees the children.
// q is bisected on width (height on the clipped 526/531 boxes), fy on height.
// Prints JSON per frame/name: {q, fy, cur, sol, orig}.
const FRAMES = [526, 531, 534, 537, 540, 543, 546, 550, 554, 560];
const ORIG = {
  526: { banner2027: [0, 51, 720, 358] },
  531: { banner2027: [0, 589, 720, 762] },
  534: { banner2027: [119, 934, 594, 1024] },
  537: { banner2027: [205, 1048, 498, 1099] },
  540: { banner2027: [234, 1082, 461, 1133] },
  543: { banner2027: [270, 1103, 420, 1133] },
  546: { banner2026: [293, 8, 395, 35], banner2027: [282, 1097, 405, 1124] },
  550: { banner2026: [293, 83, 388, 106], banner2027: [290, 1083, 394, 1105] },
  554: { banner2026: [302, 138, 385, 156], banner2027: [302, 1069, 385, 1091] },
  560: { banner2026: [294, 133, 384, 157], banner2027: [293, 1058, 386, 1082] },
};
const LEAN = { banner2026: 28.1, banner2027: 28.8 };

console.log(`(async () => {
  const F = window.__film, cam = F.camera;
  const V = cam.position.constructor, M4 = cam.matrixWorld.constructor;
  const W = 720, H = 1280;
  const ORIG = ${JSON.stringify(ORIG)};
  const LEAN = ${JSON.stringify(LEAN)};
  const FRAMES = ${JSON.stringify(FRAMES)};
  const inv = new M4();
  const out = [];
  const drawn = o => [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < .1));
  // projected box of a banner under its current live state (the page's own matrices)
  function boxNow(name) {
    const g = F.objects[name];
    g.updateWorldMatrix(true, true);
    const v = new V();
    let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
    const walk = o => {
      if (!o.visible) return;
      if (o.isMesh && drawn(o) && o.geometry?.attributes.position) {
        const at = o.geometry.attributes.position;
        const n = at.count, step = Math.max(1, Math.floor(n / 24));
        for (let i = 0; i < n; i += step) {
          v.fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv).applyMatrix4(cam.projectionMatrix);
          const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
          if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
        }
      }
      for (const c of o.children) walk(c);
    };
    walk(g);
    return [x1, y1, x2, y2];
  }
  // put the candidate state (q about the base, fy on the cloth, lean about the base) on the live
  // objects; px/pz are the place without the lean correction, pitch from the live camera
  function setCandidate(name, q, fy, st) {
    const g = F.objects[name];
    const cloth = g.userData.clothParts[0];
    const phi = Math.max(0, st.pitch - LEAN[name]) * Math.PI / 180;
    const ly = g.userData.leanY * q;
    g.rotation.x = -phi;
    g.position.set(st.px, ly * (1 - Math.cos(phi)), st.pz + ly * Math.sin(phi));
    g.scale.setScalar(q);
    cloth.scale.set(1, fy, 1);
    g.updateWorldMatrix(true, true);
  }
  const bisect = (f, lo, hi, it) => { let a = lo, b = hi; for (let i = 0; i < it; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } return (a + b) / 2; };
  for (const f of FRAMES) {
    await F.seek(f / 30, { samples: 1 });
    cam.updateMatrixWorld(true);
    inv.copy(cam.matrixWorld).invert();
    const fwd = new V(0, 0, -1).transformDirection(cam.matrixWorld);
    const pitch = Math.atan2(-fwd.y, Math.hypot(fwd.x, fwd.z)) * 180 / Math.PI;
    for (const name of ["banner2026", "banner2027"]) {
      const o = ORIG[f] && ORIG[f][name];
      if (!o) continue;
      const g = F.objects[name];
      if (!g.visible) continue;
      const qCur = g.scale.y;
      const phi = Math.max(0, pitch - LEAN[name]) * Math.PI / 180;
      const ly = g.userData.leanY * qCur;
      const st = { px: g.position.x, pz: g.position.z - ly * Math.sin(phi), pitch };
      const cur = boxNow(name);
      const ow = o[2] - o[0], oh = o[3] - o[1];
      const clipped = o[0] <= 0 && o[2] >= 720;
      // q on width (height on the clipped boxes), then fy on height at that q
      const q = clipped
        ? bisect(t => { setCandidate(name, t, 1, st); const b = boxNow(name); return (b[3] - b[1]) - oh; }, 0.3, 1.6, 30)
        : bisect(t => { setCandidate(name, t, 1, st); const b = boxNow(name); return (b[2] - b[0]) - ow; }, 0.3, 1.6, 30);
      const fy = bisect(t => { setCandidate(name, q, t, st); const b = boxNow(name); return (b[3] - b[1]) - oh; }, 0.4, 2.2, 30);
      setCandidate(name, q, fy, st);
      const sol = boxNow(name);
      out.push({ f, name, q: +q.toFixed(4), fy: +fy.toFixed(4),
        cur: cur.map(v => Math.round(v)), sol: sol.map(v => Math.round(v)), orig: o });
    }
  }
  return out;
})()`);