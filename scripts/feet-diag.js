// Per-frame feet diagnostic: a/b as-is, and a/b with the trouser bulge disabled (leg scale x/z
// forced to 1 after the seek, re-drawn). Run: node tools/film.mjs eval "(window.__T15Y_FRAMES = [...], $(cat scripts/feet-diag.js))"
(async () => {
  try {
    const T = await import("three"), F = window.__film, O = F.objects;
    const cv = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * b.height)[0];
    const w = 360, h = 640, g = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true });
    const FPS = 30;
    const fs = window.__T15Y_FRAMES;
    let root = O.body; while (root.parent) root = root.parent;
    const boots = new Set(), legs = new Set(), body = new Set(), all = [];
    for (const o of [O.bootL, O.bootR]) o.traverse(m => boots.add(m));
    for (const o of O.body.userData.legs) o.traverse(m => legs.add(m));
    O.body.traverse(m => { if (!boots.has(m) && !legs.has(m)) body.add(m); });
    root.traverse(m => { if (m.isMesh || m.isPoints || m.isLine || m.isSprite) all.push([m, m.layers.mask, m.material]); });
    const ink = c => new T.MeshBasicMaterial({ color: c, fog: false }), red = ink(0xff0000), black = ink(0);
    const count = () => { g.drawImage(cv, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 90 && d[i + 1] < 60 && d[i + 2] < 60) n++; return n; };
    const paint = (on, off) => { for (const [m] of all) { const a = on.has(m), b = off.some(s => s.has(m)); m.layers.mask = a || b ? 1 : 0; if (a) m.material = red; else if (b) m.material = black; } };
    const out = [];
    try {
      for (const f of fs) {
        await F.seek(f / FPS, { samples: 1 });
        const lgs = O.body.userData.legs.map(l => l.scale.clone());
        // as-is
        paint(boots, []); const n = count();
        paint(boots, [body, legs]); const s = count();
        paint(legs, [body, boots]); const t = count();
        // bulge off: re-draw with x/z scale 1 (seek already ran; only the scale changes)
        for (const l of O.body.userData.legs) l.scale.set(1, l.scale.y, 1);
        O.body.updateWorldMatrix(true, true);
        paint(boots, [body, legs]); const s2 = count();
        paint(legs, [body, boots]); const t2 = count();
        for (const l of O.body.userData.legs) l.scale.copy(lgs[O.body.userData.legs.indexOf(l)]);
        O.body.updateWorldMatrix(true, true);
        out.push([f, n, +(s / n).toFixed(3), +(t / n).toFixed(3), +(s2 / n).toFixed(3), +(t2 / n).toFixed(3), +lgs[0].y.toFixed(2), +lgs[0].x.toFixed(2)]);
      }
    } finally { for (const [m, l, k] of all) { m.layers.mask = l; m.material = k; } }
    return JSON.stringify({ rows: out.map(q => q.join(" ")), cols: "f n a b aNB bNB sy sxz (NB = bulge off)" }, null, 1);
  } catch (e) { return String(e && e.stack || e); }
})()