// T15d: light in the shade. The original's shade is soft and coloured - sunlit snow throws
// light back - while this rig's sun is the only strong source besides a weak sky: away from
// the sun every material sank to black (the `black` gate: 18 of 113 key frames over the
// original, the whole rider in S02/S05, trees and the house in S12, the stocking in S08).
// So everything that is not snow gets light that does not come from the sun: an emissive of
// the material's own colour x k, with k larger for dark colours (k = FILL_T / luminance, so
// every colour gains the same scene-linear luminance in full shade), and the albedo cut by
// (1 - k / FILL_LIT) so the sunlit side lands where it was before.
import * as THREE from "three";

export const FILL_T = 0.035;   // scene-linear luminance added in full shade (original shade L* ~15-20)
// the irradiance a sunlit surface really gets: between the grazing sun (3) and a face straight
// at it (6); the albedo cut that keeps the lit side is calibrated here
export const FILL_LIT = 4.0;
// dark colours need a large k (the task's rule): the fill is an emissive of the material's own
// colour, k = FILL_T / luminance, so every colour gains the same scene-linear luminance in
// shade however dark it is; the albedo cut that keeps the sunlit side is clamped to 1 (a
// material darker than the fill it gains simply loses its albedo and reads as the fill)
const K_MAX = 10;

const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
// canvas bytes are sRGB; THREE.Color components are already linear - the two must not be
// decoded with the same function (double-decoding a dark colour makes it 12x darker and the
// fill explodes): lumSrgb for texture pixels, lumLin for material colours
const lumSrgb = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const lumLin = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

let _cv = null;
// the mean linear luminance of a texture's VISIBLE pixels (alpha-weighted: a needle texture
// on a transparent canvas would otherwise average towards black and over-fill the material)
function mapLum(tex) {
  if (!tex) return 1;
  if (tex.userData.fillLum !== undefined) return tex.userData.fillLum;
  let lum = 1;
  const img = tex.image;
  if (img && img.width && img.height) {
    try {
      if (!_cv) _cv = document.createElement("canvas");
      _cv.width = 32; _cv.height = 32;
      const g = _cv.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0, 32, 32);
      const d = g.getImageData(0, 0, 32, 32).data;
      let w = 0, s = 0;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3] / 255;
        if (a < 0.05) continue;
        w += a;
        s += a * lumSrgb(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255);
      }
      if (w > 0) lum = Math.max(1e-4, s / w);
    } catch (e) { /* a texture without pixels keeps lum 1 */ }
  }
  tex.userData.fillLum = lum;
  return lum;
}

function fillMat(m) {
  if (!m || m.userData.fillDone || m.userData.nofill) return;
  if (!(m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) return;
  // materials that already glow (lit windows, goggle rims and rings, the house sign) keep their own light
  if (m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 1e-4) return;
  m.userData.fillDone = true;
  const col = m.color;
  const lum = lumLin(col.r, col.g, col.b);
  // k = T / luminance: the fill adds the same scene-linear luminance to every colour in shade
  const k = Math.min(K_MAX, FILL_T / Math.max(lum, 1e-4));
  m.userData.fillK = k;
  m.emissive.copy(col).multiplyScalar(k);
  // the sunlit side back to where it was: the albedo cut that cancels the fill there; a material
  // whose albedo is darker than the fill loses its albedo entirely (it then reads as the fill)
  const cut = Math.min(1, FILL_T / (mapLum(m.map) * Math.max(lum, 1e-4) * FILL_LIT));
  col.multiplyScalar(1 - cut);
  m.needsUpdate = true;
}

// every standard/physical material under root; idempotent (a material filled once is left alone)
export function shadeFill(root) {
  root.traverse(o => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) fillMat(m);
  });
}