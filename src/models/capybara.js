// The rider: a tree of groups (root -> board, body -> head, arms) with the right proportions,
// so shots can pose it. T07 gave it the clay head, T08 the body and board: puffy indigo jacket
// with zip, drawcords, pocket zips and sleeve stripes, mittens, cream quilted trousers with knee
// pads, blue boots with black soles and buckle straps, and a crimson board with rocker tips, a
// gold edge line and a white snowflake/stripes top pattern.
import * as THREE from "three";
// T90: the close-up head of frames 32-49 (head2.js), swapped in by applyShot in main.js
import { makeHead2 } from "./head2.js";
// T91a/b: the finer body of frames 0-49 (body2.js) - the new board, jacket and arms, swapped in
// by applyShot
import { makeBoard2, makeJacket2, makeArm2, jacketPaint, makeLeg2, makeBoot2, trouserPaint, ARM, bakedGeo, flatMul, flatMask, invert } from "./body2.js";

const C = {
  // T05b: the finished picture reads these albedos through sun + ACES; the originals of every
  // named surface are deeper and less saturated than the old values (face #b47969 not #c38247,
  // jacket #2f3170 not #343b90, board top #7a1a42 not #a10637), so each was pulled back by the
  // pipe.py inverse ratio of the measured render pairs (see .ai/handoff.md calibration).
  // T15c: the skin gate reads the face much darker than T05b left it - the original's cheek is
  // #c07e67 and the muzzle a dark maroon #673032, with the brow behind the lens a shade darker
  // and more violet (#895860) because the hood rim shadows it. The albedos below are the pipe
  // inverse of those renders; the brow shading is baked into the face's vertex colours so it
  // does not depend on each shot's light.
  // T15d: hood and muzzle albedos retuned with the skin probe's rho (the shade fill lifted
  // them past the gate: hood Lab 21.2, muzzle 15.2); face #7a514c untouched (lens/cheek pass)
  // T15p s113: muzzle render #7d454e was 13 Lab too dark vs original #8a473f (needs ~+13 R, -15 B);
  // albedo pulled back by the render/albedo ratio (~1.9/1.6/1.6) to #482c29. Verify with the CHECK.
  // T15w2: the hood albedo lifted a shade for the portrait's sunlit top-of-head cells (the
  // original's hood reads a light blue where the remake read dark indigo); the jacket keeps the
  // old value (cloth gate) and the skin hood median has ~9 Lab of headroom under 12
  // T61: the skin to the task's #8e6863 (was #7a514c, too dark and too red beside the original)
  hood: "#272c62", jacket: "#1c2156", jacketDark: "#262440", face: "#865b56", muzzle: "#523430",
  // T29: sun.shadow.intensity 0.5 (soft gate) lifted the rider's self-shadowed lower legs; the
  // cream trouser rendered #d7ccc3 vs the original's grey-pink #a49393 (21 apart). Render tracks
  // albedo x~0.90 in sRGB, so the cream was pulled to a grey-pink that renders ~#bda8a2 (8.8 apart).
  pants: "#b9a9a5", pad: "#bfb0ab", rib: "#a2958f", boots: "#182545", bootLite: "#5467a5",
  sole: "#23262c", board: "#6e1743", gold: "#c9a468", silver: "#dfe3e9", zip: "#cfd6dd",
  white: "#f2f4f6", ear: "#3f271e", tuft: "#38211a", goggle: "#eef3f8", lens: "#a9b4e4",
  dash: "#4a3a30", carve: "#3f2526", cyan: "#35e0e8",
  // T15l: the boot straps read light grey with silver buckles, the sole dark and lugged
  strap: "#b6bcc2",
  // T50: the clothes' own hexes (the task's rendered values)
  seam: "#1e2247", zip: "#4d4f66", teeth: "#b9b8bf", cord: "#a3a3b2", band: "#c9c9d4",
};

// ---- T50: the boots, rebuilt from the outline table. The table is in the EXPORTED group's units
// (post BOOT_SCALE), so the new boots are built at the table sizes directly and the inner group's
// old 0.632 y-scale is gone. Two variants per boot (tall for S01/S02, short from f50 on) live in
// sub-groups of one `bs` (0.90 times as long, moved 0.026 towards the toe); applyShot toggles the
// meshes by frame (the gates' box scans read each mesh's visible flag, not the group's).
const SHORT_ROWS = [
  // T74 PART 1: the short boot's outline table (z, half width, height) as measured
  [-0.1255, 0.003, 0.036], [-0.123, 0.024, 0.062], [-0.118, 0.040, 0.080],
  [-0.102, 0.062, 0.108], [-0.070, 0.071, 0.124], [-0.030, 0.074, 0.130],
  [0.005, 0.076, 0.126], [0.040, 0.078, 0.110], [0.072, 0.076, 0.089],
  [0.100, 0.067, 0.070], [0.122, 0.047, 0.053], [0.132, 0.027, 0.043],
  [0.136, 0.003, 0.032],
];
// the short boot's cross-section at height h: cosine to the power 0.72 across, sine to the power
// 0.74 up from y 0.030; t runs 0 (side, at the sole) over the top to pi (other side)
function shortArc(h, t) {
  const c = Math.cos(t), s = Math.sin(t);
  return [Math.sign(c) * Math.abs(c) ** 0.72, 0.030 + (h - 0.030) * Math.abs(s) ** 0.74];
}
// the half width and height of the short boot's cross-section at a z station (rows lerped)
function shortHW(z) {
  for (let i = 1; i < SHORT_ROWS.length; i++) {
    if (z <= SHORT_ROWS[i][0]) {
      const t = (z - SHORT_ROWS[i - 1][0]) / (SHORT_ROWS[i][0] - SHORT_ROWS[i - 1][0]);
      return [SHORT_ROWS[i - 1][1] + (SHORT_ROWS[i][1] - SHORT_ROWS[i - 1][1]) * t,
        SHORT_ROWS[i - 1][2] + (SHORT_ROWS[i][2] - SHORT_ROWS[i - 1][2]) * t];
    }
  }
  const L = SHORT_ROWS[SHORT_ROWS.length - 1];
  return [L[1], L[2]];
}
// a tube over rings of equal-length point lists; the boot lofts are open so DoubleSide
function tubeRings(rings, m, closed = false) {
  const pos = [], idx = [], R = rings.length, M = rings[0].length;
  for (const r of rings) for (const p of r) pos.push(p[0], p[1], p[2]);
  // T60: wound the other way round - with the old order the swept tube's faces point INWARD and a
  // one-sided strap shows its back through its front (the rightside rule). Swap two corners.
  // T95c: `closed` wraps the section round (a closed oval, like the strap pads) instead of
  // leaving the last column open; the boot lofts keep the open strip
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < (closed ? M : M - 1); j++) {
    const j2 = (j + 1) % M;
    const a = i * M + j, b = i * M + j2, c = (i + 1) * M + j, d = (i + 1) * M + j2;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new THREE.Mesh(g, m);
}
// the sole wall: a closed plan polygon extruded in two bands (y0..y1, y1..y2) plus a bottom fan
function soleWall(poly, y0, y1, y2, mDark, mLine) {
  const g = new THREE.Group();
  const n = poly.length;
  const band = (ya, yb, m) => {
    const pos = [], idx = [];
    for (let i = 0; i < n; i++) {
      const [x0, z0] = poly[i], [x1, z1] = poly[(i + 1) % n];
      pos.push(x0, ya, z0, x1, ya, z1, x1, yb, z1, x0, yb, z0);
      const a = i * 4;
      // T60: the band's faces pointed inward (we looked through the sole's front at its inside);
      // swap two corners of every triangle so the wall shows its outside
      idx.push(a, a + 2, a + 1, a, a + 3, a + 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, m));
  };
  band(y0, y1, mDark);
  band(y1, y2, mLine);
  const pos = [0, y0, 0], idx = [];
  let cx = 0, cz = 0;
  for (const [x, z] of poly) { cx += x; cz += z; }
  pos[0] = cx / n; pos[2] = cz / n;
  for (let i = 0; i < n; i++) pos.push(poly[i][0], y0, poly[i][1]);
  for (let i = 0; i < n; i++) idx.push(0, 1 + i, 1 + ((i + 1) % n));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, mDark));
  return g;
}
// the short boot's plan outline (right side toe-ward, then left side back), for the sole walls
function shortOutline(inflate) {
  const poly = [];
  for (const [z, hw] of SHORT_ROWS) poly.push([hw + inflate, z]);
  for (let i = SHORT_ROWS.length - 1; i >= 0; i--) poly.push([-(SHORT_ROWS[i][1] + inflate), SHORT_ROWS[i][0]]);
  return poly;
}
const mat = (color, rough = 0.75) => new THREE.MeshStandardMaterial({ color, roughness: rough });

// T60: a smooth interpolating curve through (y, r) control points with y strictly increasing
// (Catmull-Rom tangents, cubic Hermite between neighbours), sampled at `n` points uniform in y
// from y0 to y1. Used for the jacket and the trouser lathes so their profiles run bottom to top
// (outward faces) and carry no faceted rings.
// smoothstep of a single value (0 below 0, 1 above 1): the collar's front mask
const ss01 = v => { const t = v < 0 ? 0 : v > 1 ? 1 : v; return t * t * (3 - 2 * t); };
function smoothCurve(pts, n, y0, y1) {
  const P = pts.map(p => [p[0], p[1]]);
  const m = P.map((p, i) => {
    if (i === 0) return (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]);
    if (i === P.length - 1) return (P[i][1] - P[i - 1][1]) / (P[i][0] - P[i - 1][0]);
    return (P[i + 1][1] - P[i - 1][1]) / (P[i + 1][0] - P[i - 1][0]);
  });
  const ya = y0 !== undefined ? y0 : P[0][0], yb = y1 !== undefined ? y1 : P[P.length - 1][0];
  const out = [];
  for (let i = 0; i < n; i++) {
    const y = ya + (yb - ya) * i / (n - 1);
    let s = 0;
    while (s < P.length - 2 && P[s + 1][0] < y) s++;
    const [ya0, ra] = P[s], [yb0, rb] = P[s + 1];
    const dt = yb0 - ya0, t = Math.min(1, Math.max(0, (y - ya0) / dt));
    const h00 = 2 * t ** 3 - 3 * t ** 2 + 1, h10 = t ** 3 - 2 * t ** 2 + t;
    const h01 = -2 * t ** 3 + 3 * t ** 2, h11 = t ** 3 - t ** 2;
    out.push([y, h00 * ra + h10 * dt * m[s] + h01 * rb + h11 * dt * m[s + 1]]);
  }
  return out;
}

// T50: nothing of the trousers may show above the hem. A world-space clipping plane on the trouser
// materials, 0.010 below the hem's mark, written every frame by main.js AFTER the rider is placed
// (the ground trick included) and before the draw; the renderer needs localClippingEnabled and the
// materials clipShadows so the shadows match. normal points DOWN the body, so the kept side
// (distance >= 0) is everything below the plane.
export const trouserClipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e6);

// T03d: the stand-in read ~15% small against the measured boxes (head 0.84, body 0.90, board 0.80);
// scale the whole rig up about the board so head/body/board centred nearer 1.0.
const RIDER_SCALE = 1.15;
// T10b: the leg bridge (hip anchor to boot anchor) lives in main.js applyShot; the hip anchors
// are body-local, LEG_LEN the rest length of the trouser capsule between them.
// T15g1: the original's build (reference/objects/capybara.jpg frames 471/507/330) is a head about
// half the body box over VERY short legs with the jacket hem at the boots: the hips sit low, inside
// the jacket, and the trouser is a sliver between hem and boot top.
export const HIP_Y = 0.225;
// T49: the hips sit HIP_X to each side of the middle (was 0.11)
export const HIP_X = 0.072;
// T15p: the build gate measured the hem-to-head line at 1.01 head widths (wanted 1.05-1.3) and
// the soles-to-hem line at 0.59 (wanted 0.6-0.85): the legs were 0.085 too short and the head
// 0.06 too low. LEG_LEN 0.165 -> 0.25 and HEAD_Y 0.58 -> 0.638 give 1.15 and ~0.73 head
// widths - the original's proportions (the boots drop to 0.33 hw with them, see BOOT_SCALE).
// T15p s113: 0.42 fixed build (p90 0.625) but REGRESSED face (23/85) - the short-branch slide moves
// the head in DEPTH along the camera ray, shifting the T within the head box. 0.36 keeps build
// (p90 0.618, still >=0.6) with a smaller head move so face can come back; see decisions s113.
export const LEG_LEN = 0.36; // T15p: short-branch floor lift (build [1] p90); see decisions s111/s113
// T15p: the middle of the head (hood centre + the box centre offset) sits HEAD_Y above the body
// origin; shared with main.js (the reset of the derived head place) and the torso constant of
// unifyRider
export const HEAD_Y = 0.638;
// T45: the lift applied to the built head so the middle of its local box stays on the value the
// placement pins (0.0045); updateNeckTube's rings ride the hood ball and add it
export let HEAD_LIFT = 0;
// T15p: the boots were 0.52 head widths high (wanted 0.24-0.42) - the shafts went away. The boot
// group is scaled 0.632 about its sole-bottom origin (the box 0.211 -> 0.133 = 0.33 hw; the sole
// bottom stays at the deck, so the boots gate holds) and the trouser anchor in bridgeLegs moves
// to the scaled cuff (0.125 boot-local). T15q rebuilds the boot meshes inside this envelope.
export const BOOT_SCALE = 0.632;
export const BOOT_TOP = 0.125;
// the body box centre (boot soles to tuft top) of the standing build, for the riderScale pivot
export const BODY_CEN = 0.40;
// T15g1: how far the crouch channel drops the upper body (body-local units); shared with main.js
// and the offline fitters so the pose they fit is the pose the page draws
export const CROUCH_DROP = 0.10;
// T15g1 session 73: how far the crouch channel FOLDS the torso at the hips (radians per unit).
// A drop alone reads as standing lower; the original's crouch folds the jacket over the board
// with the arms wrapped in front (compare S12 426-454). Shared with main.js and fit-t02.mjs.
export const CROUCH_FOLD = 0.45;

// ---- board (T77 PART 1): the measured thin plate. x along the board, y up, z across, half
// sizes. Half length .44; half width .114 in the middle growing with (x/.312)^2 to .133 at
// x .312, then .133 x (1 - u^2.9)^.66 to the tip; the ends rise .076 x ((x-.215)/.225)^2.1
// from x .215; half thickness .0095, thinner only where the half width falls under .03.
// The deck's top stands at y .047 in the board's space (the soles fit). Cross-section order
// (seam on the plain bottom): bottom 8, right rim 3, top 8, left rim 3, and then THE FIRST
// PLACE ONCE MORE with v = 1 (23 vertices; without the 23rd the whole picture runs backwards
// through one strip - the white tick on the rim).
function halfWidth(x) {
  const ax = Math.abs(x);
  if (ax <= 0.312) return 0.114 + 0.019 * (ax / 0.312) ** 2;
  const u = Math.min(1, (ax - 0.312) / 0.128);
  return 0.133 * Math.max(0, 1 - u ** 2.9) ** 0.66;
}
const boardRise = x => (Math.abs(x) <= 0.215 ? 0 : 0.076 * ((Math.abs(x) - 0.215) / 0.225) ** 2.1);
function sectionHalf(w, ht) {
  const pts = [];
  for (let i = 0; i < 8; i++) pts.push([-w * 0.86 + (1.72 * w * i) / 7, -ht]);   // bottom -w..+w
  pts.push([w * 0.97, -ht * 0.55], [w, 0], [w * 0.97, ht * 0.55]);              // right rim
  for (let i = 0; i < 8; i++) pts.push([w * 0.86 - (1.72 * w * i) / 7, ht]);     // top +w..-w
  pts.push([-w * 0.97, ht * 0.55], [-w, 0], [-w * 0.97, -ht * 0.55]);            // left rim
  pts.push(pts[0]);                                                              // the 23rd, v = 1
  return pts;
}

// T99o item 1: the underside's colour in the FINISHED picture, as measured in the original
// (reference/board-colours.json, read-only; rows [frame, red, green, blue] 0 to 255, straight
// lines between the rows, the first and the last held). Transcribed here - the page never loads
// reference/.
const BOARD_COLOURS = [
  [50, 112, 8, 48], [77, 114, 8, 50], [77.5, 98, 10, 42], [90, 110, 20, 55], [119, 112, 10, 46],
  [150, 102, 20, 51], [158, 84, 20, 41], [163, 90, 20, 42], [166, 112, 38, 56], [169, 168, 70, 95],
  [170, 141, 38, 82], [174, 143, 38, 82], [176, 148, 46, 87], [178, 138, 48, 86], [180, 128, 20, 70],
  [196, 117, 6, 45], [198, 140, 20, 64], [200, 142, 52, 78], [204, 100, 27, 60], [211, 110, 10, 48],
  [212, 131, 20, 66], [239, 131, 6, 50], [240, 112, 10, 46], [272, 130, 14, 64], [273, 110, 10, 60],
  [286, 103, 2, 46], [294, 86, 0, 36], [300, 82, 24, 48], [309, 110, 12, 60], [327, 134, 24, 68],
  [330, 126, 18, 60], [333, 115, 4, 48], [339, 104, 28, 57], [344, 150, 52, 72], [347, 112, 42, 63],
  [349, 152, 57, 76], [351, 175, 60, 80], [353, 134, 48, 58], [356, 145, 44, 66], [358, 156, 45, 62],
  [360, 189, 64, 78], [361, 165, 70, 82], [372, 115, 28, 58], [392, 110, 28, 57], [393, 109, 24, 50],
  [405, 105, 32, 59], [426, 100, 18, 56], [454, 98, 16, 53], [455, 110, 22, 52], [463, 95, 6, 42],
  [464, 101, 18, 43], [477, 138, 16, 63], [487, 152, 20, 70], [488, 118, 6, 44], [500, 105, 18, 48],
  [504, 118, 28, 62], [507, 135, 55, 83], [510, 142, 62, 85], [513, 130, 50, 80], [516, 150, 77, 100],
  [525, 150, 77, 100],
];
// the underside colour of frame tf: straight lines between the rows, the ends held
function boardColourRow(tf) {
  const R = BOARD_COLOURS;
  if (tf <= R[0][0]) return [R[0][1], R[0][2], R[0][3]];
  for (let i = 1; i < R.length; i++) {
    if (tf <= R[i][0]) {
      const a = R[i - 1], b = R[i], w = (tf - a[0]) / (b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w, a[3] + (b[3] - a[3]) * w];
    }
  }
  const l = R[R.length - 1];
  return [l[1], l[2], l[3]];
}

// T99o item 2: the underside's picture - a float map without a colour space, 512 square, linear
// filter, the same u and v as the board (half float: linear filtering of 32F needs an extension,
// 16F is core in WebGL2). It multiplies the underside's colour: with x the distance from the
// board's middle along its length (0 to .44), t = 1 up to x .16 falling smoothly to 0 at x .40,
// factor = tip + (1 - tip) t; tip = (.92, .35, .70) as a rule and (1.7, .9, 1.45) in frames 150
// to 164 and 273 to 311, where the tips are the brighter part. The s15 variant carries the
// underside's two flakes.
const PIC_N = 512;
const PIC_TIP = { base: [0.92, 0.35, 0.7], bright: [1.7, 0.9, 1.45], s15: [0.92, 0.35, 0.7] };
const picCache = {};
function pictureTex(variant) {
  if (!picCache[variant]) picCache[variant] = buildPicture(variant);
  return picCache[variant];
}
const picSS = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// one slim flake's coverage in model units around the middle: six arms to r, half width .05 to
// .11 of the radius with a soft edge, two twigs at each arm from .50 to (.72, .22 to each side)
function flakeCov(dx, dz, r) {
  if (dx * dx + dz * dz > (r * 1.4) * (r * 1.4)) return 0;
  let cov = 0;
  const k = Math.round(Math.atan2(dz, dx) / (Math.PI / 3));
  const aa = k * (Math.PI / 3), ca = Math.cos(aa), sa = Math.sin(aa);
  const along = dx * ca + dz * sa, perp = Math.abs(-dx * sa + dz * ca);
  if (along > -0.02 * r && along <= r) {
    const hw = r * (0.05 + 0.06 * Math.max(0, along) / r);
    cov = Math.max(cov, 1 - picSS(hw * 0.75, hw * 1.45, perp));
  }
  const seg = (ax, az, bx, bz) => {
    const vx = bx - ax, vz = bz - az, wx = dx - ax, wz = dz - az;
    const h = Math.min(1, Math.max(0, (wx * vx + wz * vz) / (vx * vx + vz * vz)));
    return Math.hypot(wx - h * vx, wz - h * vz);
  };
  for (const s of [1, -1]) {
    const d = seg(0.5 * r * ca, 0.5 * r * sa,
      0.72 * r * ca - 0.22 * r * s * sa, 0.72 * r * sa + 0.22 * r * s * ca);
    const hw = 0.06 * r;
    cov = Math.max(cov, 1 - picSS(hw * 0.75, hw * 1.45, d));
  }
  return cov;
}
function buildPicture(variant) {
  const tip = PIC_TIP[variant];
  // the s15 flakes' factor: invert(214,150,172) divided by invert(142,62,85)
  let flakeF = null;
  if (variant === "s15") {
    const a = invert([214, 150, 172]), b = invert([142, 62, 85]);
    flakeF = [a[0] / b[0], a[1] / b[1], a[2] / b[2]];
  }
  const data = new Uint16Array(PIC_N * PIC_N * 4);
  for (let j = 0; j < PIC_N; j++) {
    const v = (j + 0.5) / PIC_N;
    // the underside's z at this v: the bottom band maps z +-0.1161 onto it, as the canvas did
    const z = (7 / 44 - v) * (0.2322 * 22 / 7);
    for (let i = 0; i < PIC_N; i++) {
      const u = (i + 0.5) / PIC_N;
      const xs = (u - 0.5) * 0.88;
      const t = 1 - picSS(0.16, 0.4, Math.abs(xs));
      let f0 = tip[0] + (1 - tip[0]) * t, f1 = tip[1] + (1 - tip[1]) * t, f2 = tip[2] + (1 - tip[2]) * t;
      if (flakeF) {
        const cov = flakeCov(Math.abs(xs) - 0.35, z, 0.042);
        if (cov > 0) {
          f0 += (flakeF[0] - f0) * cov; f1 += (flakeF[1] - f1) * cov; f2 += (flakeF[2] - f2) * cov;
        }
      }
      const o = (j * PIC_N + i) * 4;
      data[o] = THREE.DataUtils.toHalfFloat(f0);
      data[o + 1] = THREE.DataUtils.toHalfFloat(f1);
      data[o + 2] = THREE.DataUtils.toHalfFloat(f2);
      data[o + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  const tex = new THREE.DataTexture(data, PIC_N, PIC_N, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}
// T99o item 3: the wall's HIGH colour, (226,152,139) through invert - the same every frame
const WALL_HIGH = invert([226, 152, 139]);
const WALL_HIGH_COL = new THREE.Color().setRGB(...WALL_HIGH);

function makeBoard() {
  const group = new THREE.Group();
  const N = 110, M = 23;                       // 111 rings, 22 places + the seam vertex
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const th = -Math.PI / 2 + (Math.PI * i) / N;
    const x = 0.44 * Math.sin(th);             // sine spacing: closer together towards the tips
    const w = halfWidth(x);
    const ht = 0.0095 * (w < 0.03 ? 0.25 + 0.75 * (w / 0.03) : 1);
    const sec = sectionHalf(w, ht);
    const y0 = boardRise(x);
    for (let j = 0; j < M; j++) {
      pos.push(x, y0 + sec[j][1], sec[j][0]);
      uv.push((x + 0.44) / 0.88, j / 22);
    }
  }
  // strip-major index order: strip j is a contiguous run, so the side wall (the two rim strips
  // either side, j 8,9 and 19,20) lands in its own geometry groups
  for (let j = 0; j < 22; j++) {
    for (let i = 0; i < N; i++) {
      const p = i * M + j, q = i * M + j + 1, r = (i + 1) * M + j, t = (i + 1) * M + j + 1;
      idx.push(p, r, q, q, r, t);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  // T99o item 1: the underside is painted, not lit - strips 0 to 7 (the flat bottom and its
  // corner), 8 (the lower half of one rim), 20 (the lower half of the other rim) and 21 (the
  // other corner) take the third material; strips 10 to 18 keep the paint and 9 and 19 (the
  // upper halves of the rims) keep the side wall's material
  g.addGroup(0, 9 * N * 6, 2);                  // underside: bottom + corner + lower right rim
  g.addGroup(9 * N * 6, 1 * N * 6, 1);          // strip 9: upper right rim - the side wall
  g.addGroup(10 * N * 6, 9 * N * 6, 0);         // strips 10 to 18: top + corners - paint
  g.addGroup(19 * N * 6, 1 * N * 6, 1);         // strip 19: upper left rim - the side wall
  g.addGroup(20 * N * 6, 2 * N * 6, 2);         // strips 20 to 21: lower left rim + corner
  g.computeVertexNormals();
  // the seam: one normal on both points of it (the 23rd duplicates the 1st)
  const nrm = g.getAttribute("normal");
  for (let i = 0; i <= N; i++) {
    const a = i * M, b = a + 22;
    const nx = (nrm.getX(a) + nrm.getX(b)) / 2, ny = (nrm.getY(a) + nrm.getY(b)) / 2, nz = (nrm.getZ(a) + nrm.getZ(b)) / 2;
    nrm.setXYZ(a, nx, ny, nz);
    nrm.setXYZ(b, nx, ny, nz);
  }
  // T77 PART 1: the paint is a physical material (roughness .55, reflections .30, fill #560435
  // at .016, no albedo cut). The canvas carries the crimson (per shot) and the prints.
  const paint = new THREE.MeshPhysicalMaterial({ map: boardVariantTex("base#4c0433"), roughness: 0.55, specularIntensity: 0.30 });
  paint.userData.paint = true;
  paint.userData.fillT = 0.016;
  paint.userData.fillCol = "#560435";
  paint.userData.noCut = true;
  // T99o item 3: the side wall is UNLIT now - a MeshBasicMaterial without a picture and without
  // fog (was the physical wall of T95b carrying the deck's picture and its pale line bands, which
  // the canvas no longer feeds); setBoardStyle writes its LOW per frame and the mesh's
  // onBeforeRender below mixes LOW + (HIGH - LOW) t by the camera's height in the board's space
  const wall = new THREE.MeshBasicMaterial({ color: WALL_HIGH_COL.clone(), fog: false });
  wall.userData.wall = true;
  // T99o item 1: the underside is UNLIT too - its colour is the original's measured underside
  // through invert and its picture (item 2) multiplies it
  const under = new THREE.MeshBasicMaterial({
    map: pictureTex("base"), color: new THREE.Color().setRGB(...invert(BOARD_COLOURS[0].slice(1))), fog: false,
  });
  under.userData.under = true;
  const m = new THREE.Mesh(g, [paint, wall, under]);
  m.position.y = 0.0375;                       // the deck's top at .047 in the board's space
  m.userData.low = new THREE.Color().setRGB(...invert(BOARD_COLOURS[0].slice(1)));
  m.userData.s15 = false;
  // T99o item 3: three.js calls this once per material group; on the wall's groups it takes the
  // camera's place in the board's own space, makes its length 1, and t = (y + .05) / .2 kept
  // between 0 and 1 mixes LOW and HIGH (always HIGH in S15)
  const _bcv = new THREE.Vector3();
  m.onBeforeRender = (renderer, scene, camera, geometry, material) => {
    if (material !== wall) return;
    _bcv.copy(camera.position);
    m.worldToLocal(_bcv);
    _bcv.normalize();
    const t = m.userData.s15 ? 1 : Math.min(1, Math.max(0, (_bcv.y + 0.05) / 0.2));
    wall.color.lerpColors(m.userData.low, WALL_HIGH_COL, t);
  };
  group.add(m);
  group.userData.mesh = m;
  return group;
}

// T77 PART 1: the board's texture variants, cached by print style + crimson - the deck's prints
// change by shot and frame (dashes in S05/S10/S11/S12/S14/S15, no big flakes in S12 from f418,
// an S15 underside flake); the crimson by shot. No lit underside any more.
const BOARD_VARIANTS = {
  base: { bigFlakes: 4, smallFlakes: 4, dashes: false },
  dash: { bigFlakes: 4, smallFlakes: 4, dashes: true },
  nodes: { bigFlakes: 0, smallFlakes: 4, dashes: true },
  s15: { bigFlakes: 4, smallFlakes: 4, dashes: true },
  // T95b: the tip print of scene 11 (all) and scene 14
  tip: { tip: true },
  // T99o: powder on the deck is a variant of the pictures base and tip (setBoardStyle adds the
  // flag per shot and frame); the underside's flakes moved to the picture texture (item 2)
};
const boardTexCache = {};
function boardVariantTex(name) {
  if (!boardTexCache[name]) {
    const h = name.indexOf("#");
    const rest = name.slice(h + 1);                 // "4c0433" or "4c0433#pw"
    const q = rest.indexOf("#");
    const crimson = "#" + (q < 0 ? rest : rest.slice(0, q));
    const base = BOARD_VARIANTS[name.slice(0, h)];
    boardTexCache[name] = boardTexture(q < 0 ? base : { ...base, powder: true }, crimson);
  }
  return boardTexCache[name];
}
// T77 PART 1: switch the board's texture for this shot and frame (called from applyShot)
export function setBoardStyle(rider, id, tf) {
  const mesh = rider.board.userData.mesh;
  if (!mesh) return;
  const mats = [].concat(mesh.material);
  const under = mats.find(m => m && m.userData.under);
  const wall = mats.find(m => m && m.userData.wall);
  const paint = mats.find(m => m && m.userData.paint);
  if (!under || !wall) return;                    // the gates' ink material is in place
  let style = "base";
  if (id === "S15") style = "s15";
  else if (id === "S12") style = tf >= 418 ? "nodes" : "dash";
  else if (id === "S05") style = "dash";
  // T95b: the tip print in all of scene 11 and in scene 14
  else if (id === "S11" || id === "S14") style = "tip";
  else if (id === "S10") style = tf >= 346 ? "dash" : "base";
  // T99o item 4: the deck's reds per shot and frame; the other scenes stay
  let crimson = "#4c0433";
  if (id === "S03") crimson = "#3f0a21";
  else if (id === "S05") crimson = "#530424";
  else if (id === "S06") crimson = tf < 148 ? "#32032a" : "#4c0433";
  else if (id === "S07" || id === "S08") crimson = "#5f0c37";
  else if (id === "S09") crimson = "#40042f";
  else if (id === "S10") crimson = tf >= 349 - 1e-6 ? "#703a40" : "#4c0433";
  else if (id === "S11") crimson = tf < 365 - 1e-6 ? "#642c34" : tf < 369 - 1e-6 ? "#48162c" : "#3a0a26";
  // T99o item 5: powder on the deck in S03 from f57, S08 up to f231 and S11 from f365
  const powder = (id === "S03" && tf >= 57 - 1e-6) || (id === "S08" && tf <= 231 + 1e-6) ||
    (id === "S11" && tf >= 365 - 1e-6);
  // T99o item 1: the underside's colour - the original's measured row through invert, set as a
  // linear colour; the wall's LOW is .72 of the row plus .28 of (226,150,140), through invert
  const row = boardColourRow(tf);
  const lin = invert(row);
  under.color.setRGB(lin[0], lin[1], lin[2]);
  const lo = invert([0.72 * row[0] + 0.28 * 226, 0.72 * row[1] + 0.28 * 150, 0.72 * row[2] + 0.28 * 140]);
  mesh.userData.low.setRGB(lo[0], lo[1], lo[2]);
  mesh.userData.s15 = id === "S15";
  // T99o item 2: the picture - the bright tips in frames 150 to 164 and 273 to 311, the flakes
  // in S15
  const pic = id === "S15" ? "s15"
    : (tf >= 150 - 1e-6 && tf <= 164 + 1e-6) || (tf >= 273 - 1e-6 && tf <= 311 + 1e-6) ? "bright" : "base";
  const ptex = pictureTex(pic);
  if (under.map !== ptex) { under.map = ptex; under.needsUpdate = true; }
  // the gates temporarily swap the mesh's material for a single ink one; only the paint slot
  // carries the picture
  if (!paint) return;
  const tex = boardVariantTex(style + crimson + (powder ? "#pw" : ""));
  if (paint.map !== tex) { paint.map = tex; paint.needsUpdate = true; }
}

// T77 PART 1 / T95b / T99o: the deck's canvas, twice as fine (1024 by 512). The base fill is the
// shot's crimson (T99o item 4's reds per shot and frame); the snowflakes are slim six-armed stars
// with twigs, #d9cfd8, not fat petals; three white dashes across at each boot's outer side only
// where the variant asks; the tip variant (scene 11 and 14) carries the tip print; T99o item 5's
// powder wash lies over the deck's band where the variant asks. The side wall no longer samples
// this canvas (T99o item 3: an unlit material of its own) and neither does the underside (item 1:
// its picture is pictureTex), so the canvas's wall bands and bottom band are never seen.
function boardTexture(opts, crimson) {
  const cv = document.createElement("canvas");
  cv.width = 1024; cv.height = 512;
  const cx = cv.getContext("2d");
  cx.fillStyle = crimson; cx.fillRect(0, 0, 1024, 512);
  // T99o: the pale line of the side wall used to lie in the two bands 9.2-10 and 19-19.8 of the
  // 22 strips here; the wall is an unlit material of its own now (item 3), so the bands are gone
  const topY = (11 / 22) * 512, topH = (7 / 22) * 512;
  // an explicit x/z -> px transform so the prints read round on the deck: PX px per unit of
  // length (1024 over 0.88), and the top band maps z +0.1161..-0.1161 onto topH px -> PZ
  const PX = 1024 / 0.88, PZ = topH / (1.72 * 0.1161);
  const px = x => (x + 0.44) * PX;
  const pz = z => topY + (0.1161 - z) * PZ;
  // T95b: one slim flake - six arms from the middle to a blunt end (half width at most .10 of its
  // length, the line .075 of it), two twigs at each arm from .50 of its length outwards to (.72,
  // .22 to each side). Drawn point by point in pixels so the width stays round on the deck's x/z
  // density (the deck's x and z differ in px density)
  const slimFlake = (X, Z, r, toY) => {
    const x0 = px(X), y0 = toY(Z);
    const ax = PX * r, az = (toY === pz ? PZ : botH / 0.2322) * r;
    const pt = (u, v) => [x0 + ax * u, y0 - az * v];
    cx.strokeStyle = "#d9cfd8";
    cx.lineCap = "round";
    cx.lineWidth = 0.075 * r * PX;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const [ex, ey] = pt(ca, sa);
      cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(ex, ey); cx.stroke();
      for (const s of [1, -1]) {
        const [tx, ty] = pt(0.72 * ca - 0.22 * s * sa, 0.72 * sa + 0.22 * s * ca);
        const [sx2, sy2] = pt(0.50 * ca, 0.50 * sa);
        cx.beginPath(); cx.moveTo(sx2, sy2); cx.lineTo(tx, ty); cx.stroke();
      }
    }
  };
  // three white dashes straight across at each boot's outer side; the long ones .0075 wide
  const dashes = (xs, wdt) => {
    cx.strokeStyle = C.white; cx.lineWidth = wdt * PX; cx.lineCap = "round";
    for (const x of xs) {
      cx.beginPath(); cx.moveTo(px(x), pz(-0.095)); cx.lineTo(px(x), pz(0.095)); cx.stroke();
    }
  };
  // the tip print's three SHORT dashes .0095 wide near the toe side
  const shortDashes = () => {
    cx.strokeStyle = C.white; cx.lineWidth = 0.0095 * PX; cx.lineCap = "round";
    for (const [x, z0, z1] of [[0.226, 0.020, 0.090], [0.248, 0.028, 0.098], [0.270, 0.060, 0.092]]) {
      cx.beginPath(); cx.moveTo(px(x), pz(z0)); cx.lineTo(px(x), pz(z1)); cx.stroke();
    }
  };
  if (opts.tip) {
    // T95b: five small flakes on the tip half, three short dashes near the toe side; on the tail
    // half ONE flake and the three long dashes as they are; the flake at (.262, .020) goes
    for (const [X, Z, r] of [[0.272, -0.058, 0.021], [0.330, -0.066, 0.025], [0.300, -0.012, 0.017],
      [0.352, -0.006, 0.026], [0.328, 0.056, 0.034], [-0.335, -0.018, 0.048]]) slimFlake(X, Z, r, pz);
    for (const [X, Z, r] of [[-0.255, -0.010, 0.022], [0.006, 0.060, 0.030], [-0.014, -0.055, 0.026]]) slimFlake(X, Z, r, pz);
    shortDashes();
    dashes([-0.272, -0.255, -0.238], 0.0075);
  } else {
    // the deck's prints (model units): four big stars near the ends, four smaller inboard; the big
    // ones drop in the S12-from-f418 "nodes" variant
    if (opts.bigFlakes) {
      slimFlake(-0.350, -0.050, 0.046, pz); slimFlake(-0.318, 0.058, 0.046, pz);
      slimFlake(0.318, -0.058, 0.044, pz); slimFlake(0.350, 0.050, 0.044, pz);
    }
    if (opts.smallFlakes) {
      slimFlake(0.262, 0.020, 0.024, pz); slimFlake(-0.255, -0.010, 0.022, pz);
      slimFlake(0.006, 0.060, 0.030, pz); slimFlake(-0.014, -0.055, 0.026, pz);
    }
    if (opts.dashes) {
      dashes([-0.272, -0.255, -0.238], 0.0075);
      dashes([0.238, 0.255, 0.272], 0.0075);
    }
  }
  // T99o item 2: the underside's flakes are no longer painted here - the underside is an unlit
  // material whose picture (pictureTex) carries them, and the canvas's bottom band is never
  // sampled any more
  // T99o item 5: powder on the deck - after the prints, a wash over the deck's band of the
  // picture only, colour (217,207,216), opacity .42 at x -.44, .10 at -.18, .06 at .20, .22 at
  // .44, straight between
  if (opts.powder) {
    const PW = [-0.44, -0.18, 0.2, 0.44], PO = [0.42, 0.1, 0.06, 0.22];
    for (let i = 0; i < 1024; i++) {
      const x = ((i + 0.5) / 1024) * 0.88 - 0.44;
      let o = PO[0];
      if (x > PW[0] && x < PW[3]) {
        for (let q = 1; q < 4; q++) if (x <= PW[q]) { o = PO[q - 1] + (PO[q] - PO[q - 1]) * (x - PW[q - 1]) / (PW[q] - PW[q - 1]); break; }
      }
      cx.fillStyle = `rgba(217,207,216,${o.toFixed(3)})`;
      cx.fillRect(i, topY, 1, topH);
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  // T10c: flipY false puts the drawn band back on the deck (the boots stand on it)
  tex.flipY = false;
  return tex;
}

export function makeCapybara() {
  const root = new THREE.Group();
  root.scale.setScalar(RIDER_SCALE);

  // ---- board (T08): parametric crimson slab, rocker tips, patterned top
  const board = makeBoard();
  // T91a: the new board of frames 0 to 49 (body2.js), two variants (scene 1 seen from above with
  // the flat front tip, scene 2), hidden until applyShot switches them on; the old slab stays for
  // frame 50 on. They hang in the board group so the boots and the ground step follow the SEEN one.
  const board2s1 = makeBoard2(true);
  const board2s2 = makeBoard2(false);
  board2s1.visible = false;
  board2s2.visible = false;
  board.add(board2s1);
  board.add(board2s2);
  board.userData.b2s1 = board2s1;
  board.userData.b2s2 = board2s2;
  // T10c: Euler order YXZ (matrix = Ry*Rx*Rz) so the three channels mean what the sheets need:
  // rotation.y is the yaw about the vertical and the long axis stays horizontal while pitch is 0,
  // rotation.x is the roll about the board's own length (the carve: one edge in the snow, the deck
  // turned towards the camera or away from it), rotation.z the pitch (nose up - only in the jumps
  // and the few degrees a few keys need). With the default XYZ the roll tilted the long axis out
  // of the horizontal instead, so no yaw+roll could lie flat AND carve at the same time.
  board.rotation.order = "YXZ";
  root.add(board);

  // ---- body: the rider without the board, head included
  const body = new THREE.Group();
  body.position.y = 0.07;
  root.add(body);

  const jacketMat = new THREE.MeshPhysicalMaterial({ color: C.jacket, roughness: 0.8 });
  // T73 PART 8: jacket, hood and neck are one cloth with reflections .3 (specularIntensity only
  // takes effect on a physical material in r187) and the fill's own colour #4d4f76
  jacketMat.specularIntensity = 0.3;
  // T15p: the jacket is the same navy as the hood and carries a lower fill of its own (0.02 vs
  // the global 0.035): the shade fill lifted the old #2e2c48 to a #4f4075 read against the
  // original's #2c2f6e, and a darker albedo alone changes little under the fill
  jacketMat.userData.fillT = 0.030;
  jacketMat.userData.fillCol = "#4d4f76";
  // T73 PART 3/8: the hood's cloth lives up here too - the collar (below) and the hood roll both
  // wear it; the roll gets its OWN clone of it so the goggle light of PART 6 can drive the roll's
  // emission alone. Both are filled separately by shadeFill at init (a clone carries the fill's
  // userData but not its fillDone).
  const hoodMat = new THREE.MeshPhysicalMaterial({ color: C.hood, roughness: 0.85 });
  hoodMat.side = THREE.DoubleSide;
  hoodMat.specularIntensity = 0.3;
  // T60: jacket, hood and neck tube are one cloth - the same shade fill on all three
  hoodMat.userData.fillT = 0.030;
  hoodMat.userData.fillCol = "#4d4f76";
  const hoodRollMat = hoodMat.clone();
  const pantsMat = mat(C.pants, 0.9);
  // T74 PART 2: the trousers are cut away only INSIDE the jacket - a body-space box discard (the
  // old world clip plane also cut a bent knee that swung outside the jacket). uInvBody is the
  // body's matrixWorld inverted, written by main.js every frame after the rider is placed; a point
  // goes only where it lies inside the jacket's lower box (above the hem, within the sides).
  // trouserInvBody holds the latest inverse so the program, compiled on the first draw, seeds the
  // uniform with it (updateTrouserCut runs in applyShot, before any draw) - no identity first frame
  let trouserInvBody = new THREE.Matrix4();
  pantsMat.onBeforeCompile = shader => {
    shader.uniforms.uInvBody = { value: trouserInvBody.clone() };
    pantsMat.userData.shader = shader;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 uInvBody;\nvarying vec3 vBodyPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n\tvBodyPos = ( uInvBody * modelMatrix * vec4( transformed, 1.0 ) ).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBodyPos;")
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n\tif ( vBodyPos.y > 0.185 && abs( vBodyPos.x ) < 0.150 && abs( vBodyPos.z ) < 0.128 ) discard;");
  };

  // ---- boots (T08, T10b): blue mass, black sole, two silver buckle straps. T10b: the boots are
  // STRAPPED TO THE BOARD - each hangs in its own group on the board at +/-0.12 along the deck,
  // the group origin at the sole bottom sunk 0.005 into the deck (deck top is y 0.049 at the
  // middle); the tool measures the soles against the deck in the board's own space.
  // T15l: a blue shoe, not a ball on a block: rounded toe pointing +z (the side the chest
  // faces), a short shaft at the heel, two light-grey straps with silver buckles across the
  // front and a thick dark lugged sole. ~0.3 of the board's length heel-to-toe, 0.2 high;
  // the group origin stays at the sole bottom so the boots gate (sole on the deck) holds.
  // ---- boots (T50): rebuilt from the outline table. Each boot is bgOuter (exported, hung on the
  // board at s*0.16) whose inner `bs` (0.90 as long, moved 0.026 towards the toe so the leg stands
  // in the shaft) carries three mutually-exclusive variant groups: short (f >= 50), tall (S01/S02,
  // f < 50) and the white toe cap (f455-508). setBootStyle switches per-MESH visible per frame -
  // the gates' box scans read each mesh's own visible flag, not the group's. The table is in the
  // exported group's units, so the inner group's old 0.632 y-scale is gone (BOOT_SCALE unused).
  const boots = {};
  // T74 PART 1: upper and shaft in the measured blue (linear light), fill #3a4170; the dark
  // parts (the sole) #1f2445
  // T77c PART 0: the upper back to the measured base linear (.0110 .0180 .058); the per-shot
  // T74 numbers are RED/GREEN/BLUE factors on THIS material only (main.js applyRiderT74)
  const shortUpMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide });
  shortUpMat.color.setRGB(0.011, 0.018, 0.058);
  shortUpMat.userData.noCut = true;
  shortUpMat.userData.fillT = 0.030;
  shortUpMat.userData.fillCol = "#3a4170";
  const shaftMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide });
  shaftMat.color.set("#1f2445"); // T77c: the shaft keeps its own dark blue, no factors
  shaftMat.userData.noCut = true;
  shaftMat.userData.fillT = 0.030;
  shaftMat.userData.fillCol = "#3a4170";
  const soleDarkMat = mat("#241a1a", 0.9); // T95c: brown-black; x .35 in scenes 13 and 15 (main.js)
  // T95c: the shade fill's cut erased the brown-black albedo (it is darker than the fill) and left
  // the warm fill alone - the sole read as a brown slab; no fill, full albedo
  soleDarkMat.userData.noCut = true;
  soleDarkMat.userData.fillT = 0;
  const soleLineMat = mat("#989ba8", 0.8);
  // T74: the two instep straps are soft pills of #878a9c (the tongue roll and the buckle cubes go)
  const strapMat = mat("#878a9c", 0.55);
  // T74: the white toe band (f418-508) and the white piping of the spin (f346-360)
  const capMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide });
  capMat.color.setRGB(0.300, 0.310, 0.370);
  capMat.userData.noCut = true;
  capMat.userData.fillT = 0.030;
  const pipeMat = mat("#c4bfd6", 0.8);
  pipeMat.userData.noCut = true;
  // tall boot (S01/S02)
  const tallUpMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide });
  tallUpMat.color.set("#171e48");
  tallUpMat.userData.noCut = true;
  tallUpMat.userData.fillT = 0.012;
  tallUpMat.userData.fillCol = "#22306e";
  const tallSoleMat = mat("#2b2928", 0.9);
  const tallStrapMat = mat("#7d7a84", 0.55);
  const bucklePlateMat = mat("#4a3f42", 0.6);
  const buckleFrameMat = mat("#c9c6c6", 0.35);
  // ellipse-between-and-box helper for the tall boot's outline
  const se = v => Math.sign(v) * Math.abs(v) ** 0.8;
  // outward normal of the short boot's cross-section at arc parameter t (numerical)
  const shortN = (h, t) => {
    const e = 0.012;
    const [ax, ay] = shortArc(h, Math.max(0, t - e));
    const [bx, by] = shortArc(h, Math.min(Math.PI, t + e));
    let nx = by - ay, ny = -(bx - ax);
    const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    const [px, py] = shortArc(h, t);
    if (nx * px + ny * (py - 0.03) < 0) { nx = -nx; ny = -ny; }
    return [nx, ny];
  };
  // T95c: one pale OVAL pad over an arc of the short boot's cross-section - an elliptical section
  // (half width .0122 across the boot, .007 proud above the surface, the inner half hidden inside)
  // swept over the arc [tA, tB] of the half circle; the ends round over the first 34 % of the arc
  const padBand = (z0, tA, tB) => {
    const N = 24, rings = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      // T95d: circular plan-cap - the pad keeps its full width until the last 34 % of the arc and
      // rounds off over it (ss01 shrank the section to a point at both ends: lens stubs with a wide
      // gap between the pair, where the reference's flat tabs meet nearly at the top). The TOP end
      // rounds over only 12 % so the two pads of a strap meet with the 4-deg gap reading thin;
      // the free side end keeps the task's 34 %
      const capR = (d, f) => { const m = Math.min(1, d / f); return Math.sqrt(m * (2 - m)); };
      const topIsB = Math.abs(tB - 0.5) < Math.abs(tA - 0.5);
      const uTop = topIsB ? 1 - u : u, uSide = 1 - uTop;
      const taper = Math.min(capR(uSide, 0.34), capR(uTop, 0.06));
      // T95d: the task's arcs .215-.488 / .512-.785 are SHARES of the half circle over the shoe
      // (0 one side, .5 top, 1 the other) so they are multiplied by pi (39-88 and 92-141 deg):
      // each strap becomes two long pads meeting nearly at the top with a 4-deg dark gap
      const t = (tA + (tB - tA) * u) * Math.PI;
      const ring = [];
      for (let j = 0; j < 10; j++) {
        // T95c: the section runs the other way round - with the forward order the pad's faces
        // point IN (the rightside rule measures a negative volume); the points are the same
        const ph = (1 - j / 10) * Math.PI * 2;
        const cz = Math.cos(ph) * 0.0122 * taper;
        const cn = Math.sin(ph) * 0.007 * taper;
        // T95c s435: the shoe's height falls .02 over the pad's .024 of length (rows z .040 .110
        // to z .072 .089), as much as the .007 proud: with one section height at z0 the pad sank
        // into the slope and read as a jagged strip at the toe top. Every ring point now stands
        // on the surface at ITS OWN z (shortHW/shortArc there, normal there), proud by .007
        const z = z0 + cz;
        const [hw2, h2] = shortHW(z);
        const [px, py] = shortArc(h2, t);
        const [nx, ny] = shortN(h2, t);
        ring.push([px * hw2 + nx * cn, py + ny * cn, z]);
      }
      rings.push(ring);
    }
    return tubeRings(rings, strapMat, true);
  };
  // the tall boot's cross-section at height y (hw / hl / zc lerp, bottom 0.030 -> top 0.122)
  const tallCS = y => {
    const t = Math.min(1, Math.max(0, (y - 0.030) / (0.122 - 0.030)));
    return [0.084 + (0.064 - 0.084) * t, 0.1035 + (0.065 - 0.1035) * t, 0.0085 + (-0.015 - 0.0085) * t];
  };

  for (const s of [-1, 1]) {
    const bgOuter = new THREE.Group();
    // T74 PART 1: the boots stand .112 to each side of the board's middle (was .12)
    bgOuter.position.set(s * 0.112, 0.044, 0);
    const bg = new THREE.Group();
    bgOuter.add(bg);
    const bs = new THREE.Group();
    bs.scale.z = 0.9;
    bs.position.z = 0.026;
    bg.add(bs);
    const gShort = new THREE.Group();
    const gTall = new THREE.Group();
    const gCap = new THREE.Group();
    bs.add(gShort, gTall, gCap);

    // ---- short boot (f >= 50): dark-blue upper lofted over the outline table, dark sole with a
    // light line, a real shaft in the same blue with a soft ring round its top, two soft pill
    // straps across the slope. T74: the tongue roll and the buckle cubes are gone
    {
      const rings = SHORT_ROWS.map(([z, hw, h]) => {
        const ring = [];
        for (let j = 0; j < 15; j++) {
          const t = (j / 14) * Math.PI;
          const [px, py] = shortArc(h, t);
          ring.push([px * hw, py, z]);
        }
        return ring;
      });
      gShort.add(tubeRings(rings, shortUpMat));
      gShort.add(soleWall(shortOutline(0), 0, 0.020, 0.030, soleDarkMat, soleLineMat));
      // T74: the shaft and the ring (and the spin's piping) in their own group, scaled in height
      // per frame by main.js (bootShaftK); the group's origin sits at the shaft's bottom (y .046)
      const gShaft = new THREE.Group();
      gShaft.position.set(0, 0.046, 0);
      // T95c: shaft and collar wear the shoe's own blue and cloth, 48 pieces round
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.088, 48), shortUpMat);
      shaft.position.set(0, 0.044, -0.034);
      shaft.rotation.x = -0.06;
      shaft.scale.z = 1.08;
      gShaft.add(shaft);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.013, 12, 48), shortUpMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.088, -0.037);
      gShaft.add(collar);
      // T74: the white piping of the spin - two thin rings round the shaft, f346-360 only
      const pipes = [];
      for (const [pr, py] of [[0.069, 0.119], [0.0712, 0.093]]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(pr, 0.0034, 8, 28), pipeMat);
        ring.rotation.x = Math.PI / 2;
        ring.scale.set(1, 1.08, 1);
        ring.position.set(0, py - 0.046, -0.0355);
        gShaft.add(ring);
        pipes.push(ring);
      }
      gShort.add(gShaft);
      bgOuter.userData.shaft = gShaft;
      bgOuter.userData.pipes = pipes;
      // T95c: two straps at z .052 and .084, each two pale oval pads beside the middle of the
      // shoe (arcs .215-.488 and .512-.785 of the half circle); no buckles
      for (const z0 of [0.052, 0.084]) {
        gShort.add(padBand(z0, 0.215, 0.488));
        gShort.add(padBand(z0, 0.512, 0.785));
      }
    }
    // ---- white toe (T95c item 4): a smooth wall from z .010 round the tip (.1385), a little
    // outside the sole, reaching DOWN to the board; its top is the edge .014 + .046 (z/.136)^1.5,
    // at most .034 high; the wall stands .0035 out at the bottom, .0052 at 35 %, .0056 at 75 %,
    // .0036 at 93 % and .002 inside at the top. Triangles face outward (the sole wall's winding).
    const gPad = new THREE.Group();
    // T95c: the pad rides the SHAFT, not the shoe: at the spec's height .082 the ring sits inside
    // the shoe's loft (measured: only a dot showed at f396); on the shaft it reads as the white
    // cuff at the ankle of the reference, and at shaftK .55 it sinks into the shoe instead of
    // floating in the air
    bgOuter.userData.shaft.add(gPad);
    {
      const rows = SHORT_ROWS;
      const chain = [];
      chain.push([shortHW(0.010)[0], 0.010]);
      for (const [z, hw] of rows) if (z > 0.010) chain.push([hw, z]);
      chain.push([0, 0.1385]);
      for (let i = rows.length - 1; i >= 0; i--) if (rows[i][0] >= 0.010) chain.push([-rows[i][1], rows[i][0]]);
      // the outward plan normal at every chain point (away from the boot's middle)
      const nrm = [];
      for (let i = 0; i < chain.length; i++) {
        const a = chain[Math.max(0, i - 1)], b = chain[Math.min(chain.length - 1, i + 1)];
        let tx = b[0] - a[0], tz = b[1] - a[1];
        const tl = Math.hypot(tx, tz) || 1;
        tx /= tl; tz /= tl;
        let nx = tz, nz = -tx;
        const px = chain[i][0], pz = chain[i][1];
        if (nx * px + nz * (pz - 0.02) < 0) { nx = -nx; nz = -nz; }
        nrm.push([nx, nz]);
      }
      const yTop = z => Math.min(0.034, 0.014 + 0.046 * Math.pow(Math.max(0, z) / 0.136, 1.5));
      const FR = [[0, 0.0035], [0.35, 0.0052], [0.75, 0.0056], [0.93, 0.0036], [1, -0.002]];
      const rings = FR.map(([f, off]) => chain.map(([x, z], i) => [
        x + nrm[i][0] * off, f * yTop(z), z + nrm[i][1] * off,
      ]));
      gCap.add(tubeRings(rings, capMat));
    }
    // ---- the white pad at the ankle (T95c item 5): a piece of a ring (ring radius .0710, tube
    // .0165, 2.1 radians, its middle at the front, round ends), height .082, z -.036, tilted
    // forward by .12; shown with the white toe and also in f393 to f417
    {
      const R = 0.0710, r = 0.0165;
      // T95c: the section tapers to nothing over the first and last quarter of the arc - with full
      // round end balls the arc ends stood out of the shoe's side as white knobs (f507); the taper
      // closes the ends round at render scale like the strap pads do
      const pt = (phi, psi, taper) => {
        const rr = R + r * Math.cos(psi) * taper;
        return [rr * Math.sin(phi), r * Math.sin(psi) * taper, rr * Math.cos(phi)];
      };
      const rings = [];
      const NP = 24, NS = 12;
      for (let i = 0; i <= NP; i++) {
        const u = i / NP;
        const taper = ss01(Math.min(1, Math.min(u, 1 - u) / 0.25));
        const phi = -1.05 + (2.1 * i) / NP;
        const ring = [];
        for (let j = 0; j < NS; j++) ring.push(pt(phi, (j / NS) * Math.PI * 2, Math.max(taper, 0.02)));
        rings.push(ring);
      }
      const arc = tubeRings(rings, capMat);
      const tilt = new THREE.Group();
      tilt.rotation.x = 0.12;
      tilt.add(arc);
      tilt.position.set(0, 0.088, -0.036);
      gPad.add(tilt);
    }
    // ---- tall boot (S01/S02, f < 50): notched dark sole, dark-blue upper, thick padded collar,
    // two pale straps with a square metal buckle each
    {
      const poly = [];
      for (let i = 0; i < 24; i++) {
        const u = (i / 24) * Math.PI * 2;
        poly.push([0.094 * se(Math.cos(u)), 0.0085 + 0.1135 * se(Math.sin(u))]);
      }
      gTall.add(soleWall(poly, 0, 0.033, 0.034, tallSoleMat, tallSoleMat));
      for (let i = 0; i < 22; i++) {
        const u = (i / 22) * Math.PI * 2;
        const x = 0.094 * se(Math.cos(u)), z = 0.0085 + 0.1135 * se(Math.sin(u));
        const lug = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.010, 0.006), tallSoleMat);
        lug.position.set(x, 0.012, z);
        lug.rotation.y = Math.atan2(x, z - 0.0085);
        gTall.add(lug);
      }
      const upRings = [];
      for (let i = 0; i <= 6; i++) {
        const y = 0.030 + (0.122 - 0.030) * i / 6;
        const [hw, hl, zc] = tallCS(y);
        const ring = [];
        for (let j = 0; j <= 16; j++) {
          const u = (j / 16) * Math.PI * 2;
          ring.push([hw * se(Math.cos(u)), y, zc + hl * se(Math.sin(u))]);
        }
        upRings.push(ring);
      }
      gTall.add(tubeRings(upRings, tallUpMat));
      // a rounded foot mass so the sole reads as a boot's sole, not a flat platform under a cone
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), tallUpMat);
      foot.scale.set(1.0, 0.55, 1.12);
      foot.position.set(0, 0.050, 0.006);
      gTall.add(foot);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.0165, 8, 18), tallUpMat);
      collar.rotation.x = Math.PI / 2 + 0.07;
      collar.scale.z = 1.05;
      collar.position.set(0, 0.140, -0.015);
      gTall.add(collar);
      for (const y0 of [0.103, 0.071]) {
        const hh = 0.0115;
        const th0 = (48 - 36) * Math.PI / 180, th1 = (48 + 36) * Math.PI / 180;
        const pos = [], idx = [];
        const N = 10;
        for (let i = 0; i <= N; i++) {
          const th = th0 + (th1 - th0) * i / N;
          for (const yy of [y0 - hh, y0 + hh]) {
            const [hw, hl, zc] = tallCS(yy);
            pos.push(s * (hw + 0.005) * Math.sin(th), yy, zc + (hl + 0.005) * Math.cos(th));
          }
          // T60: swap two corners - the tall boot's straps were wound inside out
          if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a, a + 3, a + 2); }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        gTall.add(new THREE.Mesh(g, tallStrapMat));
        // square buckle at the strap middle, +z facing outward
        const thm = 48 * Math.PI / 180;
        const [hw, hl, zc] = tallCS(y0);
        const px = s * (hw + 0.005) * Math.sin(thm), pz = zc + (hl + 0.005) * Math.cos(thm);
        const bk = new THREE.Group();
        bk.position.set(px, y0, pz);
        bk.rotation.y = s * thm;
        // a square buckle: dark plate, a light metal frame and a single horizontal prong (not a
        // stack of bars, which read as a letter)
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.016, 0.004), bucklePlateMat);
        bk.add(plate);
        for (const [bx, by, bw, bh] of [[0, 0.007, 0.018, 0.003], [0, -0.007, 0.018, 0.003], [0.008, 0, 0.003, 0.016], [-0.008, 0, 0.003, 0.016]]) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.005), buckleFrameMat);
          bar.position.set(bx, by, 0.002);
          bk.add(bar);
        }
        const prong = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.011, 0.005), buckleFrameMat);
        prong.position.set(0, 0, 0.003);
        bk.add(prong);
        gTall.add(bk);
      }
    }

    const collect = g => { const out = []; g.traverse(o => { if (o.isMesh) out.push(o); }); return out; };
    bgOuter.userData.variants = { short: collect(gShort), tall: collect(gTall), cap: collect(gCap), pad: collect(gPad) };
    // the piping rings are part of gShort (hidden with the tall boot) but show on their own window
    bgOuter.userData.variants.pipe = bgOuter.userData.pipes;
    board.add(bgOuter);
    boots[s < 0 ? "bootL" : "bootR"] = bgOuter;
  }

  // ---- legs (T08, T10b): cream puffy trouser with a quilted knee pad, in a group per side whose
  // origin is the hip anchor; applyShot reaches each group from the hip down to its boot, so the
  // legs follow the board however it turns and the body however it leans. T15g1: the trouser is a
  // sliver - the hip sits just above the boot top, inside the jacket
  const legs = {};
  // T60: ONE closed lathe per leg, from inside the boot up to the hip, no second cylinder in it:
  // a smooth curve through the task's (radius, height) table, bottom to top (outward faces), 48
  // rows, 28 around - a fat roll that sits on the boot and a soft fold above it
  // T74 PART 2: the leg's outline from the task's table (radius, height from the hip), a smooth
  // curve through it, 48 rows, 28 around; it runs INTO the boot's shaft (no cuff, no gap)
  const legGeo = new THREE.LatheGeometry(
    smoothCurve([[0.030, -0.392], [0.050, -0.376], [0.0566, -0.360], [0.0570, -0.335], [0.0580, -0.300],
      [0.0600, -0.25], [0.0640, -0.18], [0.0680, -0.10], [0.0680, -0.04], [0.0620, -0.005],
      [0.0450, 0.018], [0.0220, 0.028], [0.0015, 0.030]].map(p => [p[1], p[0]]), 48, -0.392, 0.030)
      .map(([y, r]) => new THREE.Vector2(r, y)), 28);
  for (const s of [-1, 1]) {
    const lg = new THREE.Group();
    // T49: the hips sit 0.072 to each side of the middle (was 0.11) - wider legs stuck out of the
    // jacket from the side
    lg.position.set(s * HIP_X, HIP_Y, 0);
    const leg = new THREE.Mesh(legGeo, pantsMat);
    lg.add(leg);
    // T74 PART 2: a ball closes the leg's lower end inside the boot's shaft; bridgeLegs scales it
    // back (1/sxz, 1/sy, 1/sxz) so it stays round while the leg folds
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.0565, 14, 10), pantsMat);
    ball.position.set(0, -0.392, 0);
    lg.add(ball);
    lg.userData.ball = ball;
    // T50: the quilted knee pad - 0.12 high, five rolls lying across, the trousers' own cloth at
    // 62% of the leg's length below the hip; only in S01/S02 (f < 50), hidden from f50 on.
    // bridgeLegs keeps its height when the leg folds (scale.y = 1/sy); main.js turns it 4 / 24
    // degrees from the leg's front towards -x
    const pad = new THREE.Group();
    const padMat = mat(C.pad, 0.9);
    const padBall = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), padMat);
    padBall.scale.set(0.81, 1.09, 0.5);
    pad.add(padBall);
    for (const ry of [-0.036, -0.018, 0, 0.018, 0.036]) {
      const rib = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, 0.070, 3, 6), mat(C.rib, 0.9));
      rib.rotation.z = Math.PI / 2;
      rib.position.set(0, ry, 0.020);
      pad.add(rib);
    }
    pad.position.set(0, -0.223, 0.048);
    lg.add(pad);
    lg.userData.pad = pad;
    body.add(lg);
    legs[s < 0 ? "legL" : "legR"] = lg;
  }
  // T74 PART 2: under the hem a seat - an ellipsoid that fills the space between the two trouser
  // legs and the jacket; bridgeLegs writes its half sizes from the lean and the legs' mean length;
  // it shares the trousers' cloth, so its top is cut away inside the jacket anyway
  const seat = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), pantsMat);
  seat.position.set(0, 0.186, 0);
  body.add(seat);
  body.userData.seat = seat;
  // T74 PART 2: hand the trouser cloth's discard the body's inverse world matrix each frame
  // (main.js calls this after the rider is placed, the ground trick included)
  body.userData.updateTrouserCut = () => {
    trouserInvBody.copy(body.matrixWorld).invert();
    const sh = pantsMat.userData.shader;
    if (sh) sh.uniforms.uInvBody.value.copy(trouserInvBody);
  };

  // ---- jacket (T08, T15g1): puffy lathe body, hem band, collar, silver zip, drawcords, pocket
  // zips. The original's jacket is a short flared coat: hem right above the boots, collar just
  // under the chin - the whole torso is half as long as it was
  // T50: the jacket is a soft barrel, not a stack of rolls: half width at height y (the task's
  // table), front to back 0.86 of that
  const prof = [
    [0.146, 0.185], [0.155, 0.210], [0.159, 0.260], [0.157, 0.320], [0.151, 0.375],
    [0.137, 0.425], [0.114, 0.462], [0.088, 0.487], [0.060, 0.500],
  ].map(p => new THREE.Vector2(p[0], p[1]));
  // T60: ONE smooth lathe - the same profile points joined by a smooth curve, 131 rows from
  // y .186 to .4995, 72 around, radius + .0010; the four seam rings and the .217 ring go and the
  // radius itself carries the grooves
  const jprof = smoothCurve(prof.map(p => [p.y, p.x]), 131, 0.186, 0.4995).map(([y, r]) => {
    let rr = r + 0.0010;
    // T95b: the four seam rings across the jacket are not in the original - gone; the groove
    // above the hem stays, .0035 deep (was .0050)
    for (const [gy, gd, gw] of [[0.217, 0.0035, 0.0055]]) {
      rr -= gd * Math.exp(-(((y - gy) / gw) ** 2));
    }
    return new THREE.Vector2(rr, y);
  });
  const jacket = new THREE.Mesh(new THREE.LatheGeometry(jprof, 72), jacketMat);
  jacket.scale.set(1.0, 1.0, 0.86);
  body.add(jacket);
  // T60: the hem's roll, 16 x 72 segments
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.1435, 0.017, 16, 72), jacketMat);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.192;
  hem.scale.set(1.0, 0.86, 1.0);
  body.add(hem);
  // T18g: the hem is closed all round - a rounded band closing the lathe's bottom so the trousers
  // cannot burst through the front as a white bag (f126); the two legs come out below it.
  // T73 PART 8: inside the jacket's lower end one sees the dark lining - its own material, no factor
  // T95b: the lining inside the hem is dark blue, not brown (from below one looks into a hole)
  const liningMat = mat("#12142c", 0.95);
  liningMat.userData = { fillT: 0.012 };
  const hemCap = new THREE.Mesh(new THREE.SphereGeometry(0.147, 20, 12), liningMat);
  hemCap.scale.set(1, 0.16, 0.86);
  hemCap.position.y = 0.194;
  body.add(hemCap);
  // T15k: the marker the legs gate measures - an Object3D at the middle of the opening of the
  // jacket's hem, +y up into the jacket (the jacket's own axis)
  const hemMark = new THREE.Object3D();
  hemMark.position.set(0, 0.195, 0);
  body.add(hemMark);
  body.userData.hem = hemMark;
  // T73 PART 8: the collar is the hood's cloth now (it carries the hood's per-shot factor)
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 20), hoodMat);
  collar.rotation.x = Math.PI / 2;
  // T15w2: the collar sat AT the chin - from a high camera its ring (z +-0.107) crossed the
  // lower head box in front of the muzzle (the portrait's indigo cells). It hangs below the chin
  // now, at the neck the jacket lathe closes with
  collar.position.y = 0.45;
  body.add(collar);

  // silver zip: tube following the front surface, plus a pull at the top
  const zipR = y => {
    for (let i = 1; i < prof.length; i++) {
      if (y <= prof[i].y) {
        const t = (y - prof[i - 1].y) / (prof[i].y - prof[i - 1].y);
        return prof[i - 1].x + (prof[i].x - prof[i - 1].x) * t;
      }
    }
    return prof[prof.length - 1].x;
  };
  // T15y: the jacket's furniture, measured in head widths (hw = 0.404 body units, the head box
  // cup to cup): a silver zip from the chin to the hem, 0.03 hw wide, with teeth and a puller
  // 0.09 hw long at its top; two white cords 0.2 hw long beside it with metal ends; two slanted
  // pockets, 0.16 hw long at 40 degrees, each a silver zip with a puller. The old cords and
  // pockets sat at z 0.142, INSIDE the lathe (its surface is at z 0.16-0.17 there) - they never
  // showed; every piece now rides the surface, surf(x, y) below.
  const HW = 0.404;
  // T50: the jacket is slimmer front to back now (0.86), so the furniture rides 0.86 of the radius
  const surf = (x, y) => 0.86 * Math.sqrt(Math.max(0, zipR(y) * zipR(y) - x * x));
  // T18g: the furniture is flat bands lying ON the cloth, 0.003 to 0.006 proud of it along its
  // normal. strip() builds a ribbon of width w following a polyline (x, y) on the lathe surface.
  const furn = new THREE.Group();
  body.add(furn);
  const strip = (pts, w, off, m, zb) => {
    const pos = [], idx = [];
    pts.forEach(([x, y], i) => {
      const [px, py] = pts[Math.max(0, i - 1)], [nx, ny] = pts[Math.min(pts.length - 1, i + 1)];
      let tx = nx - px, ty = ny - py;
      const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      for (const s of [-1, 1]) {
        const qx = x + ty * s * w / 2, qy = y - tx * s * w / 2;
        pos.push(qx, qy, (zb || surf)(qx, qy) + off);
      }
      if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, m);
    furn.add(mesh);
    return mesh;
  };
  const vline = (x, y0, y1, n) => Array.from({ length: n }, (_, i) => [x, y0 + (y1 - y0) * i / (n - 1)]);
  // T95b: the zip is a plain smooth band .0115 wide, #9d8b95, with a line .0022 wide in its
  // middle, #7b6c78, no teeth; it runs on over the roll of the hem to the roll's lower edge - the
  // roll (a torus at y .192, tube .017, z-radius .1234) stands ~.010 proud of the lathe there, so
  // the band's base follows max(surf, roll front)
  const rollZ = y => (y >= 0.175 && y <= 0.209
    ? 0.1234 + 0.0146 * Math.sqrt(Math.max(0, 1 - ((y - 0.192) / 0.017) ** 2)) : -1e9);
  const zipSurf = (x, y) => Math.max(surf(x, y), rollZ(y));
  const zipMat = mat("#9d8b95", 0.8);
  strip(vline(0, 0.175, 0.462, 24), 0.0115, 0.004, zipMat, zipSurf);
  strip(vline(0, 0.175, 0.462, 24), 0.0022, 0.005, mat("#7b6c78", 0.8), zipSurf);
  const pull = new THREE.Group();
  const pullTab = new THREE.Mesh(new THREE.BoxGeometry(0.0185, 0.050, 0.005), mat(C.silver, 0.35));
  pullTab.position.y = -0.025;
  pull.add(pullTab);
  pull.position.set(0, 0.424, surf(0, 0.424) + 0.008);
  furn.add(pull);
  // two cords at x +-0.040, middle y 0.398, 0.052 long, 0.0058 thick, silver ends at y 0.363
  for (const s of [-1, 1]) {
    const cp = Array.from({ length: 6 }, (_, i) => [s * 0.040, 0.372 + (0.052 * i) / 5]);
    strip(cp, 0.0058, 0.0045, mat(C.cord, 0.7));
    const end = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.012, 8), mat(C.silver, 0.35));
    end.position.set(s * 0.040, 0.363, surf(s * 0.040, 0.363) + 0.006);
    furn.add(end);
  }
  // two slanted pocket zips, 0.0125 wide, from (+-0.056, 0.303) to (+-0.104, 0.241), a small
  // puller at the upper end
  for (const s of [-1, 1]) {
    const A = [s * 0.056, 0.303], B = [s * 0.104, 0.241];
    const pts = Array.from({ length: 8 }, (_, i) => [A[0] + (B[0] - A[0]) * i / 7, A[1] + (B[1] - A[1]) * i / 7]);
    // T95b: the pockets are plain lines .0105 wide, #b9b2bd, no puller
    strip(pts, 0.0105, 0.004, mat("#b9b2bd", 0.8));
  }

  // ---- arms (T08): shoulder ball keeps the joint closed when the arm turns; sleeve with two
  // white stripes, cuff and a rounded mitten
  const arms = {};
  // T73 PART 9: the sleeve in the jacket's own cloth (sleeves, mittens, thumbs and wrist rings are
  // the jacket's cloth), shoulders at y .438 and x +-0.120 (.156 less the .036 the side takes, and
  // a further .036 while that mitten is hidden - main.js writes x per frame): radius .060 at the
  // shoulder to .049 at the cuff, two soft folds, two flat pale bands, a wrist ring, the mitten a
  // ball of .052 at .254 below with a thumb of .0215
  const sleeveProf = [
    [0.049, -0.232], [0.051, -0.202], [0.054, -0.172], [0.058, -0.110], [0.061, -0.05], [0.060, 0],
  ].map(p => new THREE.Vector2(p[0], p[1]));
  // T60: the table RISES in y; the old search expected a falling one so it never matched and
  // always returned the last value, hiding the white stripes and the folds inside the sleeve.
  // Search the rising table instead.
  const sleeveR = y => {
    const P = sleeveProf;
    if (y <= P[0].y) return P[0].x;
    if (y >= P[P.length - 1].y) return P[P.length - 1].x;
    for (let i = 1; i < P.length; i++) {
      if (y <= P[i].y) {
        const t = (y - P[i - 1].y) / (P[i].y - P[i - 1].y);
        return P[i - 1].x + (P[i].x - P[i - 1].x) * t;
      }
    }
    return P[P.length - 1].x;
  };
  for (const [name, s] of [["armL", -1], ["armR", 1]]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.120, 0.438, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.066, 28, 20), jacketMat);
    shoulder.position.set(s * -0.01, 0.01, 0);
    arm.add(shoulder);
    // T95b: away with the tubes laid round the sleeve - soft puffed rings lie in the sleeve's own
    // outline between y -.232 and -.104 (96 rows, 48 round): radius plus .0022 w (|sin|^.7 - .5),
    // w fading in over the lower .018 and out over the upper .014
    const srows = [];
    for (let i = 0; i < 96; i++) {
      const y = -0.232 + (0.232 * i) / 95;
      const w = ss01((y + 0.232) / 0.018) * (1 - ss01((y + 0.118) / 0.014));
      const puff = 0.0022 * w * (Math.abs(Math.sin((Math.PI * (y + 0.104)) / 0.0425)) ** 0.7 - 0.5);
      // T95b: taper the cuff end inside the mitten ball (r .052 at -.254, .047 at -.232) so the
      // open tube edge does not read as a ring round the sleeve now the wrist torus is gone
      const r = (sleeveR(y) + puff) * (1 - 0.12 * (1 - ss01((y + 0.232) / 0.017)));
      srows.push(new THREE.Vector2(r, y));
    }
    const sleeve = new THREE.Mesh(new THREE.LatheGeometry(srows, 48), jacketMat);
    arm.add(sleeve);
    const bandMat = mat(C.band, 0.8);
    // T74 (Claude): the stripes 28 sides like the sleeve - at 12 the band's flat sides lay under
    // the cloth (the 12-gon's inscribed radius is .966 r, inside the sleeve) and showed as rows of
    // small triangles instead of two clean closed lines
    for (const by of [-0.072, -0.0955]) {
      const r = sleeveR(by) + 0.0012;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.0125, 48, 1, true), bandMat);
      band.position.y = by;
      arm.add(band);
    }
    // T74 (Claude): the mitten 28 x 20 and the thumb 12 x 9 - the 12 x 10 and 8 x 6 spheres read
    // angular at close range
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.052, 28, 20), jacketMat);
    mitten.position.y = -0.254;
    arm.add(mitten);
    // T15m: the hands gate projects body.userData.hands - the two mittens, first the one on the
    // body's -x side (armL); the mesh origin IS the mitten's centre
    arm.userData.mitten = mitten;
    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.0215, 12, 9), jacketMat);
    thumb.position.set(s * 0.038, -0.242, 0.024);
    arm.add(thumb);
    arm.rotation.z = s * 0.16; // arms hang close to the body, as in the clip
    body.add(arm);
    arms[name] = arm;
  }
  // T15m: the two mittens the hands gate measures, first the one on the body's -x side
  body.userData.hands = [arms.armL.userData.mitten, arms.armR.userData.mitten];

  // T91b: the new jacket and arms of frames 0 to 49 (body2.js): two colour variants each (scene 1
  // light from the left, scene 2), hidden until applyShot switches them on; they hang under the
  // shear like the old jacket and arms. The arms carry their shoulder shift and the .145 reach the
  // aim works with (userData.reach), and the mitten of each variant for the hands pointer.
  const jacket2 = [makeJacket2(true), makeJacket2(false)];
  for (const g of jacket2) { g.visible = false; body.add(g); }
  const arms2 = {};
  for (const [name, s] of [["armL", -1], ["armR", 1]]) {
    const shift = ARM.shoulderShift[s < 0 ? "left" : "right"];
    const g = new THREE.Group();
    g.position.set(s * 0.120 + shift[0], 0.438 + shift[1], 0);
    const v1 = makeArm2(true), v2 = makeArm2(false);
    v1.visible = false; v2.visible = false;
    g.add(v1, v2);
    g.userData = { s1: v1, s2: v2, shift, reach: ARM.reach };
    body.add(g);
    arms2[name] = g;
  }
  const jacketOld = [jacket, hem, hemCap, furn, collar];

  // T91c: the new trousers and boots of frames 0 to 49 (body2.js): one tube leg per side with its
  // knee pad and one lofted boot per side, two colour variants each (scene 1 / scene 2), hidden
  // until applyShot switches them on. The legs hang in the body at the hem's height and are aimed
  // from boot to hem every frame (placeLegs2); the boots hang on the board at the old boots' place
  // so the boots gate reads them. body.userData.legs names both generations from the start (the
  // tool reads it once at the beginning).
  const legs2 = {};
  for (const [name, s, side] of [["L", -1, "left"], ["R", 1, "right"]]) {
    const holder = new THREE.Group();
    const v1 = makeLeg2(side, true), v2 = makeLeg2(side, false);
    v1.visible = false; v2.visible = false;
    holder.add(v1, v2);
    holder.visible = false;
    holder.userData = { v1, v2 };
    body.add(holder);
    legs2[name] = holder;
  }
  const boots2 = {};
  for (const [name, s, side] of [["bootL", -1, "left"], ["bootR", 1, "right"]]) {
    const holder = new THREE.Group();
    holder.position.set(s * 0.112, 0.044, 0);
    const v1 = makeBoot2(true, side), v2 = makeBoot2(false, side);
    v1.visible = false; v2.visible = false;
    holder.add(v1, v2);
    holder.visible = false;
    holder.userData = { v1, v2 };
    board.add(holder);
    boots2[name] = holder;
  }
  // T95c: the trousers of frames 50 to 525 - one puffy tube per side whose outline goes by the
  // TRUE distance from its lower end, rebuilt every frame by bridgeLegs3 (body2's legs2 stay for
  // the close-ups), plus the round ball that closes the leg inside the boot's collar
  const legs3 = {};
  for (const [name, s] of [["L", -1], ["R", 1]]) {
    const holder = new THREE.Group();
    holder.visible = false;
    const R = 44, M = 48;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(R * M * 3), 3));
    const idx = [];
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < M; j++) {
      const j2 = (j + 1) % M;
      const a = i * M + j, b = i * M + j2, c = (i + 1) * M + j, d = (i + 1) * M + j2;
      idx.push(a, b, c, b, d, c);
    }
    g.setIndex(idx);
    const tube = new THREE.Mesh(g, pantsMat);
    // the positions are rewritten every frame: keep a wide bounding sphere so culling never
    // drops the leg between seeks
    tube.frustumCulled = false;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.0575, 36, 24), pantsMat);
    holder.add(tube, ball);
    holder.userData = { tube, ball, R, M };
    body.add(holder);
    legs3[name] = holder;
  }
  // T91c: the seat under the hem in the new trousers' cloth, mirroring the old seat every frame
  // the seat's cloth wears the paint shader, which reads the baked aMul/aMask: a raw sphere would
  // read them as 0 and render black (the band under the hem at f36)
  const seatGeo = (() => {
    const sg = new THREE.SphereGeometry(1, 18, 12);
    const n = sg.attributes.position.count;
    const bg = bakedGeo(Array.from(sg.attributes.position.array), Array.from(sg.index.array), flatMul(n), flatMask(n));
    sg.dispose();
    return bg;
  })();
  const seat2 = [trouserPaint(true, { side: THREE.DoubleSide }), trouserPaint(false, { side: THREE.DoubleSide })]
    .map(m => { const s = new THREE.Mesh(seatGeo, m); s.visible = false; body.add(s); return s; });

  // T15y: everything in the body except the head and the legs goes into one group that scales
  // about the hips, so a crouch can shorten the jacket along its own axis (unifyRider writes its
  // scale, down to x0.74 and up to 3% wider) while the head, the hood and the legs keep their
  // size. The neck mark sits at the middle of the collar inside it (the neck gate reads it).
  const torso = new THREE.Group();
  torso.position.y = HIP_Y;
  body.add(torso);
  // T73 PART 10: the jacket shear - a group inside the torso whose matrix is a shear along the
  // body's +z by (height above y .195) x lean, composed per frame in unifyRider (lean from the
  // chest angle); the head hangs on the body and never shears. The hem's roll and the lining cap
  // sit at the shear's anchor (y .195) and stay on the body; the hem mark is the legs gate's.
  const shear = new THREE.Group();
  shear.matrixAutoUpdate = false;
  torso.add(shear);
  for (const part of [jacket, hem, collar, furn, arms.armL, arms.armR, ...jacket2, arms2.armL, arms2.armR]) {
    part.position.y -= HIP_Y;
    shear.add(part);
  }
  torso.userData.shear = shear;
  const neckMark = new THREE.Object3D();
  neckMark.position.set(0, 0.45 - HIP_Y, 0);
  torso.add(neckMark);
  body.userData.neck = neckMark;
  // T15y: the two trouser legs the feet gate measures - T91c: the new legs beside the old ones
  // from the start (the tool reads this list once at the beginning)
  body.userData.legs = [legs.legL, legs.legR, legs2.L, legs2.R, legs3.L, legs3.R];

  // T27: the neck - a closed tube of the jacket's cloth between hood and shoulders, its points
  // set anew in every frame (unifyRider writes them in body space): the upper ring on the hood
  // ball (radius 0.175 around 0, 0.005, -0.03 in the head's own space) at y = -0.085 - 0.06 cos(a),
  // a = 0 in front, low under the chin and high at the nape; the lower ring on the jacket at y
  // 0.372 (torso-local 0.147, moved and scaled with it) with radius 0.180 across and 0.166 from
  // front to back; between them 8 rows of 32 points on a smooth curve that leaves the hood
  // downwards and meets the shoulders downwards and a little outwards. Both rings start at the
  // front of the jacket, or the tube twists. Two-sided, normals computed anew every frame.
  const NECK_ROWS = 10, NECK_SEGS = 32;
  const neckGeo = new THREE.BufferGeometry();
  neckGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NECK_ROWS * NECK_SEGS * 3), 3));
  {
    const idx = [];
    for (let r = 0; r < NECK_ROWS - 1; r++) for (let c = 0; c < NECK_SEGS; c++) {
      const c2 = (c + 1) % NECK_SEGS, a = r * NECK_SEGS + c, b = r * NECK_SEGS + c2;
      idx.push(a, b, a + NECK_SEGS, b, b + NECK_SEGS, a + NECK_SEGS);
    }
    neckGeo.setIndex(idx);
  }
  // T73 PART 4: the crease lies in the shade - vertex colours by row, flap to shoulder
  {
    const ROWC = [0.42, 0.42, 0.50, 0.62, 0.75, 0.87, 0.95, 1, 1, 1];
    const col = new Float32Array(NECK_ROWS * NECK_SEGS * 3);
    for (let r = 0; r < NECK_ROWS; r++) for (let c = 0; c < NECK_SEGS; c++) {
      const v = ROWC[r], o = (r * NECK_SEGS + c) * 3;
      col[o] = v; col[o + 1] = v; col[o + 2] = v;
    }
    neckGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  }
  // T73 PART 8: the neck tube is the DARK cloth (#171948), not the jacket's tone
  const neckMat = new THREE.MeshPhysicalMaterial({ color: "#171948", roughness: 0.85, side: THREE.DoubleSide });
  // T73 PART 4: the crease reads in the vertex colours
  neckMat.vertexColors = true;
  // T73 PART 8: the neck cloth takes the jacket's tone, reflections .3 and the fill's colour
  neckMat.specularIntensity = 0.3;
  // T60: one cloth with the jacket and the hood
  neckMat.userData.fillT = 0.030;
  neckMat.userData.fillCol = "#4d4f76";
  const neckTube = new THREE.Mesh(neckGeo, neckMat);
  neckTube.frustumCulled = false;
  body.add(neckTube);
  body.userData.neckTube = neckTube;
  // T91b: in frames 0 to 49 the neck wears the new jacket's colour - the same tube geometry under
  // two painted meshes (the paint shader reads aMul/aMask, which the tube now carries as flat
  // ones); the old dark tube stays for frame 50 on. applyShot flips the three flags together.
  {
    const nV = NECK_ROWS * NECK_SEGS;
    neckGeo.setAttribute("aMul", new THREE.BufferAttribute(new Float32Array(nV * 3).fill(1), 3));
    neckGeo.setAttribute("aMask", new THREE.BufferAttribute(new Float32Array(nV).fill(1), 1));
  }
  const neckTube2 = [jacketPaint(true, { side: THREE.DoubleSide }), jacketPaint(false, { side: THREE.DoubleSide })]
    .map(m => {
      const t = new THREE.Mesh(neckGeo, m);
      t.frustumCulled = false;
      t.visible = false;
      body.add(t);
      return t;
    });
  body.userData.neckTube2 = neckTube2;
  body.userData.jacket2 = jacket2;
  body.userData.arms2 = arms2;
  body.userData.jacketOld = jacketOld;
  body.userData.handsOld = body.userData.hands;

  // ---- head (T45): the reference head rebuilt from the task's table (plan of session 283): the
  // hood ball with its thick variable-radius hem, the cloth band bulging back to the ball and a
  // thin crown seam; the egg face with the brow shade in the hood's shadow and the visor's shadow
  // line; the pear muzzle with the pressed T carried in its colour map (which doubles as the
  // emissive map, so the T stays dark in shade); the one bent clear visor shell with its strap,
  // thin rim and the little spark; the dash eyes and the happy arches of the closing frames; the
  // dish ears and three-finger tuft; the thick headphone shells with their discs and rings.
  // Everything lives in `headIn`, lifted at init so the middle of the head's local box stays where
  // the placement pins it (HEAD_LIFT, read by updateNeckTube).
  const head = new THREE.Group();
  head.position.y = HEAD_Y;
  body.add(head);
  // T15b: the head's rotation order is YXZ so the channels read turn (y), nod (x), tilt (z)
  head.rotation.order = "YXZ";
  const headIn = new THREE.Group();
  head.add(headIn);

  const BALL_R = 0.175;
  const ballC = new THREE.Vector3(0, 0.005, -0.03);

  // the hood ball (scale 1, so updateNeckTube's ring math on the ball stays exact)
  // T61: the roll 120 x 18 segments and the ball 48 x 36, so the cloth reads smooth
  const hood = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 48, 36), hoodMat);
  hood.position.copy(ballC);
  // T73 PART 3: everything of the hood behind z -.005 is stretched backwards by 1.22 (head-local
  // z, `off` the mesh's z in head space - the ball sits at ballC), so from the side it is a round
  // ball; the normals are new after the stretch. The roll and the face stay in front of the plane.
  const stretchBack = (geo, off) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i) + off;
      if (z < -0.005) p.setZ(i, -0.005 + (z + 0.005) * 1.22 - off);
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  };
  stretchBack(hood.geometry, ballC.z);
  headIn.add(hood);

  // the hem: the hood opening's thick edge - a tube whose radius follows the task's table,
  // closed through the right half and the mirrored left half. T73 PART 3: the first four points
  // (the forehead) come down and forward - the forehead shows less
  const HEM = [
    [0, 0.137, 0.099, 0.0180], [0.058, 0.128, 0.097, 0.0180], [0.107, 0.098, 0.088, 0.0175],
    [0.143, 0.047, 0.078, 0.0170], [0.1605, -0.010, 0.074, 0.0155], [0.156, -0.075, 0.079, 0.0145],
    [0.130, -0.126, 0.086, 0.0130], [0.078, -0.163, 0.096, 0.0125], [0.030, -0.185, 0.101, 0.0120],
    [0, -0.198, 0.103, 0.0120],
  ];
  const hemPts = HEM.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  for (let i = HEM.length - 2; i >= 1; i--) hemPts.push(new THREE.Vector3(-HEM[i][0], HEM[i][1], HEM[i][2]));
  const hemR = HEM.map(p => p[3]).concat(HEM.slice(1, -1).reverse().map(p => p[3]));
  const hemCurve = new THREE.CatmullRomCurve3(hemPts, true, "centripetal");
  // a tube whose radius varies along the curve: rings of `ring` points in the plane normal to the
  // tangent, the outward direction = the point minus the curve's centroid
  const varTube = (curve, radii, segs, ring) => {
    const pos = [], nor = [], idx = [];
    const P = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
    const cen = new THREE.Vector3();
    for (let i = 0; i < segs; i++) cen.add(curve.getPoint(i / segs));
    cen.multiplyScalar(1 / segs);
    for (let i = 0; i < segs; i++) {
      const u = i / segs;
      curve.getPoint(u, P);
      curve.getTangent(u, T);
      N.copy(P).sub(cen).normalize();
      B.copy(T).cross(N).normalize();
      const f = u * radii.length, k = Math.floor(f) % radii.length, fr = f - Math.floor(f);
      const r = radii[k] * (1 - fr) + radii[(k + 1) % radii.length] * fr;
      for (let j = 0; j < ring; j++) {
        const a = (j / ring) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const nx = N.x * ca + B.x * sa, ny = N.y * ca + B.y * sa, nz = N.z * ca + B.z * sa;
        pos.push(P.x + nx * r, P.y + ny * r, P.z + nz * r);
        nor.push(nx, ny, nz);
      }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < ring; j++) {
      const j2 = (j + 1) % ring, a = i * ring + j, b = i * ring + j2;
      const c = ((i + 1) % segs) * ring + j, d = ((i + 1) % segs) * ring + j2;
      // T61: the roll's triangles were wound against their outward normals (rightside named it:
      // dark on top, light below); swap two corners, the normals stay outwards
      idx.push(a, b, c, b, d, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    return g;
  };
  // T73 PART 3: the roll wears its OWN material (a clone of the hood's cloth, fill userData and
  // all) so PART 6's goggle light can drive the roll's emission alone
  headIn.add(new THREE.Mesh(varTube(hemCurve, hemR, 120, 18), hoodRollMat));

  // the cloth: a three-row ribbon from the hem back to the ball. T61: over crown and sides the two
  // ends nearly met (3.5 mm) and the ribbon read as a thin line, so the rear end lies on the ball up
  // to .28 rad farther back - by .28 x (1.35 - d/R)/.35 between 0 and .28, d the way from the roll to
  // the ball's middle - and the middle row bulges .12 of the span between the ends, never .012.
  // Its triangles were wound against their normals like the roll's: swapped as well.
  {
    const S = 64, pos = [], nor = [], idx = [];
    const H = new THREE.Vector3(), dir = new THREE.Vector3(), Bp = new THREE.Vector3(), M = new THREE.Vector3();
    const back = new THREE.Vector3(0, 0, -1), bl = new THREE.Vector3(), dir2 = new THREE.Vector3();
    const rows = [[], [], []];
    for (let i = 0; i < S; i++) {
      hemCurve.getPoint(i / S, H);
      const d = H.distanceTo(ballC);
      dir.copy(H).sub(ballC).normalize();
      const th = Math.min(0.28, Math.max(0, 0.28 * (1.35 - d / BALL_R) / 0.35));
      // turn dir towards the back of the head (-z) by th, in the plane of dir and -z
      bl.copy(back).addScaledVector(dir, -back.dot(dir));
      if (bl.lengthSq() < 1e-9) bl.set(0, 0, -1); else bl.normalize();
      dir2.copy(dir).multiplyScalar(Math.cos(th)).addScaledVector(bl, Math.sin(th)).normalize();
      Bp.copy(ballC).addScaledVector(dir2, BALL_R);
      M.copy(H).lerp(Bp, 0.5).addScaledVector(dir, Math.min(0.012, 0.12 * H.distanceTo(Bp)));
      rows[0].push([H.x, H.y, H.z]); rows[1].push([M.x, M.y, M.z]); rows[2].push([Bp.x, Bp.y, Bp.z]);
    }
    for (let r = 0; r < 3; r++) for (let i = 0; i < S; i++) {
      const [x, y, z] = rows[r][i];
      pos.push(x, y, z);
      const dx = x - ballC.x, dy = y - ballC.y, dz = z - ballC.z, dl = Math.hypot(dx, dy, dz) || 1;
      nor.push(dx / dl, dy / dl, dz / dl);
    }
    for (let r = 0; r < 2; r++) for (let i = 0; i < S; i++) {
      const j = (i + 1) % S, a = r * S + i, b = r * S + j, c = (r + 1) * S + i, d = (r + 1) * S + j;
      idx.push(a, b, c, b, d, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    stretchBack(g, 0); // T73 PART 3: the ribbon's back half follows the stretched ball
    headIn.add(new THREE.Mesh(g, hoodMat));
  }

  // the seam: a thin tube over the crown, a meridian arc in the x=0 plane from the front-top over
  // the top to the back-top, 0.001 proud of the ball
  {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const a = (30 + 120 * i / 16) * Math.PI / 180;
      pts.push(new THREE.Vector3(0, ballC.y + Math.sin(a) * (BALL_R + 0.001), ballC.z + Math.cos(a) * (BALL_R + 0.001)));
    }
    const seamGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0022, 6, false);
    stretchBack(seamGeo, 0); // T73 PART 3: the seam's back half follows the stretched ball
    headIn.add(new THREE.Mesh(seamGeo, hoodMat));
  }

  // T45: the rounded-box SDF of the T's two strokes, in head-local coords; sm = smoothstep
  const rbox = (px, py, cx, cy, hx, hy) => {
    const dx = Math.abs(px) - hx, dy = Math.abs(py - cy) - hy;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0);
  };
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // the face: an egg at (0, -0.005, 0.055), half width 0.1485 and 10% wider halfway down, 0.150
  // up, 0.180 down, 0.1275 deep. The brow lies in the hood's shade (from y 0.015 to 0.12 the
  // colour goes to red x0.20, green x0.35, blue x1.06); a soft dark line 0.011 wide, 42% darker,
  // follows the visor's lower edge 0.013 below it. Both live in vertex colours, front only.
  const faceGeo = new THREE.SphereGeometry(1, 40, 32);
  {
    const p = faceGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const sx = p.getX(i), sy = p.getY(i), sz = p.getZ(i);
      p.setXYZ(i, sx * 0.1485 * (1 + 0.10 * (1 - sy * sy)), sy >= 0 ? 0.150 * sy : 0.180 * sy, sz * 0.1275);
    }
    // T61: behind the opening the face drew in wider than the hood and a strip of brown skin showed
    // behind the roll in the S02 close-up: for every point of the egg take the roll's z at the same
    // angle round the opening and, from there backwards over .03, let x and y shrink by up to 16%
    const RZ = [];
    for (let i = 0; i < 256; i++) {
      const q = hemCurve.getPoint(i / 256);
      RZ.push([Math.atan2(q.y + 0.02, q.x), q.z]);
    }
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i) + 0.055;
      const a = Math.atan2(y + 0.015, x);
      let best = 1e9, rz = 0.08;
      for (const [ba, bz] of RZ) {
        let dd = a - ba; dd -= 2 * Math.PI * Math.round(dd / (2 * Math.PI));
        if (Math.abs(dd) < best) { best = Math.abs(dd); rz = bz; }
      }
      const t = Math.min(1, Math.max(0, (rz - z) / 0.03));
      const f = 1 - 0.16 * (t * t * (3 - 2 * t));
      p.setX(i, x * f); p.setY(i, y * f);
    }
    const col = new Float32Array(p.count * 3);
    const wbArr = new Float32Array(p.count), wsArr = new Float32Array(p.count);
    // T73 PART 5/6: the painted visor line follows the NEW lower outline (VLO) reversed
    const VSH = [[0.151, 0.046], [0.146, 0.012], [0.126, -0.012], [0.097, -0.018], [0.065, -0.003], [0.033, 0.020], [0, 0.029]];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      let wb = 0, ws = 0;
      if (z > 0.02) {
        const hy = y - 0.005; // head-local y
        wb = sm(-0.02, 0.08, hy);
        // distance in (x, y) to the visor's lower edge shifted 0.013 down, mirrored by |x|
        let best = 1e9;
        for (let s = 1; s < VSH.length; s++) {
          const ax = VSH[s - 1][0], ay = VSH[s - 1][1] - 0.013, bx = VSH[s][0], by = VSH[s][1] - 0.013;
          const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
          const tt = Math.min(1, Math.max(0, L ? ((x - ax) * dx + (y - ay) * dy) / L : 0));
          best = Math.min(best, Math.hypot(x - (ax + dx * tt), y - (ay + dy * tt)));
        }
        ws = 1 - sm(0.003, 0.010, best);
      }
      wbArr[i] = wb; wsArr[i] = ws;
      // T73 PART 5: the brow shade is no longer always full - main.js rewrites the colour per
      // frame from these masks and the brow table; the initial value is strength 1
      const cr = (1 - 0.86 * wb) * (1 - 0.42 * ws), cg = (1 - 0.89 * wb) * (1 - 0.42 * ws), cb = (1 - 0.82 * wb) * (1 - 0.42 * ws);
      col[i * 3] = cr; col[i * 3 + 1] = cg; col[i * 3 + 2] = cb;
    }
    faceGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    faceGeo.userData = { wb: wbArr, ws: wsArr };
  }
  const faceMat = mat(C.face, 0.9);
  faceMat.vertexColors = true;
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.position.set(0, -0.005, 0.055);
  // T73 PART 5: face and muzzle receive no cast shadows (main.js's init shadow loop honours this)
  face.userData.noRecv = true;
  headIn.add(face);

  // the muzzle: a pear at (0, -0.08, 0.15), half width .071 x (1 - .16 s + .10 (1 - s x s)) (T61),
  // 0.112 up, 0.083 down, 0.057 deep. The T is pressed in with soft edges (vertices pushed 0.005 in)
  // and carried in the colour map - floor x .82 .78 .80, edge .0035 wide x .70 .66 .70 over the
  // base #3d282b -
  // which doubles as the emissive map so the T stays dark in shade; the rim fades to the face
  // (x1.5 1.75 1.7). noCut + fillT 0.036 + fillCol #744a50 keep it from turning grey or black.
  const muzGeo = new THREE.SphereGeometry(1, 64, 48);
  {
    const p = muzGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const sx = p.getX(i), sy = p.getY(i), sz = p.getZ(i);
      // T61: the muzzle is a pear, slim at the top: with s from -1 below to 1 above its half
      // width is .071 x (1 - .16 s + .10 (1 - s x s)), .112 high upwards so that it reaches under
      // the goggles, .083 downwards
      p.setXYZ(i, sx * 0.071 * (1 - 0.16 * sy + 0.10 * (1 - sy * sy)), sy >= 0 ? 0.112 * sy : 0.083 * sy, sz * 0.057);
    }
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      // T73 PART 5: the T thinner - bar half sizes .0265 x .0060 at y -.034, stem .0052 x .038
      // middle -.072; the relief frame offset follows the muzzle's new place (-.074)
      const d = Math.min(rbox(x, y - 0.074, 0, -0.034, 0.0265, 0.0060), rbox(x, y - 0.074, 0, -0.072, 0.0052, 0.038));
      let gw = 1 - Math.min(1, Math.max(0, d / 0.008));
      gw = gw * gw * (3 - 2 * gw);
      if (gw > 0) {
        const rl = Math.hypot(x, y, z) || 1, push = 0.002 * gw;
        p.setXYZ(i, x - (x / rl) * push, y - (y / rl) * push, z - (z / rl) * push);
      }
      // the rim fades into the face over the last 30% of .080
      const w = sm(0.7, 1.0, Math.hypot(x, y) / 0.080);
      col[i * 3] = 1 + 0.25 * w; col[i * 3 + 1] = 1 + 0.4 * w; col[i * 3 + 2] = 1 + 0.35 * w;
    }
    muzGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    muzGeo.computeVertexNormals();
  }
  // the T's factors act on the sRGB bytes: the original's rendered groove is ~0.72 of the muzzle
  // in the picture, not in linear light. The emissive map is a SEPARATE white-based picture of
  // the T: with the dark albedo as emissiveMap the shade fill (emissive * emissiveMap) multiplied
  // down to nothing and the muzzle's shaded side rendered black (session 284 probe)
  const MZ = [0x46, 0x2a, 0x29];
  const muzCanvas = (base) => {
    const W = 512, H = 384;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    const img = g.createImageData(W, H);
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const th = (py / H) * Math.PI, ph = (px / W) * 2 * Math.PI;
      const sx = -Math.cos(ph) * Math.sin(th), sy = Math.cos(th);
      const hx = sx * 0.071 * (1 - 0.16 * sy + 0.10 * (1 - sy * sy));
      const hy = (sy >= 0 ? 0.112 : 0.083) * sy - 0.074;
      // the same sizes in the relief and in the painted picture; inside x .90 .87 .88, edge .0028
      // wide x .70 .66 .70
      const d = Math.min(rbox(hx, hy, 0, -0.034, 0.0265, 0.0060), rbox(hx, hy, 0, -0.072, 0.0052, 0.038));
      const f = d < 0 ? [0.90, 0.87, 0.88] : d < 0.0028 ? [0.70, 0.66, 0.70] : null;
      const o = (py * W + px) * 4;
      for (let k = 0; k < 3; k++) img.data[o + k] = Math.round(base[k] * (f ? f[k] : 1));
      img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const muzTex = muzCanvas(MZ);
  const muzEmTex = muzCanvas([255, 255, 255]);
  const muzzleMat = new THREE.MeshStandardMaterial({ color: "#ffffff", map: muzTex, emissiveMap: muzEmTex, roughness: 0.9 });
  muzzleMat.vertexColors = true;
  muzzleMat.userData = { noCut: true, fillT: 0.036, fillCol: "#744a50" };
  const muzzle = new THREE.Mesh(muzGeo, muzzleMat);
  muzzle.position.set(0, -0.074, 0.15);
  muzzle.userData.noRecv = true;
  headIn.add(muzzle);

  // the goggles (T45): one bent clear shell over the outline, z = 0.2 sqrt(1 - (x/0.205)^2) +
  // 0.004; the tint runs from #6e5f85 at 26% in the middle to #8a839d at 50% at the ends, carried
  // in a per-vertex colour with alpha (the material colour stays white so the glow lerp in
  // main.js only tints). A strap of the same stuff runs from each end to the headphone cup; the
  // rim is one thin pale line; a small white spark stands at the upper left end until f134.
  const VZ = x => 0.2 * Math.sqrt(Math.max(0, 1 - (x / 0.185) ** 2)) + 0.004;
  // T73 PART 6: the outline wraps round the face, its ends on the temples
  const VUP = [[0, 0.071], [0.042, 0.076], [0.088, 0.092], [0.115, 0.095], [0.139, 0.080], [0.151, 0.046]];
  const VLO = [[0, 0.029], [0.033, 0.020], [0.065, -0.003], [0.097, -0.018], [0.126, -0.012], [0.146, 0.012], [0.151, 0.046]];
  const goggleMat = new THREE.MeshBasicMaterial({
    color: "#ffffff", vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  // T14: the rim carries a cyan emissive that the glow track in main.js drives (smooth between
  // the keys); the ring of the headphones always glows a little and follows the same gate
  const goggleRimMat = new THREE.MeshStandardMaterial({
    color: "#cdbfd2", roughness: 0.45, transparent: true, opacity: 0.80,
    emissive: new THREE.Color(C.cyan), emissiveIntensity: 0,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: "#bfeef2", roughness: 0.3, emissive: new THREE.Color(C.cyan), emissiveIntensity: 0.25,
  });
  {
    const yAt = (row, x) => {
      for (let i = 1; i < row.length; i++) {
        if (x <= row[i][0] || i === row.length - 1) {
          const [ax, ay] = row[i - 1], [bx, by] = row[i];
          const t = bx === ax ? 0 : Math.min(1, Math.max(0, (x - ax) / (bx - ax)));
          return ay + (by - ay) * t;
        }
      }
      return row[0][1];
    };
    const set = new Set();
    for (const [x] of VUP) { set.add(x); set.add(-x); }
    for (const [x] of VLO) { set.add(x); set.add(-x); }
    const XS = [...set].sort((a, b) => a - b);
    // the tint hues of the task, but the alpha much lower: the original's lens is nearly clear,
    // a faint veil that thickens to the ends. T73 PART 6: #9095b2 middle to #9a9cbc outside,
    // alpha .105 + .18 x (x/.151)
    const cA = new THREE.Color("#9095b2"), cB = new THREE.Color("#9a9cbc");
    const pos = [], col = [], idx = [];
    const R = 3; // rows: lower edge, middle, upper edge
    for (let i = 0; i < XS.length; i++) {
      const x = XS[i], ax = Math.abs(x);
      const yl = yAt(VLO, ax), yu = yAt(VUP, ax), z = VZ(x);
      const t = ax / 0.151;
      for (let r = 0; r < R; r++) {
        const y = r === 0 ? yl : r === 1 ? (yl + yu) / 2 : yu;
        pos.push(x, y, z);
        col.push(cA.r + (cB.r - cA.r) * t, cA.g + (cB.g - cA.g) * t, cA.b + (cB.b - cA.b) * t, 0.105 + 0.18 * t);
      }
    }
    for (let i = 0; i < XS.length - 1; i++) for (let r = 0; r < R - 1; r++) {
      const a = i * R + r, b = i * R + r + 1, c = (i + 1) * R + r, d = (i + 1) * R + r + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    headIn.add(new THREE.Mesh(g, goggleMat));
  }
  // the rim: one thin pale line along the closed outline, 0.001 in front of the shell
  let goggleGlowMat = null;
  let gRimHolder = null; // T95a: the old rim mesh, hidden from f50 on (headNew's thinner rim takes over)
  {
    const right = VUP.concat(VLO.slice().reverse().slice(1));
    const outline = right.concat(right.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
    const rimPts = outline.map(([x, y]) => new THREE.Vector3(x, y, VZ(x) + 0.001));
    const gRim = new THREE.Mesh(
      // T61: the rim's radius, T73 PART 6: .0018, 160 segments
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true, "centripetal"), 160, 0.0018, 8, true),
      goggleRimMat);
    headIn.add(gRim);
    gRimHolder = gRim;
    head.userData.goggles = gRim;
    // T73 PART 6: a SECOND additive tube .0034 round the same outline, its own mesh under headIn
    // (NOT a child of the rim - the GOGGLES probe traverses userData.goggles), additive, no depth
    // writing, no shade fill; only its material is kept (userData + returned), main.js drives it
    goggleGlowMat = new THREE.MeshBasicMaterial({
      color: "#000000", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
    });
    goggleGlowMat.userData.nofill = true;
    const gGlow = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true, "centripetal"), 160, 0.0034, 8, true),
      goggleGlowMat);
    headIn.add(gGlow);
  }
  // the straps: ribbons 0.06 high from each outline end to the headphone cup
  const visorStrapMat = new THREE.MeshBasicMaterial({
    color: "#8a839d", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide,
  });
  for (const s of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.145, 0.042, 0.112),
      new THREE.Vector3(s * 0.170, 0.028, 0.065),
      new THREE.Vector3(s * 0.178, 0.024, 0.020),
    ]);
    const pos = [], idx = [];
    const N = 10;
    for (let i = 0; i <= N; i++) {
      const p = curve.getPoint(i / N);
      pos.push(p.x, p.y + 0.02, p.z, p.x, p.y - 0.02, p.z);
    }
    for (let i = 0; i < N; i++) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    headIn.add(new THREE.Mesh(g, visorStrapMat));
  }
  // the spark: a small white plane at the upper left end of the rim, only f49-f134
  const spark = new THREE.Mesh(new THREE.PlaneGeometry(0.005, 0.0066), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
  spark.position.set(-0.128, 0.071, VZ(-0.128) + 0.006);
  spark.visible = false;
  headIn.add(spark);
  head.userData.spark = spark;

  // T45: the eyes - dark dashes, outer ends 11 degrees higher; from f502 to f525 the happy arches
  // T73 PART 5: flat dark bars with square corners (a rounded-rect extrusion, .005 deep) in an
  // UNLIT material drawn AFTER the lens (the lens is depthWrite false, renderOrder 0, so an opaque
  // eye would be tinted blue by it): transparent opacity 1, renderOrder 2
  const eyeMat = new THREE.MeshBasicMaterial({ color: "#4a3e40", transparent: true, opacity: 1 });
  const eyeShape = new THREE.Shape();
  {
    const hx = 0.0205, hy = 0.0082, r = 0.0022;
    eyeShape.moveTo(-hx + r, -hy);
    eyeShape.lineTo(hx - r, -hy);
    eyeShape.quadraticCurveTo(hx, -hy, hx, -hy + r);
    eyeShape.lineTo(hx, hy - r);
    eyeShape.quadraticCurveTo(hx, hy, hx - r, hy);
    eyeShape.lineTo(-hx + r, hy);
    eyeShape.quadraticCurveTo(-hx, hy, -hx, hy - r);
    eyeShape.lineTo(-hx, -hy + r);
    eyeShape.quadraticCurveTo(-hx, -hy, -hx + r, -hy);
  }
  const eyeGeo = new THREE.ExtrudeGeometry(eyeShape, { depth: 0.005, bevelEnabled: false });
  eyeGeo.translate(0, 0, -0.0025);
  const eyeDash = [], eyeArch = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.rotation.y = s * 0.50;
    eye.rotation.z = s * 0.21;
    eye.position.set(s * 0.090, 0.034, 0.1535);
    eye.renderOrder = 2;
    headIn.add(eye);
    eyeDash.push(eye);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.0165, 0.0052, 8, 16, Math.PI), eyeMat);
    arch.position.set(s * 0.090, 0.030, 0.156);
    arch.visible = false;
    arch.renderOrder = 2;
    headIn.add(arch);
    eyeArch.push(arch);
  }
  head.userData.eyeDash = eyeDash;
  head.userData.eyeArch = eyeArch;

  // T73 PART 7: ears = a group (ball behind, ring, dark hollow in front) tilted -.3 about x; tuft
  // = TWO short plump sprouts; ears and tuft one shared cloth that main.js darkens per frame
  const earSkinMat = mat("#765650", 0.8);
  const earHollowMat = mat("#1d0c0b", 0.9);
  const earsOld = []; // T95a: the old ear groups, hidden from f50 on (the new cup takes over)
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.126, 0.137, -0.012);
    ear.rotation.x = -0.3;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.0265, 16, 12), earSkinMat);
    ball.scale.set(1, 1, 0.5);
    ball.position.z = -0.010;
    ear.add(ball);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0235, 0.0088, 12, 28), earSkinMat);
    ear.add(ring);
    const hollow = new THREE.Mesh(new THREE.SphereGeometry(0.0190, 16, 12), earHollowMat);
    hollow.scale.set(1, 1, 0.25);
    hollow.position.z = 0.002;
    ear.add(hollow);
    headIn.add(ear);
    earsOld.push(ear);
  }
  for (const [dx, dy, dz, rz, r, l] of [[-0.019, 0.190, -0.030, 0.80, 0.0150, 0.013], [0.018, 0.193, -0.032, -0.66, 0.0138, 0.021]]) {
    const t = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 8), earSkinMat);
    t.position.set(dx, dy, dz);
    t.rotation.z = rz;
    headIn.add(t);
  }

  // headphones: thick round shells, an outside disc and a ring that always glows a little.
  // T73 PART 7: .012 further forward (z +.007), disc #cfc6c2
  const shellMat = mat("#a6abb6", 0.4);
  const discMat = mat("#cfc6c2", 0.5);
  const hpOld = []; // T95a: the old shell/disc/ring meshes, hidden from f50 on
  for (const s of [-1, 1]) {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.0575, 20, 16), shellMat);
    shell.scale.set(0.313, 1, 1);
    shell.position.set(s * 0.172, 0, 0.002);
    headIn.add(shell);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.0385, 0.0385, 0.006, 20), discMat);
    disc.rotation.z = Math.PI / 2;
    disc.position.set(s * 0.190, 0, 0.002);
    headIn.add(disc);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0405, 0.005, 8, 24), ringMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(s * 0.192, 0, 0.002);
    headIn.add(ring);
    hpOld.push(shell, disc, ring);
  }

  // T15b: the marker the face gate measures - the crossbar of the pressed T, its own axes the
  // head's (+z out of the face, +y to the top of the head)
  const faceMark = new THREE.Object3D();
  faceMark.position.set(0, -0.034, 0.198);
  headIn.add(faceMark);
  head.userData.face = faceMark;

  // T90: the close-up head (head2.js) - its own group under `head` (its numbers live in the OUTER
  // head frame, the pose point's, so no HEAD_LIFT here), hidden until frames 32-49. applyShot in
  // main.js flips the two group flags and re-points userData.goggles/face/neckBall per frame.
  const h2 = makeHead2();
  // T90: the head is drawn at headScale .952 in scene 2 (the pose's head size includes the
  // headphones). Dh cannot carry it (unifyRider slides the head middle along the sight ray and
  // that point is invariant - s407), so it is a BUILD-TIME group scale, before cHeadNew/vertsNew
  // are computed below (they read matrixWorld, so the scaled box middle stays on the pose point).
  // The neck ball is re-pointed per frame in head space, so its center/radius scale with it.
  h2.group.scale.setScalar(0.952);
  h2.neckBall.center.multiplyScalar(0.952);
  h2.neckBall.radius *= 0.952;
  head.add(h2.group);
  h2.group.visible = false;
  head.userData.headIn = headIn;
  head.userData.h2group = h2.group;
  head.userData.gogglesOld = head.userData.goggles;
  head.userData.faceOld = faceMark;
  head.userData.gogglesNew = h2.goggles;
  head.userData.faceNew = h2.face;
  head.userData.glint = h2.glint;
  head.userData.neckBallNew = h2.neckBall;
  head.userData.neckBallOld = { center: new THREE.Vector3(0, 0.005 + HEAD_LIFT, -0.03), radius: 0.175 };
  head.userData.headVariant = "old";

  // T45: the placement pins the MIDDLE of the head's local box; measure the built head and lift
  // everything back onto the middle the old head measured (0.0045, session 283). HEAD_LIFT is read
  // by updateNeckTube, whose rings ride the hood ball.
  headIn.updateMatrixWorld(true);
  const hb = new THREE.Box3().setFromObject(headIn);
  HEAD_LIFT = 0.0045 - (hb.min.y + hb.max.y) / 2;
  headIn.position.y = HEAD_LIFT;
  head.userData.neckBallOld.center.y = 0.005 + HEAD_LIFT;

  // ---- T95a: the head of frames 50 to 525, rebuilt from the task's measurements: the smaller
  // higher muzzle (a softly squared egg, the T raised bar and pressed stem in its picture and
  // relief), the face at 96 x 72 with the soft contact shade round the muzzle and the softer
  // visor line, the thinner goggle rim and the round spark, the dash eyes laid whole on the
  // face's egg, the one-piece lathe ear cup, the thinner headphone ring on a finer shell.
  // EVERYTHING lives in `headNew`, added AFTER the HEAD_LIFT box above (three's Box3 walk does
  // not skip invisible nodes) and BEFORE the centre/vertex caches below (those walks do skip
  // invisible nodes), hidden at build; applyShot in main.js switches it on at tf >= 50 and the
  // old parts off, so frames 0-49 keep the old head pixel for pixel (f10/f20).
  const headNew = new THREE.Group();
  headNew.visible = false;
  headIn.add(headNew);
  let muz2Geo;
  // the new muzzle's egg: with sx, sy, sz the unit ball's point, x = sign(sx)|sx|^.86 times
  // .0590 (1 - .14 sy + .10 (1 - sy sy)), y = .100 sy^.94 up and -.068 |sy|^.86 down, z = sz .057
  const muz2X = (sx, sy) => Math.sign(sx) * Math.pow(Math.abs(sx), 0.86) * 0.0590 * (1 - 0.14 * sy + 0.10 * (1 - sy * sy));
  const muz2Y = (sy) => (sy >= 0 ? 0.100 * Math.pow(sy, 0.94) : -0.068 * Math.pow(Math.abs(sy), 0.86));
  // the T's two strokes as rounded-box SDFs in head-local heights (bar centre -.0215, stem
  // -.020 to -.108 with its half width tapering .0084 to .0062)
  const rboxR = (px, py, cx, cy, hx, hy, r) => {
    const dx = Math.abs(px - cx) - (hx - r), dy = Math.abs(py - cy) - (hy - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  };
  const tStem2 = (x, yh) => rboxR(x, yh, 0, -0.064, 0.0084 + (0.0062 - 0.0084) * Math.min(1, Math.max(0, (yh + 0.020) / -0.088)), 0.044, 0.003);
  const tBar2 = (x, yh) => rboxR(x, yh, 0, -0.0215, 0.0300, 0.0085, 0.004);
  {
    const g = new THREE.SphereGeometry(1, 144, 108);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const sx = p.getX(i), sy = p.getY(i), sz = p.getZ(i);
      const x = muz2X(sx, sy), y = muz2Y(sy), z = sz * 0.057;
      // the relief: the bar raised .0016, the stem pressed .0022 in, soft over .0015
      const yh = y - 0.070;
      const wB = 1 - sm(0, 0.0015, tBar2(x, yh));
      const wS = 1 - sm(0, 0.0015, tStem2(x, yh));
      const push = 0.0016 * wB - 0.0022 * wS * (1 - wB);
      const rl = Math.hypot(x, y, z) || 1;
      p.setXYZ(i, x - (x / rl) * push, y - (y / rl) * push, z - (z / rl) * push);
      // the picture covers the FRONT half only: u across it, the hidden back mirrored
      const ph = Math.atan2(sz, -sx), th = Math.acos(Math.min(1, Math.max(-1, sy)));
      uv.setXY(i, ph <= Math.PI ? ph / Math.PI : (2 * Math.PI - ph) / Math.PI, 1 - th / Math.PI);
    }
    g.computeVertexNormals();
    muz2Geo = g;
  }
  // the muzzle's picture, 1024 by 768 over the front half: all of it x .93, the T inside x
  // .84 .80 .82 with a bell-shaped dark line x .60 .54 .58 of width .0016 along its outline,
  // the upper half running over into the face colour (x 1.55 1.95 1.95 at the top) from 35 % to
  // 95 % of it and the lower half's rim x .78
  const muz2Canvas = (base) => {
    const W = 1024, H = 768;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    const img = g.createImageData(W, H);
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const th = (py / H) * Math.PI, ph = (px / W) * Math.PI;
      const sy = Math.cos(th), sth = Math.sin(th);
      const sx = -Math.cos(ph) * sth;
      const x = muz2X(sx, sy), y = muz2Y(sy), yh = y - 0.070;
      const d = Math.min(tBar2(x, yh), tStem2(x, yh));
      const ad = Math.abs(d);
      const bell = ad < 0.0016 ? (1 - (ad / 0.0016) * (ad / 0.0016)) ** 2 : 0;
      let fr = d < 0 ? 0.84 : 1, fg = d < 0 ? 0.80 : 1, fb = d < 0 ? 0.82 : 1;
      fr += (0.60 - fr) * bell; fg += (0.54 - fg) * bell; fb += (0.58 - fb) * bell;
      if (y > 0) {
        const w = sm(0.35, 0.95, y / 0.100);
        fr += (1.55 - 1) * w; fg += (1.95 - 1) * w; fb += (1.95 - 1) * w;
      } else {
        const w = sm(0.7, 1.0, Math.hypot(x, y) / 0.068);
        fr += (0.78 - 1) * w; fg += (0.78 - 1) * w; fb += (0.78 - 1) * w;
      }
      const o = (py * W + px) * 4;
      img.data[o] = Math.round(base[0] * 0.93 * fr);
      img.data[o + 1] = Math.round(base[1] * 0.93 * fg);
      img.data[o + 2] = Math.round(base[2] * 0.93 * fb);
      img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const muz2Mat = new THREE.MeshStandardMaterial({
    color: "#ffffff", map: muz2Canvas(MZ), emissiveMap: muz2Canvas([255, 255, 255]), roughness: 0.9,
  });
  muz2Mat.userData = { noCut: true, fillT: 0.036, fillCol: "#744a50" };
  const muzzle2 = new THREE.Mesh(muz2Geo, muz2Mat);
  muzzle2.position.set(0, -0.070, 0.168);
  muzzle2.userData.noRecv = true;
  headNew.add(muzzle2);

  // the face at 96 x 72 on the same egg as the old one, with the soft contact shade round the
  // muzzle (.30 at its outline, gone at 1.34 times it, none along the upper part) and the visor
  // line run from .001 to .014 beside the rim instead of .003 to .010
  const face2Geo = new THREE.SphereGeometry(1, 96, 72);
  {
    const p = face2Geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const sx = p.getX(i), sy = p.getY(i), sz = p.getZ(i);
      p.setXYZ(i, sx * 0.1485 * (1 + 0.10 * (1 - sy * sy)), sy >= 0 ? 0.150 * sy : 0.180 * sy, sz * 0.1275);
    }
    // the T61 draw-in behind the opening, as on the old face
    const RZ = [];
    for (let i = 0; i < 256; i++) {
      const q = hemCurve.getPoint(i / 256);
      RZ.push([Math.atan2(q.y + 0.02, q.x), q.z]);
    }
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i) + 0.055;
      const a = Math.atan2(y + 0.015, x);
      let best = 1e9, rz = 0.08;
      for (const [ba, bz] of RZ) {
        let dd = a - ba; dd -= 2 * Math.PI * Math.round(dd / (2 * Math.PI));
        if (Math.abs(dd) < best) { best = Math.abs(dd); rz = bz; }
      }
      const t = Math.min(1, Math.max(0, (rz - z) / 0.03));
      const f = 1 - 0.16 * (t * t * (3 - 2 * t));
      p.setX(i, x * f); p.setY(i, y * f);
    }
    // the muzzle's outline in (x, y): its widest point at every height, as a star-shaped list
    const CON = [];
    for (let i = 0; i < 128; i++) {
      const sy = -1 + 2 * i / 128;
      const y = -0.070 + muz2Y(sy), hw = muz2X(1, sy);
      CON.push([hw, y, Math.atan2(y + 0.070, hw), Math.hypot(hw, y + 0.070)]);
      CON.push([-hw, y, Math.atan2(y + 0.070, -hw), Math.hypot(hw, y + 0.070)]);
    }
    const col = new Float32Array(p.count * 3);
    const wbArr = new Float32Array(p.count), wsArr = new Float32Array(p.count), cmArr = new Float32Array(p.count);
    const VSH2 = [[0.151, 0.046], [0.146, 0.012], [0.126, -0.012], [0.097, -0.018], [0.065, -0.003], [0.033, 0.020], [0, 0.029]];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), yE = p.getY(i), z = p.getZ(i);
      let wb = 0, ws = 0, cm = 0;
      if (z > 0.02) {
        const hy = yE - 0.005; // head-local y
        wb = sm(-0.02, 0.08, hy);
        let best = 1e9;
        for (let s = 1; s < VSH2.length; s++) {
          const ax = VSH2[s - 1][0], ay = VSH2[s - 1][1] - 0.013, bx = VSH2[s][0], by = VSH2[s][1] - 0.013;
          const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
          const tt = Math.min(1, Math.max(0, L ? ((x - ax) * dx + (yE - ay) * dy) / L : 0));
          best = Math.min(best, Math.hypot(x - (ax + dx * tt), yE - (ay + dy * tt)));
        }
        ws = 1 - sm(0.001, 0.014, best);
        // the contact shade: R out from the muzzle's middle against the outline's radius in the
        // same direction, faded out over the upper half of the face
        const yh = hy + 0.070;
        const R = Math.hypot(x, yh);
        const ang = Math.atan2(yh, x);
        let rLoc = 0.06;
        for (const [cx, cy, ca, cr] of CON) {
          let dd = ang - ca; dd -= 2 * Math.PI * Math.round(dd / (2 * Math.PI));
          if (Math.abs(dd) < 0.05 && cr > rLoc * 0.5) rLoc = Math.max(rLoc, cr);
        }
        if (R > rLoc) cm = 0.30 * (1 - sm(rLoc, 1.34 * rLoc, R));
        cm *= 1 - sm(0.10, 0.70, Math.max(0, yE) / 0.150);
      }
      wbArr[i] = wb; wsArr[i] = ws; cmArr[i] = cm;
      const w = 1 - 0.30 * ws, c = 1 - cm;
      col[i * 3] = (1 - 0.86 * wb) * w * c;
      col[i * 3 + 1] = (1 - 0.89 * wb) * w * c;
      col[i * 3 + 2] = (1 - 0.82 * wb) * w * c;
    }
    face2Geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    face2Geo.userData = { wb: wbArr, ws: wsArr, cm: cmArr };
  }
  const face2 = new THREE.Mesh(face2Geo, faceMat);
  face2.position.set(0, -0.005, 0.055);
  face2.userData.noRecv = true;
  headNew.add(face2);

  // the goggle rim thinner: .0013 round over 240 pieces; the spark a round disc .0030, 1.3 times
  // as high as wide, white at opacity .9
  {
    const right2 = VUP.concat(VLO.slice().reverse().slice(1));
    const outline2 = right2.concat(right2.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
    const rimPts2 = outline2.map(([x, y]) => new THREE.Vector3(x, y, VZ(x) + 0.001));
    const gRim2 = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts2, true, "centripetal"), 240, 0.0013, 8, true),
      goggleRimMat);
    headNew.add(gRim2);
  }
  const spark2 = new THREE.Mesh(
    new THREE.CircleGeometry(0.0030, 24),
    new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.9, depthWrite: false }));
  spark2.scale.set(1, 1.3, 1);
  spark2.position.set(-0.128, 0.071, VZ(-0.128) + 0.006);
  spark2.renderOrder = 3;
  spark2.visible = false;
  headNew.add(spark2);

  // the eyes: every point of the dash laid on the face's egg (middle (0, -.005, .055), half
  // sizes .1625 .150 .1275) and lifted .002 along its normal; the arches fatter
  const eggSolve = (x, y) => {
    const yp = y + 0.005;
    const sy = yp >= 0 ? yp / 0.150 : yp / 0.180;
    const hx = 0.1485 * (1 + 0.10 * (1 - sy * sy));
    const sx = x / hx;
    const sz = Math.sqrt(Math.max(0, 1 - sx * sx - sy * sy));
    return [x, y, 0.055 + 0.1275 * sz];
  };
  const eggNorm = (x, y) => {
    const h = 0.0005;
    const p0 = eggSolve(x, y), p1 = eggSolve(x + h, y), p2 = eggSolve(x, y + h);
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    return [nx, ny, nz];
  };
  const eyeDash2 = [], eyeArch2 = [];
  for (const s of [-1, 1]) {
    const hx = 0.0185, hy = 0.0082, cr = 0.0022, tl = s * 0.21;
    const ct = Math.cos(tl), st = Math.sin(tl);
    const NU = 25, NV = 9;
    const pos = [], idx = [];
    for (let r = 0; r < NV; r++) {
      const v = -hy + (2 * hy) * r / (NV - 1);
      const a = Math.abs(v), hr = hy - cr;
      const hw = a <= hr ? hx : hx - cr + Math.sqrt(Math.max(0, cr * cr - (a - hr) * (a - hr)));
      for (let c = 0; c < NU; c++) {
        const u = -hw + 2 * hw * c / (NU - 1);
        const x = s * 0.0905 + u * ct - v * st;
        const y = 0.034 + u * st + v * ct;
        const p = eggSolve(x, y), n = eggNorm(x, y);
        pos.push(p[0] + n[0] * 0.002, p[1] + n[1] * 0.002, p[2] + n[2] * 0.002);
      }
    }
    for (let r = 0; r < NV - 1; r++) for (let c = 0; c < NU - 1; c++) {
      const a = r * NU + c, b = a + 1, d = a + NU + 1, e = a + NU;
      idx.push(a, b, d, a, d, e);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const eye = new THREE.Mesh(g, eyeMat);
    eye.renderOrder = 2;
    headNew.add(eye);
    eyeDash2.push(eye);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.0180, 0.0070, 8, 16, Math.PI), eyeMat);
    arch.position.set(s * 0.090, 0.030, 0.156);
    arch.visible = false;
    arch.renderOrder = 2;
    headNew.add(arch);
    eyeArch2.push(arch);
  }

  // the ears: ONE soft cup turned on a lathe through the task's radius/depth pairs, with the
  // dark hollow a flat disc of radius .0196 at depth .0040 (#2c1815)
  const earHollow2Mat = mat("#2c1815", 0.9);
  {
    const PAIRS = [[0.0001, -0.020], [0.012, -0.0185], [0.022, -0.0135], [0.0285, -0.006],
      [0.0305, 0.002], [0.0298, 0.0080], [0.0270, 0.0112], [0.0235, 0.0108], [0.0205, 0.0075],
      [0.0190, 0.0036], [0.0001, 0.0010]];
    const curve = new THREE.CatmullRomCurve3(PAIRS.map(([r, d]) => new THREE.Vector3(r, d, 0)), false, "centripetal");
    const pts = curve.getPoints(47).map(v => new THREE.Vector2(Math.max(0.00005, v.x), v.y));
    const cup = new THREE.LatheGeometry(pts, 32);
    cup.rotateX(Math.PI / 2); // the lathe's axis becomes the ear's depth (+z out of the head)
    for (const s of [-1, 1]) {
      const ear = new THREE.Group();
      ear.position.set(s * 0.126, 0.137, -0.012);
      ear.rotation.x = -0.3;
      ear.add(new THREE.Mesh(cup, earSkinMat));
      const hollow = new THREE.Mesh(new THREE.CircleGeometry(0.0196, 28), earHollow2Mat);
      hollow.position.z = 0.0040;
      ear.add(hollow);
      headNew.add(ear);
    }
  }

  // the headphones: the lit ring thinner (.0030, 10 by 64), the shell 48 by 32, the disc 64 sides
  for (const s of [-1, 1]) {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.0575, 48, 32), shellMat);
    shell.scale.set(0.313, 1, 1);
    shell.position.set(s * 0.172, 0, 0.002);
    headNew.add(shell);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.0385, 0.0385, 0.006, 64), discMat);
    disc.rotation.z = Math.PI / 2;
    disc.position.set(s * 0.190, 0, 0.002);
    headNew.add(disc);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0405, 0.0030, 10, 64), ringMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(s * 0.192, 0, 0.002);
    headNew.add(ring);
  }

  head.userData.t95a = {
    group: headNew,
    old: [muzzle, face, gRimHolder, spark, ...earsOld, ...hpOld],
    spark2, eyeDash2, eyeArch2,
  };

  // T90: BOTH variants' head centres and vertex caches, computed once here (centreLocal and
  // headVertexCache are ancestor-aware now, so the hidden variant drops out); riderCentres and
  // headBoxScreen pick by head.userData.headVariant every frame.
  headIn.visible = false; h2.group.visible = true;
  root.userData.cHeadNew = centreLocal(head);
  headVerts(head, "vertsNew");
  h2.group.visible = false; headIn.visible = true;
  root.userData.cHeadOld = centreLocal(head);
  headVerts(head, "vertsOld");
  // T33: hoodMat and neckMat exported so applyLight can give the hood and the neck tube the
  // jacket's tone in S02 (they shone bright blue beside the dark jacket)
  // T73: face (brow/visor masks), the goggle glow material and the ear/tuft cloth exported too
  return { root, head, body, board, arms, boots, legs, legs2, boots2, legs3, seat2, torso, jacket2, arms2, neckTube2, jacketOld, handsOld: body.userData.handsOld, goggleMat, goggleRimMat, ringMat, jacketMat, hoodMat, hoodRollMat, neckMat, face, face2, goggleGlowMat, earSkinMat, seat, bootMats: { up: shortUpMat, shaft: shaftMat, dark: soleDarkMat, line: soleLineMat } };
}

// ---- T15m: the hands. The arm has a fixed length from the shoulder to the mitten (the mitten
// mesh sits at arm-local y -0.235); the aim puts each mitten where the camera ray through its
// target pixel meets the sphere of that length about the shoulder - of the two points the one in
// front of the chest and on the arm's own side, and when the ray passes by the sphere, the point
// of it nearest the ray. The head box the target is mapped through is the tool's MEASURE walk of
// the head, replicated here over a cached list of the head's own vertices (stride 1 under 4000
// vertices, like the walk), so the aim matches the gate at every key frame.
export const ARM_REACH = 0.257; // T73 PART 9 (was 0.235)
const _av = new THREE.Vector3(), _ad = new THREE.Vector3(), _ao = new THREE.Vector3(), _as = new THREE.Vector3(), _am = new THREE.Vector3(), _at = new THREE.Vector3(), _af = new THREE.Vector3(), _az = new THREE.Vector3();
const _ah1 = new THREE.Vector3(), _ah2 = new THREE.Vector3(), _ah3 = new THREE.Vector3(), _ahq = new THREE.Quaternion(), _ahq2 = new THREE.Quaternion();
const A_DOWN = new THREE.Vector3(0, -1, 0), A_FLIP = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
// T15m fix 2: the same half turn as a matrix - boardPre = boardPost * FLIP_M undoes the flip the
// chest rule applied to the board (Ry(180) is its own inverse, and the board's scale is uniform)
const FLIP_M = new THREE.Matrix4().makeRotationY(Math.PI);

// T90: the head's drawn vertices in head space, cached per head variant ("old" = headIn, the
// close-up head2 group = "new"). Ancestor-aware like the tool's MEASURE walk: a mesh under an
// invisible group (the hidden variant) drops out, or it would leak into the aim hands' head box.
function headVerts(head, key) {
  const ud = head.userData;
  if (ud[key]) return ud[key];
  head.updateWorldMatrix(true, true);
  const inv = head.matrixWorld.clone().invert();
  const drawn = o => [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < 0.1));
  const list = [];
  const v = new THREE.Vector3();
  const walk = (o, vis) => {
    vis = vis && o.visible;
    if (vis && o.isMesh && drawn(o) && o.geometry?.attributes.position) {
      const T = inv.clone().multiply(o.matrixWorld);
      const p = o.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(T); list.push(v.x, v.y, v.z); }
    }
    for (const c of o.children) walk(c, vis);
  };
  walk(head, true);
  ud[key] = new Float32Array(list);
  return ud[key];
}

function headVertexCache(rider, variant) {
  return headVerts(rider.head, variant === "new" ? "vertsNew" : "vertsOld");
}

// the head box in pixels, exactly the tool's MEASURE walk for the head (every drawn vertex
// projected, clamped to the frame, rounded) - over the variant applyShot has switched in
export function headBoxScreen(rider, cam) {
  const verts = headVertexCache(rider, rider.head.userData.headVariant === "new" ? "new" : "old");
  cam.updateMatrixWorld(true);
  const m = rider.head.matrixWorld, inv = cam.matrixWorldInverse;
  let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
  for (let i = 0; i < verts.length; i += 3) {
    _av.set(verts[i], verts[i + 1], verts[i + 2]).applyMatrix4(m).applyMatrix4(inv);
    if (_av.z > -cam.near) continue;
    _av.applyMatrix4(cam.projectionMatrix);
    const x = (_av.x + 1) * 360, y = (1 - _av.y) * 640;
    if (x < x1) x1 = x; if (x > x2) x2 = x;
    if (y < y1) y1 = y; if (y > y2) y2 = y;
  }
  if (x2 <= x1) return null;
  return [Math.max(0, Math.round(x1)), Math.max(0, Math.round(y1)), Math.min(720, Math.round(x2)), Math.min(1280, Math.round(y2))];
}

// aim both mittens at their original places. data = handsAt(shot, frame): the two original
// mitten pixels (a null keeps the arm where its channel left it), the original head box centre
// and width the gate maps them through.
export function aimHands(rider, cam, data, armsMap) {
  const box = headBoxScreen(rider, cam);
  if (!box) return;
  const qx = (box[0] + box[2]) / 2, qy = (box[1] + box[3]) / 2, w = box[2] - box[0];
  if (!(w > 0) || !(data.w > 0)) return;
  const k = w / data.w;
  const body = rider.body;
  body.updateWorldMatrix(true, false);
  const bm = body.matrixWorld;
  const sW = Math.hypot(bm.elements[0], bm.elements[1], bm.elements[2]) || 1;
  const map = armsMap || rider.arms;
  _ao.setFromMatrixPosition(bm);
  _am.setFromMatrixColumn(bm, 0).normalize(); // the body's left-right axis
  _az.setFromMatrixColumn(bm, 2).normalize(); // the body's front (the chest)
  for (const [name, s] of [["armL", -1], ["armR", 1]]) {
    const o = data.o[name === "armL" ? 0 : 1];
    if (!o) continue;
    const arm = map[name];
    // T91b: the new arms aim with their own reach (.145 - the mitten's place); the old ones with
    // ARM_REACH. The sphere of that length about the shoulder is what the mitten lands on.
    const L = (arm.userData.reach ?? ARM_REACH) * sW;
    // the target pixel, then the ray from the camera through it
    const tx = qx + (o[0] - data.p[0]) * k, ty = qy + (o[1] - data.p[1]) * k;
    _av.set(tx / 360 - 1, 1 - ty / 640, 0.5).unproject(cam).sub(cam.position);
    if (_av.lengthSq() < 1e-12) continue;
    _av.normalize();
    // the shoulder, and the sphere of the arm's length about it
    arm.updateWorldMatrix(true, false);
    _as.setFromMatrixPosition(arm.matrixWorld);
    _ad.subVectors(_as, cam.position);
    const b = _ad.dot(_av), c = _ad.lengthSq() - L * L;
    const disc = b * b - c;
    // of the two hits the one in front of the chest and on the arm's own side; else the nearer one.
    // T15m session 97: the roots of |t*av - _ad|^2 = L^2 are t = b +- sqrt(disc) (the sign of b
    // was wrong before: with -b both roots were negative, t clamped to 0 and every sphere-branch
    // arm aimed at the CAMERA, so the mitten projected on the shoulder instead of the target)
    // T86: a behind hand (data.b, the arm goes up BEHIND the head) takes the FARTHER root instead:
    // the mitten lands behind the head and the head hides it; only the sleeve shows beside the hood
    const behind = data.b ? data.b[name === "armL" ? 0 : 1] : 0;
    const good = t => {
      _af.copy(cam.position).addScaledVector(_av, t).sub(_ao);
      return _af.dot(_az) > 0 && Math.sign(_af.dot(_am)) === s;
    };
    if (disc >= 0) {
      const sq = Math.sqrt(disc);
      let t;
      if (behind) t = Math.max(0, b + sq);
      else {
        t = Math.max(0, b - sq);
        if (good(b + sq) && !good(Math.max(0, b - sq))) t = Math.max(0, b + sq);
      }
      _at.copy(cam.position).addScaledVector(_av, t);
    } else {
      // the ray passes by: the point of the sphere nearest it
      const tStar = Math.max(0, b);
      _at.copy(cam.position).addScaledVector(_av, tStar);
      _ad.subVectors(_at, _as);
      if (_ad.lengthSq() < 1e-12) _ad.subVectors(cam.position, _as);
      _at.copy(_as).addScaledVector(_ad.normalize(), L);
    }
    // the mitten lands on that point: turn the arm so its -y (where the mitten hangs) points there
    arm.parent.updateWorldMatrix(true, false);
    _ad.copy(_at);
    arm.parent.worldToLocal(_ad);
    _ad.sub(arm.position);
    if (_ad.lengthSq() < 1e-12) continue;
    _ad.normalize();
    // T73 PART 9: a hidden mitten (behind the body) pulls the arm over, by that share, to .80
    // down along the body and .60 away from the camera
    const hid = data.hid ? data.hid[name === "armL" ? 0 : 1] : 0;
    if (hid > 0) {
      _ah1.set(0, -1, 0).applyQuaternion(_ahq.setFromRotationMatrix(bm)); // down along the body
      _ah2.setFromMatrixPosition(bm).sub(cam.position).normalize(); // away from the camera
      _ah1.addScaledVector(_ah2, 0.75).normalize(); // 0.8 down + 0.6 away, as one direction
      arm.parent.getWorldQuaternion(_ahq2).invert();
      _ah1.applyQuaternion(_ahq2);
      _ah3.copy(_ah1).multiplyScalar(hid).addScaledVector(_ad, 1 - hid).normalize();
      _ad.copy(_ah3);
    }
    arm.quaternion.setFromUnitVectors(A_DOWN, _ad);
  }
  rider.root.updateMatrixWorld(true);
}

// T10b/T15g1: the leg bridge - each trouser reaches from its hip anchor down to the boot top the
// board carries - lives here so main.js and the offline fitters pose it identically. T15g1: when a
// hip-to-boot span grows past the trouser's rest length (the air spins of S10) the hip slides down
// toward the boot instead: a tuck, the knees bending, and the jacket and head come down with it, so
// no leg ever stretches like rubber past standing.
const _bv = new THREE.Vector3(), _bd = new THREE.Vector3(), _DOWN = new THREE.Vector3(0, -1, 0);
const _ba = new THREE.Vector3(), _bs = new THREE.Vector3();
const _bm = new THREE.Matrix4(), _bw = new THREE.Matrix4(), _bi = new THREE.Matrix4(), _bb = new THREE.Matrix4();

// T15k: the middle the legs gate reads for an object: the world transform of the centre of the
// bounding box of its meshes' vertices, in the object's own frame. The geometry is static in each
// group's own frame (a group's own scale drops out of the gate's walk), so the three centres the
// rider needs - head, left boot, right boot - are constants, computed once.
function centreLocal(group) {
  group.updateWorldMatrix(true, true);
  const inv = group.matrixWorld.clone().invert();
  const v = new THREE.Vector3(), a = new THREE.Vector3(Infinity, Infinity, Infinity), z = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  // T90: ancestor-aware (the tool's MEASURE walk skips any node with visible=false, group
  // included) - the hidden head variant must not leak into the centre
  const walk = (o, vis) => {
    vis = vis && o.visible;
    const p = vis && o.isMesh && o.geometry?.attributes.position;
    if (p) {
      const T = inv.clone().multiply(o.matrixWorld);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(T); a.min(v); z.max(v); }
    }
    for (const c of o.children) walk(c, vis);
  };
  walk(group, true);
  return a.add(z).multiplyScalar(0.5);
}
// T15k: the rider is one piece. The board keeps the place the place/slope/side/ground gates like it
// and the boots stay strapped to it; the head keeps its line of sight - the camera ray through the
// middle of the head the channels put it at - so its place in the picture does not move; and the
// way from the middle of the boots over the hips to the head is the rig's own length, the legs
// (straight, or crouched to half) plus the hips-to-head. The hips lie on that line one leg away
// from the boots, the jacket's axis lies along it, and the body's own left-right axis follows the
// boot line, so hips and boots point the same way. Runs between the two bridgeLegs() calls of
// applyShot, before the ground trick (which scales the rider about the camera and leaves every
// line of sight and every ratio of lengths alone).
const _w1 = new THREE.Vector3(), _w2 = new THREE.Vector3(), _w3 = new THREE.Vector3(), _w4 = new THREE.Vector3(), _w5 = new THREE.Vector3(), _w6 = new THREE.Vector3(), _w7 = new THREE.Vector3(), _w8 = new THREE.Vector3(), _w9 = new THREE.Vector3(), _w10 = new THREE.Vector3(), _w11 = new THREE.Vector3(), _w12 = new THREE.Vector3(), _w13 = new THREE.Vector3(), _w14 = new THREE.Vector3(), _w15 = new THREE.Vector3(), _w16 = new THREE.Vector3(), _w17 = new THREE.Vector3();
const _uq = new THREE.Quaternion(), _uq2 = new THREE.Quaternion(), _uq3 = new THREE.Quaternion(), _uq4 = new THREE.Quaternion(), _uq5 = new THREE.Quaternion(), _uq6 = new THREE.Quaternion(), _uq7 = new THREE.Quaternion(), _uq8 = new THREE.Quaternion(), _uq9 = new THREE.Quaternion(), _um = new THREE.Matrix4(), _um2 = new THREE.Matrix4();
// T15m: the toe limit (80 deg) and the chest turn it allows towards the toes (28 deg, inside the
// 45 the chest gate allows)
const TOE_MAX = 80 * Math.PI / 180, TOE_FIX = 28 * Math.PI / 180;
// T26: calmQ is the head's camera-relative anchor quaternion for this frame (headcalm.js
// slerps it the short way between the shot's key frames), camQuat the camera's world
// quaternion; both null/undefined keeps the channels' orientation (S16/S17 have no anchors).
// T27: hemXY is the wanted hem offset [dx, dy] in head widths (hemtrack.js) for this frame;
// with camQuat it places the hem, the jacket's axis, the jacket's scale and the hips (the
// recipe below); without it the rig keeps the old ray axis (the offline fitters).
// T49: the three centres the rider needs - the middle of the head, of the left boot, of the
// right boot, each in its own group's frame - computed once (the geometry is static in every
// group's own frame). The placement in main.js needs cHead BEFORE the first unifyRider runs, so
// this is its own export; unifyRider calls it too (it caches).
export function riderCentres(rider) {
  const ud = rider.root.userData;
  if (!ud.cBL) {
    ud.cBL = centreLocal(rider.boots.bootL);
    ud.cBR = centreLocal(rider.boots.bootR);
  }
  // T90b: the pose rows place the OLD head's middle (cHeadOld); the close-up head is placed on
  // the same point, or the whole head sits ~16 px left of the original (s409). Torso length follows.
  const want = "cHeadOld";
  if (!ud[want]) ud[want] = centreLocal(rider.head);
  if (ud.cHeadKey !== want) {
    ud.cHead = ud[want];
    ud.cHeadKey = want;
    ud.torso = HEAD_Y - HIP_Y + ud.cHead.y; // hips to the middle of the head, body units
  }
  return ud;
}

export function unifyRider(rider, camPos, chestDeg, follow, calmQ, camQuat, hemXY, slimNeck = false) {
  const ud = riderCentres(rider);
  rider.root.updateMatrixWorld(true);
  // T15p: sW is the body's TRUE world scale - root.scale (RIDER_BASE * bd, the build channel) times
  // body.scale (riderScale). It read the constant RIDER_SCALE before, which equals root.scale only
  // when bd = 1; with a build != 1 the torso/leg lengths were short by bd, unifyRider placed the
  // head off the hem and reach()[3] (the neck gate) swung +-35% on every build frame. root.scale.x
  // is RIDER_BASE * bd at this point (the ground trick's k is applied after unifyRider and cancels
  // in reach()[3] anyway), so this is scale-consistent and identical to the old value at bd = 1.
  const sW = rider.root.scale.x * rider.body.scale.x;
  // T73 PART 10: the jacket's lean (shear) - side from the chest angle (0 up to |sin| .5, smooth
  // to 1 at .95); lean such that at the height of the head's middle the shift is -.03 + .115 side
  const side = chestDeg === undefined || chestDeg === null ? 0 : ss01((Math.abs(Math.sin(chestDeg * Math.PI / 180)) - 0.5) / 0.45);
  const lean = (-0.03 + 0.115 * side) / (HEAD_Y - 0.195);
  rider.root.userData.lean = lean;
  const midL = _w1.copy(ud.cBL); rider.boots.bootL.localToWorld(midL);
  const midR = _w2.copy(ud.cBR); rider.boots.bootR.localToWorld(midR);
  const M = _w3.addVectors(midL, midR).multiplyScalar(0.5);
  const Xh = _w4.copy(ud.cHead); rider.head.localToWorld(Xh);
  // the line of sight and its point P nearest the middle of the boots
  const d = _w5.subVectors(Xh, camPos);
  const dd = d.lengthSq() || 1e-9;
  const sp = _w6.subVectors(M, camPos).dot(d) / dd;
  const s0 = Math.max(0, sp);
  const P = _w6.copy(camPos).addScaledVector(d, s0);
  // T27: he is one piece. The middle of the head X is ALWAYS the point P of its line of sight
  // nearest the boots (no slide to the near or far side any more). The wanted middle of the hem
  // H = X + right * dx * hw - up * dy * hw with the camera's right and up and hw = 0.404 sW, at
  // the same depth as the head (dx, dy from hemtrack.js - the original's measured hem); the
  // jacket's axis u points from H to X; along it the jacket (the torso group) is scaled by
  // s = (|X - H| / sW - 0.193) / 0.255 kept between 0.5 and 1.12, across it by 1 + 0.03 (1 - s)
  // where it is shorter; the hips lie at X - u (0.193 + (0.45 - HIP_Y) s) sW. The trousers bridge
  // from the hips to the boots as they do, longer or shorter (bridgeLegs). The old crouch remap
  // (SJ_MIN, the drop, the head slide along the line of sight) is gone: the hem is placed by the
  // recipe, not by a reach, and the jacket's length follows the original's hem in the picture.
  const X = _w7.copy(P);
  let u, s = 1;
  if (hemXY && camQuat) {
    const hw = 0.404 * sW;
    const right = _w13.set(1, 0, 0).applyQuaternion(camQuat);
    const up = _w14.set(0, 1, 0).applyQuaternion(camQuat);
    const H = _w15.copy(X).addScaledVector(right, hemXY[0] * hw).addScaledVector(up, -hemXY[1] * hw);
    // T73 PART 10: the big air's lean-away - head and hem move away from the camera along their
    // lines of sight (the screen places do not move, the axis tilts away); d = hem-to-head in the
    // picture plane (the hw units x the head width)
    const aDeg = hemXY[2] || 0;
    if (aDeg) {
      const d = hw * Math.hypot(hemXY[0], hemXY[1]);
      const tanA = Math.tan(aDeg * Math.PI / 180);
      const l1 = _w16.subVectors(X, camPos);
      const dl = l1.length() || 1;
      X.addScaledVector(l1.multiplyScalar(1 / dl), 1.15 * d * tanA);
      const l2 = _w17.subVectors(H, camPos);
      const hl = l2.length() || 1;
      H.addScaledVector(l2.multiplyScalar(1 / hl), 0.15 * d * tanA);
    }
    u = _w8.subVectors(X, H);
    s = Math.min(1.12, Math.max(0.5, (u.length() / sW - 0.193) / 0.255));
    u.normalize();
  } else {
    // no hem target (S16/S17 have no rider; the offline fitters may call without one): the old
    // ray axis and an unscaled jacket
    u = _w8.subVectors(X, M);
    if (u.lengthSq() < 1e-10) u.set(0, 1, 0); else u.normalize();
  }
  // T27: the jacket group scales about the hips - by s along its axis, across it a little wider
  // where it is shorter
  rider.torso.scale.set(1 + 0.03 * (1 - s), s, 1 + 0.03 * (1 - s));
  // T73 PART 10: the shear group's matrix - a shear along the body's +z by (height above y .195)
  // x lean, in torso space (the head is outside it and never shears)
  const sh = rider.torso.userData.shear;
  if (sh) {
    const w = rider.torso.scale.x, sv = rider.torso.scale.y;
    sh.matrix.set(1, 0, 0, 0, 0, 1, 0, 0, 0, lean * sv / w, 1, 0, 0, lean * 0.03 / w, 0, 1);
    sh.matrixWorldNeedsUpdate = true;
  }
  // the jacket's left-right axis along the boot line, perpendicular to the jacket's axis
  const x = _w9.subVectors(midR, midL);
  x.addScaledVector(u, -x.dot(u));
  if (x.lengthSq() < 1e-8) { x.set(1, 0, 0); if (Math.abs(x.dot(u)) > 0.99) x.set(0, 0, 1); x.addScaledVector(u, -x.dot(u)); }
  if (x.lengthSq() < 1e-8) return;
  x.normalize();
  const zc = _w10.crossVectors(x, u);
  _um.makeBasis(x, u, zc);
  _uq.setFromRotationMatrix(_um);
  // the old (boot-line) basis in world: the head keeps its world rotation from here
  _uq4.copy(_uq);
  // T27: the hips one recipe below the middle of the head along the jacket's axis; the body
  // origin HIP_Y below them. (T15v2/T15w's follow tilt is gone with the old axis: u is pinned
  // from H to X in every frame, the spin included - the gates are re-checked on the spin frames.)
  const hip = _w11.copy(X).addScaledVector(u, -(0.193 + (0.45 - HIP_Y) * s) * sW);
  const O = _w12.copy(hip).addScaledVector(u, -HIP_Y * sW);
  // T15m: the chest. The body's +z is the direction to the camera made square to the jacket's
  // axis and turned about that axis by the chest angle (+ to the right in the picture); the +x
  // follows (u x z), so jacket, zip and arms turn with it while the jacket's axis, the hips and
  // the head's line of sight stay where unifyRider had them. Where the toes point more than 80
  // deg away from the chest the legs would cross: the board and its boots get a half turn about
  // the board's OWN upright axis (the deck normal does not move - slope, side and ground hold -
  // and turned() reads it as no turn); still apart after that (pre-flip angle inside 80..100),
  // the chest turns up to 28 deg towards the toes.
  let qBody = _uq, turned = false;
  ud.flip = false; // T15m fix 2: did the half turn fire this frame? bridgeLegs' tuck reads it
  if (chestDeg !== undefined && chestDeg !== null) {
    const ch = _w14.subVectors(camPos, O);
    ch.addScaledVector(u, -ch.dot(u));
    if (ch.lengthSq() > 1e-10) {
      ch.normalize();
      _uq5.setFromAxisAngle(u, chestDeg * Math.PI / 180);
      const zNew = _w15.copy(ch).applyQuaternion(_uq5);
      rider.board.updateWorldMatrix(true, false);
      const toe = _w16.setFromMatrixColumn(rider.board.matrixWorld, 2).normalize();
      const phi = Math.acos(Math.max(-1, Math.min(1, zNew.dot(toe))));
      if (phi > TOE_MAX) {
        ud.flip = true;
        rider.board.quaternion.multiply(A_FLIP);
        rider.board.updateWorldMatrix(true, false);
        toe.negate();
        const phi2 = Math.PI - phi;
        if (phi2 > TOE_MAX) {
          const delta = Math.min(TOE_FIX, phi2 - TOE_MAX);
          _w17.crossVectors(zNew, toe);
          const sig = Math.sign(_w17.dot(u)) || 1;
          _uq6.setFromAxisAngle(u, sig * delta);
          zNew.applyQuaternion(_uq6);
        }
      }
      const xNew = _w17.crossVectors(u, zNew).normalize();
      _um2.makeBasis(xNew, u, zNew);
      qBody = _uq.setFromRotationMatrix(_um2);
      turned = true;
    }
  }
  rider.root.getWorldQuaternion(_uq2);
  rider.body.position.copy(rider.root.worldToLocal(_w1.copy(O)));
  rider.body.quaternion.copy(_uq3.copy(_uq2).invert().multiply(qBody));
  // T15m: the body as it would stand on the boot line (before the chest turned it): the legs'
  // hip anchors stay in this frame so the chest yaw cannot swing them off the boots (the tuck and
  // the hem-to-boots line then keep their baseline values); root-local, scale applied by bridgeLegs
  if (!ud.basePos) { ud.basePos = new THREE.Vector3(); ud.baseQuat = new THREE.Quaternion(); }
  ud.basePos.copy(rider.body.position);
  ud.baseQuat.copy(_uq2).invert().multiply(_uq4);
  rider.root.updateMatrixWorld(true);
  // T15m: the head keeps the world rotation it had before the body was turned - its local
  // rotation becomes the difference of the two bases times the channels' nod/turn/tilt - so the
  // face, the goggles and every head box stay exactly where the head solve put them
  if (turned) {
    const hq = _uq5.copy(rider.head.quaternion);
    rider.head.quaternion.copy(_uq6.copy(qBody).invert().multiply(_uq4).multiply(hq));
  }
  // T26: the calm head - write the anchor quaternion as the head's WORLD rotation: with
  // headLocal = qBody^-1 * camQuat * Q the measured camera-relative quaternion (the calm
  // gate's T[f][15] = camera^-1 * headWorld) IS Q, so the head turns the short way between
  // the key frames and never out of its way. At an anchor this is the orientation the
  // channels had (the capture ran this code), so face and every head box stay; the middle
  // of the head still lands on X below, which recomputes hp from the new quaternion. The
  // channels' nod/turn/tilt still feed the line of sight above (Xh), only the orientation
  // is taken over here.
  if (calmQ && camQuat) {
    _uq7.set(calmQ[0], calmQ[1], calmQ[2], calmQ[3]);
    _uq8.copy(camQuat).multiply(_uq7);
    rider.head.quaternion.copy(_uq9.copy(qBody).invert().multiply(_uq8));
  }
  // the head keeps its own rotation (the channels' nod/turn/tilt); only its place moves, so the
  // middle of the head lands on X
  const hp = _w2.copy(ud.cHead).multiplyScalar(rider.head.scale.x).applyQuaternion(rider.head.quaternion);
  rider.head.position.copy(rider.body.worldToLocal(_w3.copy(X)).sub(hp));
  rider.root.updateMatrixWorld(true);
  // T27: the neck tube's points, set anew in every frame
  updateNeckTube(rider, slimNeck);
}

// T27: the neck tube - 10 rings of 32 points, written in body space. The upper ring sits on the
// hood ball (radius 0.175 around 0, 0.005, -0.03 in the head's own space) at head-space
// y = -0.085 - 0.06 cos(a), a = 0 in front: low under the chin, high at the nape. The lower ring
// sits on the jacket at body y HIP_Y + 0.147 s with radius 0.180 across and 0.166 from front to
// back, moved and scaled with the torso. Between them 8 rows on a cubic curve per point that
// leaves the hood straight downwards and meets the shoulders downwards and a little outwards
// (0.3 of the radius). Both rings start at the front (+z), or the tube twists.
const _nq = new THREE.Quaternion(), _ni = new THREE.Matrix4(), _nqq = new THREE.Quaternion();
const _n0 = new THREE.Vector3(), _n1 = new THREE.Vector3(), _n2 = new THREE.Vector3(), _n3 = new THREE.Vector3(), _n4 = new THREE.Vector3(), _n5 = new THREE.Vector3(), _n6 = new THREE.Vector3();
const _n7 = new THREE.Vector3(), _n8 = new THREE.Vector3(), _n9 = new THREE.Vector3(), _n10 = new THREE.Vector3(), _n11 = new THREE.Vector3(), _n12 = new THREE.Vector3();
const _nU = Array.from({ length: 32 }, () => new THREE.Vector3());
const _nL = Array.from({ length: 32 }, () => new THREE.Vector3());
const _nF = Array.from({ length: 32 }, () => new THREE.Vector3());
function updateNeckTube(rider, slimNeck = false) {
  const tube = rider.body.userData.neckTube;
  if (!tube) return;
  const pos = tube.geometry.attributes.position;
  const body = rider.body, head = rider.head, torso = rider.torso;
  const ts = torso.scale; // (w, s, w)
  body.getWorldQuaternion(_nq);
  _ni.copy(body.matrixWorld).invert();
  const down = _n5.set(0, -1, 0); // world down
  // T73 PART 4: the axis runs from the middle of the hood ball to the middle of the lower ring
  // (no longer straight down). The lower ring comes first (it does not depend on the axis); the
  // jacket's shear (PART 10) shifts it along the body's +z by the height above y .195 x lean.
  const lean = rider.root.userData.lean || 0;
  const leanZ = lean * (HIP_Y + 0.147 * ts.y - 0.195);
  for (let i = 0; i < 32; i++) {
    const a = i / 32 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    // T50/T60: in front (ca the cosine round the neck) the half axes draw in so the tube stops
    // hiding the zip's upper end, the puller and the cords; T73: half axes .150 across and .129 deep
    // T91e: in frames 0-49 the tube's front ring sat ~2 cm IN FRONT of the new slimmer jacket's
    // chest and hid the zip's slider and the top of the ladder behind a same-colour bulge; with
    // the flag the front draws in past the jacket front (the slider then reads against the furrow)
    const frL = ss01((ca - 0.55) / 0.35);
    _nL[i].set((0.150 - 0.012 * frL) * sa * ts.x, HIP_Y + 0.147 * ts.y,
      (0.129 - (slimNeck ? 0.070 : 0.016) * frL) * ca * ts.z + leanZ).applyMatrix4(body.matrixWorld);
  }
  // the lower ring's middle (centroid) and the axis from the ball's middle to it
  // T90: the ball is the head variant's (the old hood ball 0.175, the close-up head2's 0.189);
  // the upper ring and the flap ride its surface
  const nb = head.userData.neckBall || head.userData.neckBallOld;
  const ballW = _n7.copy(nb.center).applyMatrix4(head.matrixWorld);
  const ringR = nb.radius - 0.004, flapR = nb.radius - 0.025;
  const lowC = _n8.set(0, 0, 0);
  for (let i = 0; i < 32; i++) lowC.add(_nL[i]);
  lowC.multiplyScalar(1 / 32);
  const axis = _n9.subVectors(lowC, ballW);
  if (axis.lengthSq() < 1e-10) axis.set(0, -1, 0); else axis.normalize();
  // the azimuth frame: e1 = the body's front projected perpendicular to the axis, e2 = e1 x axis
  // (azimuth 0 at the front, running the same way as the lower ring's, so the tube does not twist)
  const bf = _n10.setFromMatrixColumn(body.matrixWorld, 2).normalize();
  const e1 = _n11.copy(bf).addScaledVector(axis, -bf.dot(axis));
  if (e1.lengthSq() < 1e-9) e1.set(0, 0, 1); else e1.normalize();
  const e2 = _n12.crossVectors(e1, axis);
  // the face direction (the head's +z) for the per-point angle correction
  const ff = _n0.set(0, 0, 1).applyQuaternion(head.getWorldQuaternion(_nqq)).normalize();
  const A0 = 50 * Math.PI / 180, D5 = 5 * Math.PI / 180, D22 = 22 * Math.PI / 180, D10 = 10 * Math.PI / 180;
  for (let i = 0; i < 32; i++) {
    const az = i / 32 * Math.PI * 2, caz = Math.cos(az), saz = Math.sin(az);
    const rx = caz * e1.x + saz * e2.x, ry = caz * e1.y + saz * e2.y, rz = caz * e1.z + saz * e2.z;
    // one correction pass: read the cosines at a 50deg estimate, then rebuild at the corrected angle
    const dx = Math.cos(A0) * axis.x + Math.sin(A0) * rx;
    const dy = Math.cos(A0) * axis.y + Math.sin(A0) * ry;
    const dz = Math.cos(A0) * axis.z + Math.sin(A0) * rz;
    const cosBF = dx * bf.x + dy * bf.y + dz * bf.z;
    const cosFF = dx * ff.x + dy * ff.y + dz * ff.z;
    const A = A0 + D5 * Math.min(0, cosBF) - D22 * Math.max(0, cosFF) ** 2;
    const cA = Math.cos(A), sA = Math.sin(A);
    _nU[i].set(ballW.x + ringR * (cA * axis.x + sA * rx), ballW.y + ringR * (cA * axis.y + sA * ry),
      ballW.z + ringR * (cA * axis.z + sA * rz));
    // T18g: a flap row 10deg further out at flapR, hugging the ball, so the cloth overlaps it
    const AF = A + D10, cF = Math.cos(AF), sF = Math.sin(AF);
    _nF[i].set(ballW.x + flapR * (cF * axis.x + sF * rx), ballW.y + flapR * (cF * axis.y + sF * ry),
      ballW.z + flapR * (cF * axis.z + sF * rz));
  }
  for (let r = 0; r < 10; r++) {
    for (let i = 0; i < 32; i++) {
      if (r === 0) _n2.copy(_nF[i]);
      else if (r === 1) _n2.copy(_nU[i]);
      else if (r === 9) _n2.copy(_nL[i]);
      else {
        // cubic per point in world space: out of the hood downwards (.35 L), then into the
        // shoulders a little OUTSIDE the lower ring and above it; the front control point draws in
        const t = (r - 1) / 8, it = 1 - t;
        const P0 = _nU[i], P3 = _nL[i];
        const L = P0.distanceTo(P3);
        const az = i / 32 * Math.PI * 2, caz = Math.cos(az);
        _n4.set(caz * e1.x + Math.sin(az) * e2.x, caz * e1.y + Math.sin(az) * e2.y, caz * e1.z + Math.sin(az) * e2.z);
        _n3.copy(P0).addScaledVector(down, L * 0.35);
        const frC = ss01((caz - 0.55) / 0.35);
        _n6.copy(P3).addScaledVector(_n4, 0.012 - (slimNeck ? 0.075 : 0.030) * frC).addScaledVector(down, -0.055);
        _n2.set(
          it * it * it * P0.x + 3 * it * it * t * _n3.x + 3 * it * t * t * _n6.x + t * t * t * P3.x,
          it * it * it * P0.y + 3 * it * it * t * _n3.y + 3 * it * t * t * _n6.y + t * t * t * P3.y,
          it * it * it * P0.z + 3 * it * it * t * _n3.z + 3 * it * t * t * _n6.z + t * t * t * P3.z);
      }
      _n2.applyMatrix4(_ni);
      pos.setXYZ(r * 32 + i, _n2.x, _n2.y, _n2.z);
    }
  }
  pos.needsUpdate = true;
  tube.geometry.computeVertexNormals();
}
// T36: the margin above the boot top on the long legs (L > 0.20), per shot. 0.05 was the fitted
// value (T15y s150); in S02 and S05 the snow showed between trouser and boot as a white gap
// (30-35 px at f32-f35, 50 at f126-f131), he read as coming apart - there 0.012 closes the gap
// and `feet` passes. Everywhere else 0.012 puts the cuff over the boot from the high cameras of
// S03/S10/S15 (feet a at f54/f348, the cream spray cells at f512), so those keep 0.05.
// T50: the trousers end above the boot - the margin above the boot top on the long legs, per
// shot (S01 0.020, S02 0.040, S05 0.012); 0.05 elsewhere.
export const TROUSER_MG = { S01: 0.020, S02: 0.040, S05: 0.012 };
// T50: switch the boot variants per frame. The gates' box scans read each MESH's visible flag, so
// write the flag on every mesh of each variant group (not on the group itself).
export function setBootStyle(rider, tall, cap, pipe, ankle) {
  for (const name of ["bootL", "bootR"]) {
    const v = rider.boots[name].userData.variants;
    if (!v) continue;
    for (const m of v.short) m.visible = !tall;
    for (const m of v.tall) m.visible = tall;
    for (const m of v.cap) m.visible = cap;
    for (const m of v.pipe || []) m.visible = !!pipe;
    for (const m of v.pad || []) m.visible = !!ankle;
  }
}
// useBase: place the hip anchors in the boot-line frame unifyRider stored (the legs stay with the
// board while the chest turns the jacket over them); without it the anchors sit where the body
// channels put them (the first call of applyShot, and every shot without a chest key)
export function bridgeLegs(rider, useBase, lean = 0, thick = 1) {
  const LMAX = LEG_LEN * 1.12;
  rider.root.updateMatrixWorld(true);
  const ud = rider.root.userData;
  const base = useBase && ud.baseQuat;
  let tuckY = 0;
  // T74 PART 2: the hips sit 0.85 of HIP_X to each side and 0.028 below HIP_Y; the leg aims at a
  // point INSIDE the boot's shaft (0, 0.168 - 0.046 lean, -0.004 boot-local), so the trouser runs
  // into the shaft - no cuff, no gap, no margin above the boot (0 at both places)
  const hxx = 0.85 * HIP_X, hy = HIP_Y - 0.028, aimY = 0.168 - 0.046 * lean;
  if (base) {
    const rk = rider.body.scale.x;
    _bm.compose(ud.basePos, ud.baseQuat, _bs.set(rk, rk, rk));
    _bw.multiplyMatrices(rider.root.matrixWorld, _bm);
    _bi.copy(_bw).invert();
    // T15m fix 2: the tuck measures the boot tops as the boot line had them - before the chest
    // rule's half turn moved them sideways in world - so the tuck (and with it the body, the hem
    // and the legs' q2) keeps its baseline value at the flip frames too. The trouser below still
    // aims at the LIVE top: the leg really does reach the boot the board now carries.
    rider.board.updateWorldMatrix(true, false);
    _bb.copy(rider.board.matrixWorld);
    if (ud.flip) _bb.multiply(FLIP_M);
    for (const name of ["legL", "legR"]) {
      const boot = rider.boots[name === "legL" ? "bootL" : "bootR"];
      const hx = name === "legL" ? -hxx : hxx;
      _bv.set(0, aimY, -0.004).applyMatrix4(boot.matrix); // the aim point in the boot's own space
      _bv.applyMatrix4(_bb).applyMatrix4(_bi);        // ... through the pre-flip board into the base frame
      const dy = _bv.y - hy, L = _bd.set(_bv.x - hx, dy, _bv.z).length() || 1e-6;
      if (L > LMAX) tuckY = Math.min(tuckY, (dy / L) * (L - LMAX));
    }
  } else {
    for (const name of ["legL", "legR"]) {
      const boot = rider.boots[name === "legL" ? "bootL" : "bootR"];
      const hx = name === "legL" ? -hxx : hxx;
      boot.localToWorld(_bv.set(0, aimY, -0.004));
      rider.body.worldToLocal(_bv);
      const dy = _bv.y - hy, L = _bd.set(_bv.x - hx, dy, _bv.z).length() || 1e-6;
      if (L > LMAX) tuckY = Math.min(tuckY, (dy / L) * (L - LMAX));
    }
  }
  let sySum = 0;
  for (const name of ["legL", "legR"]) {
    const boot = rider.boots[name === "legL" ? "bootL" : "bootR"];
    const lg = rider.legs[name];
    const hx = name === "legL" ? -hxx : hxx;
    boot.localToWorld(_bv.set(0, aimY, -0.004));
    if (base) {
      // the anchor stays on the boot line; the trouser reaches from there into the shaft, both
      // expressed in the CURRENT body frame (the leg group hangs off the body)
      _bb.copy(rider.body.matrixWorld).invert();
      _ba.set(hx, hy, 0).applyMatrix4(_bw).applyMatrix4(_bb);
      _bv.applyMatrix4(_bb);
      _bd.subVectors(_bv, _ba);
      const L = _bd.length() || 1e-6;
      lg.position.copy(_ba);
      lg.quaternion.setFromUnitVectors(_DOWN, _bd.multiplyScalar(1 / L));
      // T15w2: the trouser folds to a fifth of its length at most-compressed, not less
      // T15y: a folded trouser also WIDENS (up to x1.12 at a fifth) so the strip beside the jacket
      // still shows; T74: the margin above the boot is 0 - the leg runs INTO the shaft
      const sy = Math.max(0.12, Math.min(L, LMAX * 1.02) / LEG_LEN);
      const sxz = (sy < 0.45 ? Math.min(1.12, 1 + 0.7 * (0.45 - sy)) : 1) * thick;
      lg.scale.set(sxz, sy, sxz);
      if (lg.userData.pad) lg.userData.pad.scale.y = 1 / sy;
      if (lg.userData.ball) lg.userData.ball.scale.set(1 / sxz, 1 / sy, 1 / sxz);
    } else {
      rider.body.worldToLocal(_bv);
      _bd.set(_bv.x - hx, _bv.y - (hy + tuckY), _bv.z);
      const L = _bd.length() || 1e-6;
      lg.position.set(hx, hy + tuckY, 0);
      lg.quaternion.setFromUnitVectors(_DOWN, _bd.multiplyScalar(1 / L));
      // T15w2: same fifth-of-length floor as the base branch; T15y: same widening when folded;
      // T74: the margin above the boot is 0 - the leg runs INTO the shaft
      const sy = Math.max(0.12, Math.min(L, LMAX * 1.02) / LEG_LEN);
      const sxz = (sy < 0.45 ? Math.min(1.12, 1 + 0.7 * (0.45 - sy)) : 1) * thick;
      lg.scale.set(sxz, sy, sxz);
      if (lg.userData.pad) lg.userData.pad.scale.y = 1 / sy;
      if (lg.userData.ball) lg.userData.ball.scale.set(1 / sxz, 1 / sy, 1 / sxz);
    }
    sySum += lg.scale.y;
  }
  // T74 PART 2: the seat's half sizes from the lean and the legs' mean length (q grows smoothly
  // with the reach); stored on the root so a probe can read it
  const meanSy = sySum / 2;
  ud.meanSy = meanSy;
  const seat = rider.body.userData.seat;
  if (seat) {
    const q = ss01(Math.min(1, Math.max(0, meanSy / 0.55 - 0.30)));
    seat.scale.set(0.140 - 0.030 * lean, Math.max(0.045 * lean, 0.012 + 0.076 * q * (1 - 0.8 * lean)), 0.119 - 0.026 * lean);
  }
  rider.body.position.y += tuckY;
  rider.root.updateMatrixWorld(true);
  ud.tuck = tuckY;
  return tuckY;
}

// T95c: the legs of frames 50 to 525. Both hips stand INSIDE the hem of the jacket as it stands
// in that frame: in the jacket's own frame at height .212 (the torso's scale and the shear's lift
// carry it there), .046 to each side of its axis along the line from boot to boot. The leg ends
// in the collar of the boot: aim height .168 - .046 * lean - .088 * (1 - the shaft's height
// factor). The length is no longer cut off above; the smallest stretch stays .12. The trouser is
// a tube rebuilt at the TRUE length: its outline goes by the true distance d from the lower end
// through the task's table (the smooth curve), over the last .050 at the hip it closes round like
// a ball, and the lower ball stays round; the whole outline is a little puffier than the table
// (x .98 folded to x1.10 straight, s435: the reference's down trousers are wider); the rim tucks
// .02 into the collar so the trouser meets the boot with no gap (s435).
const LEG3_PTS = [[0, 0.0575], [0.020, 0.0600], [0.050, 0.0690], [0.080, 0.0725], [0.110, 0.0710],
  [0.140, 0.0672], [0.170, 0.0692], [0.210, 0.0755], [0.260, 0.0780], [0.330, 0.0765], [0.480, 0.0760]];
const LEG3_CURVE = smoothCurve(LEG3_PTS, 97, 0, 0.480);
function leg3R(d) {
  if (d <= 0) return LEG3_CURVE[0][1];
  if (d >= 0.480) return LEG3_CURVE[LEG3_CURVE.length - 1][1];
  const t = (d / 0.480) * (LEG3_CURVE.length - 1);
  const i = Math.min(LEG3_CURVE.length - 2, Math.floor(t));
  const f = t - i;
  return LEG3_CURVE[i][1] + (LEG3_CURVE[i + 1][1] - LEG3_CURVE[i][1]) * f;
}
export function bridgeLegs3(rider, useBase, lean, thick, shaftK) {
  const ud = rider.root.userData;
  rider.root.updateMatrixWorld(true);
  const base = useBase && ud.baseQuat;
  const s = rider.torso.scale.y, w = rider.torso.scale.x;
  const leanU = ud.lean || 0;
  // the hips in the jacket's own frame: height .212 with the torso's scale and the shear's lift
  const hy = HIP_Y + s * (-0.013 + 0.03 * leanU / w);
  const hxx = 0.046;
  const aimY = 0.168 - 0.046 * lean - 0.088 * (1 - shaftK);
  let sySum = 0;
  for (const name of ["legL", "legR"]) {
    const boot = rider.boots[name === "legL" ? "bootL" : "bootR"];
    const lg = rider.legs3[name === "legL" ? "L" : "R"];
    const hx = name === "legL" ? -hxx : hxx;
    boot.updateWorldMatrix(true, false);
    if (base) {
      const rk = rider.body.scale.x;
      _bm.compose(ud.basePos, ud.baseQuat, _bs.set(rk, rk, rk));
      _bw.multiplyMatrices(rider.root.matrixWorld, _bm);
      _bi.copy(_bw).invert();
      rider.body.updateWorldMatrix(true, false);
      _bb.copy(rider.body.matrixWorld).invert();
      _ba.set(hx, hy, 0).applyMatrix4(_bw).applyMatrix4(_bb);
      boot.localToWorld(_bv.set(0, aimY, -0.004));
      _bv.applyMatrix4(_bb);
    } else {
      _ba.set(hx, hy, 0);
      boot.localToWorld(_bv.set(0, aimY, -0.004));
      rider.body.worldToLocal(_bv);
    }
    _bd.subVectors(_bv, _ba);
    const L = _bd.length() || 1e-6;
    lg.position.copy(_ba);
    lg.quaternion.setFromUnitVectors(_DOWN, _bd.multiplyScalar(1 / L));
    const stretch = Math.max(0.12, L / LEG_LEN);
    // T95c s435: the reference's down trousers are puffier than the spec's table at the same
    // frames (out/t95c/ref-084-legs2.jpg beside s434-084-ab.jpg): the base rises .88 -> .98 so a
    // folded leg keeps ~x1.1 of the table's radius and a straight one x1.10
    const widthF = (0.98 + 0.12 * ss01((stretch - 0.30) / 0.35)) * thick;
    const { tube, ball, R, M } = lg.userData;
    const pos = tube.geometry.attributes.position;
    // T95c s435: the sink s434 added (min .06) lifted the tube's rim and closing ball ABOVE the
    // collar top on every carved/airborne frame (measured f240: rim .298 vs collar .257, f516
    // .559 vs .490): a gap between hem and boots where the feet gate sees no trouser at all.
    // The rim now sits at the collar (the spec's aim is collar + .02..04 in boot space, so a
    // tuck of .02 lands it on the collar): the trouser meets the boot like the reference's and
    // the ball reads as the trouser bulging over the collar opening (ref-084, ref-396), not as a
    // cream mass on the instep. A tiny floor keeps very short legs from spiking.
    const L2 = L - Math.min(0.02, Math.max(0.008, L * 0.25));
    const capW = Math.min(0.05, L2 * 0.5);
    const capStart = Math.min(Math.max(L2 - capW, 0), 0.480);
    const rCap = leg3R(capStart);
    for (let i = 0; i < R; i++) {
      const d = (L2 * i) / (R - 1);
      const y = d - L2;
      let r;
      if (d > L2 - capW) {
        const u = (d - (L2 - capW)) / capW;
        r = rCap * Math.sqrt(Math.max(0, 1 - u * u));
      } else {
        r = leg3R(Math.min(d, 0.480));
      }
      r *= widthF;
      for (let j = 0; j < M; j++) {
        const th = (j / M) * Math.PI * 2;
        pos.setXYZ(i * M + j, r * Math.sin(th), y, r * Math.cos(th));
      }
    }
    pos.needsUpdate = true;
    tube.geometry.computeVertexNormals();
    ball.position.set(0, -L2, 0);
    sySum += stretch;
  }
  // the seat under the hem follows the mean stretch as before; the tuck is gone (the leg stretches)
  const meanSy = sySum / 2;
  ud.meanSy = meanSy;
  ud.tuck = 0;
  const seat = rider.body.userData.seat;
  if (seat) {
    const q = ss01(Math.min(1, Math.max(0, meanSy / 0.55 - 0.30)));
    seat.scale.set(0.140 - 0.030 * lean, Math.max(0.045 * lean, 0.012 + 0.076 * q * (1 - 0.8 * lean)), 0.119 - 0.026 * lean);
  }
  rider.root.updateMatrixWorld(true);
}