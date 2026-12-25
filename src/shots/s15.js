import { track } from "../timeline.js";

// S15 488-525: the rider at the right edge, side view facing left; it rides left, turns towards
// us (497) while the 2027 banner passes over the camera; it hops under the banner (504-507) and
// jumps past the camera on the right (510-516). The banner world is the end of the map course
// (scripts/solve-t03c.mjs); the camera creeps up to it from the course side.
export default {
  id: "S15",
  // T15: crumbs of the hop under the banner and the low veil of the fly-past
  fx: {
    groove: { w: 0.5 },
    crumbs: [{ f0: 503, f1: 508, n: 80, life: 20, size: 0.05, push: 1.0, lift: 1.8, grav: 7, op: 0.9, grow: 0.2, seed: 151 }],
    spray: [{ f0: 507, f1: 516, n: 120, life: 20, size: 0.24, push: 1.8, lift: 0.7, grav: 2.6, lat: 0.7, op: 0.35, seed: 152 }],
  },
  cast: ["rider", "banner2027"],
  // T03f: with the cameras re-solved under the measured horizons the cloth reads x1.0 at every
  // key, so the T03d2 scale track (1.35 at 498) is gone - scale 1 everywhere
  fov: 40,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.02,
  sky: { top: "#536f84" },
  snow: 0.99,
  cam: {
    // T03e: 488/492 yaw ~19/26.5 deg to picture-right so the 2027 banner and its posts leave
    // the picture (the original shows none there); the rider is re-fitted under these cameras.
    // T03f: 498-525 re-solved by scripts/solve-t03f.mjs with the horizon of keys.json fixed
    // (pitch from the horizon row, height/distance from the measured banner boxes): the old
    // cameras sat 1-1.6 m too high and pitched 20-40 deg down, which is what the horizon line failed on
    pos: track([
      [488, [-0.29, 1.05, 33.85]], [492, [-0.29, 0.75, 27.4]], [495, [-0.29, 0.72, 26.9]],
      [497, [-0.29, 0.7, 26.7]], [498, [-0.29, 0.67, 26.34]],
      [501, [-0.29, 0.84, 27.08]], [504, [-0.23, 0.84, 28.58]], [507, [-0.19, 0.84, 28.55]],
      [510, [-0.29, 0.97, 28.3]], [513, [-0.29, 0.91, 28.3]], [516, [-0.06, 0.84, 29.18]],
      [522, [-0.29, 0.97, 27.27]], [525, [-0.29, 1.11, 26.13]],
    ]),
    look: track([
      [488, [3.24, 0.3, 23.6]], [492, [1.61, 0.64, 23.6]], [495, [4.8, 0.3, 16.91]],
      [497, [0.58, 0.32, 16.71]], [498, [-0.29, 0.38, 16.34]],
      [501, [-0.29, 0.48, 17.09]], [504, [-0.23, 0.62, 18.58]], [507, [-0.19, 0.77, 18.55]],
      [510, [-0.29, 0.9, 18.3]], [513, [-0.29, 0.98, 18.3]], [516, [-0.06, 0.84, 19.18]],
      [522, [-0.29, 0.14, 17.31]], [525, [-0.29, -0.01, 16.19]],
    ]),
  },
  place: { banner2027: track([[488, [-0.29, 0, 23.6]], [525, [-0.29, 0, 23.6]]]) },
  // rider tracks from scripts/fit-t02.mjs at every fitted key (the hop at 504-510 and the
  // fly-past 513-516 need y free); 525 is the exit, extended by hand
  rider: {
    // T03f: at the standing keys the fitter sank root and board together (boardOff y -0.13);
    // the board middle then hides under the snow plane and only the rocker tips show. The board
    // sits ON the snow here (boardOff y -0.02), the hop keys 501-513 stay as fitted (airborne)
    pos: track([
      [488, [3.09, 0.02, 27.41]], [492, [3.71, 0, 21.17]], [495, [1.41, 0, 21.2]],
      [497, [0.03, 0, 21.25]], [498, [-0.41, -0.05, 21.32]],
      [501, [-0.2, -0.1, 21.8]], [504, [-0.37, 0.11, 22.07]], [507, [-0.19, 0.3, 22.57]],
      // T10 session 31: at 513 the fly-past read x-100 size x1.5 (the root sat 1.1 m too close):
      // pushed out to z 23.8 and right to x 0.36, boardOff compensates so the board box stays
      // T10 session 32: 510 was z 23.19, BEHIND the banner cloth (z 23.6): the strip showed the
      // cloth crossing the rider's chest while the original (f510/511) has the rider in front of it
      [510, [0.17, 0.53, 24.1]], [513, [0.46, 0.63, 23.8]], [516, [0.98, -0.1, 22.6]],
      [525, [1.5, 0, 28.5]],
    ]),
    // the fitter's yaw is untrustworthy (the head/body silhouettes are symmetric): locked by
    // eye to the sheet - side view facing left at 488-492, face-on from 497 on
    yaw: track([
      [488, -1.57], [492, -1.57], [495, -1.57], [497, -0.5], [498, 0], [501, 0], [504, 0], [507, 0],
      [510, 0], [513, 0], [516, 0.2], [525, 0.2],
    ]),
    lean: track([
      [488, 0.49], [492, 0.32], [495, 0.3], [497, 0.35], [498, 0.18], [501, 0.52], [504, -0.03], [507, -0.05],
      [510, -0.05], [513, -0.1], [516, 0.2], [525, 0.2],
    ]),
    // T03f: under the re-solved cameras the 498 board box (132x82 px) is the board seen END-ON
    // (the rider turns to face us), not side-on; 501 (160x169) is end-on and tilted 21 deg
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): the side-on ride in at 488-492, the turn to
    // the camera at 498-501, the hop and the fly-past; 495/497 keep their old values as the
    // waypoints of the turn, 525 the exit
    boardYaw: track([[488, 6.771], [489, 6.701], [490, 6.631], [491, 6.562], [492, 6.492], [493, 6.474], [494, 6.457], [495, 6.439], [496, 6.016], [497, 5.335], [498, 4.817], [499, 4.887], [500, 4.957], [501, 5.027], [502, 5.085], [503, 5.143], [504, 5.201], [505, 5.201], [506, 5.201], [507, 5.201], [508, 5.201], [509, 5.201], [510, 5.201], [511, 5.085], [512, 4.968], [513, 4.852], [514, 4.812], [515, 4.727], [516, 4.687]]),
    boardRoll: track([[488, 0.274], [489, 0.076], [490, -0.123], [491, -0.322], [492, -0.520], [493, -0.558], [494, -0.597], [495, -0.635], [496, -0.673], [497, -0.712], [498, -0.750], [499, -0.658], [500, -0.566], [501, -0.474], [502, -0.287], [503, -0.101], [504, 0.086], [505, 0.201], [506, 0.317], [507, 0.432], [508, 0.469], [509, 0.505], [510, 0.542], [511, 0.527], [512, 0.513], [513, 0.498], [514, 0.476], [515, 0.454], [516, 0.432]]),
    // T10c fit (out/fit-t10c-run2.txt): the hop under the banner tilts the board towards the
    // camera (501 pitch 0.40, board h 169 px); the fit replaces the old by-eye values
    // 500: flat waypoint (T10c sheet pass) - the 498->501 hop tilt interpolated to 18 deg steep at
    // 500, the last frame the ground gate samples before the jump window; the original is flat there
    boardPitch: track([[488, -0.092], [489, -0.096], [490, -0.100], [491, -0.104], [492, -0.108], [493, -0.106], [494, -0.104], [495, -0.102], [496, -0.100], [497, -0.098], [498, -0.096], [499, -0.085], [500, -0.075], [501, -0.064], [502, 0.009], [503, 0.083], [504, 0.156], [505, 0.083], [506, 0.011], [507, -0.062], [508, -0.056], [509, -0.050], [510, -0.044], [511, -0.055], [512, -0.065], [513, -0.076], [514, -0.067], [515, -0.059], [516, -0.050]]),
    // T10c fit (out/fit-t10c-run2.txt); 495/497/525 keep their old offsets (no board box there)
    boardOff: track([[488, [0.444, -0.020, 0.018]], [489, [0.382, -0.028, 0.027]], [490, [0.319, -0.036, 0.035]], [491, [0.257, -0.044, 0.043]], [492, [0.194, -0.052, 0.052]], [493, [0.177, -0.050, 0.125]], [494, [0.160, -0.049, 0.197]], [495, [0.143, -0.047, 0.270]], [496, [0.126, -0.045, 0.343]], [497, [0.109, -0.044, 0.415]], [498, [0.092, -0.042, 0.488]], [499, [0.047, -0.041, 0.416]], [500, [0.003, -0.039, 0.344]], [501, [-0.042, -0.038, 0.272]], [502, [0.020, -0.093, 0.101]], [503, [0.082, -0.149, -0.071]], [504, [0.144, -0.204, -0.242]], [505, [0.153, -0.170, 0.005]], [506, [0.161, -0.136, 0.253]], [507, [0.170, -0.102, 0.500]], [508, [0.091, -0.073, 0.492]], [509, [0.011, -0.045, 0.484]], [510, [-0.068, -0.016, 0.476]], [511, [-0.120, -0.065, 0.463]], [512, [-0.172, -0.113, 0.451]], [513, [-0.224, -0.162, 0.438]], [514, [-0.146, -0.105, 0.337]], [515, [-0.068, -0.047, 0.235]], [516, [0.010, 0.010, 0.134]]]),
    // T03f: under the re-solved cameras the 498/501/513 boards still read x1.36-1.81 (the
    // original sees them foreshortened / clipped); scaled about the board centre the box centre
    // does not move, so place is untouched
    boardScale: track([
      [492, 1], [497, 1], [498, 0.55], [499, 1], [501, 0.74], [502, 1], [509, 1], [513, 0.58],
      [515, 1], [525, 1],
    ]),
    // T03d3: the head reads small at the side-view keys and under the banner (the original tucks
    // the body, leaving a big head); scaling the head about its own centre keeps its place and
    // grows the body box ~7%, which is what 504/507/510 need. The fly-past at 513 masks the drop
    // T10 session 31: head read x1.36 at 498 (over the 1.33 gate); dipped to 1.2 at 498 only
    headScale: track([[488, 1.35], [498, 1.2], [501, 1.35], [510, 1.35], [513, 1]]),
    // T10: the sheet shows mittens in front of the chest while riding in at 488-501 (side view
    // then face-on); the hop under the banner raises BOTH arms into a V (f507/510/511: mittens
    // ~45 deg above horizontal, open) - session 32 strip/frames showed the old one-out-horizontal
    // reading as a T against the original's V
    armL: track([
      [488, [0.15, -1.2, 0]], [492, [0.15, -1.2, 0]], [495, [0.15, -1.2, 0]], [497, [0.2, -1.0, 0]],
      [498, [0.15, -1.15, 0]], [501, [0.15, -1.15, 0]], [504, [1.5, -0.2, 0]], [507, [2.0, -0.4, 0]],
      [510, [2.0, -0.4, 0]], [513, [1.7, -0.3, 0]], [516, [1.5, -0.2, 0]], [525, [0, 0, 0]],
    ]),
    armR: track([
      [488, [0.15, -1.2, 0]], [492, [0.15, -1.2, 0]], [495, [0.15, -1.2, 0]], [497, [0.2, -1.0, 0]],
      [498, [0.15, -1.15, 0]], [501, [0.15, -1.15, 0]], [504, [1.5, -0.2, 0]], [507, [2.0, -0.4, 0]],
      [510, [2.0, -0.4, 0]], [513, [0.8, 0, 0]], [516, [0.6, 0, 0]], [525, [0, 0, 0]],
    ]),
  },
  fitLock: (ch, f) => {
    if (ch === "yaw") return { 488: -1.57, 492: -1.57, 498: 0, 501: 0, 504: 0, 507: 0, 510: 0, 513: 0, 516: 0.2, 525: 0.2 }[f];
    // the board is side-on at 488-492 and turns to the camera at 498-501; the T10c fit (YXZ
    // order: yaw about the vertical) is locked here so a later fit-t02 run cannot override the
    // typed tracks with old-order values
    if (ch === "boardYaw") return { 488: 5.26, 492: 4.46, 498: -0.61, 501: -0.34, 504: 2.96, 507: 2.93, 510: 2.09, 513: 2.67, 516: -1.22, 525: -0.2 }[f];
    // T10c fit: boardPitch locked at the fit's hop tilt (501: 0.40); the free fitter used pitch
    // to fake board sizes before
    if (ch === "boardPitch") return { 501: 0.4 }[f] ?? 0;
    if (ch === "lean" && f === 510) return -0.05;
    // 516: the rider has left the picture, only the board tip is measured - keep the board under
    // the body (offset 0) so the root goes to the right edge instead of the body staying mid-frame
    if (f === 516 && (ch === "box" || ch === "boy" || ch === "boz")) return 0;
    return undefined;
  },
  // T06 session 23: the original shows trees and rider at 488-492 (banner out of picture) and a
  // small tree row at the horizon from 498 on; this shot had no trees at all. Two groups: an arc
  // front-right at 22-30 m for the yawed 488/492 cameras (out of frame once they face the
  // banner), and a far row at 50-65 m along -z that reads as the horizon row from 498 to 525
  decor: [
    { t: "tree", p: [5, 10], s: 1.5, y: -0.4, nosh: true }, { t: "tree", p: [7, 5], s: 1.6, y: -0.4, nosh: true },
    { t: "tree", p: [9, 0], s: 1.7, y: -0.4, nosh: true }, { t: "tree", p: [4, 6], s: 1.4, y: -0.4, nosh: true },
    { t: "tree", p: [6, 1], s: 1.5, y: -0.4, nosh: true }, { t: "tree", p: [11, -4], s: 1.8, y: -0.4, nosh: true },
    { t: "tree", p: [8, -6], s: 1.9, y: -0.4, nosh: true },
    { t: "tree", p: [-4, -30], s: 2.0, y: -0.4, nosh: true }, { t: "tree", p: [0, -34], s: 2.2, y: -0.4, nosh: true },
    { t: "tree", p: [4, -30], s: 2.0, y: -0.4, nosh: true }, { t: "tree", p: [-8, -26], s: 1.8, y: -0.4, nosh: true },
  ],
};