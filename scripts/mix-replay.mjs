// mix-replay.mjs: print an eval payload that replays tools/film.mjs's `things` gate (mixAdd +
// mixSay, verbatim code) in the film page for one side: stills from DIR, remake boxes from BOXES.
// usage: node scripts/mix-replay.mjs /shots/still /out/things-boxes-new.json > /tmp/p-mix.js
//   node tools/film.mjs eval "$(cat /tmp/p-mix.js)" > /tmp/p-mix.json
// Also reports, per key frame, how many of the board's 400 samples sit near each board extra
// cluster centroid and near the fixed probe #202b6b, to attribute a cluster to frames.
const [dir, boxes] = process.argv.slice(2);
if (!dir || !boxes) { console.error("usage: mix-replay.mjs STILLS_DIR BOXES_JSON_URL"); process.exit(2); }
console.log(`(async () => {
  const lab = (r, g, b) => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; const R = f(r), G = f(g), B = f(b); const h = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
    const x = h((.4124 * R + .3576 * G + .1805 * B) / .95047), y = h(.2126 * R + .7152 * G + .0722 * B), z = h((.0193 * R + .1192 * G + .9505 * B) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  const load = async u => createImageBitmap(await (await fetch(u)).blob());
  const K = await (await fetch('/reference/keys.json')).json();
  const RB = Object.fromEntries((await (await fetch('${boxes}')).json()).map(q => [q.f, q.boxes]));
  const STILLS = '${dir}';
  const cut = b => [Math.max(0, b[0]), Math.max(0, b[1]), Math.min(720, b[2]), Math.min(1280, b[3])];
  const px = async (u, q) => { const im = await load(u), k = im.width / 720, w = q[2] - q[0], h = q[3] - q[1], c = new OffscreenCanvas(20, 20), g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(im, (q[0] + .1 * w) * k, (q[1] + .1 * h) * k, .8 * w * k, .8 * h * k, 0, 0, 20, 20); const d = g.getImageData(0, 0, 20, 20).data, o = []; for (let i = 0; i < 1600; i += 4) { const l = lab(d[i], d[i + 1], d[i + 2]); o.push([l[0] / 2, l[1], l[2], d[i], d[i + 1], d[i + 2]]); } return o; };
  const MIX = {};
  for (const s of K.shots) { if (s.id === 'S16' || s.id === 'S17') continue; for (const f of s.keys) {
    const k = K.keys[f]; if (!k) continue;
    for (const n of Object.keys(k.boxes)) {
      if (n === 'head' || !k.boxes[n] || !RB[f] || !RB[f][n]) continue;
      const a = cut(k.boxes[n]), b = cut(RB[f][n]);
      if (Math.min(a[2] - a[0], b[2] - b[0]) < 40 || Math.min(a[3] - a[1], b[3] - b[1]) < 30) continue;
      const m = MIX[n] ??= { o: [], r: [], fr: [] };
      m.o.push(...await px('/reference/frames/' + String(f).padStart(3, '0') + '.jpg', a));
      const chunk = await px(STILLS + '/' + String(f).padStart(4, '0') + '.jpg', b);
      m.r.push(...chunk); m.fr.push([f, chunk]);
    } } }
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), med = (l, k) => { const v = l.map(p => p[k]).sort((x, y) => x - y); return v[v.length >> 1]; }, hex = l => "#" + [3, 4, 5].map(k => med(l, k).toString(16).padStart(2, "0")).join(""), share = (l, c) => Math.round(100 * l.filter(p => dist(p, c) < 13).length / l.length);
  const groups = A => { const m = [0, 1, 2].map(k => med(A, k)); let c = [A.reduce((x, y) => dist(y, m) < dist(x, m) ? y : x)], l = []; while (c.length < 5) { const d = A.map((p, i) => [Math.min(...c.map(q => dist(p, q))), i]).sort((x, y) => x[0] - y[0]); c.push(A[d[Math.floor(.97 * d.length)][1]]); } for (let t = 0; t < 15; t++) { l = c.map(() => []); for (const p of A) { let j = 0; for (let i = 1; i < 5; i++) if (dist(p, c[i]) < dist(p, c[j])) j = i; l[j].push(p); } c = c.map((q, i) => l[i].length ? [0, 1, 2].map(k => l[i].reduce((s, p) => s + p[k], 0) / l[i].length) : q); } return c.map((q, i) => ({ c: q, l: l[i] })).filter(q => q.l.length >= .12 * A.length).sort((x, y) => y.l.length - x.l.length); };
  const PROBE = lab(32, 43, 107);
  const out = { total: 0, rows: [], board: null };
  for (const [n, m] of Object.entries(MIX)) {
    const go = groups(m.o), gr = groups(m.r);
    const lack = go.map(q => ({ hex: hex(q.l), o: share(m.o, q.c), r: share(m.r, q.c) })).filter(q => q.r < .5 * q.o);
    const extra = gr.map(q => ({ hex: hex(q.l), o: share(m.o, q.c), r: share(m.r, q.c) })).filter(q => q.o < .4 * q.r);
    out.total += lack.length + extra.length;
    if (lack.length || extra.length) out.rows.push(n + ': ' + [lack.length ? 'too little ' + lack.map(c => c.hex + ' ' + c.r + '% instead of ' + c.o + '%').join(', ') : '', extra.length ? 'not in the original ' + extra.map(c => c.hex + ' ' + c.r + '%').join(', ') : ''].filter(Boolean).join('; '));
    if (n === 'board') out.board = { extra, lack,
      perFrame: m.fr.map(([f, ch]) => [f,
        extra.map(c => ch.filter(p => dist(p, c.c) < 13).length),
        ch.filter(p => dist(p, PROBE) < 13).length]) };
  }
  return out;
})()`);