(async () => {
  const F = window.__film, T = await import("three");
  await F.seek(108 / 30, { samples: 1 });
  const c = window.__contact;
  const spots = c.things.map((v, i) => i + ':' + v.x.toFixed(2) + ',' + v.y.toFixed(2) + ',h' + v.z.toFixed(2) + ',w' + v.w);
  const v = new T.Vector3();
  const proj = (x, z) => { v.set(x, 0, z).project(F.camera); return Math.round((1 - v.y) * 640); };
  const footY = proj(0.55, -7.48), spotY = proj(c.things[1].x, c.things[1].y);
  const cv = [...document.querySelectorAll("canvas")].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  const w = cv.width, h = cv.height;
  const oc = new OffscreenCanvas(w, h), gg = oc.getContext("2d", { willReadFrequently: true });
  gg.drawImage(cv, 0, 0);
  const d = gg.getImageData(0, 0, w, h).data;
  const lum = (x, y) => { const i = ((y | 0) * w + (x | 0)) * 4; return 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; };
  const med = l => { l.sort((p, q) => p - q); return l[l.length >> 1]; };
  const rows = [];
  for (let j = footY - 6; j < footY + 70; j += 4) { let s = []; for (let i = 480; i < 660; i += 4) s.push(lum(i, j)); rows.push(j + ":" + med(s).toFixed(0)); }
  return spots.join(" ") + ` | footY ${footY} spotY ${spotY} | ${rows.join(" ")}`;
})()
