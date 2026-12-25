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
    boardYaw: track([[78, -1.021], [79, -1.012], [80, -1.004], [81, -0.996], [82, -0.987], [83, -0.979], [84, -0.971], [85, -0.967], [86, -0.962], [87, -0.957], [88, -0.953], [89, -0.952], [90, -0.956], [91, -0.959], [92, -0.962], [93, -0.964], [94, -0.967], [95, -0.970], [96, -0.973], [97, -1.003], [98, -1.075], [99, -1.173], [100, -1.277], [101, -1.373], [102, -1.441], [103, -1.416], [104, -1.374], [105, -1.322], [106, -1.269], [107, -1.223], [108, -1.192], [109, -1.203], [110, -1.234], [111, -1.272], [112, -1.305], [113, -1.317], [114, -1.297], [115, -1.272], [116, -1.196], [117, -1.091], [118, -0.980], [119, -0.882]]),
    boardRoll: track([[78, 0.268], [79, 0.307], [80, 0.347], [81, 0.386], [82, 0.425], [83, 0.465], [84, 0.504], [85, 0.396], [86, 0.289], [87, 0.181], [88, 0.073], [89, -0.034], [90, -0.142], [91, -0.144], [92, -0.146], [93, -0.148], [94, -0.149], [95, -0.151], [96, -0.153], [97, -0.155], [98, -0.157], [99, -0.159], [100, -0.160], [101, -0.162], [102, -0.164], [103, -0.087], [104, -0.010], [105, 0.067], [106, 0.144], [107, 0.221], [108, 0.298], [109, 0.357], [110, 0.416], [111, 0.475], [112, 0.534], [113, 0.593], [114, 0.652], [115, 0.645], [116, 0.638], [117, 0.632], [118, 0.625], [119, 0.618]]),
    boardPitch: track([[78, -0.076], [79, -0.080], [80, -0.084], [81, -0.088], [82, -0.092], [83, -0.096], [84, -0.100], [85, -0.099], [86, -0.097], [87, -0.096], [88, -0.095], [89, -0.093], [90, -0.092], [91, -0.081], [92, -0.069], [93, -0.058], [94, -0.047], [95, -0.035], [96, -0.024], [97, -0.013], [98, -0.001], [99, 0.010], [100, 0.021], [101, 0.033], [102, 0.044], [103, 0.039], [104, 0.033], [105, 0.028], [106, 0.023], [107, 0.017], [108, 0.012], [109, 0.030], [110, 0.048], [111, 0.066], [112, 0.084], [113, 0.102], [114, 0.120], [115, 0.114], [116, 0.107], [117, 0.101], [118, 0.094], [119, 0.088]]),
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
    boardOff: track([[78, [0.184, -0.020, 0.192]], [79, [0.185, -0.011, 0.223]], [80, [0.186, -0.001, 0.253]], [81, [0.187, 0.008, 0.284]], [82, [0.188, 0.017, 0.315]], [83, [0.189, 0.027, 0.345]], [84, [0.190, 0.036, 0.376]], [85, [0.236, 0.040, 0.391]], [86, [0.283, 0.045, 0.405]], [87, [0.329, 0.049, 0.420]], [88, [0.375, 0.053, 0.435]], [89, [0.422, 0.058, 0.449]], [90, [0.468, 0.062, 0.464]], [91, [0.416, 0.047, 0.384]], [92, [0.365, 0.031, 0.303]], [93, [0.314, 0.016, 0.223]], [94, [0.262, 0.001, 0.143]], [95, [0.210, -0.015, 0.062]], [96, [0.159, -0.030, -0.018]], [97, [0.107, -0.045, -0.098]], [98, [0.056, -0.061, -0.179]], [99, [0.004, -0.076, -0.259]], [100, [-0.047, -0.091, -0.339]], [101, [-0.099, -0.107, -0.420]], [102, [-0.150, -0.122, -0.500]], [103, [-0.166, -0.096, -0.496]], [104, [-0.183, -0.070, -0.493]], [105, [-0.199, -0.044, -0.489]], [106, [-0.215, -0.018, -0.485]], [107, [-0.232, 0.008, -0.482]], [108, [-0.248, 0.034, -0.478]], [109, [-0.230, 0.036, -0.465]], [110, [-0.211, 0.039, -0.453]], [111, [-0.193, 0.041, -0.440]], [112, [-0.175, 0.043, -0.427]], [113, [-0.156, 0.046, -0.415]], [114, [-0.138, 0.048, -0.402]], [115, [-0.098, 0.028, -0.232]], [116, [-0.058, 0.009, -0.063]], [117, [-0.018, -0.011, 0.107]], [118, [0.022, -0.030, 0.276]], [119, [0.062, -0.050, 0.446]]]),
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