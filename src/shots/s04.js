import { track } from "../timeline.js";

// S04 78-119: gift and banner slide out right past a huge tree; the snowman sweeps in from the
// left front and stands right; the rider drops into a carve (102-111), then swings up heading
// right in front of the snowman.
export default {
  id: "S04",
  // T15: the carve behind the board (hand on the snow, body flat) throws a big plume 100-113
  fx: {
    groove: { w: 0.55 },
    spray: [{ f0: 100, f1: 113, n: 340, life: 18, size: 0.16, push: 2.0, lift: 0.9, grav: 2.6, lat: 0.9, turb: 1.3, op: 0.34, seed: 41 }],
  },
  cast: ["rider", "gift", "snowman", "banner2026"],
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.015,
  sky: { top: "#93a7b4" },
  snow: 1.03,
  shade: [{ p: [-8, 0], h: 3, w: 14, yaw: -1.044 }],
  cam: {
    pos: track([[78, [0.8, 0.48, -2.2]], [84, [0.8, 0.54, -2.2]], [90, [0.8, 0.56, -2.2]], [96, [0.8, 0.63, -2.2]], [102, [-0.13, 0.59, -0.28]], [108, [-0.37, 0.56, 0.91]], [114, [-0.3, 0.64, 1.56]], [119, [-0.3, 0.81, 1.56]]]),
    look: track([[78, [0.8, 0.35, -12.2]], [84, [0.8, 0.35, -12.2]], [90, [0.8, 0.37, -12.2]], [96, [0.8, 0.44, -12.2]], [102, [-0.13, 0.4, -10.28]], [108, [-0.37, 0.37, -9.09]], [114, [-0.3, 0.32, -8.43]], [119, [-0.3, 0.23, -8.42]]]),
  },
  place: {
    gift: track([[78, [0.1, 0, -12.5]], [84, [0.9, 0, -12.5]], [90, [2.0, 0, -12.5]]]),
    banner2026: track([[78, [4.4, 0, -16.6]], [84, [3.8, 0, -16.4]], [90, [3.25, 0, -16.28]], [102, [2.46, 0, -10.92]], [108, [1.81, 0, -9.56]], [119, [1.81, 0, -9.56]]]),
    snowman: track([[92, [-1.6, 0, -4.5]], [96, [0.55, 0, -7.48]], [119, [0.55, 0, -7.48]]]),
  },
  // fitLock keeps the orientation right in the two phases the fitter could not resolve on its own
  // (T03d2: the side-on boards of 78-90 and the carve into the camera at 102-108 are from the
  // orientation probe, size-aware)
  fitLock: (ch, f) => {
    if (f <= 90) {
      const P = { 78: [1.0, -9.3], 84: [0.89, -8.2], 90: [0.55, -7.95] }[f];
      const O = { 78: [-1.57, 0, 3.73], 84: [-1.67, 0, 2.61], 90: [-1.6, 0, 2.72] }[f];
      if (P && ch === "x") return P[0];
      if (P && ch === "z") return P[1];
      if (O) return { yaw: O[0], lean: O[1], boardYaw: O[2] }[ch];
      return undefined;
    }
    return { 114: { yaw: 1.2, lean: -0.2 }, 119: { yaw: 1.4 } }[f]?.[ch];
  },
  rider: {
    pos: track([[78, [1.0, -0.03, -9.3]], [84, [0.89, 0.0, -8.2]], [90, [0.55, 0.01, -7.95]], [96, [-0.45, 0, -7.4]], [102, [-0.75, 0.11, -8.37]], [108, [-0.62, 0.02, -5.31]], [114, [-0.62, -0.1, -7.3]], [119, [-0.62, 0.0, -6.79]]]),
    yaw: track([[78, -0.55], [84, -0.6], [90, -0.65], [96, -0.65], [102, -0.2], [108, -0.1], [114, 0.25], [119, -0.2]]),
    // T09: the face is towards the camera at 78-96 (the sheet shows goggle and muzzle), the
    // board lies oblique with its nose to picture-LEFT and the right end farther: body yaw ~-0.6
    // with boardYaw ~1.07 puts the world span at ~2.5 rad (left-far). The old 3.0 read as a
    // symmetric front-on banana. T09 session 29: 102-119 the old yaws (-0.95/-1.54/1.2/1.4) read
    // as BACK views on the zoom sheet and full stills; the original shows the face (goggles) at
    // every one of them, so the body turns back to ~0 while lean/headTurn carry the carve.
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): the board lies flat on the snow running the
    // measured way; 96 has no board box and keeps its old value as the waypoint
    // T10c sheet pass: nose re-signs (90/102/119 by -pi, the board is symmetric so the rendered
    // line/side/box at the keys do not move) - the raw fit deltas of ~pi made the board sweep
    // through the camera-facing stub between keys (the tilt wobble at 83/93 on the strip).
    // 119 re-signed by -pi (no gate moved); 90/102 kept at the fit: the -pi re-signs moved the
    // slope gate at 90 (+20 vs -5) and the side gate at 102 - a nose swap is NOT render-preserving
    // when roll/pitch tilt the normal against the view
    boardYaw: track([[78, -0.009], [79, -0.000], [80, 0.008], [81, 0.016], [82, 0.025], [83, 0.033], [84, 0.041], [85, 0.051], [86, 0.062], [87, 0.073], [88, 0.082], [89, 0.089], [90, 0.091], [91, 0.091], [92, 0.091], [93, 0.091], [94, 0.091], [95, 0.091], [96, 0.091], [97, 0.065], [98, -0.005], [99, -0.099], [100, -0.201], [101, -0.293], [102, -0.359], [103, -0.550], [104, -0.723], [105, -0.886], [106, -1.048], [107, -1.217], [108, -1.401], [109, -1.470], [110, -1.560], [111, -1.656], [112, -1.747], [113, -1.818], [114, -1.856], [115, -1.921], [116, -1.936], [117, -1.922], [118, -1.901], [119, -1.894]]),
    boardRoll: track([[78, 0.682], [79, 0.668], [80, 0.655], [81, 0.641], [82, 0.627], [83, 0.614], [84, 0.600], [85, 0.549], [86, 0.498], [87, 0.447], [88, 0.396], [89, 0.345], [90, 0.294], [91, 0.273], [92, 0.253], [93, 0.232], [94, 0.212], [95, 0.191], [96, 0.171], [97, 0.150], [98, 0.130], [99, 0.109], [100, 0.089], [101, 0.069], [102, 0.048], [103, 0.054], [104, 0.059], [105, 0.065], [106, 0.071], [107, 0.076], [108, 0.082], [109, 0.160], [110, 0.239], [111, 0.317], [112, 0.395], [113, 0.474], [114, 0.552], [115, 0.550], [116, 0.548], [117, 0.546], [118, 0.544], [119, 0.542]]),
    boardPitch: track([[78, -0.120], [79, -0.114], [80, -0.109], [81, -0.103], [82, -0.097], [83, -0.092], [84, -0.086], [85, -0.085], [86, -0.084], [87, -0.083], [88, -0.082], [89, -0.081], [90, -0.080], [91, -0.079], [92, -0.077], [93, -0.075], [94, -0.074], [95, -0.073], [96, -0.071], [97, -0.070], [98, -0.068], [99, -0.067], [100, -0.065], [101, -0.064], [102, -0.062], [103, -0.046], [104, -0.031], [105, -0.015], [106, 0.001], [107, 0.016], [108, 0.032], [109, 0.045], [110, 0.059], [111, 0.072], [112, 0.085], [113, 0.099], [114, 0.112], [115, 0.067], [116, 0.022], [117, -0.022], [118, -0.067], [119, -0.112]]),
    // T09 session 29: 114 is still the deep carve of the original (body ~50 deg off vertical,
    // one hand on the snow); the old -0.2 stood it upright on the zoom sheet. But the old 108
    // -1.32 swung the head a full metre right of the boots while the original's head sits only a
    // little off them: the carve lean is shallower than the fitted value
    lean: track([[78, 0], [96, 0], [102, -0.8], [108, -0.5], [114, -0.7], [119, -0.45]]),
    // T09: 78-96 arms folded in front of the chest; 102-108 the carve with one hand on the
    // snow and the other arm back for balance; 114 one arm up, 119 both open
    // T09 session 28 strip: 78-96 the original's arms are FOLDED across the chest - with one
    // arm segment that means a NEGATIVE spread (the mitten crosses inboard of the shoulder);
    // 114 both arms open wide as on the sheet.
    armL: track([[78, [-0.35, -1.25, -0.2]], [84, [-0.3, -1.25, -0.2]], [90, [-0.2, -1.25, -0.3]], [96, [-0.2, -1.25, -0.3]], [102, [0.5, 0.5, 0]], [108, [0.5, 0.5, 0]], [114, [1.5, -0.2, 0]], [119, [1.4, 0, 0]]]),
    armR: track([[78, [-0.35, -1.15, 0.2]], [84, [-0.3, -1.15, 0.2]], [90, [-0.2, -1.2, 0.3]], [96, [-0.2, -1.2, 0.3]], [102, [0.85, 0.25, 0]], [108, [0.9, 0.25, 0]], [114, [1.5, -0.2, 0]], [119, [1.3, -0.2, 0]]]),
    // T09 session 29: with the body yaw now ~-0.6 the head needs only -0.35 to put the face at
    // the original's left three-quarter (yaw + headTurn ~ -0.95)
    headTurn: track([[78, -0.35], [84, -0.35], [90, -0.35], [96, -0.35], [102, -0.2], [108, -0.2], [114, 0.2], [119, 0.1]]),
    // T09: the body yaw changed (face to camera), so the local board offsets are re-rotated by
    // -(new-old) yaw to keep the same WORLD pivot the fitter matched
    // T09 session 29: with the new yaws the old pre-rotated offsets threw the board to the left of
    // the boots at 114/119; recentre under the boots (the original carries it centred)
    // T10c fit (out/fit-t10c-run2.txt); the offsets re-centre the board box under the new pose
    boardOff: track([[78, [0.160, 0.010, 0.186]], [79, [0.164, 0.015, 0.216]], [80, [0.168, 0.021, 0.245]], [81, [0.172, 0.026, 0.275]], [82, [0.176, 0.031, 0.305]], [83, [0.180, 0.037, 0.334]], [84, [0.184, 0.042, 0.364]], [85, [0.231, 0.045, 0.387]], [86, [0.279, 0.049, 0.409]], [87, [0.326, 0.052, 0.432]], [88, [0.373, 0.055, 0.455]], [89, [0.421, 0.059, 0.477]], [90, [0.468, 0.062, 0.500]], [91, [0.417, 0.046, 0.417]], [92, [0.365, 0.030, 0.333]], [93, [0.314, 0.015, 0.250]], [94, [0.262, -0.001, 0.167]], [95, [0.210, -0.017, 0.083]], [96, [0.159, -0.033, 0.000]], [97, [0.107, -0.049, -0.083]], [98, [0.056, -0.065, -0.167]], [99, [0.004, -0.081, -0.250]], [100, [-0.047, -0.096, -0.333]], [101, [-0.099, -0.112, -0.417]], [102, [-0.150, -0.128, -0.500]], [103, [-0.164, -0.103, -0.494]], [104, [-0.179, -0.078, -0.489]], [105, [-0.193, -0.053, -0.483]], [106, [-0.207, -0.028, -0.477]], [107, [-0.222, -0.003, -0.472]], [108, [-0.236, 0.022, -0.466]], [109, [-0.219, 0.025, -0.453]], [110, [-0.201, 0.029, -0.440]], [111, [-0.184, 0.032, -0.427]], [112, [-0.167, 0.035, -0.414]], [113, [-0.149, 0.039, -0.401]], [114, [-0.132, 0.042, -0.388]], [115, [-0.090, 0.025, -0.224]], [116, [-0.047, 0.008, -0.061]], [117, [-0.005, -0.010, 0.103]], [118, [0.038, -0.027, 0.266]], [119, [0.080, -0.044, 0.430]]]),
    headTilt: track([[78, -0.07], [90, -0.07], [102, -0.41], [108, -0.22], [114, 0.22], [119, -0.02]]),
    // T03d3: between the carve (108) and the swing-up (114) the original head grows ~x1.7 in the
    // picture (pose change the stand-in cannot pose); the head scales with it about its own centre
    headScale: track([[110, 1], [114, 1.4], [119, 1.35]]),
  },
  decor: [
    // session 24: giant shifted left (original f78 has it cut off at the left edge, f90-96
    // centre-left) and a medium spruce added at the left edge for f90-96 where the original
    // shows one there and the remake had bare snow
    { t: "tree", p: [-1.6, -14.5], s: 3.4 }, { t: "tree", p: [-5, -13], s: 1.8 }, { t: "tree", p: [-3.5, -12], s: 2.2 }, { t: "tree", p: [-1.5, -15], s: 1.2 },
    { t: "tree", p: [3, -13], s: 1.4 }, { t: "tree", p: [4.5, -16], s: 1.6 },
    { t: "hill", p: [-6, -30], s: 5 }, { t: "hill", p: [6, -28], s: 4.5 },
  ],
};