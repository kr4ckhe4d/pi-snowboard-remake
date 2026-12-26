(async () => {
  // T25: the touch gate's things-band on the REMAKE render, gate-verbatim:
  // project the thing's vertices for its box, near = MIN of the row medians over rows
  // y+3..y+3+max(8,0.05w) below the box bottom, far = median of row medians of
  // rows y+0.28w..y+0.4w; m = far - near. Placeholders: __F__ frame, __NAME__ object,
  // __O__ the original's o (from the check log) for the needed m = 0.5*o.
  const F = window.__film, T = await import("three");
  const FR = __F__, NAME = "__NAME__", O = __O__;
  await F.seek(FR / 30, { samples: 1 });
  const g = F.objects[NAME];
  g.updateWorldMatrix(true, true);
  const v = new T.Vector3(), b = [1e9, 1e9, -1e9, -1e9];
  g.traverse(o => { const p = o.isMesh && o.geometry?.attributes.position; if (!p) return; o.updateWorldMatrix(true, false); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(F.camera); const x = (v.x + 1) * 360, y = (1 - v.y) * 640; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } });
  const cv = [...document.querySelectorAll("canvas")].sort((a, b2) => b2.width * b2.height - a.width * a.height)[0];
  const w = cv.width, h = cv.height, s = h / 1280;
  const oc = new OffscreenCanvas(w, h), gg = oc.getContext("2d", { willReadFrequently: true });
  gg.drawImage(cv, 0, 0);
  const d = gg.getImageData(0, 0, w, h).data;
  // the gate's under() works in CIE L* (window.lab), not luma: same decode
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const lum = (x, y) => { const i = ((y | 0) * w + (x | 0)) * 4; const Y = .2126 * lin(d[i]) + .7152 * lin(d[i + 1]) + .0722 * lin(d[i + 2]); return Y > .008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y; };
  const bw = (b[2] - b[0]) * s;
  const a = Math.max(0, Math.round((b[0] + 0.3 * (b[2] - b[0])) * s)), e = Math.min(w, Math.round((b[2] - 0.3 * (b[2] - b[0])) * s));
  const y = Math.round(b[3] * s);
  const med = l => { l.sort((p, q) => p - q); return l[l.length >> 1]; };
  const rowm = j => med(Array.from({ length: e - a }, (_, i) => lum(a + i, j)));
  const n = Math.max(8, Math.round(0.05 * bw));
  let near = 1e9; const rows = [];
  for (let j = y + 3; j < y + 3 + n; j++) { const r = rowm(Math.min(h - 1, j)); rows.push(j + ":" + r.toFixed(0)); if (r < near) near = r; }
  const far = [];
  for (let j = y + Math.round(0.28 * bw); j < y + Math.round(0.4 * bw); j += 2) far.push(rowm(Math.min(h - 1, j)));
  const m = med(far) - near;
  return `f${FR} ${NAME} box ${b.map(x => Math.round(x)).join(",")} bw ${bw.toFixed(0)} n ${n} near ${near.toFixed(0)} far ${med(far).toFixed(0)} m ${m.toFixed(1)} need ${(0.5 * O).toFixed(1)} ${m >= 0.5 * O ? "PASS" : "FAIL"} | ${rows.join(" ")}`;
})()