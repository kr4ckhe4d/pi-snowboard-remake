import { track } from "../timeline.js";

// S03 50-77: the gift sweeps in from the lower right, stands left; the rider leans ~40 deg towards
// it with the board throwing spray at the lower right. The camera drifts right and back.
const gift = track([[51, [0.26, 0, -4.2]], [54, [-0.1, 0, -4.0]], [57, [-0.44, 0, -5.47]], [77, [-0.44, 0, -5.47]]]);
const riderPos = track([[51, [-0.34, 0.08, -8.18]], [54, [-0.02, 0.32, -8.44]], [60, [0.25, 0.15, -7.0]], [66, [0.41, 0.08, -6.35]], [72, [0.34, 0.0, -5.55]], [77, [0.49, 0.05, -4.01]]]);

export default {
  id: "S03",
  // T15: groove + spray from the cutting edge while the board carves round the gift
  fx: {
    groove: { w: 0.5 },
    spray: [{ f0: 56, f1: 77, n: 320, life: 18, size: 0.16, push: 2.0, lift: 0.9, grav: 2.6, lat: 0.8, turb: 1.3, op: 0.32, seed: 31 }],
  },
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
    yaw: track([[51, 0.15], [54, 0.1], [60, 0.05], [66, -0.05], [72, -0.1], [77, -0.25]]),
    // T09 session 29 zoom: the original's nose tip is the NEAR end at picture-left at 51, so the
    // board yaw sign flips there (session-28's -0.68 put the nose near-right); 60+ was right.
    // T10c fit (out/fit-t10c-run2.txt, YXZ order); 54 has no board box (the gift hides it) and
    // keeps its old value as the interpolation waypoint
    // T10c sheet pass: nose re-signs 66/77 by -pi (render-preserving at the keys); removes the
    // ~pi sweeps between keys that showed as a foreshortened board at 53-57/73-76 on the strip
    // 77 re-signed by -pi (no gate moved); 66 kept at the fit: the -pi re-sign there flipped the
    // side gate (66 should show the top) - a nose swap is NOT render-preserving when roll/pitch
    // tilt the normal against the view
    boardYaw: track([[50, -1.052], [51, -1.052], [52, -1.061], [53, -1.070], [54, -1.082], [55, -1.098], [56, -1.117], [57, -1.137], [58, -1.157], [59, -1.176], [60, -1.192], [61, -1.209], [62, -1.224], [63, -1.238], [64, -1.252], [65, -1.267], [66, -1.284], [67, -1.274], [68, -1.268], [69, -1.264], [70, -1.258], [71, -1.249], [72, -1.233], [73, -1.263], [74, -1.287], [75, -1.307], [76, -1.327], [77, -1.348]]),
    boardRoll: track([[50, 0.548], [51, 0.548], [52, 0.535], [53, 0.522], [54, 0.509], [55, 0.496], [56, 0.484], [57, 0.471], [58, 0.458], [59, 0.445], [60, 0.432], [61, 0.443], [62, 0.454], [63, 0.465], [64, 0.476], [65, 0.487], [66, 0.498], [67, 0.465], [68, 0.431], [69, 0.398], [70, 0.365], [71, 0.331], [72, 0.298], [73, 0.125], [74, -0.048], [75, -0.220], [76, -0.393], [77, -0.566]]),
    boardPitch: track([[50, -0.098], [51, -0.098], [52, -0.098], [53, -0.098], [54, -0.099], [55, -0.099], [56, -0.099], [57, -0.099], [58, -0.100], [59, -0.100], [60, -0.100], [61, -0.095], [62, -0.089], [63, -0.084], [64, -0.079], [65, -0.073], [66, -0.068], [67, -0.072], [68, -0.077], [69, -0.081], [70, -0.085], [71, -0.090], [72, -0.094], [73, -0.091], [74, -0.088], [75, -0.086], [76, -0.083], [77, -0.080]]),
    // T09 session 28 strip: the fitter's 1.15 at 54 laid the body horizontal (the gift hides the
    // body box there, so nothing pulled it back); the original rides an upright ~30 deg lean.
    lean: track([[51, 0.5], [54, 0.55], [60, 0.65], [66, 0.56], [72, 0.36], [77, 0.45]]),
    // T09: sheet f51 both arms open; f54 the right arm raises; f60-72 the left arm reaches
    // toward the gift while the right stays behind the body; f77 both open leaving
    // T09 session 29 zoom: the face is front-on at 51/54 (goggles symmetric), so headTurn ~0;
    // it turns toward the gift (picture-left) only from 60 on
    headTurn: track([[51, 0], [54, 0], [60, -0.2], [66, -0.15], [72, -0.05], [77, 0.05]]),
    // T09 session 29 zoom: the original's mittens sit IN FRONT of the chest (bent look = small
    // spread + strong forward pitch), not out to the sides; with lean 0.5 even spread 0.3 read as
    // tilted sticks, so the spread stays under 0.25 until 77
    armL: track([[51, [0.15, -1.2, 0]], [54, [0.15, -1.2, 0]], [60, [0.2, -1.15, 0]], [66, [0.2, -1.15, 0]], [72, [0.25, -1.05, 0]], [77, [0.35, -1.0, 0]]]),
    // T09 session 28/29: the right arm stays in front of the chest too; the twist that raised it
    // to a horizontal stick is gone
    armR: track([[51, [0.15, -1.2, 0]], [54, [0.2, -1.25, 0]], [60, [0.2, -1.15, 0]], [66, [0.2, -1.15, 0]], [72, [0.25, -1.05, 0]], [77, [0.35, -1.0, 0.2]]]),
    headTilt: track([[51, -0.17], [54, -0.2], [60, 0.25], [66, 0.3], [72, 0.25], [77, 0.15]]),
    // T09: head tilts TOWARD the gift (picture-left = positive), and the board sits right of
    // the boots at 72/77 with the nose down-right
    // T10c fit (out/fit-t10c-run2.txt); 54 keeps its old offset (no board box there)
    boardOff: track([[50, [-0.012, -0.002, 0.274]], [51, [-0.012, -0.002, 0.274]], [52, [-0.011, -0.008, 0.272]], [53, [-0.009, -0.015, 0.269]], [54, [-0.008, -0.021, 0.267]], [55, [-0.007, -0.028, 0.264]], [56, [-0.005, -0.034, 0.262]], [57, [-0.004, -0.041, 0.259]], [58, [-0.003, -0.047, 0.257]], [59, [-0.001, -0.054, 0.254]], [60, [0.000, -0.060, 0.252]], [61, [0.010, -0.053, 0.293]], [62, [0.020, -0.047, 0.335]], [63, [0.030, -0.040, 0.376]], [64, [0.040, -0.033, 0.417]], [65, [0.050, -0.027, 0.459]], [66, [0.060, -0.020, 0.500]], [67, [0.085, -0.020, 0.442]], [68, [0.109, -0.021, 0.383]], [69, [0.134, -0.021, 0.325]], [70, [0.159, -0.021, 0.267]], [71, [0.183, -0.022, 0.208]], [72, [0.208, -0.022, 0.150]], [73, [0.176, -0.020, 0.116]], [74, [0.144, -0.019, 0.081]], [75, [0.112, -0.017, 0.047]], [76, [0.080, -0.016, 0.012]], [77, [0.048, -0.014, -0.022]]])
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