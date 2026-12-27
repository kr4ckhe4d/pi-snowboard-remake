import { track, trackLinear } from "../timeline.js";

// S14 464-487: rider rides right and towards us, the house leaves left; the camera rises
// (474-480: nothing but snow behind) and sinks again; the rider leans more and more.
// Cameras solved offline (scripts/solve-t03b.mjs): height/ground from the wreath boxes at
// 464-477 (wreath world carried from S12/S13), 483/487 by eye (no still things measured).
export default {
  id: "S14",
  cast: ["rider", "wreath", "house", "banner2026", "bauble", "snowman", "stocking"],
  // T86: the far track - the original shows ONE thin, soft, greyish-lilac line there, not two
  // dark blue ones. Its picture points are NOT one static world curve under our (verified)
  // camera: the three points of one frame run across the picture and the line's depth walks
  // (decisions s391), and between 468 and 472 it walks -28 px/frame AWAY from the approaching
  // camera - the opposite of the drift a static curve gets from the camera - so no single
  // window fits there. Seven HARD windows (xf 0), cut at every pair where the original's own
  // line steps (467/468, 469/470, 471/472, 472/473, 477/478, 482/483): each cut shows our line
  // step by the original's own step, so it reads as the line's fast motion. The rows are
  // least-squares fitted through the real runtime camera (out/t86-fit3.mjs) to the task's
  // picture points and the check's track probes (probes weigh 4x). W7 stops at 485 so f487
  // keeps the snow it has. `lilac` picks the soft greyish-lilac trackTexLilac map per window.
  fx: {
    groove: {
      abs: [
        { f0: 464, f1: 467, xf: 0, w: 1.6, op: 1.0, lilac: true,
          p: [[-4.41, -14.67], [-1.69, -16.41], [0.31, -16.93], [4.62, -35.3]] },
        { f0: 468, f1: 469, xf: 0, w: 1.6, op: 1.0, lilac: true,
          p: [[-4.27, -11.47], [-3.78, -19.32], [1.35, -20.1], [1.83, -23.59]] },
        { f0: 470, f1: 471, xf: 0, w: 1.6, op: 1.0, lilac: true,
          p: [[-12.0, -11.99], [-3.98, -23.46], [1.43, -22.65], [2.0, -22.22]] },
        { f0: 472, f1: 472, xf: 0, w: 1.6, op: 1.0, lilac: true,
          p: [[-7.37, -18.19], [-3.11, -23.88], [2.29, -23.73], [3.59, -21.87]] },
        { f0: 473, f1: 477, xf: 0, w: 1.6, op: 1.0, lilac: true,
          p: [[-3.03, -28.15], [-1.32, -25.99], [2.2, -24.49], [4.86, -23.34], [6.74, -21.28]] },
        { f0: 478, f1: 482, xf: 0, w: 1.6, op: 1.0, lilac: true,
          p: [[-1.46, -23.89], [-0.97, -31.83], [3.86, -29.64], [6.37, -26.39], [8.8, -38.24]] },
        { f0: 483, f1: 485, xf: 0, w: 1.6, op: 1.0, lilac: true,
          p: [[-3.23, -27.37], [0.0, -26.4], [4.13, -29.09], [4.38, -30.92]] },
      ],
    },
  },
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.022,
  sky: { top: "#76909f" },
  // T05 session 21: sunlit snow read +11 L and the mid band +13 L over the original at f471
  // (keys snowLit #d3cdd1): weaker sun, a touch less albedo
  snow: 0.91,
  light: { sunInt: 5.9, skyShadow: 0 },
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
    // T86: the house he has just passed - the task's measured rows (frame, x, z, and how high it
    // stands above the snow); it is not measured here, and after 471 it is away to the left
    // (track() clamps after the last row)
    house: track([[464, [-4.60, 0, -14.00]], [466, [-4.60, 0, -14.00]], [467, [-3.50, 0, -15.00]], [468, [-4.04, 0, -17.00]], [469, [-7.57, 0, -17.50]], [471, [-14.00, 0, -17.00]]]),
    wreath: track([[464, [-0.06, 0, -37.46]], [471, [0.08, 0, -44.07]], [477, [-0.52, 0, -43.71]]]),
    // T15z-b2: the passed things at their `far` boxes (scripts/t15zb-place.py); the scale
    // windows hide them outside their frames (483/487 bauble, 471/477 snowman+stocking)
    banner2026: track([[471, [3.0, 0, -26.0]], [477, [9.0, 0, -46.0]], [483, [3.0, 0, -31.0]], [487, [1.0, 0, -31.0]]]),
    bauble: track([[483, [4.0, 0, -29.0]], [487, [2.0, 0, -28.0]]]),
    snowman: track([[471, [9.0, 0, -80.0]], [477, [11.0, 0, -80.0]]]),
    stocking: track([[471, [6.0, 0, -80.0]], [477, [6.0, 0, -80.0]]]),
  },
  scale: {
    // T86: the house height above the snow (H / thingH, thingH 0.7987): 1.00 at 464/466,
    // 0.87 from 467 on; the tail key at 487 keeps the track inside its range (trackLinear
    // returns 1 outside it - without the tail the house would pop to scale 1 at f470)
    house: trackLinear([[464, 1.2520], [466, 1.2520], [467, 1.0892], [487, 1.0892]]),
    // T15z-b2: passed things only around their far frames; snowman over BASE_SCALE 1.3
    banner2026: trackLinear([[464, 0], [469, 0], [471, 0.5], [477, 0.8], [483, 0.5], [487, 0.5]]),
    bauble: trackLinear([[464, 0], [481, 0], [483, 1.1], [487, 0.8]]),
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
  // T18b: the shot's old decor trees and hills are thrown away - the background group of
  // src/background.js (data in src/background-data.js) hangs them on the camera and turns
  // them as one piece.
};