import { track } from "../timeline.js";

// S03 50-77: the gift sweeps in from the lower right, stands left; the rider leans ~40 deg towards
// it with the board throwing spray at the lower right. The camera drifts right and back.
const gift = track([[51, [0.26, 0, -4.2]], [54, [-0.1, 0, -4.0]], [57, [-0.44, 0, -5.47]], [77, [-0.44, 0, -5.47]]]);
const riderPos = track([[51, [-0.34, 0.08, -8.18]], [54, [-0.02, 0.32, -8.44]], [60, [0.25, 0.15, -7.0]], [66, [0.41, 0.08, -6.35]], [72, [0.34, 0.0, -5.55]], [77, [0.49, 0.05, -4.01]]]);

export default {
  id: "S03",
  cast: ["rider", "gift", "banner2026"],
  // T03d2: the 2026 cloth reads x1.34 at 51; 0.92 about the cloth centre brings 51/77/102/108 in
  scale: { banner2026: 0.92 },
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md).
  // The gift stands ~1.2 m nearer than the rider's head: focus between the two keeps both sharp
  // while the trees behind and the snow in front go soft, as in the original.
  lens: 0.012,
  sky: { top: "#9ba3b1", hor: "#d6cec6" },
  snow: 1.02,
  focus: (tf, cam) => {
    const g = gift(tf), r = riderPos(tf);
    const mx = (g[0] + r[0]) / 2, my = (0.5 + r[1] + 0.95) / 2, mz = (g[2] + r[2]) / 2;
    return Math.hypot(cam.position.x - mx, cam.position.y - my, cam.position.z - mz);
  },
  cam: {
    pos: track([[51, [-0.4, 0.7, -1.94]], [54, [-0.4, 0.65, -1.94]], [57, [-0.4, 0.75, -1.94]], [60, [-0.11, 0.75, -0.92]], [66, [0.07, 0.76, 0.22]], [72, [0.17, 0.72, 1.18]], [77, [0.27, 0.76, 1.46]]]),
    look: track([[51, [-0.4, 0.39, -11.94]], [54, [-0.4, 0.25, -11.93]], [57, [-0.4, 0.44, -11.93]], [60, [-0.11, 0.36, -10.91]], [66, [0.07, 0.31, -9.77]], [72, [0.17, 0.27, -8.81]], [77, [0.27, 0.24, -8.53]]]),
  },
  place: {
    gift,
    banner2026: track([[51, [-0.55, 0, -12.98]], [54, [-0.79, 0, -14.66]], [57, [-0.95, 0, -13.27]], [60, [-0.96, 0, -13.02]], [66, [-1.03, 0, -12.07]], [72, [-1.39, 0, -8.99]], [77, [-2.25, 0, -10.09]]]),
  },
  // the fitter cannot resolve yaw at f54 (the gift hides the body): keep it between the keys
  fitLock: (ch, f) => (ch === "yaw" && f === 54 ? 0.49 : undefined),
  rider: {
    pos: riderPos,
    yaw: track([[51, 0.35], [54, 0.4], [60, 0.05], [66, -0.05], [72, -0.1], [77, -0.25]]),
    boardYaw: track([[51, -0.68], [54, -0.56], [60, -0.9], [66, -0.38], [72, -0.37], [77, 2.41]]),
    // T09 session 28 strip: the fitter's 1.15 at 54 laid the body horizontal (the gift hides the
    // body box there, so nothing pulled it back); the original rides an upright ~30 deg lean.
    lean: track([[51, 0.5], [54, 0.55], [60, 0.65], [66, 0.56], [72, 0.36], [77, 0.45]]),
    // T09: sheet f51 both arms open; f54 the right arm raises; f60-72 the left arm reaches
    // toward the gift while the right stays behind the body; f77 both open leaving
    headTurn: track([[51, 0.1], [54, 0.2], [60, -0.15], [66, -0.1], [72, -0.05], [77, 0.05]]),
    armL: track([[51, [0.6, -0.7, 0]], [54, [0.7, -0.7, 0]], [60, [0.8, -0.7, 0]], [66, [0.8, -0.7, 0]], [72, [0.8, -0.7, 0]], [77, [0.7, -0.7, 0]]]),
    // T09 session 28 strip: spread 1.7 at 54 was a horizontal stick (the strip read as a lying
    // body); the original raises the right arm diagonally up-right at ~45 deg there.
    armR: track([[51, [0.6, -0.7, 0]], [54, [1.2, -0.6, 0]], [60, [0.55, -1.15, 0.4]], [66, [0.55, -1.15, 0.4]], [72, [0.55, -1.15, 0.4]], [77, [0.6, -1.1, 0.3]]]),
    headTilt: track([[51, -0.17], [54, -0.2], [60, 0.25], [66, 0.3], [72, 0.25], [77, 0.15]]),
    // T09: head tilts TOWARD the gift (picture-left = positive), and the board sits right of
    // the boots at 72/77 with the nose down-right
    boardOff: track([[51, [0.0, 0.01, 0.0]], [54, [0.0, -0.01, 0.0]], [60, [0.0, -0.06, 0.0]], [66, [0.01, 0.0, 0.45]], [72, [0.09, -0.01, -0.4]], [77, [0.02, -0.03, -0.22]]])
  },
  decor: [
    // session 24 tried bigger/closer trees matching the sheet's original sizes, but the colour
    // gate went 14.6 -> 15.7 (f54 25.4): the extra white canopy fills zones where the original
    // has bare snow. REVERTED to the session-23 row; the size/position residual stays for a
    // camera-owning or colour-only pass (see decisions.md)
    { t: "tree", p: [-4.5, -10], s: 1.6 }, { t: "tree", p: [-2, -13], s: 1.2 },
    { t: "tree", p: [3.5, -11], s: 1.7 }, { t: "tree", p: [1.5, -15], s: 1.2 },
    { t: "hill", p: [5, -26], s: 5 }, { t: "hill", p: [-5, -30], s: 4.5 },
  ],
};