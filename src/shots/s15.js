import { track, trackLinear } from "../timeline.js";

// T51: his shadow's oval, per frame (x, z, angle of the long axis in degrees, half length,
// half width, strength), smooth in between. T62: from f504 on the shot's own table - the oval
// lies nearer to us and is darker (shadeCol .17 .18 .32 below)
const SH_X = track([[488, 0.45], [497, 0.45], [498, 0.45], [501, 0.5], [502, 1.0], [503, 0.8], [504, 0.52], [507, 0.5], [509, 0.6], [511, 0.6], [513, 0.68], [516, 0.75], [520, 0.75], [525, 0.75]]);
const SH_Z = track([[488, 21.73], [497, 21.73], [498, 21.73], [501, 22.3], [502, 22.9], [503, 23.6], [504, 24.4], [507, 24.62], [509, 24.8], [511, 24.86], [513, 24.7], [516, 24.62], [520, 24.6], [525, 24.6]]);
const SH_A = track([[488, -4], [497, -4], [498, -4], [501, -8], [502, 14], [503, 35], [504, 38], [507, 40], [509, 34], [511, 32], [513, 22], [516, 14], [520, 14], [525, 14]]);
const SH_LA = track([[488, 2.2], [497, 2.2], [498, 2.2], [501, 1.6], [502, 1.6], [503, 2.2], [504, 1.45], [507, 1.45], [509, 1.45], [511, 1.45], [513, 1.3], [516, 1.3], [520, 1.3], [525, 1.3]]);
const SH_LW = track([[488, 0.6], [497, 0.6], [498, 0.6], [501, 0.6], [502, 0.7], [503, 0.8], [504, 0.6], [507, 0.62], [509, 0.62], [511, 0.58], [513, 0.42], [516, 0.36], [520, 0.36], [525, 0.36]]);
const SH_S = track([[488, 0], [497, 0.8], [498, 0.87], [501, 0.9], [502, 0.95], [503, 1], [504, 1], [507, 1], [509, 1], [511, 1], [513, 0.8], [516, 0.55], [520, 0.15], [525, 0.1]]);

// S15 488-525: the rider at the right edge, side view facing left; it rides left, turns towards
// us (497) while the 2027 banner passes over the camera; it hops under the banner (504-507) and
// jumps past the camera on the right (510-516). The banner world is the end of the map course
// (scripts/solve-t03c.mjs); the camera creeps up to it from the course side.
export default {
  id: "S15",
  // T51: the old groove, crumbs and spray of this shot go - the furrow, the heap, the clumps and
  // the powder are src/s15fx.js and the powder throws below; the map's own furrow only from f526
  fx: {
    // T63: the powder cloud under the jump - the task's five throws into three draws (the
    // shade first, then the light, then the crisp grains); frames, number, size, opacity,
    // from (x, z), direction, spread, how far, how high, life in frames. A disc under the
    // board at 503-506, a crown like a U at 507, then the left plume stands .5 m high and
    // thins out until 516
    powder: [
      { f0: 501.5, f1: 505.5, n: 1500, size: 0.060, op: 0.075, from: [-0.14, 23.80], ang: null, spread: 360, far: [0.02, 0.32], high: [0.02, 0.17], life: 9, seed: 171, pool: "shade" },
      { f0: 501, f1: 505, n: 2300, size: 0.048, op: 0.14, from: [-0.32, 23.74], ang: null, spread: 360, far: [0.03, 0.30], high: [0.04, 0.24], life: 10, seed: 172, pool: "light" },
      // T68: the plume stood ~40 px left of the original's powder wall and was too thin to
      // soften the furrow band's grazing wall behind it; moved right (+0.15), denser and a
      // little taller-lived so it still covers the wall at f516.
      // s340: n 1300 -> 700 - the dense mass read smoother/brighter than the original's
      // mottled see-through wall (op is dead once n saturates, the count is the lever); 700
      // lets the band's soft wall mottle through like the original's f512/516 wall
      { f0: 503, f1: 511, n: 700, size: 0.046, op: 0.07, from: [-0.33, 23.66], ang: 178, spread: 130, far: [0.02, 0.20], high: [0.16, 0.48], life: 15, seed: 173, pool: "light" },
      { f0: 504.5, f1: 508.5, n: 1100, size: 0.032, op: 0.15, from: [-0.08, 23.80], ang: -5, spread: 70, far: [0.04, 0.34], high: [0.08, 0.32], life: 9, seed: 174, pool: "light" },
      { f0: 502.5, f1: 509, n: 420, size: 0.012, op: 0.9, from: [-0.24, 23.76], ang: null, spread: 360, far: [0.10, 0.75], high: [0.10, 0.62], life: 12, seed: 175, pool: "grain" },
    ],
  },
  cast: ["rider", "banner2027"],
  // T03f: with the cameras re-solved under the measured horizons the cloth reads x1.0 at every
  // key, so the T03d2 scale track (1.35 at 498) is gone - scale 1 everywhere
  fov: 40,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  // T87: the far trees and balls read too soft; the original's scene 15 keeps them crisper
  lens: 0.007,
  // T37: the sky light casts no shadow here (the brown stain of the
  // jumps was its shadow where the blue is missing); the field and the mounds
  // carry the snow's colour instead
  light: { skyShadow: 0 },
  sky: {
    top: "#386084", hor: "#859aa9", reach: 0.40,
    // T87: the small pinkish-white cotton cloud at the upper left, there from f496 on at once
    cloud4: f => (f >= 496 ? 1 : 0),
  },
  snow: 0.99,
  // T51: the sun from (-5.6, 3.2, -3.9) strength 3.8 shadow 0.85; a soft light from the front
  // (-4, 1, 6) strength 2.6 #ffe2c0 - the left post's shadow then falls to the right and towards
  // us, about 35 degrees
  light: {
    skyShadow: 0,
    sunPos: [-5.6, 3.2, -3.9], sunInt: 3.8, sunShadow: 0.85,
    fillColor: "#ffe2c0", fillInt: 2.6, fillPos: [-4, 1, 6],
  },
  // T51: his broad blue shadow, a soft oval on the snow (the S12 powder shade's way); the
  // shade colour is the one that renders (123-150, 125-144, 150-171) on snow of (214, 204, 203)
  // T62: the shot's one oval is darker than the T51 one
  shadeCol: [0.17, 0.18, 0.32],
  shadeFrame: f => [
    SH_X(f), SH_Z(f), SH_A(f), SH_LA(f), SH_LW(f), SH_S(f),
  ],
  cam: {
    // T03e: 488/492 yaw ~19/26.5 deg to picture-right so the 2027 banner and its posts leave
    // the picture (the original shows none there); the rider is re-fitted under these cameras.
    // T03f: 498-525 re-solved by scripts/solve-t03f.mjs with the horizon of keys.json fixed
    // (pitch from the horizon row, height/distance from the measured banner boxes): the old
    // cameras sat 1-1.6 m too high and pitched 20-40 deg down, which is what the horizon line failed on
    pos: track([
      [488, [-0.29, 1.05, 33.85]], [492, [-0.29, 0.75, 27.4]], [495, [-0.29, 0.72, 26.9]],
      [497, [-0.29, 0.7, 26.7]], [498, [-0.29, 0.67, 26.34]],
      // T62: the camera came too near before - the gate's cloth measured 565 and 592 px wide at
      // f507/f511 against the original's 529 and 486. These are the task's per-frame positions;
      // it looks straight ahead (the look point 10 m in has the same x) and is tilted so the
      // horizon lies at the task's picture row (610/629/645/651/655/657/652/644); 501 and 522/525
      // stay as they were, and the old 513 key goes with the table
      [501, [-0.29, 0.84, 27.08]], [504, [-0.225, 0.82, 28.66]], [507, [-0.19, 0.8, 28.84]],
      [508, [-0.13, 0.8, 29.12]], [509, [-0.11, 0.8, 29.21]], [510, [-0.095, 0.8, 29.29]],
      [512, [-0.071, 0.8, 29.37]], [514, [-0.058, 0.8, 29.42]], [516, [-0.058, 0.81, 29.36]],
      [522, [-0.29, 0.97, 27.27]], [525, [-0.29, 1.11, 26.13]],
    ]),
    look: track([
      [488, [3.24, 0.3, 23.6]], [492, [1.61, 0.64, 23.6]],
      // T25: the head sweep 505->148->72 is mostly a camera pan; the 492->495 Hermite panned too
      // slowly at the start (head 428 at 493 vs the original's 148). Keys at 493/494 speed the
      // pan up; 495-497 keep their keys (the tangent at 495 stays a local extreme, so 495-497
      // are unchanged). The 2027 banner stays out of picture (T03e): panning RIGHT pushes it out.
      [493, [3.9, 0.5, 21.5]], [494, [4.6, 0.4, 19.5]], [495, [4.8, 0.3, 16.91]],
      [497, [0.58, 0.32, 16.71]], [498, [-0.29, 0.38, 16.34]],
      // T62: straight ahead (same x as the camera) with the pitch of the task's horizon rows:
      // pitch = atan((1 - 2*row/1280) * tan(fov/2)), the point 10 m along the view
      [501, [-0.29, 0.48, 17.09]], [504, [-0.225, 0.6494, 18.6615]], [507, [-0.19, 0.7374, 18.8402]],
      [508, [-0.13, 0.8284, 19.12]], [509, [-0.11, 0.8626, 19.2102]], [510, [-0.095, 0.8853, 19.2904]],
      [512, [-0.071, 0.8967, 19.3705]], [514, [-0.058, 0.8682, 19.4202]], [516, [-0.058, 0.8327, 19.3603]],
      [522, [-0.29, 0.14, 17.31]], [525, [-0.29, -0.01, 16.19]],
    ]),
  },
  // T15q s121: camera z ~28.6 looks along -z, so NEARER = larger z; at 514 the rider (z 23.34)
  // must be IN FRONT of the cloth (22.95) - the banner box shrinks ~11% and stays behind the
  // rider. At 516 (sampled) the banner is back at 23.6 and its box clears the rider vertically
  // anyway. Between midpoints: (513,516)->515 compares board/body/head only (banner not boxed
  // at 513); (516,522)->519 compares the banner and both keys are 23.6 (stationary as before);
  // (510,513)->512 compares no banner. Place/size/shape at 516/522/525 unchanged; extra skips
  // 510/513 (covered).
  // T51: the gate stands still at (-0.29, 0, 23.6) for the whole shot (the jump to z 22.95 at
  // f514 goes); at f498 it is 1.26 times as large and 0.054 higher, shrinking to 1 and 0 at f501
  // T87: the gate's place per the task's table (frame: x, y; z stays 23.6). At 488/497 the gate
  // is raised (.606) and huge (scale 2.405) so the cloth comes in at the top of the picture;
  // it settles to x ~-.29, y 0 by 501 and creeps to the task's end values.
  place: { banner2027: track([
    [488, [-0.138, 0.606, 23.6]], [497, [-0.138, 0.606, 23.6]], [498, [-0.318, 0.063, 23.6]],
    [499, [-0.309, -0.016, 23.6]], [500, [-0.300, 0, 23.6]], [501, [-0.290, 0, 23.6]],
    [516, [-0.295, 0, 23.6]], [519, [-0.354, 0.006, 23.6]], [522, [-0.401, 0.014, 23.6]],
    [524, [-0.355, 0.055, 23.6]], [525, [-0.330, 0.070, 23.6]],
  ]) },
  // T15z-b: keys.json absent [488,496] - the 2027 banner must not be in the picture before the
  // hop; scale it to 0 through 497 and back to 1 at 498 (stay skips things, so this is safe)
  // T87: the cloth size per the task's table (0 while the gate is out of the picture, then the
  // measured fly-in 2.405 -> 1.347 -> 1 and the slow creep at the end). trackLinear spans 488-525.
  scale: { banner2027: trackLinear([
    [488, 0], [496.9, 0], [497, 2.405], [498, 1.347], [499, 1.11], [500, 1.035], [501, 1],
    [516, 1], [519, 0.993], [522, 0.990], [524, 1.084], [525, 1.12],
  ]) },
  // T44: the passed balls and the 2026 gate small in the background at 488-524 (the task's
  // table: frame, foot x, foot y, width in px of 720x1280); ALL are PROPS - S15 casts the rider
  // and the 2027 banner only, and keys.json gives these no box here, so no gate measures them.
  // Some feet are off-picture (ballA f498 x 830, ballC f497 x -60) - the ray goes through them
  // and the thing stands where the table puts it, in or out of the picture. ballA and ballC carry
  // `hold: 525`: the original still shows both at f525, the shot's last frame, while their table
  // stops at 524; ball1-4 and the gate leave the original at f522-523 and keep the plain window.
  scenery: {
    ballA: { w: 1, table: [[488, 60, 580, 62], [490, 155, 625, 59], [492, 245, 632, 60], [495, 708, 645, 57], [498, 830, 640, 52], [501, 800, 640, 48], [504, 710, 645, 45], [507, 702, 660, 42], [510, 677, 687, 40], [513, 665, 682, 40], [516, 660, 675, 40], [519, 675, 597, 42], [521, 680, 567, 42], [522, 700, 525, 40], [524, 715, 440, 40]] , hold: 525 },
    ballC: { w: 1, table: [[497, -60, 613, 42], [498, 65, 613, 42], [501, 72, 612, 45], [504, 78, 628, 45], [507, 62, 657, 45], [510, 40, 680, 42], [513, 28, 682, 42], [516, 25, 668, 43], [519, 43, 587, 45], [521, 38, 553, 45], [522, 47, 517, 46], [524, 55, 430, 46]] , hold: 525 },
    ball1: { w: 1, table: [[495, 122, 625, 22], [498, 225, 612, 22], [501, 205, 608, 22], [504, 193, 625, 22], [507, 184, 642, 22], [510, 163, 670, 24], [513, 157, 670, 24], [516, 155, 655, 25], [519, 165, 577, 25], [521, 167, 545, 25], [522, 175, 503, 25], [524, 182, 427, 27]] , hold: 525 },
    ball2: { w: 1, table: [[495, 215, 615, 20], [498, 300, 605, 20], [501, 282, 602, 20], [504, 270, 612, 20], [507, 260, 625, 20], [510, 240, 662, 22], [513, 233, 660, 22], [516, 232, 650, 22], [519, 240, 567, 22], [521, 245, 535, 22], [522, 258, 495, 22], [524, 264, 416, 23]] , hold: 525 },
    ball3: { w: 1, table: [[490, 50, 598, 25], [492, 118, 605, 25], [495, 362, 612, 25], [498, 437, 597, 25], [501, 430, 595, 22], [504, 420, 612, 20], [507, 402, 628, 22], [510, 382, 665, 24], [513, 375, 663, 25], [516, 375, 650, 25], [519, 387, 570, 25], [521, 392, 537, 27], [522, 403, 495, 27], [524, 414, 417, 29]] , hold: 525 },
    ball4: { w: 1, table: [[495, 467, 622, 28], [498, 543, 607, 30], [501, 533, 603, 28], [504, 517, 625, 28], [507, 505, 642, 28], [510, 482, 672, 30], [513, 470, 670, 30], [516, 470, 657, 33], [519, 480, 577, 33], [521, 485, 547, 33], [522, 497, 503, 35], [524, 511, 432, 37]] , hold: 525 },
    banner2026: { w: 1.81, table: [[490, -10, 612, 48], [492, 55, 612, 48], [495, 279, 622, 48], [498, 365, 606, 46], [501, 352, 603, 46], [504, 345, 620, 46], [507, 320, 636, 46], [510, 295, 670, 48], [513, 294, 668, 48], [516, 290, 654, 46], [519, 302, 574, 46], [521, 305, 542, 46], [522, 315, 498, 48], [524, 330, 425, 50]] , hold: 525 },
  },
  // rider tracks from scripts/fit-t02.mjs at every fitted key (the hop at 504-510 and the
  // fly-past 513-516 need y free); 525 is the exit, extended by hand
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[488, 0.048], [492, 0.149], [498, 0.11], [501, 0.085], [504, 0.131], [507, 0.121], [510, 0.024], [513, 0.038], [526, 0.038]]),
    // T15p: the size of the whole rider - body, head, board and boots together -
    // on top of riderScale/boardScale; straight lines between the keys, 1 where
    // nothing is given (the neck and headScale channels are gone, T15p step 1)
    build: trackLinear([[488, 1.09], [492, 1.12], [498, 1.08], [501, 1.15], [504, 1.1], [507, 1]]),
    // T03f: at the standing keys the fitter sank root and board together (boardOff y -0.13);
    // the board middle then hides under the snow plane and only the rocker tips show. The board
    // sits ON the snow here (boardOff y -0.02), the hop keys 501-513 stay as fitted (airborne)
    pos: track([[488, [3.10, 0.34, 27.44]], [492, [3.72, 0.18, 21.21]], [495, [1.41, 0, 21.2]], [497, [0.03, 0, 21.25]], [498, [-0.44, -0.03, 21.46]], [501, [-0.28, -0.03, 21.94]], [504, [-0.36, 0.30, 23.31]], [507, [-0.20, 0.47, 24.06]], [510, [0.13, 0.60, 23.99]], [513, [0.45, 0.72, 23.94]], [516, [1.03, -0.06, 21.55]], [525, [1.5, 0, 28.5]]]),
    // the fitter's yaw is untrustworthy (the head/body silhouettes are symmetric): locked by
    // eye to the sheet - side view facing left at 488-492, face-on from 497 on
    yaw: track([
      [488, -1.57], [492, -1.57], [495, -1.57], [497, -0.5], [498, 0], [501, 0], [504, 0], [507, 0],
      [510, 0], [513, 0], [516, 0.2], [525, 0.2],
    ]),
    // T15b: the board flip at the cut uncrosses 492-516; the opening 488-491 still reads crossed,
    // so the hips turn after the board there (the board's world line does not move)
    bodyTurn: track([[488, 0.7], [489, 0.56], [490, 0.4], [491, 0.26], [493, 0.12], [494, 0.14], [495, 0.16]]),
    lean: track([[488, 0.26], [492, 0.39], [495, 0.3], [497, 0.35], [498, 0.13], [501, 0.43], [504, -0.09], [507, -0.06], [510, 0.01], [513, 0.11], [516, 0.20], [525, 0.2]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[488, 0.1805], [492, -0.0823], [498, 0.0445], [501, 0.0879], [504, -0.1956], [507, -0.2148], [510, -0.3042]]),
    headTurn: track([[488, -1.4947], [492, -0.8478], [498, -1.2021], [501, -1.0784], [504, 0.5764], [507, 0.7711], [510, 0.9685]]),
    headTilt: track([[488, -0.2355], [492, -0.1706], [498, -0.1866], [501, -0.3884], [504, -0.2184], [507, -0.3012], [510, -0.2132]]),
    // T03f: under the re-solved cameras the 498 board box (132x82 px) is the board seen END-ON
    // (the rider turns to face us), not side-on; 501 (160x169) is end-on and tilted 21 deg
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): the side-on ride in at 488-492, the turn to
    // the camera at 498-501, the hop and the fly-past; 495/497 keep their old values as the
    // waypoints of the turn, 525 the exit
    // T15g2: at 498/501 the original's board POINTS AT THE CAMERA (slope "points at the camera",
    // end <= 35 deg); the old chain kept it side-on (end 89/66). World yaw = boardYaw here (rider
    // yaw 0, bodyTurn clamped); 67 deg at 498, 60 at 501, then back to side-on by 504 (slope +9)
    boardYaw: track([[488, 2.0291], [489, 1.8804], [490, 1.7315], [491, 1.5827], [492, 1.4338], [493, 1.4558], [494, 1.4787], [495, 1.5042], [496, 1.1196], [497, 0.4761], [498, 1.17], [499, 1.1298], [500, 1.0896], [501, 1.0495], [502, 0.5999], [503, 0.1498], [504, 6.049], [505, 6.01], [506, 5.971], [507, 5.931], [508, -0.398], [509, -0.4423], [510, -0.4857], [511, -0.6715], [512, -0.8583], [513, 5.237], [514, 5.209], [515, 5.136], [516, 5.108], [517, 5.108], [518, 5.108], [519, 5.108], [520, 5.108], [521, 5.108], [522, 5.108], [523, 5.108], [524, 5.108], [525, 5.108]]),
    boardRoll: track([[488, -0.527], [489, -0.5339], [490, -0.5419], [491, -0.5498], [492, -0.5567], [493, -0.4969], [494, -0.436], [495, -0.3239], [496, -0.2697], [497, -0.2146], [498, -0.1955], [499, -0.0455], [500, 0.1054], [501, 0.2553], [502, 0.1488], [503, 0.0239], [504, -0.1], [505, -0.172], [506, -0.244], [507, -0.316], [508, -0.3407], [509, -0.3663], [510, -0.3911], [511, -0.4284], [512, -0.4648], [513, -0.502], [514, -0.489], [515, -0.475], [516, -0.462], [517, -0.462], [518, -0.462], [519, -0.462], [520, -0.462], [521, -0.462], [522, -0.462], [523, -0.462], [524, -0.462], [525, -0.462]]),
    // T10c fit (out/fit-t10c-run2.txt): the hop under the banner tilts the board towards the
    // camera (501 pitch 0.40, board h 169 px); the fit replaces the old by-eye values
    // 500: flat waypoint (T10c sheet pass) - the 498->501 hop tilt interpolated to 18 deg steep at
    // 500, the last frame the ground gate samples before the jump window; the original is flat there
    boardPitch: track([[488, 0.0884], [489, 0.0907], [490, 0.0942], [491, 0.0976], [492, 0.1001], [493, 0.0834], [494, 0.0659], [495, 0.0486], [496, 0.0328], [497, 0.0159], [498, 0], [499, 0.017], [500, 0.033], [501, 0.0499], [502, -0.015], [503, -0.079], [504, -0.144], [505, -0.094], [506, -0.044], [507, 0.006], [508, 0.0206], [509, 0.0334], [510, 0.0462], [511, 0.0549], [512, 0.0642], [513, 0.074], [514, 0.066], [515, 0.058], [516, 0.05], [517, 0.05], [518, 0.05], [519, 0.05], [520, 0.05], [521, 0.05], [522, 0.05], [523, 0.05], [524, 0.05], [525, 0.05]]),
    // T10c fit (out/fit-t10c-run2.txt); 495/497/525 keep their old offsets (no board box there)
    boardOff: track([[488, [0.25, -0.15, 0.41]], [489, [0.217, -0.150, 0.312]], [490, [0.185, -0.150, 0.215]], [491, [0.152, -0.150, 0.117]], [492, [0.12, -0.15, 0.02]], [493, [0.112, -0.147, 0.025]], [494, [0.103, -0.143, 0.030]], [495, [0.095, -0.140, 0.035]], [496, [0.087, -0.137, 0.040]], [497, [0.078, -0.133, 0.045]], [498, [0.07, -0.13, 0.05]], [499, [0.047, -0.117, 0.013]], [500, [0.023, -0.103, -0.023]], [501, [-0.00, -0.09, -0.06]], [502, [0.037, -0.110, -0.027]], [503, [0.073, -0.130, 0.007]], [504, [0.11, -0.15, 0.04]], [505, [0.110, -0.150, 0.077]], [506, [0.110, -0.150, 0.113]], [507, [0.11, -0.15, 0.15]], [508, [0.050, -0.127, 0.137]], [509, [-0.010, -0.103, 0.123]], [510, [-0.07, -0.08, 0.11]], [511, [-0.117, -0.103, 0.073]], [512, [-0.163, -0.127, 0.037]], [513, [-0.21, -0.15, -0.00]], [514, [-0.133, -0.150, 0.033]], [515, [-0.057, -0.150, 0.067]], [516, [0.02, -0.15, 0.10]]]),
    // T10d: the T03f boardScale dips (0.55/0.74/0.58 at 498/501/513) made the steady length
    // ratio 0.55-0.74; removed - the dense END-on board tracks foreshorten those boxes instead
    // T03d3: the head reads small at the side-view keys and under the banner (the original tucks
    // the body, leaving a big head); scaling the head about its own centre keeps its place and
    // grows the body box ~7%, which is what 504/507/510 need. The fly-past at 513 masks the drop
    // T10: the sheet shows mittens in front of the chest while riding in at 488-501 (side view
    // then face-on); the hop under the banner raises BOTH arms into a V (f507/510/511: mittens
    // ~45 deg above horizontal, open) - session 32 strip/frames showed the old one-out-horizontal
    // reading as a T against the original's V
    armL: track([
      [488, [0.15, -1.2, 0]], [492, [0.15, -1.2, 0]], [495, [0.15, -1.2, 0]], [497, [0.2, -1.0, 0]],
      [498, [0.15, -1.15, 0]], [501, [0.15, -1.15, 0]], [504, [1.5, -0.2, 0]], [507, [2.0, -0.4, 0]],
      [510, [2.0, -0.4, 0]], [513, [1.7, -0.3, 0]], [516, [1.5, -0.2, 0]], [525, [0, 0, 0]],
    ]),
    armR: track([
      [488, [0.15, -1.2, 0]], [492, [0.15, -1.2, 0]], [495, [0.15, -1.2, 0]], [497, [0.2, -1.0, 0]],
      [498, [0.15, -1.15, 0]], [501, [0.15, -1.15, 0]], [504, [1.5, -0.2, 0]], [507, [2.0, -0.4, 0]],
      [510, [2.0, -0.4, 0]], [513, [0.8, 0, 0]], [516, [0.6, 0, 0]], [525, [0, 0, 0]],
    ]),
  },
  fitLock: (ch, f) => {
    if (ch === "yaw") return { 488: -1.57, 492: -1.57, 498: 0, 501: 0, 504: 0, 507: 0, 510: 0, 513: 0, 516: 0.2, 525: 0.2 }[f];
    // the board is side-on at 488-492 and turns to the camera at 498-501; the T10c fit (YXZ
    // order: yaw about the vertical) is locked here so a later fit-t02 run cannot override the
    // typed tracks with old-order values
    if (ch === "boardYaw") return { 488: 5.171, 492: 4.579, 498: 1.170, 501: 1.050, 504: 2.907, 507: 2.789, 510: 2.647, 513: 2.095, 516: 1.966, 525: 1.966 }[f];
    // T10c fit: boardPitch locked at the hop tilt; the free fitter used pitch to fake board sizes
    // before (session 55: re-locked to the typed7 calm chain)
    if (ch === "boardPitch") return { 501: -0.05 }[f] ?? 0;
    if (ch === "lean" && f === 510) return -0.05;
    // 516: the rider has left the picture, only the board tip is measured - keep the board under
    // the body (offset 0) so the root goes to the right edge instead of the body staying mid-frame
    if (f === 516 && (ch === "box" || ch === "boy" || ch === "boz")) return 0;
    return undefined;
  },
  // T15s2 session 124: the forest gate's maps (out/check.json "forest") say where the original's
  // firs stand: at 488/492 (cameras yawed right) a tall cluster on the RIGHT (cols 9-17 rows 2-13
  // at 488, cols 13-17 rows 9-15 + cols 7-10 rows 12-14 at 492); from 498 on, rows on BOTH sides
  // of the course (left cols 0-5 rows 11-16, middle-right cols 13-17 rows 12-15) and, at 522,
  // a far row along the whole top of the horizon; at 525 the original shows none. Three windowed
  // groups (main.js zeroes the instance matrices outside d.f): R only for the yawed open, L/M/F
  // from the first measured key 498 to 523 so nothing stands where the original has none at 525.
  // Placed with scripts/cam-proj.py against the s15 cameras; checked with scripts/forest-loop.py.
  // T18b: the shot's old decor trees and hills are thrown away - the background group of
  // src/background.js (data in src/background-data.js) hangs them on the camera and turns
  // them as one piece.
};