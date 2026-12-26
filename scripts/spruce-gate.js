// Fast in-page replica of the check's `spruce` gate (tools/film.mjs window.fir).
// Run: node tools/film.mjs eval "$(cat scripts/spruce-gate.js)"
// Stages the tree at the gate's yaws, measures wide/line/quarter/swing exactly like fir,
// and returns the gate-averaged numbers so geometry can be iterated without a full check.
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
  const fir = (d, w, h) => {
    const px = (x, y) => { const i = (y * w + x) * 4; return lab(d[i], d[i + 1], d[i + 2]); };
    const bg = px(6, 150), tree = q => Math.hypot(q[0] - bg[0], q[1] - bg[1], q[2] - bg[2]) > 5;
    const tones = [], rows = [], needles = [];
    for (let y = 141; y < 499; y++) for (let x = 0; x < w; x++) { const q = px(x, y); if (tree(q) && q[1] <= 18) tones.push(q[0]); }
    tones.sort((a, b) => a - b);
    const lo = tones[Math.floor(.05 * tones.length)] ?? 0, hi = tones[Math.floor(.97 * tones.length)] ?? 100, white = lo + .55 * (hi - lo);
    for (let y = 141; y < 499; y++) {
      let a = 1e9, b = -1, n = 0, s = 0, t = 0;
      for (let x = 0; x < w; x++) { const q = px(x, y); if (tree(q)) { a = Math.min(a, x); b = Math.max(b, x); n++; if (q[1] > 18) continue; t++; if (q[0] > white) s++; else if (Math.abs(q[1]) < 16) needles.push(q[0]); } }
      if (n > 1) rows.push([y, b - a + 1, t, s]);
    }
    if (rows.length < 60) return null;
    const y0 = rows[0][0], H = rows.at(-1)[0] - y0 + 1, W = Math.max(...rows.map(r => r[1]));
    const part = (a, b, k) => { const l = rows.filter(r => r[0] >= y0 + a * H && r[0] < y0 + b * H); return k ? Math.max(...l.map(r => r[1])) / W : l.reduce((t, r) => t + r[3], 0) / Math.max(1, l.reduce((t, r) => t + r[2], 0)); };
    const at = [.13, .27, .42, .56, .71, .85];
    const line = at.map(u => { const l = rows.filter(r => Math.abs(r[0] - y0 - u * H) <= .025 * H).map(r => r[1] / W); return l.reduce((a, b) => a + b, 0) / Math.max(1, l.length); });
    const n = Math.max(3, Math.round(H / 100)), m = Math.round(H / 5);
    const mean = (l, i, k) => { let a = 0, c = 0; for (let j = i - (k >> 1); j <= i + (k >> 1); j++) if (l[j] !== undefined) { a += l[j]; c++; } return a / c; };
    const share = rows.map(r => r[3] / Math.max(1, r[2])), fine = share.map((_, i) => mean(share, i, n));
    const q = fine.map((v, i) => v - mean(fine, i, m)).slice(m), mq = q.reduce((a, b) => a + b, 0) / q.length;
    needles.sort((a, b) => a - b);
    return { wide: W / H, line, quarter: [0, .25, .5, .75].map(a => part(a, a + .25)), needles: needles.length ? needles[Math.floor(.9 * (needles.length - 1))] - needles[Math.floor(.1 * (needles.length - 1))] : 0, swing: Math.sqrt(q.reduce((a, b) => a + (b - mq) ** 2, 0) / q.length) };
  };
  const out = [];
  for (const yaw of [0, 60, 120]) {
    await window.__film.stage("tree", yaw, 8);
    const c = document.querySelector("canvas");
    const w = 360, h = 640;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d"); ctx.drawImage(c, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;
    out.push(fir(d, w, h));
  }
  const ok = out.filter(Boolean);
  if (!ok.length) return { error: "no tree measured" };
  const avg = {
    wide: ok.reduce((t, q) => t + q.wide, 0) / ok.length,
    line: ok[0].line.map((_, i) => ok.reduce((t, q) => t + q.line[i], 0) / ok.length),
    quarter: [0, 1, 2, 3].map(i => ok.reduce((t, q) => t + q.quarter[i], 0) / ok.length),
    swing: ok.reduce((t, q) => t + q.swing, 0) / ok.length,
  };
  return { avg, per: out };
})()