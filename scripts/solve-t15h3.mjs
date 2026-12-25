// solve-t15h3.mjs: eval payload that, per map key frame and banner, solves the state
// (scaleRoot q about the base, clothY fy, place y) whose projected cloth box matches the
// original box in keys.json. The projection model is the page's own camera + the banner's
// transform chain (place + lean correction + rotation.x + group scale + clothParts scale),
// walked over the same vertex set MEASURE uses (Meshes only, sprites excluded).
// Prints JSON per frame/name: {q, fy, py, cur, sol, orig}.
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
// T15h3: clothY per banner on the map (1.12 keeps the shape-gate aspect margin for the smaller
// 2027 cloth; the 2026 cloth at its solved q needs none)
const FY = { banner2026: 1.0, banner2027: 1.12 };

console.log(`(async () => {
  const F = window.__film, cam = F.camera;
  const V = cam.position.constructor, M4 = cam.matrixWorld.constructor;
  const W = 720, H = 1280;
  const ORIG = ${JSON.stringify(ORIG)};
  const LEAN = ${JSON.stringify(LEAN)};
  const FY = ${JSON.stringify(FY)};
  const FRAMES = ${JSON.stringify(FRAMES)};
  const inv = new M4();
  const out = [];
  // projected box of a banner under a candidate state; live=true measures the state as drawn
  function modelBox(name, q, fy, py, st, live) {
    const g = F.objects[name];
    const phi = Math.max(0, st.pitch - LEAN[name]) * Math.PI / 180;
    const ly = g.userData.leanY * q;
    const pyy = py + ly * (1 - Math.cos(phi)), pzz = st.pz + ly * Math.sin(phi);
    const rx = -phi, cr = Math.cos(rx), sr = Math.sin(rx);
    const v = new V();
    let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
    const drawn = o => [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < .1));
    const walk = o => {
      if (!o.visible) return;
      if (o.isMesh && drawn(o) && o.geometry?.attributes.position) {
        const at = o.geometry.attributes.position;
        const n = at.count, step = Math.max(1, Math.floor(n / 24));
        const c = live ? [o.scale.x, o.scale.y, o.scale.z] : (o.userData.cand || [1, 1, 1]);
        for (let i = 0; i < n; i += step) {
          v.fromBufferAttribute(at, i);
          v.set(v.x * c[0], v.y * c[1], v.z * c[2]);
          v.add(o.position);
          const yy = v.y * q, zz = v.z * q;
          v.set(v.x * q, yy * cr - zz * sr, yy * sr + zz * cr);
          v.x += st.px; v.y += pyy; v.z += pzz;
          v.applyMatrix4(inv).applyMatrix4(cam.projectionMatrix);
          const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
          if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
        }
      }
      for (const c2 of o.children) walk(c2);
    };
    if (!live) for (const m of g.userData.clothParts) m.userData.cand = [1, fy, 1];
    walk(g);
    for (const m of g.userData.clothParts) delete m.userData.cand;
    return [x1, y1, x2, y2];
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
      const pyCur = g.position.y - ly * (1 - Math.cos(phi));
      const cur = modelBox(name, qCur, 0, pyCur, st, true);
      const ow = o[2] - o[0], oh = o[3] - o[1];
      const clipped = o[0] <= 0 && o[2] >= 720;
      // T15h3: the base stays on the snow (py = 0) and fy is fixed per banner, so only q is solved:
      // width (or height when the original box is clipped at both edges)
      const fy = FY[name] || 1;
      const q = clipped
        ? bisect(t => { const b = modelBox(name, t, fy, 0, st); return (b[3] - b[1]) - oh; }, 0.3, 1.6, 40)
        : bisect(t => { const b = modelBox(name, t, fy, 0, st); return (b[2] - b[0]) - ow; }, 0.3, 1.6, 40);
      const sol = modelBox(name, q, fy, 0, st, false);
      out.push({ f, name, q: +q.toFixed(4), fy, py: 0,
        cur: cur.map(v => Math.round(v)), sol: sol.map(v => Math.round(v)), orig: o });
    }
  }
  return out;
})()`);