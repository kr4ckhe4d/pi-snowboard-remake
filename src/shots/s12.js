import { track } from "../timeline.js";

// S12 393-454: the camera shoots up into a high view, the rider carves round the beanie; the
// house comes in at the left; from 441 the camera dives down to them.
// Cameras solved offline (scripts/solve-t03b.mjs): height from solveStand on the measured
// beanie/house/wreath boxes, ground from the anchor things (beanie [0,0], house [-1.6,-20],
// the two bends of the groove), horizon linear between the measured 399/450 where none.
export default {
  id: "S12",
  cast: ["rider", "beanie", "wreath", "house"],
  fov: 40,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.006,
  sky: { top: "#6f8b9c" },
  snow: 0.99,
  // T05: the dive's shade is less blue than the global rig's (keys S12 snowShade #9298af,
  // B-R 29 vs 40 elsewhere): a calmer sky/hemi light for the shaded slope
  light: {
    hemiColor: "#a8aab8", hemiGround: "#9c9aa8", skyColor: "#98a4c0", fillColor: "#babcd4",
  },
  // T05: from 420 on the camera dives into the shade of the left tree row: two low walls outside
  // the picture cast the wide soft band over the whole slope (the original's snow there reads
  // (150,145,170), not sunlit 220). f = frame window: before 420 the same ground is sunlit.
  shade: [
    { p: [-8, -17], h: 12, w: 30, yaw: -1.044, box: true, f: [420, 454] },
    { p: [-7, -12], h: 6, w: 30, yaw: -1.044, box: true, f: [420, 454] },
  ],
  cam: {
    pos: track([
      [393, [0.29, 1.32, 5.64]], [399, [0.12, 1.94, 7.18]], [405, [-0.52, 3.55, 15.72]],
      [414, [-3.41, 5.3, 23.23]], [426, [0.97, 4.8, -3.84]], [435, [-0.48, 4.48, -5.38]],
      [444, [-1.24, 3.04, -10.9]], [450, [-1.54, 2.28, -13.55]], [454, [-1.59, 1.82, -14.23]],
    ]),
    look: track([
      [393, [0.29, 0.58, 0.7]], [399, [0.12, 0.89, 2.29]], [405, [-0.52, 2.45, 10.84]],
      [414, [-3.41, 4.12, 18.37]], [426, [0.97, 3.53, -8.84]], [435, [-0.48, 3.14, -10.38]],
      [444, [-1.24, 1.63, -15.9]], [450, [-1.54, 0.82, -18.63]], [454, [-1.59, 0.55, -19.37]],
    ]),
  },
  place: {
    beanie: track([[393, [0, 0, 0]], [399, [0, 0, 0]], [405, [0, 0, 0]], [414, [0, 0, 0]]]),
    house: track([[393, [-12, 0, -14]], [420, [-12, 0, -14]], [423, [-7, 0, -17]], [426, [-1.67, 0, -20.64]], [435, [-1.64, 0, -20.7]], [444, [-1.61, 0, -20.54]], [450, [-1.61, 0, -20.55]], [454, [-1.6, 0, -20.49]]]),
    wreath: track([[426, [1.82, 0, -46.01]], [435, [3.26, 0, -45.39]], [444, [2.77, 0, -40.95]], [450, [1.58, 0, -38.14]], [454, [1.32, 0, -40.54]]]),
  },
  // rider tracks from scripts/fit-t02.mjs (y locked to 0); 435 is covered, interpolated
  rider: {
    pos: track([
      [393, [0.82, 0, -0.03]], [399, [0.73, 0, -0.16]], [405, [0.54, 0, 0.61]], [414, [-2.63, 0, 1.58]],
      [426, [-0.34, 0, -21.05]], [435, [-1.25, 0, -20.6]], [444, [-2.15, 0, -20.18]], [450, [-2.27, 0, -20.59]],
      [454, [-2.21, 0, -20.43]],
    ]),
    lean: track([[393, 0.44], [399, 0.33], [405, 0.25], [414, 1.02], [426, -0.28], [435, 0.18], [444, 0.63], [450, 1.12], [454, 0.64]]),
    yaw: track([[393, 0.15], [399, 0.78], [405, 0.72], [414, -1.42], [426, 1.54], [435, 0.14], [444, -1.27], [450, -1.42], [454, 1.46]]),
    boardYaw: track([[393, -0.1], [399, 2.06], [405, -0.6], [414, 1.14], [426, 1.31], [435, 0.9], [444, 0.5], [450, 3.1], [454, -1.47]]),
    boardOff: track([[393, [0.17, 0, -0.39]], [399, [0.29, 0.01, -0.16]], [405, [0.2, 0.01, -0.15]], [414, [-0.23, -0.15, -0.02]], [426, [0.18, 0.42, 0.1]], [435, [-0.06, 0.29, 0.05]], [444, [-0.29, 0.16, 0]], [450, [-0.04, -0.01, 0.06]], [454, [0.01, 0.05, -0.06]]]),
    // T03d2: at 444 the board reads x1.42 (the carve hides it in the original); 0.7 with the
    // boardOff compensated above
    boardScale: track([[438, 1], [444, 0.7], [450, 1]]),
    // T03d3: the same frame hides most of the body in the original (spray over the carve), so
    // the body dips with the board; the head follows and stays inside x0.75-x1.33
    riderScale: track([[438, 1], [444, 0.69], [450, 1]]),
  },
  // the rider is on the snow the whole shot: never let the fitter float him
  fitLock: (ch) => (ch === "y" ? 0 : undefined),
  // skyline: a near spruce row for the first beats (393-406, the bend the rider circles) and a
  // far row for the high view (400-454), both far enough that their tops form the band at the
  // top of the picture; hills beyond. d.f = frame window.
  decor: [
    { t: "tree", p: [-5, -47], s: 2.0, y: -0.9, f: [393, 406] }, { t: "tree", p: [-2.6, -50], s: 2.2, y: -1.0, f: [393, 406] },
    { t: "tree", p: [-0.2, -47.5], s: 2.1, y: -0.95, f: [393, 406] }, { t: "tree", p: [2.2, -51], s: 2.3, y: -1.05, f: [393, 406] },
    { t: "tree", p: [4.6, -48], s: 2.0, y: -0.9, f: [393, 406] },
    { t: "tree", p: [-7, -150], s: 6.5, y: -2.9, f: [400, 454] }, { t: "tree", p: [-4, -170], s: 7.0, y: -3.1, f: [400, 454] },
    { t: "tree", p: [-1, -155], s: 6.6, y: -2.9, f: [400, 454] }, { t: "tree", p: [2, -175], s: 7.2, y: -3.2, f: [400, 454] },
    { t: "tree", p: [5, -160], s: 6.7, y: -3.0, f: [400, 454] }, { t: "tree", p: [8, -180], s: 7.0, y: -3.1, f: [400, 454] },
    // T05: the dark shaded spruces of the dive's top band (original f444-454 rows 0-300 read
    // (94,93,95)); along the left of the course, only inside the dive
    { t: "tree", p: [-5, -34], s: 4.5, c: "#414b52", f: [420, 454] }, { t: "tree", p: [-7, -44], s: 5.0, c: "#414b52", f: [420, 454] },
    { t: "tree", p: [-3.5, -32], s: 4.0, c: "#4a545c", f: [420, 454] }, { t: "tree", p: [-5.5, -38], s: 4.5, c: "#414b52", f: [420, 454] },
    { t: "hill", p: [-40, -260], s: 40, f: [400, 454] }, { t: "hill", p: [30, -300], s: 55, f: [400, 454] },
    { t: "hill", p: [-10, -340], s: 70, f: [400, 454] },
  ],
};