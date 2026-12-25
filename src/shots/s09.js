import { track } from "../timeline.js";

// S09 240-272: wide and high, following the rider to the right; the rider passes in front of the
// stocking, the row of things (2026 banner, gift, snowman, bauble) lies behind, the bell comes in
// at the right (264) and the rider goes behind it (270-272). Camera height/distance solved from
// the stocking box at 240 (h 1.34, D 12.6) and the bell box at 272 (h 2.07, D 11.1); the keys
// between are interpolated. World frame: the stocking at the origin, the bell right of it.
export default {
  id: "S09",
  cast: ["rider", "stocking", "bell", "gift", "snowman", "bauble", "banner2026"],
  fov: 40,
  cam: {
    pos: track([
      [240, [-0.04, 1.34, 12.58]], [249, [0.4, 1.5, 11.9]], [258, [0.98, 1.76, 11.2]],
      [264, [1.4, 1.92, 10.7]], [272, [1.74, 2.07, 10.16]],
    ]),
    look: track([
      [240, [-0.04, 0.54, 2.61]], [249, [0.4, 0.42, 1.96]], [258, [0.98, 0.32, 1.31]],
      [264, [1.4, 0.48, 0.81]], [272, [1.74, 0.83, 0.24]],
    ]),
  },
  place: {
    stocking: track([[240, [0, 0, 0]], [272, [0, 0, 0]]]),
    bell: track([[240, [2.18, 0, -0.33]], [272, [2.18, 0, -0.33]]]),
    // the row behind, unprojected from the 258 sheet (screen 0.10/0.49/0.64/0.94 of the width at
    // depths 14/16/15/13 m): snowman left, then banner, gift, bauble left to right (not measured)
    snowman: track([[240, [-1.31, 0, -2.8]], [272, [-1.31, 0, -2.8]]]),
    banner2026: track([[240, [0.92, 0, -4.8]], [272, [0.92, 0, -4.8]]]),
    gift: track([[240, [1.84, 0, -3.8]], [272, [1.84, 0, -3.8]]]),
    bauble: track([[240, [3.32, 0, -1.8]], [272, [3.32, 0, -1.8]]]),
  },
  rider: {
    // ground points from the board box bottom rays x the camera height of each key
    pos: track([
      [240, [-0.82, 0, 0.79]], [249, [-0.18, -0.07, 0.59]], [258, [0.95, 0, 1.97]],
      [264, [2.05, 0.09, 0.34]], [272, [2.3, 0, -0.5]],
    ]),
    lean: track([[240, 0], [249, 0.22], [258, 0.2], [264, 0.58], [272, 0.3]]),
    // face towards the camera on the sheet at every key (front, front-right at 264): the fitter
    // cannot see facing, so it is locked (fitLock) and typed by eye
    yaw: track([[240, -0.3], [249, -0.1], [258, 0], [264, 0.3], [272, 0.5]]),
    boardOff: track([[240, [0.01, 0.13, 0]], [249, [0, 0.09, 0.34]], [258, [0.07, 0, -0.4]], [264, [0, -0.03, -0.07]], [272, [0, 0, 0]]]),
  },
  // read ONLY by the offline fitters: the yaw is set by eye from the sheet
  fitLock: (ch, f) => (ch === "yaw" ? { 240: -0.3, 249: -0.1, 258: 0, 264: 0.3, 272: 0.5 }[f] : undefined),
  // skyline: the sheets show a dense spruce row whose bases sit on the measured horizon
  // (0.30-0.39), i.e. only ~12-20 m out, plus small round hills peeking above it
  decor: [
    { t: "tree", p: [-7.5, -20], s: 5.6, y: -2.5 }, { t: "tree", p: [-5.0, -22], s: 4.2, y: -1.9 },
    { t: "tree", p: [-2.6, -20.5], s: 5.8, y: -2.6 }, { t: "tree", p: [-0.2, -23], s: 4.4, y: -2.0 },
    { t: "tree", p: [2.2, -21], s: 5.6, y: -2.5 }, { t: "tree", p: [4.6, -23.5], s: 4.2, y: -1.9 },
    { t: "tree", p: [7.0, -20.8], s: 5.4, y: -2.4 },
    { t: "tree", p: [-9, -29], s: 4.8, y: -2.2 }, { t: "tree", p: [-6.4, -31], s: 5.9, y: -2.7 },
    { t: "tree", p: [-3.8, -28.5], s: 4.4, y: -2.0 }, { t: "tree", p: [-1.2, -30.5], s: 5.7, y: -2.6 },
    { t: "tree", p: [1.4, -29], s: 4.6, y: -2.1 }, { t: "tree", p: [4.0, -31.5], s: 5.9, y: -2.7 },
    { t: "tree", p: [6.6, -29.2], s: 4.4, y: -2.0 }, { t: "tree", p: [9.2, -31], s: 5.6, y: -2.5 },
    { t: "hill", p: [-8, -60], s: 18 }, { t: "hill", p: [6, -70], s: 22 }, { t: "hill", p: [-1, -85], s: 26 },
    { t: "hill", p: [12, -55], s: 14 },
  ],
};
