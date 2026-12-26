// What covers the boots, per frame: boots red, one part group black over them, count remaining.
// Run: node tools/film.mjs eval "(window.__T15Y_FRAMES = [...], $(cat scripts/feet-cover.js))"
(async () => {
  try {
    const T = await import("three"), F = window.__film, O = F.objects;
    const cv = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * b.height)[0];
    const w = 360, h = 640, g = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true });
    const FPS = 30;
    const fs = window.__T15Y_FRAMES;
    let root = O.body; while (root.parent) root = root.parent;
    const set = arr => { const s = new Set(); for (const o of arr) o.traverse(m => s.add(m)); return s; };
    const boots = set([O.bootL, O.bootR]);
    const legs = set(O.body.userData.legs);
    const head = new Set(); O.head.traverse(m => head.add(m));
    const torso = new Set(); { let t = O.body.userData.hem; while (t && t.parent && t.parent !== O.body) t = t.parent; if (t) t.traverse(m => torso.add(m)); }
    const bodyAll = new Set(); O.body.traverse(m => bodyAll.add(m));
    const all = [];
    root.traverse(m => { if (m.isMesh || m.isPoints || m.isLine || m.isSprite) all.push([m, m.layers.mask, m.material]); });
    const ink = c => new T.MeshBasicMaterial({ color: c, fog: false }), red = ink(0xff0000), black = ink(0);
    const count = () => { g.drawImage(cv, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 90 && d[i + 1] < 60 && d[i + 2] < 60) n++; return n; };
    const paint = (on, off) => { for (const [m] of all) { const a = on.has(m), b = off.has(m); m.layers.mask = a || b ? 1 : 0; if (a) m.material = red; else if (b) m.material = black; } };
    const out = [];
    try {
      for (const f of fs) {
        const M = new T.Vector3(); const ml = new T.Vector3(), mr = new T.Vector3();
        await F.seek(f / FPS, { samples: 1 });
        O.bootL.localToWorld(ml.set(0, 0.1, 0)); O.bootR.localToWorld(mr.set(0, 0.1, 0)); M.addVectors(ml, mr).multiplyScalar(0.5);
        const hd = new T.Vector3(); O.head.getWorldPosition(hd);
        const shotCov = async S => { paint(boots, S); await F.seek(f / FPS, { samples: 1 }); return +(1 - count() / N).toFixed(3); };
        paint(boots, new Set()); await F.seek(f / FPS, { samples: 1 }); const N = count();
        const cHead = await shotCov(head), cTorso = await shotCov(torso), cLegs = await shotCov(legs), cBody = await shotCov(bodyAll);
        out.push([f, N, cHead, cTorso, cLegs, cBody, +M.distanceTo(hd).toFixed(3), O.body.userData.flip ? 1 : 0]);
      }
    } finally { for (const [m, l, k] of all) { m.layers.mask = l; m.material = k; } }
    return JSON.stringify({ rows: out.map(q => q.join(" ")), cols: "f n bootpx covHead covTorso covLegs covBody dist(head,M) flip" }, null, 1);
  } catch (e) { return String(e && e.stack || e); }
})()