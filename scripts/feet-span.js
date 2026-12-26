// Probe: the hip-anchor -> boot-top span L (body-local) that bridgeLegs uses, per key frame,
// plus the live sy and the regime it falls in. Run:
//   node tools/film.mjs eval "(window.__T15Y_FRAMES = [...], $(cat scripts/feet-span.js))"
(async () => {
  try {
    const F = window.__film, O = F.objects;
    const fs = window.__T15Y_FRAMES;
    const LMAX = 0.36 * 1.12, BOOT_TOP = 0.125; // capybara.js LEG_LEN / BOOT_TOP
    const out = [];
    const V = F.camera.position.constructor;
    const legs = O.body.userData.legs; // [legL, legR]
    for (const f of fs) {
      await F.seek(f / 30, { samples: 1 });
      O.body.updateWorldMatrix(true, true);
      let worst = 0, syMin = 9, syMax = 0, per = [];
      for (let i = 0; i < 2; i++) {
        const lg = legs[i], boot = i === 0 ? O.bootL : O.bootR;
        boot.updateWorldMatrix(true, false);
        const p = new V(0, BOOT_TOP, 0); boot.localToWorld(p); O.body.worldToLocal(p);
        const a = lg.position; // body-local (bridgeLegs sets it there)
        const L = p.distanceTo(a);
        const sy = lg.scale.y;
        per.push(`L${L.toFixed(3)}/sy${sy.toFixed(2)}`);
        worst = Math.max(worst, L);
        syMin = Math.min(syMin, sy); syMax = Math.max(syMax, sy);
      }
      const regime = worst < 0.072 ? "FLOOR" : worst > LMAX ? "LONG" : "mid";
      out.push(`${f} ${regime} worst L${worst.toFixed(3)} sy${syMin.toFixed(2)}-${syMax.toFixed(2)} [${per.join(" ")}]`);
    }
    return out.join("\n");
  } catch (e) { return String(e && e.stack || e); }
})()