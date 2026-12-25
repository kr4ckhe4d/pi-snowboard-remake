import { track } from "../timeline.js";

// S10 273-360: bell at the left, rider very low to the right of it; rides left upright (300-312);
// the wreath sweeps in from the left front (315-319) and stands while the rider passes behind it;
// crouch (339), take-off (346) and a full spin in the air (348 side-back, 351 back, 354 from
// below, 357 front, 360 ready to land) with a small bell far below. Camera solved from the bell
// box at 273 (h 0.92, D 7.0), low, tilting up with the jump.
export default {
  id: "S10",
  // T15: spray at the turn (327), the take-off burst (345) and the glittering cloud of the spin
  fx: {
    groove: { w: 0.5 },
    spray: [{ f0: 324, f1: 334, n: 280, life: 18, size: 0.16, push: 2.0, lift: 0.9, grav: 2.6, lat: 0.8, turb: 1.3, op: 0.32, seed: 101 }],
    burst: [{ f: 345, n: 150, life: 30, size: 0.34, push: 1.6, lift: 2.4, op: 0.55, ground: true, seed: 102 }],
    glitter: [{ f0: 344, f1: 360, n: 900, life: 34, spread: 0.55, rise: 0.5, colH: 3.0, size: 0.12, op: 0.95, off: [-0.4, 0], seed: 103 }],
  },
  cast: ["rider", "bell", "wreath"],
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.04,
  sky: { top: "#75909d" },
  snow: 1.02,
  cam: {
    pos: track([
      [273, [0.77, 0.92, 6.93]], [282, [0.77, 0.93, 7.06]], [291, [0.58, 0.94, 7.84]],
      [300, [-1.06, 0.95, 7.8]], [321, [0.2, 0.95, 7.5]],
      [327, [-0.13, 0.95, 7.5]], [333, [-0.46, 0.95, 7.6]], [339, [0.5, 1.0, 7.6]],
      [345, [-0.5, 1.0, 7.7]], [348, [-0.6, 1.1, 7.8]], [354, [-0.7, 1.1, 7.9]], [360, [-0.7, 1.0, 8.0]],
    ]),
    look: track([
      [273, [0.77, 0.34, -2.99]], [282, [0.77, 0.35, -2.92]], [291, [0.58, 0.29, -2.14]],
      [300, [-1.06, 0.16, -2.17]], [321, [0.2, 0.11, -2.47]],
      [327, [-0.13, 0.11, -2.47]], [333, [-0.46, 0.11, -2.37]], [339, [0.5, -0.1, -2.34]],
      [345, [-0.5, -0.1, -2.24]], [348, [-0.6, 0.58, -2.19]], [354, [-0.7, 1.89, -2.07]], [360, [-0.7, 1.26, -1.99]],
    ]),
  },
  place: {
    // the bell stands at the origin while the rider is beside it; from 345 on the sheet shows it
    // small and far below during the air time, so the track carries it away out of the close set
    bell: track([
      // T12: the bell stands sunk into a snow heap at the left while the rider is beside it;
      // from 315 it leaves the set to the right, and from 345 on it is the small bell far below
      // during the air time (the track carries it away at the distances the sheet shows)
      // T12 session 35: +x at 273-291 because the compare put the bell 25-28 px left of the
      // original there; 351-357 stand on windowed heaps so they can be lifted (the compare had
      // them 55-64 px low, and the original's far bell sits on a rise at that depth)
      [273, [0.27, 0.3, 2.0]], [282, [0.26, 0.3, 2.0]], [291, [0.2, 0.3, 2.0]], [300, [0.2, 0.3, 2.0]],
      [315, [8, 0.3, 6]], [327, [9, 0, 4]],
      [333, [9, 0, 4]], [345, [4.2, 0, -18.5]], [348, [2.3, 0, -14.6]], [351, [1.3, 0.32, -15.9]],
      [354, [-0.77, 0.32, -11.9]], [357, [-1.18, 0.32, -15.8]], [360, [-1.3, 0, -10.7]],
    ]),
    wreath: track([
      [309, [-6, 0, 6]], [313, [-2, 0, 4.5]], [315, [-0.74, 0, 3.62]], [321, [0.37, 0, 2.35]],
      [327, [0.32, 0, 1.48]], [333, [0.32, 0, 1.48]], [339, [-0.2, 0, 1.48]], [345, [-4, 0, 3]],
    ]),
  },
  rider: {
    pos: track([
      // T10: with the board flat again the fitter's y values sank the whole rider (the board
      // hid under the snow and only the rocker tips showed); ground keys sit at the snow contact
      [273, [1.1, 0, -0.52]], [282, [0.98, 0, -0.34]], [291, [0.84, -0.05, -0.35]], [300, [-0.76, -0.05, 0.18]],
      [309, [-0.62, -0.05, 1.38]], [315, [-0.38, -0.05, 1.45]], [321, [-0.19, -0.05, 1.15]], [327, [-0.61, -0.05, 0.99]],
      [333, [-0.9, -0.05, 0.74]], [339, [-0.33, -0.05, 1.81]], [345, [-0.84, -0.1, 2.96]], [348, [-0.72, 0.67, 3.45]],
      [351, [-0.42, 1.16, 3.09]], [354, [-0.55, 1.35, 2.44]], [357, [-0.61, 1.24, 2.27]], [360, [-0.53, 0.72, 3.1]],
    ]),
    // T10: the sheet shows 273/282 deep into the lean, 291 medium and 300-333 UPRIGHT (the old
    // 0.7/0.49/0.47 were fitter garbage: they slid the body box centre off the board centre)
    lean: track([[273, 0.79], [282, 0.68], [291, 0.5], [300, 0.12], [309, 0.05], [315, 0.05], [321, 0.05], [327, 0.05], [333, 0.1], [339, -0.62], [345, 0.1], [348, -0.07], [351, -0.14], [354, -0.05], [357, 0.22], [360, 0.01]]),
    // T10: the sheet shows the ground part facing picture-LEFT (the old fitter yaw faced right and
    // the board stood vertical: boardPitch was fitter garbage, the measured board boxes are wide
    // flat slabs at every ground key). One continuous increasing turn in the air.
    yaw: track([[273, -0.7], [282, -0.6], [291, -0.5], [300, -0.15], [309, -1.1], [315, -0.7], [321, -0.4], [327, -0.2], [333, -0.3], [339, 0.6], [345, 0], [348, 2.2], [351, 3.14], [354, 4.71], [357, 5.6], [360, 6.28]]),
    // board world span angle = yaw + boardYaw; the targets are the sheet's screen angles (flat on
    // the snow on the ground, transverse across the picture in the spin)
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): flat on the snow on the ground keys, the
    // measured spin in the air (348-360); the fit re-centred the board under the boots
    boardYaw: track([[273, 0.01], [282, -0.78], [291, 0.95], [300, 3.64], [309, 4.74], [315, 0.26], [321, 4.36], [327, -1.37], [333, 2.82], [339, -0.41], [345, -0.9], [348, -3.09], [351, -4.05], [354, -0.89], [357, -0.56], [360, 3.24]]),
    boardRoll: track([[273, 0.13], [282, -0.15], [291, -0.29], [300, 0.73], [309, -0.12], [315, 0.3], [321, -0.14], [327, 0.59], [333, 0.77], [339, 0.83], [345, 0.23], [348, -0.52], [351, 0.66], [354, 0.3], [357, -0.65], [360, -0.07]]),
    boardPitch: track([[273, -0.09], [282, 0.05], [291, 0.1], [300, -0.1], [309, -0.09], [315, -0.1], [321, -0.06], [327, 0.01], [333, 0.13], [339, -0.13], [345, 0.05], [348, 0.38], [351, 0.05], [354, 0.2], [357, 0.12], [360, 0.15]]),
    // T10: the board stays under the boots at every key (the old x offsets floated it beside the
    // feet in the spin); y keeps the boot soles on the deck
    // T10c fit (out/fit-t10c-run2.txt): the board stays under the boots at the fitted offsets
    boardOff: track([[273, [0.09, 0.03, -0.07]], [282, [0.15, 0.04, -0.3]], [291, [0.2, 0.05, -0.19]], [300, [0.07, -0.02, -0.07]], [309, [-0.19, 0.02, -0.01]], [315, [-0.09, 0.09, 0]], [321, [-0.2, -0.02, -0.11]], [327, [0, -0.01, -0.05]], [333, [0.01, 0.01, 0.43]], [339, [0.02, -0.02, 0.5]], [345, [0.02, 0.01, -0.01]], [348, [0.17, 0.03, -0.01]], [351, [0.17, -0.01, 0.5]], [354, [0.5, 0.05, 0.02]], [357, [0.12, 0.11, -0.13]], [360, [0.29, 0.04, -0.49]]]),
    // T10: arms - 273/282 the far arm out for balance and the near arm down to the snow, 291 one
    // bent up; 300-327 mittens in front of the chest; 339 crouch folded; 345 both out; the spin
    // balances with arms out and one arm up (351 the near arm bent up, 354-360 the leading arm up)
    armL: track([[273, [0.5, -0.5, 0]], [282, [0.5, -0.5, 0]], [291, [0.5, -0.5, 0]], [300, [0.15, -1.15, 0]], [309, [0.15, -1.1, 0]], [315, [0.15, -1.1, 0]], [321, [0.15, -1.1, 0]], [327, [0.15, -1.1, 0]], [333, [0.9, -0.2, 0]], [339, [0.15, -1.1, 0]], [345, [1.1, -0.1, 0]], [348, [0.35, -0.9, 0]], [351, [1.0, 0.2, 0]], [354, [1.0, 0.2, 0]], [357, [0.9, 0.2, 0]], [360, [0.7, 0.3, 0]]]),
    armR: track([[273, [1.25, 0, 0]], [282, [1.25, 0, 0]], [291, [1.6, -0.3, 0]], [300, [0.15, -1.15, 0]], [309, [0.15, -1.1, 0]], [315, [0.15, -1.1, 0]], [321, [0.15, -1.1, 0]], [327, [0.15, -1.1, 0]], [333, [0.3, -0.9, 0]], [339, [0.15, -1.1, 0]], [345, [1.1, -0.1, 0]], [348, [0.35, -0.9, 0]], [351, [2.3, -0.3, 0]], [354, [0.4, -2.2, 0]], [357, [1.9, -0.5, 0]], [360, [1.7, -0.4, 0]]]),
  },
  fitLock: (ch, f) => (ch === "yaw" ? { 273: -0.7, 282: -0.6, 291: -0.5, 300: -0.15, 309: -1.1, 315: -0.7, 321: -0.4, 327: -0.2, 333: -0.3, 339: 0.6, 345: 0, 348: 2.2, 351: 3.14, 354: 4.71, 357: 5.6, 360: 6.28 }[f] : undefined),
  // skyline (T03f): like S09 but the camera is lower and nearer the tree line: the original's
  // spruces stand ~36-45 m out, bases just under the horizon (0.38-0.42), tops at ~0.25-0.30,
  // slender. The jump (346-360) looks up past the tree line: plain sky, so the skyline is
  // windowed to 273-345 (d.f)
  decor: [
    // T12: the snow heap the bell stands sunk in while it is beside the rider
    { t: "hill", p: [0.2, 2.0], s: 1.0, sy: 0.47, f: [273, 312] },
    // T12: small rises under the far bell during the spin (windowed to the air time)
    { t: "hill", p: [1.3, -15.9], s: 0.9, sy: 0.5, nosh: true, f: [349, 360] },
    { t: "hill", p: [-0.77, -11.9], s: 0.9, sy: 0.5, nosh: true, f: [349, 360] },
    { t: "hill", p: [-1.18, -15.8], s: 0.9, sy: 0.5, nosh: true, f: [349, 360] },
    // T06 session 23: the original's row is not uniform - taller spruces at the left, smaller
    // to the right; the flat s 2.5-2.9 read as a picket fence
    { t: "tree", p: [-8.0, -29], s: 3.3, sx: 0.75, y: -1.3, f: [273, 345] }, { t: "tree", p: [-6.3, -31], s: 3.6, sx: 0.75, y: -1.45, f: [273, 345] },
    { t: "tree", p: [-4.6, -28.5], s: 3.0, sx: 0.75, y: -1.25, f: [273, 345] }, { t: "tree", p: [-2.9, -31.5], s: 2.8, sx: 0.75, y: -1.4, f: [273, 345] },
    { t: "tree", p: [-1.2, -29], s: 2.7, sx: 0.75, y: -1.35, f: [273, 345] }, { t: "tree", p: [0.5, -32], s: 2.9, sx: 0.75, y: -1.45, f: [273, 345] },
    { t: "tree", p: [2.2, -29.5], s: 2.6, sx: 0.75, y: -1.3, f: [273, 345] }, { t: "tree", p: [3.9, -31], s: 2.8, sx: 0.75, y: -1.4, f: [273, 345] },
    { t: "tree", p: [5.6, -28.5], s: 2.5, sx: 0.75, y: -1.25, f: [273, 345] }, { t: "tree", p: [7.3, -31.5], s: 2.9, sx: 0.75, y: -1.45, f: [273, 345] },
    { t: "tree", p: [-9.5, -41], s: 3.8, sx: 0.7, y: -1.6, f: [273, 345] }, { t: "tree", p: [-7.4, -43], s: 4.0, sx: 0.7, y: -1.7, f: [273, 345] },
    { t: "tree", p: [-5.3, -40.5], s: 3.4, sx: 0.7, y: -1.55, f: [273, 345] }, { t: "tree", p: [-3.2, -43.5], s: 3.3, sx: 0.7, y: -1.65, f: [273, 345] },
    { t: "tree", p: [-1.1, -41], s: 3.2, sx: 0.7, y: -1.6, f: [273, 345] }, { t: "tree", p: [1.0, -44], s: 3.4, sx: 0.7, y: -1.7, f: [273, 345] },
    { t: "tree", p: [3.1, -41.5], s: 3.1, sx: 0.7, y: -1.55, f: [273, 345] }, { t: "tree", p: [5.2, -43], s: 3.3, sx: 0.7, y: -1.65, f: [273, 345] },
    { t: "tree", p: [7.3, -40.5], s: 3.2, sx: 0.7, y: -1.6, f: [273, 345] }, { t: "tree", p: [9.4, -43.5], s: 3.4, sx: 0.7, y: -1.7, f: [273, 345] },
    { t: "hill", p: [-6, -70], s: 10, f: [273, 345] }, { t: "hill", p: [5, -80], s: 13, f: [273, 345] }, { t: "hill", p: [0, -95], s: 16, f: [273, 345] },
  ],
};
