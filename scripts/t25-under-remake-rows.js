(async () => {
  const F = window.__film, T = await import("three");
  await F.seek(108 / 30, { samples: 1 });
  const g = F.objects.snowman;
  g.updateWorldMatrix(true, true);
  const v = new T.Vector3(), b = [1e9, 1e9, -1e9, -1e9];
  g.traverse(o => { const p = o.isMesh && o.geometry?.attributes.position; if (!p) return; o.updateWorldMatrix(true, false); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(F.camera); const x = (v.x + 1) * 360, y = (1 - v.y) * 640; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } });
  const cv = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  const w = cv.width, h = cv.height, s = h / 1280;
  const oc = new OffscreenCanvas(w, h), gg = oc.getContext("2d", { willReadFrequently: true });
  gg.drawImage(cv, 0, 0);
  const d = gg.getImageData(0, 0, w, h).data;
  const lum = (x, y) => { const i = ((y | 0) * w + (x | 0)) * 4; return 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; };
  const bw = (b[2] - b[0]) * s;
  const a = Math.max(0, Math.round((b[0] + 0.3 * (b[2] - b[0])) * s)), e = Math.min(w, Math.round((b[2] - 0.3 * (b[2] - b[0])) * s));
  const y = Math.round(b[3] * s);
  const med = l => { l.sort((p, q) => p - q); return l[l.length >> 1]; };
  const rowm = j => med(Array.from({ length: e - a }, (_, i) => lum(a + i, j)));
  const n = Math.max(8, Math.round(0.05 * bw));
  const rows = [];
  for (let j = y - 2; j < y + 3 + n + 4; j += 2) rows.push(j + ":" + rowm(j).toFixed(0));
  const far = [];
  for (let j = y + Math.round(0.28 * bw); j < y + Math.round(0.4 * bw); j += 2) far.push(rowm(j));
  return `box ${b.map(x => Math.round(x)).join(",")} y0 ${y} bw ${bw.toFixed(0)} | ${rows.join(" ")} | far ${med(far).toFixed(0)}`;
})()
