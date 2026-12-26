(async () => {
  const s2l = u => { u /= 255; return u <= 0.04045 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4); };
  const lab = (r, g, b) => {
    const R = s2l(r), G = s2l(g), B = s2l(b);
    let X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
    const Y = R * 0.2126 + G * 0.7152 + B * 0.0722;
    let Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
    const f = t => t > 0.008856 ? Math.cbrt(t) : (7.787 * t + 16 / 116);
    const fx = f(X), fy = f(Y), fz = f(Z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  };
  const out = [];
  for (const yaw of [0, 60, 120]) {
    await window.__film.stage("tree", yaw, 8);
    const c = document.querySelector("canvas");
    const w = 360, h = 640;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d"); ctx.drawImage(c, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;
    const px = (x, y) => { const i = (y * w + x) * 4; return lab(d[i], d[i + 1], d[i + 2]); };
    const bg = px(6, 150);
    const tree = q => Math.hypot(q[0] - bg[0], q[1] - bg[1], q[2] - bg[2]) > 5;
    const rows = [];
    for (let y = 141; y < 499; y++) {
      let a = 1e9, b = -1, n = 0;
      for (let x = 0; x < w; x++) { const q = px(x, y); if (tree(q)) { a = Math.min(a, x); b = Math.max(b, x); n++; } }
      if (n > 1) rows.push([y, b - a + 1]);
    }
    const y0 = rows[0][0], H = rows.at(-1)[0] - y0 + 1;
    const tw = rows.slice(0, Math.round(.27 * H)).map(r => r[1]);
    const ts = tw.map((v, i) => ((tw[i - 1] ?? v) + 2 * v + (tw[i + 1] ?? v)) / 4);
    let notch = 0; const dips = [];
    for (let i = 2; i < ts.length - 2; i++) if (ts[i] <= ts[i - 1] && ts[i] < ts[i + 1]) { const dd = 1 - ts[i] / Math.min(Math.max(...ts.slice(0, i)), Math.max(...ts.slice(i))); if (dd > .03) { notch += dd; dips.push([i, ts[i], +dd.toFixed(3)]); } }
    out.push({ yaw, notch: +notch.toFixed(3), H, dips: dips.slice(0, 8), curve: ts.filter((_, i) => i % 6 === 0).map(v => Math.round(v)) });
  }
  return out;
})()
