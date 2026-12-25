(async () => {
  const out = {};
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
  for (const yaw of [0, 60, 120]) {
    await window.__film.stage("tree", yaw, 8);
    const c = document.querySelector("canvas");
    const w = 360, h = 640;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    ctx.drawImage(c, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;
    const px = (x, y) => { const i = (y * w + x) * 4; return lab(d[i], d[i + 1], d[i + 2]); };
    const bg = px(6, 150);
    const rows = [];
    for (let y = 141; y < 499; y++) {
      let a = 1e9, b = -1, n = 0, s = 0;
      for (let x = 0; x < w; x++) {
        const q = px(x, y);
        if (Math.hypot(q[0] - bg[0], q[1] - bg[1], q[2] - bg[2]) > 5) { a = Math.min(a, x); b = Math.max(b, x); n++; if (q[0] > 62) s++; }
      }
      if (n > 1) rows.push([y, b - a + 1, n, s]);
    }
    if (rows.length < 60) { out[yaw] = null; continue; }
    const H = rows[rows.length - 1][0] - rows[0][0] + 1;
    let W = 0; for (const r of rows) if (r[1] > W) W = r[1];
    const top = rows.filter(r => r[0] < rows[0][0] + H / 6);
    let tn = 0, ts = 0; for (const r of top) { tn += r[2]; ts += r[3]; }
    out[yaw] = { wide: +(W / H).toFixed(3), top: +(Math.max.apply(null, top.map(r => r[1])) / W).toFixed(3), snow: +(ts / tn).toFixed(3) };
  }
  return out;
})()