// Occlusion diagnostic for the feet gate: at each frame, how much of the boots (and of the
// trousers) is covered by each body part. Sets: head / torso (jacket+arms) / legs / boots.
// Run: node tools/film.mjs eval "(window.__T15Y_FRAMES = [...], $(cat scripts/feet-occ.js))"
(async () => {
  try {
    const T = await import("three"), F = window.__film, O = F.objects;
    const cv = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    const w = 360, h = 640, g = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true });
    const fs = window.__T15Y_FRAMES;
    const mk = o => { const s = new Set(); o.traverse(m => s.add(m)); return s; };
    let torso = null; O.body.traverse(o => { if (o.isGroup && o.children.some(m => m.isMesh && m.geometry?.type === "LatheGeometry")) torso = o; });
    const legSet = new Set(); for (const l of O.body.userData.legs) l.traverse(m => legSet.add(m));
    const bootSet = new Set(); for (const b of [O.bootL, O.bootR]) b.traverse(m => bootSet.add(m));
    const bodySet = new Set(); O.body.traverse(m => { if (!bootSet.has(m) && !legSet.has(m)) bodySet.add(m); });
    const sets = { head: mk(O.head), torso: mk(torso), legs: legSet, body: bodySet };
    let root = O.body; while (root.parent) root = root.parent;
    const all = []; root.traverse(m => { if (m.isMesh || m.isPoints || m.isLine || m.isSprite) all.push([m, m.layers.mask, m.material]); });
    const ink = c => new T.MeshBasicMaterial({ color: c, fog: false }), red = ink(0xff0000), black = ink(0);
    const shot = async (f, on, off) => {
      for (const [m] of all) { const a = on.has(m), b = off.some(s => s.has(m)); m.layers.mask = a || b ? 1 : 0; if (a) m.material = red; else if (b) m.material = black; }
      await F.seek(f / 30, { samples: 1 });
      g.drawImage(cv, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data; let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 90 && d[i + 1] < 60 && d[i + 2] < 60) n++;
      return n;
    };
    const out = [];
    try {
      for (const f of fs) {
        const n = await shot(f, bootSet, []);
        const row = { f, n };
        for (const [name, s] of Object.entries(sets)) {
          if (name === "body") { row.bootSeen = +(await shot(f, bootSet, [s]) / n).toFixed(2); continue; }
          row["bootCover" + name[0]] = +(1 - (await shot(f, bootSet, [s]) / n)).toFixed(2);
        }
        const t = await shot(f, legSet, [bodySet, bootSet]);
        row.trB = +(t / n).toFixed(2);
        for (const [name, s] of Object.entries(sets)) {
          if (name === "body" || name === "legs") continue;
          row["trCover" + name[0]] = +(1 - (await shot(f, legSet, [s]) / Math.max(1, t))).toFixed(2);
        }
        out.push(row);
      }
    } finally { for (const [m, l, k] of all) { m.layers.mask = l; m.material = k; } }
    return JSON.stringify(out, null, 1);
  } catch (e) { return String(e && e.stack || e); }
})()