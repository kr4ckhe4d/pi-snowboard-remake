import { track } from "../timeline.js";

// S12 393-454: the camera shoots up into a high view, the rider carves round the beanie; the
// house comes in at the left; from 441 the camera dives down to them.
// Cameras solved offline (scripts/solve-t03b.mjs): height from solveStand on the measured
// beanie/house/wreath boxes, ground from the anchor things (beanie [0,0], house [-1.6,-20],
// the two bends of the groove), horizon linear between the measured 399/450 where none.
export default {
  id: "S12",
  // T15: the big fan of spray while it carves round the beanie in the high view
  fx: {
    groove: { w: 0.22, step: 0.8 },
    spray: [{ f0: 398, f1: 426, n: 380, life: 22, size: 0.2, push: 1.8, lift: 1.6, grav: 2.2, lat: 0.8, turb: 1.1, op: 0.35, seed: 121 }],
  },
  cast: ["rider", "beanie", "wreath", "house"],
  fov: 40,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.006,
  sky: { top: "#6f8b9c" },
  snow: 0.93,
  // T05: the dive's shade is less blue than the global rig's (keys S12 snowShade #9298af,
  // B-R 29 vs 40 elsewhere): a calmer sky/hemi light for the shaded slope
  // T05 session 20: the dive's shade is less blue than keys (#9298af has B-R 29, my old sky
  // light #98a4c0 pushed B-R to 47): a greyer sky light
  // T05 session 20: the dive's shade is less blue and less dark than keys alone suggests
  // (measured original f444-454 shade bands (150,158,178)/(145,140,159)): a brighter, greyer
  // sky light lifts the shaded slope without touching the sunlit snow (sun 6.4 dominates it)
  light: {
    sunColor: "#f6ebe2", sunInt: 6.2,
    hemiColor: "#a8aab8", hemiGround: "#9c9aa8", skyColor: "#a8aec4", skyInt: 1.0,
    fillColor: "#b6bacf",
  },
  // T05 session 20: the dive's shade is mid depth, NOT the near band: original f444
  // rows 860-1280 (z -15..-18, near) read sunlit (189,184,195) while rows 420-860 (z -18..-37)
  // read shaded (150-155,153-158,171-178). One wall at z -18 (left of the frame's edge at its
  // depth, so it is never seen) casts the band -18..-37. The near band's partial shade and the
  // far depth's are T06/T15's (a straight wall edge cannot be partial across a band).
  // f426/435 stay unshaded: the original's slope there is sunlit (session 19 over-shaded it).
  // the wall ends at x -3.5: at f444 the frame's left edge is x -2.69 at that depth, and a wall
  // ending at -2 stood in frame as a green slab across rows 0-900 (session 20 first attempt)
  shade: [
    { p: [-18.25, -18], h: 12, w: 29.5, yaw: 0, box: true, f: [441, 454] },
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
      [426, [-0.34, 0, -21.05]], [435, [-2.3, 0, -20.6]], [444, [-2.15, 0, -20.18]], [450, [-2.27, 0, -20.59]],
      [454, [-2.21, 0, -20.43]],
    ]),
    // T10 session 31: lean down at the first beats - the lean swing lifts a boot sole through
    // the deck (no ankle joint) and the remake read black sole plates under the board
    lean: track([[393, 0.28], [399, 0.22], [405, 0.2], [414, 0.5], [426, -0.28], [435, 0.18], [444, 0.25], [450, 0.08], [454, 0.15]]),
    yaw: track([[393, 0.15], [399, 0.78], [405, 0.72], [414, -1.42], [426, 1.54], [435, 0.14], [444, -1.27], [450, -1.42], [454, 1.46]]),
    // T10 session 31: the sheet's second beat shows the FACE at every key (426-454); the old
    // yaws (1.54/-1.27/-1.42) turned the rider's back to the camera
    yaw: track([[393, 0.15], [399, 0.78], [405, 0.72], [414, -1.42], [426, -0.4], [435, 0.14], [444, -0.2], [450, 0.1], [454, 0.2]]),
    // T10 session 31: 450/454 read the board END-ON as in original frame 450 (narrow strip,
    // nose towards the camera); the first beat keeps the session-30 boardYaw: the original's
    // steep top-face diagonal there was NOT solved (three orientation attempts, see decisions)
    // and the session-30 values are the ones that pass the size gate
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): flat on the snow running the measured way;
    // 435 is covered and keeps its old values as the waypoints
    boardYaw: track([[393, -1.12], [399, 3.59], [405, 0.31], [414, 2.27], [426, -1.87], [435, 0.9], [444, 1.06], [450, 1.21], [454, 1.75]]),
    boardRoll: track([[393, 0.72], [399, -0.69], [405, 0.69], [414, 0.69], [426, -0.11], [444, 0.53], [450, 0.29], [454, -0.78]]),
    boardPitch: track([[393, 0.13], [399, -0.13], [405, 0.13], [414, 0.13], [426, 0.01], [444, -0.02], [450, 0.07], [454, 0]]),
    boardOff: track([[393, [0.17, 0, -0.2]], [399, [0.23, -0.04, -0.15]], [405, [0.13, -0.01, -0.14]], [414, [-0.24, -0.18, 0.05]], [426, [0.18, 0.39, 0.15]], [435, [-0.06, 0.29, 0.05]], [444, [-0.12, 0.17, -0.12]], [450, [-0.04, 0.1, 0.44]], [454, [-0.04, 0.1, 0.25]]]),
    // T03d2: at 444 the board reads x1.42 (the carve hides it in the original); 0.7 with the
    // boardOff compensated above
    boardScale: track([[438, 1], [444, 0.7], [450, 0.55], [451, 1], [454, 1]]),
    // T03d3: the same frame hides most of the body in the original (spray over the carve), so
    // the body dips with the board; the head follows and stays inside x0.75-x1.33
    riderScale: track([[393, 1], [420, 1], [426, 0.8], [438, 1], [444, 0.69], [450, 0.7], [454, 0.7]]),
    // T10: 393/399 the carve round the beanie with ONE mitten bent up beside the head (the sheet
    // shows it picture-RIGHT with the face to the camera: armR, session 30 had it mirrored);
    // 405 a mitten in front of the chest; the high view and the dive read the arms at the sides
    armL: track([[393, [0.35, 0, 0]], [399, [0.35, 0, 0]], [405, [0.3, -1.1, 0]], [414, [0.4, 0, 0]], [426, [0.4, 0, 0]], [435, [0.4, 0, 0]], [444, [0.4, 0, 0]], [450, [0.4, 0, 0]], [454, [0.4, 0, 0]]]),
    armR: track([[393, [1.9, -0.35, 0]], [399, [1.9, -0.35, 0]], [405, [0.4, 0, 0]], [414, [0.4, 0, 0]], [426, [0.4, 0, 0]], [435, [0.4, 0, 0]], [444, [0.4, 0, 0]], [450, [0.4, 0, 0]], [454, [0.4, 0, 0]]]),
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
    // T05: the dark shaded spruces of the dive's top-left (original f426-454 rows 0-250 left read
    // (94,93,95)); session 19 let them stand on y 0 and they filled rows 0-412 (L-60..-119 at
    // 140-420). On a bank at y 2.1 their bases land at rows ~150-370 across the dive instead.
    // nosh: the original's spruces stand lit; their cone shadows fell across the shaded slope
    // (L -49..-68 at rows 420-860). c = invpipe of the original's top-left mass (103,105,110)
    // at f444; the row spans x -5..-0.5 so the dark mass fills the left ~60% of rows 0-250 and
    // the top right stays the pale snow-laden far row, as in the original
    // T05 session 21: bank y 3.0 tried and reverted - lifted, the cones show their SUNLIT sides
    // (rows 0-250 left went (116,106,107) -> (161,148,143) at f444) and at 450-454, where the
    // diving camera looks past them, the top read (196,187,184) vs the original's (72,80,86).
    // Kept at y 2.1 (bases rows ~150-380) with the colour darkened and cooled towards invpipe of
    // the original's (72,80,86): #3f434a
    // T06 session 23: at z -32..-38 the diving camera came close enough that the row filled the
    // top quarter of the frame as a pale pillow wall; the original's band is a far row at the
    // horizon. Moved to -56..-64 and sunk (y -0.6) so the trunks stay inside the foliage
    { t: "tree", p: [-5, -42], s: 4.0, y: 0.9, look: "dark", nosh: true, f: [420, 454] },
    { t: "tree", p: [-3.5, -46], s: 4.4, y: 0.9, look: "dark", nosh: true, f: [420, 454] },
    { t: "tree", p: [-2, -40], s: 3.6, y: 0.9, look: "dark", nosh: true, f: [420, 454] },
    { t: "tree", p: [-0.5, -44], s: 4.0, y: 0.9, look: "dark", nosh: true, f: [420, 454] },
    { t: "hill", p: [-40, -260], s: 40, f: [400, 454] }, { t: "hill", p: [30, -300], s: 55, f: [400, 454] },
    { t: "hill", p: [-10, -340], s: 70, f: [400, 454] },
  ],
};