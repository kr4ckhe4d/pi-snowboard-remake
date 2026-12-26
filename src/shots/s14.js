import { track, trackLinear } from "../timeline.js";

// S14 464-487: rider rides right and towards us, the house leaves left; the camera rises
// (474-480: nothing but snow behind) and sinks again; the rider leans more and more.
// Cameras solved offline (scripts/solve-t03b.mjs): height/ground from the wreath boxes at
// 464-477 (wreath world carried from S12/S13), 483/487 by eye (no still things measured).
export default {
  id: "S14",
  cast: ["rider", "wreath", "house", "banner2026", "bauble", "snowman", "stocking"],
  // T15z-a: the track he has left - three short world curves, one per gate cluster (the gate
  // places of f471/f477/f483 scatter by metres between frames, so one curve cannot be
  // screen-horizontal through all of them; scripts/t15za-fit.py fitted each cluster). The
  // windows cross-fade through the 2-mesh pool; C stops at 485 so f487 (already passing)
  // keeps the snow it has
  fx: {
    groove: {
      abs: [
        { f0: 464, f1: 475, xf: 2, w: 0.8, op: 1.0,
          p: [[-2.77, -23.655], [1.215, -22.68], [1.803, -22.344], [6.402, -21.208], [9.007, -19.194]] },
        { f0: 473, f1: 482, xf: 2, w: 0.95, op: 1.0,
          p: [[-2.961, -26.552], [-0.959, -25.152], [0.958, -24.802], [3.069, -24.258], [4.447, -23.401], [7.41, -23.143], [10.05, -21.169]] },
        { f0: 480, f1: 485, xf: 2, w: 1.2, op: 1.0,
          p: [[-2.114, -25.491], [-0.81, -26.501], [0.329, -26.786], [2.557, -27.4], [3.403, -28.71]] },
      ],
    },
  },
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.04,
  sky: { top: "#76909f" },
  // T05 session 21: sunlit snow read +11 L and the mid band +13 L over the original at f471
  // (keys snowLit #d3cdd1): weaker sun, a touch less albedo
  snow: 0.91,
  light: { sunInt: 5.9 },
  shade: [{ p: [-9, -12], h: 3, w: 14, yaw: -1.044 }],
  cam: {
    pos: track([
      [464, [-2.74, 1.04, -2.16]], [471, [-0.46, 1.1, -7.15]], [477, [2.86, 2.3, -6.62]],
      [483, [3.6, 1.5, -7.1]], [487, [4.2, 1.0, -7.3]],
    ]),
    look: track([
      [464, [-2.74, 0.68, -7.15]], [471, [-0.46, 0.55, -12.12]], [477, [2.86, 0.9, -11.6]],
      [483, [3.6, 0.42, -12.0]], [487, [4.2, 0.55, -12.27]],
    ]),
  },
  place: {
    // the house is not measured here; slide it out to the left so it leaves the picture as in the original
    house: track([[464, [-6.5, 0, -19]], [467, [-5, 0, -16]], [471, [-10, 0, -12]], [477, [-12, 0, -10]], [483, [-12, 0, -10]], [487, [-12, 0, -10]]]),
    wreath: track([[464, [-0.06, 0, -37.46]], [471, [0.08, 0, -44.07]], [477, [-0.52, 0, -43.71]]]),
    // T15z-b2: the passed things at their `far` boxes (scripts/t15zb-place.py); the scale
    // windows hide them outside their frames (483/487 bauble, 471/477 snowman+stocking)
    banner2026: track([[471, [12.0, 0, -69.0]], [477, [16.0, 0, -79.0]], [483, [1.0, 0, -79.0]], [487, [-6.0, 0, -80.0]]]),
    bauble: track([[483, [4.0, 0, -29.0]], [487, [-2.0, 0, -60.188]]]),
    snowman: track([[471, [9.0, 0, -80.0]], [477, [11.0, 0, -80.0]]]),
    stocking: track([[471, [6.0, 0, -80.0]], [477, [6.0, 0, -80.0]]]),
  },
  scale: {
    // T15z-b2: passed things only around their far frames; snowman over BASE_SCALE 1.3
    banner2026: trackLinear([[464, 0], [469, 0], [471, 2.4], [477, 2.3], [483, 1.5], [487, 1.5]]),
    bauble: trackLinear([[464, 0], [481, 0], [483, 1.1], [487, 1.986]]),
    snowman: trackLinear([[464, 0], [469, 0], [471, 1.0], [477, 1.154], [479, 0], [487, 0]]),
    stocking: trackLinear([[464, 0], [469, 0], [471, 1.4], [477, 1.5], [479, 0], [487, 0]]),
  },
  // rider tracks from scripts/fit-t02.mjs (yaw locked to the sheet, y 0)
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[464, 0.036], [471, 0.036], [477, 0.058], [483, 0.057], [487, 0.094], [488, 0.094]]),
    // T15p: the size of the whole rider - body, head, board and boots together -
    // on top of riderScale/boardScale; straight lines between the keys, 1 where
    // nothing is given (the neck and headScale channels are gone, T15p step 1)
    build: trackLinear([[483, 1], [487, 1.14]]),
    pos: track([[464, [-3.85, 0.17, -10.48]], [471, [-0.71, 0.08, -13.62]], [477, [2.60, 0.13, -13.42]], [483, [4.14, 0.01, -13.41]], [487, [4.94, 0.07, -14.42]]]),
    // T10 session 31: lean 0.55 at 483 moved the fitted head/body 68/96 px (the fitter's root
    // compensated the old 1.07): kept at 1.07/0.63 - place gates over the tilt read; the sheet's
    // ~30 deg tilt is partly the leg swing the no-knee rig cannot make
    // T15g1: the deep lean of 483 folds the rider down (original up 1.03)
    // T15g1 session 73: the fold carries the drop now, so the values stay at the old 0.6 (the
    // first attempt at 0.25-0.35 raised the head ABOVE the baseline at 471/477); 483 hops folded
    crouch: track([[464, 0.6], [477, 0.6], [483, 0.6]]),
    lean: track([[464, -0.12], [471, 0.11], [477, 0.21], [483, 1.04], [487, 0.58]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[471, 0.1671], [477, 0.6167], [483, 0.4059], [487, 0.1151]]),
    headTurn: track([[471, 1.0902], [477, 0.854], [483, 0.4723], [487, 0.3834]]),
    headTilt: track([[471, -0.1528], [477, -0.25], [483, -0.6624], [487, -0.3524]]),
    yaw: track([[464, -0.2], [471, 0.1], [477, 0.3], [483, 0.4], [487, 0.5]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): flat on the snow, a gentle diagonal, top
    // showing; the shot had no boardYaw track before (the order change gave it one)
    boardYaw: track([[464, -0.4808], [465, -0.554], [466, -0.6289], [467, -0.703], [468, -0.7784], [469, -0.8518], [470, -0.9241], [471, -0.9943], [472, -1.0366], [473, -1.0778], [474, -1.118], [475, -1.1552], [476, -1.1904], [477, -1.2226], [478, -1.2199], [479, -1.2119], [480, -1.2012], [481, -1.1904], [482, -1.1804], [483, -1.1736], [484, -1.1988], [485, -1.2268], [486, -1.256], [487, -1.284]]),
    boardRoll: track([[464, -0.6], [465, -0.4479], [466, -0.2957], [467, -0.1436], [468, 0.0076], [469, 0.1597], [470, 0.3118], [471, 0.4639], [472, 0.4645], [473, 0.4652], [474, 0.4658], [475, 0.4664], [476, 0.467], [477, 0.4676], [478, 0.4899], [479, 0.5123], [480, 0.5346], [481, 0.5569], [482, 0.5792], [483, 0.6015], [484, 0.6035], [485, 0.6045], [486, 0.6065], [487, 0.6075]]),
    boardPitch: track([[464, -0.1156], [465, -0.1148], [466, -0.1132], [467, -0.1109], [468, -0.109], [469, -0.1056], [470, -0.1017], [471, -0.0972], [472, -0.0993], [473, -0.1011], [474, -0.1029], [475, -0.1045], [476, -0.1059], [477, -0.1072], [478, -0.1074], [479, -0.1065], [480, -0.1066], [481, -0.1066], [482, -0.1055], [483, -0.1055], [484, -0.1066], [485, -0.1066], [486, -0.1077], [487, -0.1077]]),
    // T10c fit (out/fit-t10c-run2.txt); boardOff y follows riderScale (0.521-0.508*rk) so the
    // soles stay on the deck
    boardOff: track([[464, [0.15, 0.02, 0.44]], [465, [0.134, 0.023, 0.441]], [466, [0.119, 0.026, 0.443]], [467, [0.103, 0.029, 0.444]], [468, [0.087, 0.031, 0.446]], [469, [0.071, 0.034, 0.447]], [470, [0.056, 0.037, 0.449]], [471, [0.04, 0.04, 0.45]], [472, [0.033, 0.035, 0.443]], [473, [0.027, 0.030, 0.437]], [474, [0.020, 0.025, 0.430]], [475, [0.013, 0.020, 0.423]], [476, [0.007, 0.015, 0.417]], [477, [-0.00, 0.01, 0.41]], [478, [-0.053, -0.017, 0.417]], [479, [-0.107, -0.043, 0.423]], [480, [-0.160, -0.070, 0.430]], [481, [-0.213, -0.097, 0.437]], [482, [-0.267, -0.123, 0.443]], [483, [-0.32, -0.15, 0.45]], [484, [-0.302, -0.145, 0.450]], [485, [-0.285, -0.140, 0.450]], [486, [-0.268, -0.135, 0.450]], [487, [-0.25, -0.13, 0.45]]]),
    // T15g1 session 72: the old 0.92 dip at 471/477 comes back milder (0.95) on both channels
    // (same track: steady ratio 1); the head at 487 reads x0.72, out of the dip's reach
    riderScale: track([[464, 1], [471, 0.95], [477, 0.95], [483, 1], [487, 1]]),
    // T10d: boardScale := riderScale so the steady gate's length ratio is 1
    boardScale: track([[464, 1], [471, 0.95], [477, 0.95], [483, 1], [487, 1]]),
    // T10: the sheet shows both arms out to the sides, ~40 deg below horizontal, all keys
    // T10 session 31: the sheet's arms hang ~45 deg below horizontal beside the body, not a T
    armL: track([[464, [0.8, 0, 0]], [471, [0.8, 0, 0]], [477, [0.8, 0, 0]], [483, [0.8, 0, 0]], [487, [0.8, 0, 0]]]),
    armR: track([[464, [0.8, 0, 0]], [471, [0.8, 0, 0]], [477, [0.8, 0, 0]], [483, [0.8, 0, 0]], [487, [0.8, 0, 0]]]),
  },
  // face towards the camera (the sheet shows the front); the fitter's yaw is untrustworthy
  fitLock: (ch, f) => (ch === "yaw" ? { 464: -0.2, 471: 0.1, 477: 0.3, 483: 0.4, 487: 0.5 }[f] : ch === "y" ? 0 : undefined),
  // skyline: a nearer spruce row whose tops reach the top of the picture, a farther row and
  // hills beyond
  decor: [
    // T15e session 99: the nearer row lowered to s 1.9-2.0 - at s 3.0-3.2 the crowns reached
    // y ~244 and covered the sky calm spots (404,344) f464 and (524,216) f477; the original's
    // band tops sit at y ~380-430 with sky gaps between (f464).
    { t: "tree", p: [-5, -30], s: 1.9 },
    { t: "tree", p: [-2.5, -35], s: 2.0 },  // s161 pushed back; s162 size back (trees gate: S14
    { t: "tree", p: [1.5, -33], s: 1.9 },   // dark% 8.3 vs 8.5 need - the push-back alone kept the
    { t: "tree", p: [4.5, -35], s: 2.0 },   // calm spots clear but cost too much fir green
    { t: "tree", p: [-8, -26], s: 2.8 },   // diagonal upper-left
    { t: "tree", p: [-10.5, -30], s: 3.0 },
    // session 24: the original S14 row is a CLOSE dense forest edge (crowns 26-40% of frame,
    // cut off at the top at f464/477); at z -58..-67 s 3.2-3.6 ours read ~15% white blobs.
    // Row brought to ~44-51 m and scaled up; session 24 end: first dense version (s 4.8-5.0
    // + two interleaved trees) read as a solid white wall at f487, so thinned back to one
    // row of 8 at s 4.3-4.5 (the original's row has gaps and reads green-white)
    { t: "tree", p: [-11, -46], s: 4.3, y: -1.3 }, { t: "tree", p: [-8, -50], s: 4.5, y: -1.4 },
    { t: "tree", p: [-5, -47], s: 4.4, y: -1.3 }, { t: "tree", p: [-2, -51], s: 4.5, y: -1.4 },
    { t: "tree", p: [1, -46.5], s: 4.3, y: -1.3 }, { t: "tree", p: [4, -50.5], s: 4.5, y: -1.4 },
    { t: "tree", p: [7, -47], s: 4.4, y: -1.3 }, { t: "tree", p: [10, -50], s: 4.3, y: -1.4 },
    { t: "tree", p: [-6, -105], s: 5.0, y: -1.9 }, { t: "tree", p: [-2, -115], s: 5.4, y: -2.0 },
    { t: "tree", p: [2, -108], s: 5.1, y: -1.9 }, { t: "tree", p: [6, -118], s: 5.5, y: -2.1 },
    { t: "tree", p: [10, -110], s: 5.1, y: -2.0 },
    { t: "hill", p: [-20, -220], s: 25 }, { t: "hill", p: [20, -260], s: 35 }, { t: "hill", p: [0, -300], s: 45 },
  ],
};