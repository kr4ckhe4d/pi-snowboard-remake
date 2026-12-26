(async () => {
  const T = await import("three"), F = window.__film, O = F.objects;
  const cv = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  const w = 360, h = 640;
  const g = document.createElement("canvas"); g.width = w; g.height = h;
  const ctx = g.getContext("2d", { willReadFrequently: true });
  const V = F.camera.position.constructor;
  const boxOf = o => { o.updateWorldMatrix(true, true); const inv = o.matrixWorld.clone().invert(); const a = new V(1e9, 1e9, 1e9), z = new V(-1e9, -1e9, -1e9), v = new V(); o.traverse(m => { const p = m.isMesh && m.visible && m.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); a.min(v); z.max(v); } }); return [a, z]; };
  const middle = o => { const [a, z] = boxOf(o); return a.add(z).multiplyScalar(0.5).applyMatrix4(o.matrixWorld); };
  const sc = o => { const e = o.matrixWorld.elements; return Math.hypot(e[0], e[1], e[2]) || 1; };
  const H = O.body.userData.hem; if (!H?.isObject3D) return "no hem";
  let root = O.body; while (root.parent) root = root.parent;
  const head = new Set(), legs = new Set(), body = new Set(), all = [];
  O.head.traverse(m => head.add(m));
  for (const o of [O.bootL, O.bootR, ...O.body.userData.legs]) o.traverse(m => legs.add(m));
  O.body.traverse(m => { if (!head.has(m) && !legs.has(m)) body.add(m); });
  root.traverse(m => { if (m.isMesh || m.isPoints || m.isLine || m.isSprite) all.push([m, m.layers.mask, m.material]); });
  const ink = c => new T.MeshBasicMaterial({ color: c, fog: false, side: 2 });
  const red = ink(0xff0000), blue = ink(0x0000ff);
  const pr = v => { const s = v.clone().project(F.camera); return [(s.x + 1) * w / 2, (1 - s.y) * h / 2]; };
  const frames = [194, 198, 202, 316, 330, 340, 348, 352];
  const pngs = {}, out = [];
  try {
    for (const [m] of all) { const a = head.has(m), b = body.has(m); m.layers.mask = a || b ? 1 : 0; if (a) m.material = red; else if (b) m.material = blue; }
    for (const f of frames) {
      await F.seek(f / 30, { samples: 1 });
      for (const [m] of all) if (!head.has(m) && !body.has(m)) m.layers.mask = 0;
      ctx.clearRect(0, 0, w, h); ctx.drawImage(cv, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      const on = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return 2; const i = 4 * (y * w + x), c = Math.max(d[i], d[i + 2]); return c > 80 && d[i + 1] < .5 * c ? 1 : 0; };
      const col = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return "?"; const i = 4 * (y * w + x); return d[i] > d[i + 2] ? "r" : "b"; };
      const [ka, kz] = boxOf(O.head);
      const hwW = (kz.x - ka.x) * sc(O.body);
      const cMid = middle(O.head);
      const eye = cMid.clone().applyMatrix4(F.camera.matrixWorld.clone().invert());
      const hw = hwW * F.camera.projectionMatrix.elements[5] / Math.max(.05, -eye.z) * h / 2;
      const A = pr(cMid);
      H.updateWorldMatrix(true, false);
      const B = pr(new V().setFromMatrixPosition(H.matrixWorld));
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
      const u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-u[1], u[0]];
      let thin = 9, thinS = -1; const prof = [];
      for (let s = .25 * L; s <= .85 * L; s++) {
        let c = 0, cp = 0, cm = 0, cut = false;
        for (const e of [1, -1]) { let cj = 0; for (let j = e > 0 ? 0 : 1; j < 3 * hw; j++) { const v = on(A[0] + u[0] * s + e * j * n[0], A[1] + u[1] * s + e * j * n[1]); if (v === 2) { cut = true; break; } if (!v) break; cj++; c++; } if (e > 0) cp = cj; else cm = cj; }
        if (!cut) { prof.push([+s.toFixed(1), c, cp, cm, on(A[0] + u[0] * s, A[1] + u[1] * s)]); if (c / hw < thin) { thin = c / hw; thinS = s; } }
      }
      let inkCount = 0, redCount = 0, blueCount = 0;
      for (let i = 0; i < d.length; i += 4) { const c = Math.max(d[i], d[i + 2]); if (c > 80 && d[i + 1] < .5 * c) { inkCount++; if (d[i] > d[i + 2]) redCount++; else blueCount++; } }
      const strip = [];
      if (thinS > 0) for (let j = -Math.round(2.5 * hw); j <= Math.round(2.5 * hw); j++) { const x = A[0] + u[0] * thinS + j * n[0], y = A[1] + u[1] * thinS + j * n[1]; const v = on(x, y); strip.push([j, v === 2 ? "x" : v ? col(x, y) : "."]); }
      out.push({ f, hw: +hw.toFixed(1), hwW: +hwW.toFixed(3), A: A.map(Math.round), B: B.map(Math.round), L: Math.round(L), thin: +thin.toFixed(2), thinS: Math.round(thinS), thinPx: thinS > 0 ? [Math.round(A[0] + u[0] * thinS), Math.round(A[1] + u[1] * thinS)] : null, inkCount, redCount, blueCount, strip, profThin: prof.filter(p => p[1] < 2.2 * hw).map(p => p.join(":")).join(" ") });
      if ([194, 348].includes(f)) pngs[f] = g.toDataURL("image/png");
    }
    return { out, pngs };
  } finally { for (const [m, l, k] of all) { m.layers.mask = l; m.material = k; } }
})()