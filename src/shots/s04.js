import { track, trackLinear } from "../timeline.js";

// S04 78-119: gift and banner slide out right past a huge tree; the snowman sweeps in from the
// left front and stands right; the rider drops into a carve (102-111), then swings up heading
// right in front of the snowman.
export default {
  id: "S04",
  // T79 TAKE AWAY: the groove and the spray of S04 are gone (the splinters) - the original's
  // powder here is the picture-space cloud of src/clouds.js (T79 PART 1)
  fx: {},
  cast: ["rider", "gift", "snowman", "banner2026"],
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.015,
  // T37: the sky light casts no shadow here (the brown stain of the
  // jumps was its shadow where the blue is missing); the field and the mounds
  // carry the snow's colour instead
  light: { skyShadow: 0 },
  sky: { top: "#93a7b4", hor: "#e8e0dc", reach: 0.20 },
  snow: 1.03,
  shade: [{ p: [-11.5, 0], h: 3, w: 14, yaw: -1.044 }],  // s163: moved left - its shadow band stood on the f90/f119 snow calm spots
  cam: {
    pos: track([[78, [0.8, 0.48, -2.2]], [84, [0.8, 0.54, -2.2]], [90, [0.8, 0.56, -2.2]], [96, [0.8, 0.63, -2.2]], [102, [-0.13, 0.59, -0.28]], [108, [-0.37, 0.56, 0.91]], [114, [-0.3, 0.64, 1.56]], [119, [-0.3, 0.81, 1.56]]]),
    look: track([[78, [0.8, 0.35, -12.2]], [84, [0.8, 0.35, -12.2]], [90, [0.8, 0.37, -12.2]], [96, [0.8, 0.44, -12.2]], [102, [-0.13, 0.4, -10.28]], [108, [-0.37, 0.37, -9.09]], [114, [-0.3, 0.32, -8.43]], [119, [-0.3, 0.23, -8.42]]]),
  },
  place: {
    // T75: the measured snowman track (frame x z); T99: the tail rows - in f115-119 the snowman
    // slides behind the rider in the original (it stood still and the gate left after f114)
    snowman: track([[90, [-0.52, 0, -7.18]], [91, [-0.318, 0, -7.23]], [92, [-0.107, 0, -7.30]], [93, [0.131, 0, -7.32]], [94, [0.362, 0, -7.36]], [95, [0.566, 0, -7.45]], [96, [0.566, 0, -7.45]], [97, [0.872, 0, -8.07]], [98, [0.879, 0, -8.20]], [99, [0.75, 0, -7.83]], [100, [0.636, 0, -7.65]], [101, [0.50, 0, -7.40]], [102, [0.55, 0, -7.45]], [108, [0.54, 0, -7.34]], [112, [0.600, 0, -7.44]], [114, [0.517, 0, -7.48]], [115, [0.421, 0, -7.6]], [116, [0.421, 0, -7.6]], [117, [0.206, 0, -7.75]], [118, [0.065, 0, -7.9]], [119, [-0.120, 0, -8.04]]]),
  },
  // T75: the snowman's measured size (straight lines between the frames)
  scale: { snowman: trackLinear([[78, 0.88], [96, 0.88], [98, 0.92], [100, 0.94], [102, 0.965], [108, 1], [119, 1]]) },
  // T44: the gift and the 2026 gate small in the background as the original shows them at 78-114
  // (the table: frame, foot x, foot y, width in px of 720x1280; src/scenery.js stands each on the
  // snow under this shot's own camera ray, at most 24 m deep, and sizes it from the width). The
  // old place tracks stood them picture-right of where the original has them and the gift's scale
  // window popped it out at 90 while the original still showed it at 174 px
  scenery: {
    gift: { w: 0.68, table: [[78, 288, 735, 200], [80, 385, 732, 186], [82, 430, 727, 180], [84, 515, 725, 178], [86, 623, 722, 175], [88, 780, 722, 174]] },
    // T99: the gate's tail rows - it slides behind the rider at f115-119 instead of leaving
    banner2026: { w: 1.81, table: [[78, 340, 640, 229], [80, 357, 640, 225], [82, 376, 638, 222], [84, 417, 637, 217], [86, 478, 637, 215], [88, 577, 636, 211], [90, 682, 637, 211], [94, 784, 632, 212], [102, 770, 590, 190], [108, 688, 575, 178], [114, 578, 563, 164], [115, 545, 557, 162], [116, 545, 557, 162], [117, 484, 549, 160], [118, 450, 548, 160], [119, 414, 546, 159]] },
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
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[78, 0.06], [84, -0.129], [90, -0.227], [102, 0.183], [108, 0.066], [114, 0.237], [119, 0.1], [120, 0.1]]),
    // T15p: the size of the whole rider - body, head, board and boots together -
    // on top of riderScale/boardScale; straight lines between the keys, 1 where
    // nothing is given (the neck and headScale channels are gone, T15p step 1)
    // T15w s136: f90 x1.27 -> /1.27, f114 x0.86 -> /0.86 (rider gate head size)
    build: trackLinear([[84, 0.77], [90, 0.709], [102, 1.31], [108, 1], [114, 1.349], [119, 1.11]]),
    // s162: at 96 the original has NO rider box - he is hidden behind the snowman there; the old
    // [0.37, -7.9] stood him in front-left of it, and the brighter jacket (s161 cloth fix) put a
    // 36% own-colour cluster in the snowman's box (things gate). Park him behind it at its x.
    pos: track([[78, [0.97, 0.06, -8.91]], [84, [0.89, 0.08, -7.71]], [90, [0.55, 0.10, -7.91]], [96, [0.66, 0, -8.9]], [102, [-0.35, 0.09, -9.00]], [108, [-0.53, 0.03, -6.37]], [114, [-0.59, -0.01, -7.41]], [119, [-0.59, 0.04, -6.85]]]),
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
    boardYaw: track([[78, -0.17], [79, -0.1595], [80, -0.1503], [81, -0.1407], [82, -0.1316], [83, -0.1226], [84, -0.1152], [85, -0.1019], [86, -0.0875], [87, -0.073], [88, -0.0591], [89, -0.0476], [90, -0.0393], [91, -0.0584], [92, -0.0783], [93, -0.0968], [94, -0.1166], [95, -0.1344], [96, -0.1519], [97, -0.1969], [98, -0.2825], [99, -0.3937], [100, -0.5119], [101, -0.6202], [102, -0.7], [103, -0.8381], [104, -0.9582], [105, -1.0676], [106, -1.1757], [107, -1.2908], [108, -1.4202], [109, -1.3261], [110, -1.2519], [111, -1.1833], [112, -1.108], [113, -1.0128], [114, -0.8836], [115, -0.7886], [116, -0.6436], [117, -0.4708], [118, -0.29], [119, -0.1233]]),
    boardRoll: track([[78, -0.556], [79, -0.5254], [80, -0.4957], [81, -0.4651], [82, -0.4343], [83, -0.4046], [84, -0.3738], [85, -0.2633], [86, -0.1527], [87, -0.0422], [88, 0.0683], [89, 0.1788], [90, 0.2891], [91, 0.2907], [92, 0.2932], [93, 0.2956], [94, 0.297], [95, 0.2983], [96, 0.3006], [97, 0.3028], [98, 0.304], [99, 0.3052], [100, 0.3073], [101, 0.3083], [102, 0.3103], [103, 0.3133], [104, 0.3173], [105, 0.3203], [106, 0.3233], [107, 0.3272], [108, 0.3302], [109, 0.1751], [110, 0.02], [111, -0.1351], [112, -0.2901], [113, -0.4451], [114, -0.6], [115, -0.5914], [116, -0.5819], [117, -0.5733], [118, -0.5637], [119, -0.5552]]),
    boardPitch: track([[78, 0.108], [79, 0.1017], [80, 0.0966], [81, 0.0909], [82, 0.0855], [83, 0.0812], [84, 0.0762], [85, 0.0758], [86, 0.0763], [87, 0.0778], [88, 0.0802], [89, 0.0836], [90, 0.0883], [91, 0.0826], [92, 0.0767], [93, 0.0704], [94, 0.0628], [95, 0.0558], [96, 0.0486], [97, 0.0411], [98, 0.0334], [99, 0.0255], [100, 0.0165], [101, 0.0083], [102, 0], [103, -0.0052], [104, -0.0116], [105, -0.0169], [106, -0.0221], [107, -0.0285], [108, -0.0337], [109, -0.0477], [110, -0.0602], [111, -0.0736], [112, -0.0872], [113, -0.1004], [114, -0.1156], [115, -0.1082], [116, -0.1008], [117, -0.0933], [118, -0.0858], [119, -0.0782]]),
    // T09 session 29: 114 is still the deep carve of the original (body ~50 deg off vertical,
    // one hand on the snow); the old -0.2 stood it upright on the zoom sheet. But the old 108
    // -1.32 swung the head a full metre right of the boots while the original's head sits only a
    // little off them: the carve lean is shallower than the fitted value
    lean: track([[78, 0.08], [84, 0.04], [90, -0.04], [96, 0], [102, -0.09], [108, -0.26], [114, -0.61], [119, -0.36]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[78, -0.1558], [84, -0.0347], [90, 0.145], [102, 0.346], [108, 0.0433], [114, -0.4224], [119, -0.0319]]),
    headTurn: track([[78, 0.1239], [84, 0.1392], [90, 0.2736], [102, 1.7393], [108, 2.301], [114, 1.3875], [119, 0.9799]]),
    headTilt: track([[78, -0.1905], [84, -0.0677], [90, -0.2555], [102, 0.985], [108, 1], [114, 0.7306], [119, 0.3874]]),
    // T15g1: the carve folds the rider down over the board (original head/body 0.65-0.73 there)
    // T15g1 session 73: 114 swings UP out of the carve (original head 0.87 vs the remake's
    // 0.72) - the fold now carries the carve, so 114 drops back to a light crouch
    crouch: track([[102, 0.7], [108, 0.75], [114, 0.35]]),
    // T09: 78-96 arms folded in front of the chest; 102-108 the carve with one hand on the
    // snow and the other arm back for balance; 114 one arm up, 119 both open
    // T09 session 28 strip: 78-96 the original's arms are FOLDED across the chest - with one
    // arm segment that means a NEGATIVE spread (the mitten crosses inboard of the shoulder);
    // 114 both arms open wide as on the sheet.
    armL: track([[78, [-0.35, -1.25, -0.2]], [84, [-0.3, -1.25, -0.2]], [90, [-0.2, -1.25, -0.3]], [96, [-0.2, -1.25, -0.3]], [102, [0.5, 0.5, 0]], [108, [0.5, 0.5, 0]], [114, [1.5, -0.2, 0]], [119, [1.4, 0, 0]]]),
    armR: track([[78, [-0.35, -1.15, 0.2]], [84, [-0.3, -1.15, 0.2]], [90, [-0.2, -1.2, 0.3]], [96, [-0.2, -1.2, 0.3]], [102, [0.85, 0.25, 0]], [108, [0.9, 0.25, 0]], [114, [1.5, -0.2, 0]], [119, [1.3, -0.2, 0]]]),
    // T09 session 29: with the body yaw now ~-0.6 the head needs only -0.35 to put the face at
    // the original's left three-quarter (yaw + headTurn ~ -0.95)
    // T09: the body yaw changed (face to camera), so the local board offsets are re-rotated by
    // -(new-old) yaw to keep the same WORLD pivot the fitter matched
    // T09 session 29: with the new yaws the old pre-rotated offsets threw the board to the left of
    // the boots at 114/119; recentre under the boots (the original carries it centred)
    // T10c fit (out/fit-t10c-run2.txt); the offsets re-centre the board box under the new pose
    boardOff: track([[78, [0.17, -0.02, 0.20]], [79, [0.170, -0.013, 0.227]], [80, [0.170, -0.007, 0.253]], [81, [0.170, 0.000, 0.280]], [82, [0.170, 0.007, 0.307]], [83, [0.170, 0.013, 0.333]], [84, [0.17, 0.02, 0.36]], [85, [0.215, 0.022, 0.383]], [86, [0.260, 0.023, 0.407]], [87, [0.305, 0.025, 0.430]], [88, [0.350, 0.027, 0.453]], [89, [0.395, 0.028, 0.477]], [90, [0.44, 0.03, 0.50]], [91, [0.366, 0.020, 0.459]], [92, [0.292, 0.010, 0.418]], [93, [0.217, 0.000, 0.378]], [94, [0.143, -0.010, 0.337]], [95, [0.069, -0.020, 0.296]], [96, [-0.005, -0.030, 0.255]], [97, [-0.079, -0.040, 0.214]], [98, [-0.153, -0.050, 0.173]], [99, [-0.227, -0.060, 0.133]], [100, [-0.302, -0.070, 0.092]], [101, [-0.376, -0.080, 0.051]], [102, [-0.45, -0.09, 0.01]], [103, [-0.427, -0.073, -0.027]], [104, [-0.403, -0.057, -0.063]], [105, [-0.380, -0.040, -0.100]], [106, [-0.357, -0.023, -0.137]], [107, [-0.333, -0.007, -0.173]], [108, [-0.31, 0.01, -0.21]], [109, [-0.295, 0.013, -0.167]], [110, [-0.280, 0.017, -0.123]], [111, [-0.265, 0.020, -0.080]], [112, [-0.250, 0.023, -0.037]], [113, [-0.235, 0.027, 0.007]], [114, [-0.22, 0.03, 0.05]], [115, [-0.180, 0.008, 0.086]], [116, [-0.140, -0.014, 0.122]], [117, [-0.100, -0.036, 0.158]], [118, [-0.060, -0.058, 0.194]], [119, [-0.02, -0.08, 0.23]]]),
  },
  // T18b: the shot's old decor trees and hills are thrown away - the background group of
  // src/background.js (data in src/background-data.js) hangs them on the camera and turns
  // them as one piece.
};