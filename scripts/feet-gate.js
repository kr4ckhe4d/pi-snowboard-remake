// Fast replica of the check's `feet` gate (tools/film.mjs FEET) plus the reach()/build() marks
// the neck and build gates read. Run: node tools/film.mjs eval "$(cat scripts/feet-gate.js)"
// Prints one line per key frame: f  n  a(boots seen)  b(trousers)  k  c  q0..q4, then the
// gate verdicts (feet: a >= 0.65 and b >= 0.12, at most 8% may miss; neck: k/nm in [0.7,1.12]
// and |c-nc| <= 0.2*nm; build q0 p85 in [1.05,1.3], q1 p90 in [0.6,0.85]).
(async () => {
  try {
    const T = await import("three"), F = window.__film, O = F.objects;
    const cv = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    const w = 360, h = 640, g = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true });
    const FPS = 30;
    const fs = window.__T15Y_FRAMES;
    if (!O.body.userData.legs?.length) return "body.userData.legs is missing";
    let root = O.body; while (root.parent) root = root.parent;
    const boots = new Set(), legs = new Set(), body = new Set(), all = [];
    for (const o of [O.bootL, O.bootR]) o.traverse(m => boots.add(m));
    for (const o of O.body.userData.legs) o.traverse(m => legs.add(m));
    O.body.traverse(m => { if (!boots.has(m) && !legs.has(m)) body.add(m); });
    root.traverse(m => { if (m.isMesh || m.isPoints || m.isLine || m.isSprite) all.push([m, m.layers.mask, m.material]); });
    const ink = c => new T.MeshBasicMaterial({ color: c, fog: false }), red = ink(0xff0000), black = ink(0);
    const shot = async (f, on, off) => {
      for (const [m] of all) { const a = on.has(m), b = off.some(s => s.has(m)); m.layers.mask = a || b ? 1 : 0; if (a) m.material = red; else if (b) m.material = black; }
      await F.seek(f / FPS, { samples: 1 });
      g.drawImage(cv, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data; let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 90 && d[i + 1] < 60 && d[i + 2] < 60) n++;
      return n;
    };
    // reach() replica (film.mjs REACH): [n/k, n/k*sin, boardAngle, k/|bodyUp|, neck/|bodyUp|]
    const V = F.camera.position.constructor, mids = new WeakMap();
    const middle = o => { o.updateWorldMatrix(true, true); if (!mids.has(o)) { const inv = o.matrixWorld.clone().invert(), a = new V(1e9, 1e9, 1e9), z = new V(-1e9, -1e9, -1e9), v = new V(); o.traverse(m => { const p = m.isMesh && m.visible && m.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); a.min(v); z.max(v); } }); mids.set(o, a.add(z).multiplyScalar(.5)); } return mids.get(o).clone().applyMatrix4(o.matrixWorld); };
    const reach = () => {
      const h = O.body.userData.hem; h.updateWorldMatrix(true, false); O.board.updateWorldMatrix(true, false);
      const H = new V().setFromMatrixPosition(h.matrixWorld), d = H.clone().sub(middle(O.bootL).add(middle(O.bootR)).multiplyScalar(.5)), k = middle(O.head).distanceTo(H) || 1, n = d.length() || 1e-6, cos = m => Math.max(-1, Math.min(1, d.dot(new V().setFromMatrixColumn(m, 1).normalize()) / n));
      const nk = O.body.userData.neck; nk.updateWorldMatrix(true, false);
      return [+(n / k).toFixed(3), +(n / k * Math.sqrt(1 - cos(h.matrixWorld) ** 2)).toFixed(3), +(Math.acos(cos(O.board.matrixWorld)) * 57.29578).toFixed(1), +(k / new V().setFromMatrixColumn(O.body.matrixWorld, 1).length()).toFixed(3), +(middle(O.head).distanceTo(new V().setFromMatrixPosition(nk.matrixWorld)) / new V().setFromMatrixColumn(O.body.matrixWorld, 1).length()).toFixed(3)];
    };
    const out = [];
    try {
      for (const f of fs) {
        await F.seek(f / FPS, { samples: 1 });
        const r = reach();
        const n0 = await shot(f, boots, []), s = await shot(f, boots, [body, legs]), t = await shot(f, legs, [body, boots]);
        out.push([f, n0, +(s / n0).toFixed(3), +(t / n0).toFixed(3), ...r]);
      }
    } finally { for (const [m, l, k2] of all) { m.layers.mask = l; m.material = k2; } }
    // verdicts
    const pct = (arr, p) => { const s2 = [...arr].sort((a, b) => a - b); return s2[Math.min(s2.length - 1, Math.floor(p * s2.length))]; };
    const ft = out.filter(q => q[1] >= 60);
    const bad = ft.filter(q => q[2] < 0.65 || q[3] < 0.12);
    const ks = ft.map(q => q[7]), nm = pct(ks, .85), cs = ft.map(q => q[8]), nc = pct(cs, .5);
    const nb = ft.filter(q => q[7] / nm > 1.12 || q[7] / nm < 0.7 || Math.abs(q[8] - nc) > 0.2 * nm);
    return JSON.stringify({
      frames: out.map(q => q.join(" ")),
      feetBad: bad.map(q => `${q[0]} a${q[2]} b${q[3]}`), feetVerdict: `${bad.length} of ${ft.length} (cap ${Math.floor(0.08 * ft.length)})`,
      neck: { nm: +nm.toFixed(3), nc: +nc.toFixed(3), bad: nb.map(q => `${q[0]} k${(q[7] / nm).toFixed(2)} c${(1 + (q[8] - nc) / nm).toFixed(2)}`) },
      legsQ: { q0max: +Math.max(...out.map(q => q[4])).toFixed(3), q1max: +Math.max(...out.map(q => q[5])).toFixed(3), q2max: +Math.max(...out.map(q => q[6])).toFixed(1) },
    }, null, 1);
  } catch (e) { return String(e && e.stack || e); }
})()