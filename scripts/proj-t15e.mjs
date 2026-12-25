// T15e placement helper: prints an eval payload. For candidate trees (px, pz, s) it reports,
// per frame, the screen-space silhouette of the spruce cone (tree.js tier recipe): bbox plus the
// x-extent per 0.1 row band of the picture (360x640 space, like the gate's scan). The live page
// supplies the cameras from the shot tracks, so the numbers are what the gate would see.
// Usage: node scripts/proj-t15e.mjs "[[-2.2,-6.5,3.4],[-1.7,-5,3.0]]" "[0,9,21,31]" > /tmp/payload.js
// then:  node tools/film.mjs eval "$(cat /tmp/payload.js)"
const cands = JSON.parse(process.argv[2]);
const frames = JSON.parse(process.argv[3] || "[]");
const code = `
(async () => {
  const F = window.__film;
  const cands = ${JSON.stringify(cands)};
  const frames = ${JSON.stringify(frames)};
  const samples = [];
  for (let i = 0; i < 8; i++) {
    const f = i / 7;
    const yTop = 0.34 + f * 1.42;
    const r = 0.4 * Math.pow(1 - f * 0.88, 0.75) + 0.035;
    const h = 0.4 + 0.16 * (1 - f);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      samples.push([Math.cos(a) * r, yTop, Math.sin(a) * r]);
      samples.push([Math.cos(a) * r * 0.95, yTop - h * 0.88, Math.sin(a) * r * 0.95]);
    }
  }
  samples.push([0, 2.05, 0]);
  const res = [];
  for (const f of frames) {
    await F.seek(f / 30, { samples: 1 });
    const cam = F.camera;
    cam.updateMatrixWorld();
    for (let ci = 0; ci < cands.length; ci++) {
      const px = cands[ci][0], pz = cands[ci][1], s = cands[ci][2];
      const pts = samples.map(q => {
        const v = new cam.position.constructor(px + q[0] * s, q[1] * s, pz + q[2] * s);
        v.project(cam);
        return [(v.x + 1) * 360, (1 - v.y) * 640];
      });
      let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
      for (const p of pts) { x1 = Math.min(x1, p[0]); x2 = Math.max(x2, p[0]); y1 = Math.min(y1, p[1]); y2 = Math.max(y2, p[1]); }
      const rows = [];
      for (let b = 0; b < 10; b++) {
        let a = 1e9, c = -1e9;
        for (const p of pts) if (p[1] >= b * 64 && p[1] < (b + 1) * 64) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); }
        rows.push(a > c ? null : [Math.round(a), Math.round(c)]);
      }
      res.push([f, ci, [Math.round(x1), Math.round(y1), Math.round(x2), Math.round(y2)], rows]);
    }
  }
  return JSON.stringify(res);
})()
`;
process.stdout.write(code);