import { track, trackLinear } from "../timeline.js";

// S14 464-487: rider rides right and towards us, the house leaves left; the camera rises
// (474-480: nothing but snow behind) and sinks again; the rider leans more and more.
// Cameras solved offline (scripts/solve-t03b.mjs): height/ground from the wreath boxes at
// 464-477 (wreath world carried from S12/S13), 483/487 by eye (no still things measured).
export default {
  id: "S14",
  // T99g: the cast is rider, wreath, house, banner2026 and stocking - the gate and the stocking
  // stay the NAMED objects (the `behind` gate measures their far boxes at 471/477/483/487) and
  // the scenery block places and scales them; the snowman and the balls are props of their own.
  // The bauble is gone from the cast (the original's "bauble" box at 483/487 is the far ball's).
  cast: ["rider", "wreath", "house", "banner2026", "stocking"],
  // T86: the far track - the original shows ONE thin, soft, greyish-lilac line there, not two
  // dark blue ones. Its picture points are NOT one static world curve under our (verified)
  // camera (decisions s391/s393): the reference line steps at (nearly) every frame (466/467
  // -10, 467/468 -31, 468/469 -24, 469/470 -27, 472/473 -62, 476/477 -35, 477/478 -53,
  // 482/483 +66 px, measured by out/t86-line.py) and is FLAT across 464-466 and 470-471 while
  // the camera walks 14-20 px of drift - so no static curve per multi-frame window can hold it:
  // ONE HARD single-frame window per frame (464-485), each fitted through the real runtime
  // camera (out/t86-fit4.mjs) to that frame's own measured line + the task's picture points +
  // the check's track probes (probes weigh 4x); every frame lands on its targets (cost 0-107,
  // worst +-7 px at 477 x400). seek() has no temporal jitter (film.jitter dt 0), so a hard
  // [N,N] window covers every sub-sample. 486/487 get no window: the reference's line is gone
  // there (f487 keeps the snow it has, its gate probe an accepted miss). `lilac` picks the
  // soft greyish-lilac trackTexLilac map per window.
  fx: {
    groove: {
      // T96: the thin light blue line at 486/487 is the carve branch of effects.js running
      // once the last abs window (485) ends; off switches it off for those two frames
      off: [485.99, 487.01],
      abs: [
        // T86 s394: seek() clamps the drawing time into [shot.from/30 + 1e-4, ...] (never
        // across a cut), so the FIRST frame of the shot is drawn at tf = 464.003, not 464.000;
        // the [464,464] window missed it (zero pixels). f1 widened to 464.01 - still far clear
        // of the 465 window, and it covers both 464.000 and 464.003.
        { f0: 464, f1: 464.01, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-4.38, -14.70], [-2.20, -15.47], [4.80, -15.87], [12.00, -19.42]] },
        // T86 s394: shallow tails - the old 465/466/467 tails receded 14-20 m from the camera and
        // their far quads rasterised edge-on as a tall wedge at the right edge (the dip detector
        // read d~0 there because the wedge filled its window); refit with a tail-recession guard
        // (out/t86-fit4.mjs, log out/t86-fit6.log), cost 0.0, other 19 windows unchanged
        { f0: 465, f1: 465, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-4.18, -14.93], [-1.76, -15.52], [1.08, -16.11], [12.00, -23.07]] },
        { f0: 466, f1: 466, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-3.93, -15.12], [-1.52, -15.67], [1.01, -16.17], [10.03, -22.18]] },
        { f0: 467, f1: 467, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-2.92, -16.18], [-0.36, -16.61], [3.89, -16.79], [4.39, -17.82]] },
        { f0: 468, f1: 468, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-3.80, -18.72], [-2.18, -18.92], [2.39, -18.66], [6.27, -14.39]] },
        { f0: 469, f1: 469, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-10.31, -18.14], [-2.79, -21.02], [2.18, -21.08], [3.47, -23.43]] },
        { f0: 470, f1: 470, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-11.08, -22.25], [-4.25, -23.39], [0.50, -23.63], [4.34, -22.04]] },
        { f0: 471, f1: 471, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-12.00, -12.00], [-5.45, -21.75], [1.62, -22.71], [2.00, -22.09]] },
        { f0: 472, f1: 472, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-12.00, -17.93], [-2.96, -23.97], [2.76, -23.56], [3.96, -22.37]] },
        { f0: 473, f1: 473, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-7.08, -13.71], [-3.30, -28.47], [4.85, -25.54], [12.00, -31.17]] },
        { f0: 474, f1: 474, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-5.49, -27.77], [0.63, -25.75], [2.01, -25.52], [5.96, -22.12], [6.46, -12.00]] },
        { f0: 475, f1: 475, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-3.27, -27.85], [-1.46, -25.89], [2.15, -24.47], [4.78, -23.29], [6.82, -21.25]] },
        { f0: 476, f1: 476, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-3.03, -22.38], [-2.51, -24.98], [0.28, -24.10], [4.02, -21.90], [8.28, -23.59]] },
        { f0: 477, f1: 477, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-2.26, -30.21], [-1.77, -26.13], [1.97, -24.49], [5.10, -23.19], [5.63, -22.66]] },
        { f0: 478, f1: 478, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-2.55, -31.68], [0.52, -30.19], [3.46, -28.43], [6.65, -27.19], [9.65, -25.55]] },
        { f0: 479, f1: 479, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-1.23, -31.05], [1.73, -30.08], [2.76, -28.86], [6.46, -29.07], [8.42, -27.28]] },
        { f0: 480, f1: 480, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-1.85, -31.21], [1.26, -30.94], [4.57, -29.43], [8.63, -29.68], [10.32, -28.90]] },
        { f0: 481, f1: 481, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-2.08, -31.37], [2.37, -30.03], [3.01, -29.84], [8.72, -30.20], [11.79, -26.23]] },
        { f0: 482, f1: 482, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-2.11, -33.61], [-1.19, -32.79], [5.86, -32.73], [8.53, -37.29], [9.03, -20.10]] },
        { f0: 483, f1: 483, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-3.75, -31.17], [0.57, -26.72], [2.22, -27.41], [2.98, -25.45]] },
        { f0: 484, f1: 484, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-12.00, -27.12], [1.03, -26.41], [3.61, -29.59], [5.76, -29.83]] },
        { f0: 485, f1: 485, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [[-10.76, -30.39], [-10.26, -31.67], [-0.69, -45.00], [7.45, -45.00]] },
      ],
    },
  },
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.017, // T99f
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
    // T99g: the house's own place track stays; the gate, the bauble, the snowman and the
    // stocking left `place` (the scenery block places them now)
  },
  // T99g: the wreath is gone from f478 on (the original has none there). It does not listen to
  // `scale` - main.js ignores a wreath's scale entry - but to `scaleRoot`: 1 up to f477.4,
  // .0001 from f477.6 to the end (the two keys leave a tenth of a frame between them).
  // s457 tried one frame later (478.4/478.6) because the original still shows a half-exited
  // wreath at the top left of f478: but f478 sits between the S14 keys 477 and 483, where our
  // camera misses the original's sharp rise, so a scale-1 wreath there renders whole about 170 px
  // from the original's sliver - a louder miss than the sliver's absence (decisions.md)
  scaleRoot: { wreath: (tf) => (tf <= 477.4 ? 1 : tf >= 477.6 ? 0.0001 : 1 - ((tf - 477.4) / 0.2) * 0.9999) },
  scale: {
    // T86: the house height above the snow (H / thingH, thingH 0.7987): 1.00 at 464/466,
    // 0.87 from 467 on; the tail key at 487 keeps the track inside its range (trackLinear
    // returns 1 outside it - without the tail the house would pop to scale 1 at f470)
    house: trackLinear([[464, 1.2520], [466, 1.2520], [467, 1.0892], [487, 1.0892]]),
    // T99g: the gate, the bauble, the snowman and the stocking left `scale` (the scenery block
    // scales them now)
  },
  // T99g: the things that go by behind him (the task's table in reference/passing-things.json:
  // frame, foot x, foot y, width in px of 720x1280; no caps here - the 24 m default holds them).
  // The stocking and the gate are the shot's named objects; the four balls are props of their
  // own. The balls come in from f478 on, as the camera turns past them.
  scenery: {
    stocking: { w: 0.62, table: [[464, 594, 535, 27], [466, 594, 535, 27], [467, 591, 520, 26], [468, 566, 477, 26], [469, 552, 447, 27], [470, 540, 418, 27], [471, 535, 400, 27], [472, 530, 371, 28], [473, 497, 279, 30], [474, 482, 226, 30], [475, 464, 188, 30], [476, 452, 168, 30], [477, 436, 133, 30], [478, 326, 58, 32], [479, 258, 60, 31], [480, 205, 72, 30], [481, 165, 88, 30], [482, 125, 106, 29], [483, -60, 240, 29]] },
    ball2: { w: 1, table: [[464, 639, 525, 22], [466, 640, 525, 22], [467, 640, 513, 20], [468, 633, 467, 20], [469, 628, 433, 24], [470, 622, 405, 25], [471, 620, 385, 25], [472, 620, 351, 23], [473, 608, 254, 24], [474, 601, 199, 24], [475, 592, 164, 24], [476, 586, 144, 24], [477, 581, 102, 24], [478, 497, 19, 25], [479, 435, 30, 25], [480, 388, 40, 24], [481, 346, 56, 24], [482, 305, 74, 24], [483, 168, 207, 27], [484, 99, 280, 26], [485, 9, 361, 26], [486, -32, 405, 26], [487, -70, 440, 26]] },
    banner2026: { w: 1.81, table: [[464, 680, 515, 47], [466, 680, 515, 47], [467, 681, 502, 51], [468, 684, 455, 47], [469, 685, 423, 50], [470, 683, 397, 52], [471, 684, 375, 52], [472, 690, 334, 54], [473, 690, 242, 54], [474, 692, 180, 55], [475, 692, 145, 56], [476, 691, 118, 57], [477, 690, 80, 57], [478, 640, -20, 55], [480, 530, -20, 48], [481, 490, 40, 46], [482, 449, 94, 45], [483, 310, 193, 45], [484, 239, 264, 44], [485, 154, 348, 43], [486, 113, 391, 44], [487, 81, 425, 45]] },
    ball3: { w: 1, table: [[478, 686, 45, 27], [479, 612, 50, 27], [480, 560, 58, 26], [481, 512, 78, 26], [482, 466, 101, 25], [483, 305, 205, 21], [484, 231, 274, 20], [485, 148, 359, 20], [486, 106, 402, 19], [487, 73, 436, 18]] },
    ball1: { w: 1, table: [[479, 700, 108, 42], [480, 632, 114, 41], [481, 574, 134, 40], [482, 521, 154, 40], [483, 337, 242, 32], [484, 255, 308, 31], [485, 168, 386, 29], [486, 124, 424, 28], [487, 90, 455, 28]] },
    ballA: { w: 1, table: [[481, 735, 225, 74], [482, 643, 264, 74], [483, 412, 335, 68], [484, 313, 384, 67], [485, 208, 440, 66], [486, 166, 474, 65], [487, 128, 501, 64]] },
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