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
    // the row behind, left to right as the sheet shows it at 258 (not measured, by eye)
    snowman: track([[240, [-1.3, 0, -0.4]], [272, [-1.3, 0, -0.4]]]),
    banner2026: track([[240, [-0.15, 0, -0.4]], [272, [-0.15, 0, -0.4]]]),
    gift: track([[240, [0.58, 0, -0.36]], [272, [0.58, 0, -0.36]]]),
    bauble: track([[240, [1.85, 0, -0.36]], [272, [1.85, 0, -0.36]]]),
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
  decor: [
    { t: "tree", p: [-6, 6], s: 1.4 }, { t: "tree", p: [-4.2, 4.5], s: 1.2 },
    { t: "tree", p: [4.6, 5.5], s: 1.3 }, { t: "tree", p: [6.5, 4], s: 1.2 },
    { t: "hill", p: [-3, -6], s: 4 }, { t: "hill", p: [4, -7], s: 5 },
  ],
};
