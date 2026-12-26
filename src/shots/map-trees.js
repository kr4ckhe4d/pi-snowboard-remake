// T38: the closing map's trees - ONE list for S16 and S17, typed verbatim from the task:
// x y of the FOOT in the resting 720x1280 picture, width in pixels, b = has balls. The last ten
// entries are OUTSIDE the picture (never seen; they shade the left column and throw the long
// shadows). Every entry is unprojected with S17's RESTING camera (the only camera the list is
// given for) onto the snow, given the model scale of its ground chord, and leaned the way the
// map leans it: in the picture a tree's tip stands away from (360, 650) by
// 0.0014 * width * (x - 360, y - 650) pixels, so the tree tilts about its foot until its axis
// points there and its foot moves towards (360, 650) by 0.15 of the offset.
// The module result is a pure function of the typed constants (no randomness, no clock): the
// film stays a function of time.
import * as THREE from "three";

// T39: the three TOP-ROW entries (the map's own trees at the far end, top of the resting
// picture). They appear at f537, when S16's end-of-world row (hills + slim firs, mapEndDecor)
// has left the picture; before that the window zeroes them. Matched by exact tuple so the
// outside entries (also y < 0) and the right column's [582,6]/[680,10] are never caught.
const TOP_ROW = new Set(["258,26,104,1", "325,22,40,0", "413,20,56,0"]);

// the 67 entries [x, y, w, b]: left column 22, top row 3, right column 32, outside 10
const LIST = [
  [70, 66, 88, 1], [40, 108, 52, 1], [70, 176, 92, 1], [6, 212, 34, 0], [2, 150, 40, 0],
  [2, 100, 50, 0], [42, 262, 54, 0], [68, 306, 62, 1], [40, 328, 50, 1], [28, 360, 58, 1],
  [6, 402, 34, 0], [8, 430, 26, 0], [36, 463, 44, 0], [24, 490, 46, 0], [50, 527, 60, 1],
  [38, 580, 66, 1], [50, 628, 60, 1], [26, 690, 56, 1], [30, 752, 58, 0], [58, 825, 84, 1],
  [36, 905, 74, 1], [57, 1100, 50, 1],
  [258, 26, 104, 1], [325, 22, 40, 0], [413, 20, 56, 0],
  [582, 6, 56, 1], [628, 46, 76, 1], [680, 10, 50, 0], [557, 102, 86, 1], [702, 62, 46, 0],
  [622, 130, 64, 1], [666, 144, 66, 1], [604, 212, 66, 1], [710, 214, 38, 1], [622, 262, 62, 0],
  [640, 284, 62, 0], [624, 340, 64, 1], [686, 352, 64, 1], [636, 410, 66, 0], [622, 470, 66, 0],
  [704, 460, 48, 0], [716, 415, 44, 0], [656, 505, 66, 0], [616, 548, 66, 0], [664, 552, 44, 0],
  [712, 560, 42, 0], [604, 614, 74, 0], [664, 606, 48, 0], [716, 685, 58, 0], [682, 720, 58, 0],
  [606, 762, 72, 0], [672, 768, 62, 1], [604, 828, 46, 0], [655, 834, 64, 0], [672, 882, 40, 0],
  [716, 842, 38, 0], [624, 942, 92, 1],
  [-70, 40, 130, 0], [-65, 185, 130, 0], [-70, 300, 120, 0], [-60, 415, 110, 0],
  [-70, 530, 125, 0], [-65, 650, 120, 0], [-70, 790, 130, 0], [-65, 965, 120, 0],
  [140, -60, 110, 0], [20, -40, 100, 0],
];

// S17's resting camera: pos [0, 22.15, 26.5], look [0, 12.83, 22.88], fov 40.85 (portrait
// 720x1280), so the focal length in pixels is 640 / tan(fov/2)
const EYE = new THREE.Vector3(0, 22.15, 26.5);
const LOOK = new THREE.Vector3(0, 12.83, 22.88);
const F = 640 / Math.tan((40.85 / 2) * Math.PI / 180);

// the resting camera's basis, the way three.js lookAt builds it: z = (eye - look) normalised
// (backwards, towards the camera), x = up x z, y = z x x
const ZAX = EYE.clone().sub(LOOK).normalize();
const XAX = new THREE.Vector3(0, 1, 0).cross(ZAX).normalize();
const YAX = new THREE.Vector3().crossVectors(ZAX, XAX);

// the ray of pixel (x, y) meets the snow (y = 0) at its foot; out is a Vector3 to write into
function unproject(x, y, out) {
  const a = (x - 360) / F, b = (640 - y) / F;
  const dx = a * XAX.x + b * YAX.x - ZAX.x;
  const dy = a * XAX.y + b * YAX.y - ZAX.y;
  const dz = a * XAX.z + b * YAX.z - ZAX.z;
  const t = -EYE.y / dy;
  return out.set(EYE.x + dx * t, 0, EYE.z + dz * t);
}

const _p0 = new THREE.Vector3(), _pL = new THREE.Vector3(), _pR = new THREE.Vector3(), _p1 = new THREE.Vector3();

// the decor entries of the map: one per list entry. p = the foot on the snow (foot0), lean.p1 =
// the foot after it moved 0.15 of the offset towards (360, 650), lean.q = the tilt quaternion
// that takes (0,1,0) onto the lean axis (camera-space (ax, -ay, sqrt(1-|a|^2)) through the
// resting camera's basis). s = the model scale of the ground chord, sy = 0.84 (height x 0.84 on
// the map). All of them cast shadows (nosh unset).
export function buildMapTreeDecor() {
  const out = [];
  const UP = new THREE.Vector3(0, 1, 0);
  for (const [x, y, w, b] of LIST) {
    unproject(x, y, _p0);
    unproject(x - w / 2, y, _pL);
    unproject(x + w / 2, y, _pR);
    const W = _pL.distanceTo(_pR);
    const s = W / 1.02; // the map tree's own width is 1.02
    // the lean offset in pixels, then over the tree's height in pixels, capped to length 0.8
    const ox = 0.0014 * w * (x - 360), oy = 0.0014 * w * (y - 650);
    const hpx = w * 1.78 / 1.02;
    let ax = ox / hpx, ay = oy / hpx;
    const al = Math.hypot(ax, ay);
    if (al > 0.8) { ax *= 0.8 / al; ay *= 0.8 / al; }
    const c = Math.sqrt(Math.max(0, 1 - ax * ax - ay * ay));
    const axis = new THREE.Vector3(
      ax * XAX.x - ay * YAX.x + c * ZAX.x,
      ax * XAX.y - ay * YAX.y + c * ZAX.y,
      ax * XAX.z - ay * YAX.z + c * ZAX.z,
    ).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(UP, axis);
    unproject(x - 0.15 * ox, y - 0.15 * oy, _p1);
    const d = {
      t: "tree", look: "map", b: !!b,
      p: [_p0.x, _p0.z], sy: 0.84, s,
      // T53: the map's trees cast NONE - invisible upright stand-ins cast their shadows instead
      // (src/mapshadow.js); nosh zeroes the instanced draw's castShadow
      nosh: 1,
      lean: { p1: [_p1.x, _p1.z], q: [q.x, q.y, q.z, q.w] },
    };
    // T39: the top row rides a frame window - it stands in from f537 (S16 only; S17's frames
    // 555-674 are all inside it, so the resting map keeps them on)
    if (TOP_ROW.has(`${x},${y},${w},${b}`)) d.f = [537, 674];
    out.push(d);
  }
  return out;
}

let DECOR = null;
export function mapTreeDecor() {
  if (!DECOR) DECOR = buildMapTreeDecor();
  return DECOR;
}

// T53: the shadow stand-ins' feet and ground widths: one cone per map tree (the end row is left
// out - it stands behind the 2026 gate and its shadows fall away from the picture), plus three more
// for trees outside the picture whose long shadows still fall into it (-70,1035) 140 | (-75,900)
// 130 | (30,-70) 120, foot and width in the resting picture.
const OUT_CONES = [[-70, 1035, 140], [-75, 900, 130], [30, -70, 120]];
export function mapShadowFeet() {
  const out = [];
  for (const [x, y, w, b] of LIST) {
    unproject(x, y, _p0);
    unproject(x - w / 2, y, _pL);
    unproject(x + w / 2, y, _pR);
    out.push({ x: _p0.x, z: _p0.z, W: _pL.distanceTo(_pR) });
  }
  for (const [x, y, w] of OUT_CONES) {
    unproject(x, y, _p0);
    unproject(x - w / 2, y, _pL);
    unproject(x + w / 2, y, _pR);
    out.push({ x: _p0.x, z: _p0.z, W: _pL.distanceTo(_pR) });
  }
  return out;
}

// T41: the raw source of the list - the foot on the snow (hill x z), the ground chord width and
// the b flag of every entry, with the lean and the windows left out. S12 stands the same trees
// UPRIGHT on the hill with the ordinary model, so it needs the feet and the widths, not the
// leaned decor entries.
export function mapTreeSource() {
  const out = [];
  for (const [x, y, w, b] of LIST) {
    unproject(x, y, _p0);
    unproject(x - w / 2, y, _pL);
    unproject(x + w / 2, y, _pR);
    out.push({ key: `${x},${y}`, hx: _p0.x, hz: _p0.z, width: _pL.distanceTo(_pR), b: !!b });
  }
  return out;
}

// T39: the END OF THE WORLD behind the 2026 gate, seen only in S16 until f536. The snow stops at
// z 6.0 (the ground's uCutZ, main.js) so the sky begins right behind these. Ten white hills at
// z 6.6 and a row of slim upright firs of the map's look. The firs are UPRIGHT (no lean field):
// the map tree's native width is 1.02 and its height 1.78 (measured from mapTreeGeometry), so a
// fir of picture width w and height h gets s = w/1.02 and sy = h/(1.78*s). A hill of radius r and
// top height h gets s = r and sy = h/(0.7*r) (decorGroup sinks a hill by 0.3*s*sy, so its top
// stands 0.7*s*sy above the snow). Both ride the window [526,536].
const EOW_HILLS = [
  [-4.23, 0.86, 0.48], [-3.71, 0.89, 0.58], [-2.88, 0.66, 0.51], [-0.73, 0.72, 0.46],
  [0.18, 0.84, 0.53], [1.03, 0.89, 0.60], [1.50, 0.72, 0.46], [2.15, 1.12, 0.55],
  [2.72, 0.72, 0.43], [3.78, 0.86, 0.53],
];
const EOW_FIRS = [
  [-3.46, 11.28, 1.16, 2.36], [-2.95, 9.28, 0.60, 1.63], [-2.04, 9.43, 0.81, 2.00],
  [-1.31, 9.94, 0.71, 2.28], [-0.98, 10.08, 0.72, 2.28], [-0.39, 9.43, 0.51, 1.07],
  [0.58, 9.73, 0.59, 1.60], [2.55, 10.50, 1.02, 2.19], [3.29, 8.97, 0.52, 1.60],
  [3.49, 10.43, 0.82, 1.75], [3.64, 11.02, 0.61, 1.65],
];

export function buildMapEndDecor() {
  const out = [];
  for (const [x, r, h] of EOW_HILLS)
    out.push({ t: "hill", p: [x, 6.6], s: r, sy: h / (0.7 * r), f: [526, 536] });
  // T53: the end row is seen from the SIDE in the climb; T56: it wears the eow look (the snowy
  // family with a heavier cushion skirt and a lifted fir tone) so the band reads plump white with
  // thin olive tier bands like the original's; it casts no shadow either (its shadows fall away
  // from the picture) and carries no stand-in cone
  for (const [x, z, w, h] of EOW_FIRS) {
    // T56: the band trees read plump in the original (width about 0.6 of their height where the
    // snowy model gives 0.4); the coat model is widened by a quarter at the typed height
    const s = (w * 1.25) / 0.96;
    out.push({ t: "tree", look: "eow", b: 1, nosh: 1, p: [x, z], s, sy: h / (2 * s), f: [526, 536] });
  }
  return out;
}

let ENDECOR = null;
export function mapEndDecor() {
  if (!ENDECOR) ENDECOR = buildMapEndDecor();
  return ENDECOR;
}