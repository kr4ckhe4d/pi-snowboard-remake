import { track, trackLinear } from "../timeline.js";

// S15 488-525: the rider at the right edge, side view facing left; it rides left, turns towards
// us (497) while the 2027 banner passes over the camera; it hops under the banner (504-507) and
// jumps past the camera on the right (510-516). The banner world is the end of the map course
// (scripts/solve-t03c.mjs); the camera creeps up to it from the course side.
export default {
  id: "S15",
  // T15: crumbs of the hop under the banner and the low veil of the fly-past
  fx: {
    // T15f: the original's furrow is only seen from f507 on (smooth snow before); the ribbon
    // used to stand in front of the rider as white spikes from f498 and cover the board at 502
    // T15z-a: the track he has left before the hop - one world curve through the unprojected
    // track places of f504 (scripts/t15za-fit.py); its window ends at 506 so the carve groove
    // from f507 on is untouched
    groove: {
      w: 0.5, f0: 507,
      abs: [{
        f0: 497, f1: 506, xf: 2, w: 0.8, op: 0.9,
        p: [[-4.108, 18.726], [-2.468, 16.755], [0.784, 15.544], [1.957, 15.174], [7.434, 12.067], [9.985, 9.545]],
      }],
    },
    // T15f: ground - without it the crumbs extrapolated backwards from the AIRBORNE anchor of
    // the fly-past and stood as white dots in the sky at 511-516 (the original's are the kick-up
    // of the hop landing, at the snow)
    // T29: size 0.05 / op 0.9 soft discs at the fly-past distance read as round dots on the
    // snow and in the sky (the spray gate: 47/35 white fields at f512/514); finer and thinner
    crumbs: [{ f0: 503, f1: 508, n: 80, life: 20, size: 0.034, push: 1.0, lift: 1.8, grav: 7, op: 0.65, grow: 0.2, ground: true, seed: 151 }],
    // T14b: the fly-past veil used to climb over the 2027 digits and wash them (the label gate
    // reads f513); keep it a low, thinner puff that stays below the banner.
    // T29 s205: ground like the crumbs - the fly-past anchor is AIRBORNE, so extrapolating it
    // backwards laid round dots in the sky/horizon band (x520-680 y680-720) beside the snow band;
    // emitting at the snow path and a narrower lat/push keeps the veil at the board (512/514)
    spray: [{ f0: 507, f1: 516, n: 70, life: 20, size: 0.18, push: 1.2, lift: 0.3, grav: 2.6, lat: 0.45, turb: 0.5, op: 0.16, ground: true, seed: 152 }],
  },
  cast: ["rider", "banner2027"],
  // T03f: with the cameras re-solved under the measured horizons the cloth reads x1.0 at every
  // key, so the T03d2 scale track (1.35 at 498) is gone - scale 1 everywhere
  fov: 40,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.02,
  sky: { top: "#386084", hor: "#859aa9", reach: 0.40 },
  snow: 0.99,
  cam: {
    // T03e: 488/492 yaw ~19/26.5 deg to picture-right so the 2027 banner and its posts leave
    // the picture (the original shows none there); the rider is re-fitted under these cameras.
    // T03f: 498-525 re-solved by scripts/solve-t03f.mjs with the horizon of keys.json fixed
    // (pitch from the horizon row, height/distance from the measured banner boxes): the old
    // cameras sat 1-1.6 m too high and pitched 20-40 deg down, which is what the horizon line failed on
    pos: track([
      [488, [-0.29, 1.05, 33.85]], [492, [-0.29, 0.75, 27.4]], [495, [-0.29, 0.72, 26.9]],
      [497, [-0.29, 0.7, 26.7]], [498, [-0.29, 0.67, 26.34]],
      [501, [-0.29, 0.84, 27.08]], [504, [-0.23, 0.84, 28.58]], [507, [-0.19, 0.84, 28.55]],
      [510, [-0.29, 0.97, 28.3]], [513, [-0.29, 0.91, 28.3]], [516, [-0.06, 0.84, 29.18]],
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
      [501, [-0.29, 0.48, 17.09]], [504, [-0.23, 0.62, 18.58]], [507, [-0.19, 0.77, 18.55]],
      [510, [-0.29, 0.9, 18.3]], [513, [-0.29, 0.98, 18.3]], [516, [-0.06, 0.84, 19.18]],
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
  place: { banner2027: track([[488, [-0.29, 0, 23.6]], [513, [-0.29, 0, 23.6]], [514, [-0.29, 0, 22.95]], [515, [-0.29, 0, 23.35]], [516, [-0.29, 0, 23.6]], [525, [-0.29, 0, 23.6]]]) },
  // T15z-b: keys.json absent [488,496] - the 2027 banner must not be in the picture before the
  // hop; scale it to 0 through 497 and back to 1 at 498 (stay skips things, so this is safe)
  scale: { banner2027: trackLinear([[488, 0], [497, 0], [498, 1]]) },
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
  decor: [
    // T15s2 s125: the R cluster rebuilt against the forest maps. The original at 488 is a wall of
    // tall snowy spruces right (cols 9-17 rows 2-15) with a middle row (cols 9-11 rows 7-13); at
    // 492 (camera yawed further right and closer) the wall reads cols 13-17 rows 9-15 and the
    // middle row cols 7-9 rows 12-14. Placed with scripts/cam-proj.py, checked with forest-loop.
    // R: the right wall of the opening (486-496)
    { t: "tree", p: [7, 19], s: 2.4, y: -0.4, nosh: true },
    { t: "tree", p: [9, 15], s: 2.6, y: -0.4, nosh: true },
    { t: "tree", p: [10, 12], s: 2.6, y: -0.4, nosh: true },
    { t: "tree", p: [7.4, 20.9], s: 2.4, y: -0.4, nosh: true },
    { t: "tree", p: [8.3, 15.1], s: 1.8, y: -0.4, nosh: true },
    { t: "tree", p: [11.5, 16], s: 3.4, y: -0.4, nosh: true },
    // Rm: the middle row - tall at 488 (cols 9-11 rows 7-13), the same trees read cols 7-9
    // rows 12-14 at 492; the low ones fill 492 rows 12-14 and sit in the wall's shadow at 488
    { t: "tree", p: [9.9, 6.6], s: 3.4, y: -0.4, nosh: true },
    { t: "tree", p: [9.1, 8, 1.4], s: 1.4, y: -0.4, nosh: true },
    { t: "tree", p: [8.6, 7.4], s: 2.2, y: -0.4, nosh: true },
    { t: "tree", p: [7.2, 8.2], s: 2.0, y: -0.4, nosh: true },  // s161: windowed off 486-489 - stood on the f488 snow calm spot
    // L: the left row beside the course (498-523) - brought in from z -3..-40 to -3..-30 and a
    // touch bigger: at 45-69 m our spruces sit on the 12% fir threshold (0.10-0.14 per cell);
    // at 31-55 m they fire (the original's horizon trees fire on their dark shaded sides)
    { t: "tree", p: [-5, -3], s: 1.8, y: -0.4, nosh: true },
    { t: "tree", p: [-5.5, -9], s: 1.9, y: -0.4, nosh: true },
    { t: "tree", p: [-5, -16], s: 2.0, y: -0.4, nosh: true },
    { t: "tree", p: [-6, -24], s: 2.1, y: -0.4, nosh: true },
    { t: "tree", p: [-4.5, -30], s: 2.2, y: -0.4, nosh: true },
    // M: the middle-right row beside the course (498-523), shifted ~1.5 m right and in: the
    // original's right mass is cols 13-17 rows 13-15 at 504/507 (ours read cols 11-15)
    { t: "tree", p: [6.5, -6], s: 1.8, y: -0.4, nosh: true },
    { t: "tree", p: [7.5, -12], s: 1.9, y: -0.4, nosh: true },
    { t: "tree", p: [6.5, -20], s: 2.0, y: -0.4, nosh: true },
    { t: "tree", p: [7.5, -28], s: 2.1, y: -0.4, nosh: true },
    { t: "tree", p: [6, -34], s: 2.2, y: -0.4, nosh: true },
    // F: the far row along the horizon (498-523) at 50-70 m (was 73-77 m, where the blur and the
    // white pillows left it under the fir threshold); the middle is left empty - the original has
    // none below the banner at 504-513
    { t: "tree", p: [-12, -40], s: 2.4, y: -0.4, nosh: true },
    { t: "tree", p: [-9, -36], s: 2.4, y: -0.4, nosh: true },
    { t: "tree", p: [9, -36], s: 2.4, y: -0.4, nosh: true },
    { t: "tree", p: [12, -40], s: 2.4, y: -0.4, nosh: true },
  ],
};