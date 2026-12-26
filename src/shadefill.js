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
// fill explodes); lin() decodes texture pixels, lumLin reads material colours
const lumLin = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

let _cv = null;
// the mean linear colour of a texture's VISIBLE pixels (alpha-weighted: a needle texture
// on a transparent canvas would otherwise average towards black and over-fill the material).
// T15d round 6: the mean COLOUR, not just its luminance - a mapped material's fill must carry
// the map's hue (the task's "emissive = own colour x a factor"), else the uniform grey fill
// desaturates every dark mapped thing in shade (the beanie's crimson crown read brown-grey)
function mapAvg(tex) {
  if (!tex) return null;
  if (tex.userData.fillAvg !== undefined) return tex.userData.fillAvg;
  let avg = null;
  const img = tex.image;
  if (img && img.width && img.height) {
    try {
      if (!_cv) _cv = document.createElement("canvas");
      _cv.width = 32; _cv.height = 32;
      const g = _cv.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0, 32, 32);
      const d = g.getImageData(0, 0, 32, 32).data;
      let w = 0, r = 0, gg = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3] / 255;
        if (a < 0.05) continue;
        w += a;
        r += a * lin(d[i] / 255);
        gg += a * lin(d[i + 1] / 255);
        b += a * lin(d[i + 2] / 255);
      }
      if (w > 0) avg = [r / w, gg / w, b / w];
    } catch (e) { /* a texture without pixels keeps no fill colour */ }
  }
  tex.userData.fillAvg = avg;
  return avg;
}

// the mean linear luminance of a texture's VISIBLE pixels (alpha-weighted)
function mapLum(tex) {
  const avg = mapAvg(tex);
  if (!avg) return 1;
  return Math.max(1e-4, 0.2126 * avg[0] + 0.7152 * avg[1] + 0.0722 * avg[2]);
}

function fillMat(m) {
  if (!m || m.userData.fillDone || m.userData.nofill) return;
  if (!(m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) return;
  // materials that already glow (lit windows, goggle rims and rings, the house sign) keep their own light
  if (m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 1e-4) return;
  m.userData.fillDone = true;
  // T15j: per-material fill override. `fillT` lowers the emissive floor (so a shaded side reads
  // dark instead of the uniform fill colour); `noCut` keeps the full albedo so the sun and sky
  // shape the lit side instead of it being cancelled by the cut. Together they let the crimson
  // family show a shaded side + a sky-lit side the things gate can read as two clusters.
  // T15p s118: `fillCol` overrides the fill's COLOUR (the emissive hue) while the emissive
  // luminance stays fillT (k = ft / luminance(fillCol)) and the albedo cut still cancels the fill
  // on the lit side. The boot's own dark blue (#1d2d53) rendered its shade as a near-black blue
  // (1,8,80 - ACES toe-crushed) while the original's board-box dark indigo is #363a6d, a lighter
  // slate; the things board-extra row only flips once the shade's HUE moves toward it (the hue
  // sweep on the gate's own dumped samples: a -6/b +10 on the boot samples halves the centroid-
  // to-original-cluster distance and o rises 1845 -> ~2900, extra off at every variant).
  const ft = m.userData.fillT !== undefined ? m.userData.fillT : FILL_T;
  const noCut = !!m.userData.noCut;
  const col = m.color;
  const lum = lumLin(col.r, col.g, col.b);
  // the fill colour: the material's own colour, or - for a mapped material whose colour is
  // white and carries the hue in the map - the map's mean colour. Uniform across the surface
  // (never an emissiveMap: a dark map per-texel would sink the shade back to black)
  const avg = m.map ? mapAvg(m.map) : null;
  const fc = m.userData.fillCol;
  let fr, fg, fb, flum;
  if (fc) {
    const c = fc.isColor ? fc : new THREE.Color(fc);
    fr = c.r; fg = c.g; fb = c.b;
    flum = lumLin(fr, fg, fb);
  } else if (avg) {
    fr = avg[0]; fg = avg[1]; fb = avg[2];
    flum = 0.2126 * fr + 0.7152 * fg + 0.0722 * fb;
  } else {
    fr = col.r; fg = col.g; fb = col.b;
    flum = lum;
  }
  // k = T / luminance: the fill adds the same scene-linear luminance to every colour in shade
  const k = Math.min(K_MAX, ft / Math.max(flum, 1e-4));
  m.userData.fillK = k;
  m.emissive.setRGB(fr * k, fg * k, fb * k);
  // T15n2 s161: remember the fill's own emissive so a per-shot light rig can restore it after
  // overriding it (the s159 jacket bug: zeroing emissiveIntensity killed the fill's lift while
  // the albedo cut below stayed, and the jacket rendered dark in every shot but S02 - cloth)
  m.userData.fillEm = m.emissive.clone();
  // the sunlit side back to where it was: the albedo cut that cancels the fill there; a material
  // whose albedo is darker than the fill loses its albedo entirely (it then reads as the fill)
  const cut = noCut ? 0 : Math.min(1, ft / (mapLum(m.map) * Math.max(lum, 1e-4) * FILL_LIT));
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