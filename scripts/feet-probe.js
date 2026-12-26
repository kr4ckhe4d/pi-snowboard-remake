// Gate-verbatim probe of the `feet` line: the SAME paint code as tools/film.mjs FEET (360x640,
// same sets, same thresholds), but the trouser scale can be re-solved per leg during every seek
// via an overridden leg-group scale.set (bridgeLegs writes position+quaternion before scale, so
// L is already correct when set() fires). Variant params in window.__VP:
//   { floor, margin, th, slope, cap }  defaults = the shipped trouser formula
//     sy  = max(floor, (min(L, LMAX*1.02) - margin) / LEG_LEN)
//     sxz = sy < th ? min(cap, 1 + slope*(th - sy)) : 1
//   shipped: floor 0.12, margin 0.02, th 0.45, slope 1.2, cap 1.3
//   { sjMin }  jacket lever: unifyRider compresses the torso group to sj in [0.74, 1]; the hook
//     remaps sj -> sj2 in [sjMin, 1] (max stays 1) and re-derives the width the shipped way.
//     sjMin 0.74 (default) = shipped, no-op.
// A warm-up sweep (f 0..516 step 7) runs first: the page builds per-shot state on a shot's first
// visit and the GATE measures after every shot has been visited - without the warm-up this probe
// reads 0.03-0.18 better than the check on the marginal frames (session 150, out/feet-probe notes).
// Run: node tools/film.mjs eval "(window.__T15Y_FRAMES = [...97...], window.__VP = {...}, $(cat scripts/feet-probe.js))"
(async () => {
  try {
    const T = await import("three"), F = window.__film, O = F.objects;
    const cv = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    const w = 360, h = 640, g = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true });
    const FPS = 30, LEG_LEN = 0.36, LMAX = LEG_LEN * 1.12, BOOT_TOP = 0.125;
    const fs = window.__T15Y_FRAMES;
    const VP = Object.assign({ floor: 0.12, margin: 0.02, th: 0.45, slope: 1.2, cap: 1.3 }, window.__VP || {});
    if (!O.body.userData.legs?.length) return "body.userData.legs is missing: the two trouser legs";
    let root = O.body; while (root.parent) root = root.parent;
    const boots = new Set(), legs = new Set(), body = new Set(), all = [];
    for (const o of [O.bootL, O.bootR]) o.traverse(m => boots.add(m));
    for (const o of O.body.userData.legs) o.traverse(m => legs.add(m));
    O.body.traverse(m => { if (!boots.has(m) && !legs.has(m)) body.add(m); });
    root.traverse(m => { if (m.isMesh || m.isPoints || m.isLine || m.isSprite) all.push([m, m.layers.mask, m.material]); });
    const ink = c => new T.MeshBasicMaterial({ color: c, fog: false }), red = ink(0xff0000), black = ink(0);
    const shot = async (f, on, off) => { for (const [m] of all) { const a = on.has(m), b = off.some(s => s.has(m)); m.layers.mask = a || b ? 1 : 0; if (a) m.material = red; else if (b) m.material = black; } await F.seek(f / FPS, { samples: 1 }); g.drawImage(cv, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 90 && d[i + 1] < 60 && d[i + 2] < 60) n++; return n; };
    // the variant hook: re-solve sy/sxz from the live L whenever bridgeLegs sets the scale
    const V = F.camera.position.constructor, p = new V();
    const solves = [];
    O.body.userData.legs.forEach((lg, i) => {
      const boot = i === 0 ? O.bootL : O.bootR;
      const orig = lg.scale.set.bind(lg.scale);
      solves.push(() => {
        lg.scale.set = function (x, y, z) {
          boot.localToWorld(p.set(0, BOOT_TOP, 0)); O.body.worldToLocal(p);
          const L = p.distanceTo(lg.position) || 1e-6;
          const mg = VP.marginHi !== undefined && L > (VP.Lhi ?? 0.2) ? VP.marginHi : VP.margin;
          const sy = Math.max(VP.floor, (Math.min(L, LMAX * 1.02) - mg) / LEG_LEN);
          const sxz = sy < VP.th ? Math.min(VP.cap, 1 + VP.slope * (VP.th - sy)) : 1;
          return orig(sxz, sy, sxz);
        };
      });
    });
    // the jacket hook: remap sj (the torso group's y scale unifyRider sets) through sjMin
    const torso = O.body.userData.hem.parent;
    const SJ = 0.74, SJ2 = VP.sjMin ?? SJ;
    const torsoOrig = torso.scale.set.bind(torso.scale);
    solves.push(() => {
      torso.scale.set = function (x, y, z) {
        if (SJ2 === SJ) return torsoOrig(x, y, z);
        const sj = Math.min(1, Math.max(SJ2, SJ2 + (y - SJ) * ((1 - SJ2) / (1 - SJ))));
        return torsoOrig(1 + 0.03 * (1 - sj) / (1 - SJ2), sj, 1 + 0.03 * (1 - sj) / (1 - SJ2));
      };
    });
    const unsolve = () => {
      O.body.userData.legs.forEach(lg => { lg.scale.set = T.Vector3.prototype.set.bind(lg.scale); });
      torso.scale.set = T.Vector3.prototype.set.bind(torso.scale);
    };
    const out = [];
    try {
      if (!window.__NOWARM) for (let f = 0; f <= 516; f += 7) await F.seek(f / FPS, { samples: 1 }); // gate-faithful warm-up
      if (!window.__NOHOOK) for (const s of solves) s();
      for (const f of fs) out.push([f, await shot(f, boots, []), await shot(f, boots, [body, legs]), await shot(f, legs, [body, boots])]);
    } finally { unsolve(); for (const [m, l, k] of all) { m.layers.mask = l; m.material = k; } }
    const ft = out.filter(q => q[1] >= 60).map(([f, n, s, t]) => ({ f, a: s / n, b: t / n }));
    const bad = ft.filter(q => q.a < 0.65 || q.b < 0.12);
    return JSON.stringify({ VP, n: ft.length, bad: bad.map(q => `${q.f} a${q.a.toFixed(4)} b${q.b.toFixed(4)}`), all: ft.map(q => `${q.f}:${q.a.toFixed(4)}/${q.b.toFixed(4)}`).join(" ") });
  } catch (e) { return String(e && e.stack || e); }
})()