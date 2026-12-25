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
    boardYaw: track([[393, -2.384], [394, -2.562], [395, -2.757], [396, -2.952], [397, -3.130], [398, -3.273], [399, -3.363], [400, -3.392], [401, -3.419], [402, -3.443], [403, -3.462], [404, -3.474], [405, -3.478], [406, -3.543], [407, -3.497], [408, -3.371], [409, -3.200], [410, -3.015], [411, -2.850], [412, -2.738], [413, -2.711], [414, -2.804], [415, -2.885], [416, -2.993], [417, -3.123], [418, -3.271], [419, -3.434], [420, -3.606], [421, -3.785], [422, -3.966], [423, -4.144], [424, -4.316], [425, -4.479], [426, -4.627], [427, -4.714], [428, -4.806], [429, -4.898], [430, -4.988], [431, -5.071], [432, -5.145], [433, -5.205], [434, -5.248], [435, -5.271], [436, -5.271], [437, -5.252], [438, -5.218], [439, -5.176], [440, -5.131], [441, -5.089], [442, -5.056], [443, -5.036], [444, -5.036], [445, -4.931], [446, -4.853], [447, -4.791], [448, -4.736], [449, -4.677], [450, -4.603], [451, -4.635], [452, -4.659], [453, -4.680], [454, -4.703]]),
    boardRoll: track([[393, 0.480], [394, 0.478], [395, 0.475], [396, 0.473], [397, 0.471], [398, 0.468], [399, 0.466], [400, 0.455], [401, 0.444], [402, 0.433], [403, 0.422], [404, 0.411], [405, 0.400], [406, 0.344], [407, 0.289], [408, 0.233], [409, 0.178], [410, 0.122], [411, 0.067], [412, 0.011], [413, -0.044], [414, -0.100], [415, -0.071], [416, -0.042], [417, -0.013], [418, 0.015], [419, 0.044], [420, 0.073], [421, 0.102], [422, 0.131], [423, 0.160], [424, 0.188], [425, 0.217], [426, 0.246], [427, 0.259], [428, 0.272], [429, 0.285], [430, 0.298], [431, 0.310], [432, 0.323], [433, 0.336], [434, 0.349], [435, 0.362], [436, 0.375], [437, 0.388], [438, 0.401], [439, 0.414], [440, 0.426], [441, 0.439], [442, 0.452], [443, 0.465], [444, 0.478], [445, 0.337], [446, 0.195], [447, 0.054], [448, -0.087], [449, -0.229], [450, -0.370], [451, -0.405], [452, -0.441], [453, -0.477], [454, -0.512]]),
    boardPitch: track([[393, 0.100], [394, 0.100], [395, 0.100], [396, 0.100], [397, 0.100], [398, 0.100], [399, 0.100], [400, 0.100], [401, 0.100], [402, 0.100], [403, 0.100], [404, 0.100], [405, 0.100], [406, 0.079], [407, 0.057], [408, 0.036], [409, 0.015], [410, -0.007], [411, -0.028], [412, -0.049], [413, -0.071], [414, -0.092], [415, -0.076], [416, -0.060], [417, -0.045], [418, -0.029], [419, -0.013], [420, 0.003], [421, 0.019], [422, 0.035], [423, 0.051], [424, 0.066], [425, 0.082], [426, 0.098], [427, 0.092], [428, 0.086], [429, 0.081], [430, 0.075], [431, 0.069], [432, 0.063], [433, 0.058], [434, 0.052], [435, 0.046], [436, 0.040], [437, 0.034], [438, 0.029], [439, 0.023], [440, 0.017], [441, 0.011], [442, 0.006], [443, -0.000], [444, -0.006], [445, 0.009], [446, 0.025], [447, 0.040], [448, 0.055], [449, 0.071], [450, 0.086], [451, 0.090], [452, 0.093], [453, 0.097], [454, 0.100]]),
    boardOff: track([[393, [0.126, -0.044, -0.300]], [394, [0.142, -0.045, -0.272]], [395, [0.159, -0.047, -0.244]], [396, [0.175, -0.048, -0.216]], [397, [0.191, -0.049, -0.188]], [398, [0.208, -0.051, -0.160]], [399, [0.224, -0.052, -0.132]], [400, [0.207, -0.049, -0.128]], [401, [0.191, -0.046, -0.125]], [402, [0.174, -0.043, -0.121]], [403, [0.157, -0.040, -0.117]], [404, [0.141, -0.037, -0.114]], [405, [0.124, -0.034, -0.110]], [406, [0.120, -0.046, -0.091]], [407, [0.116, -0.058, -0.072]], [408, [0.113, -0.070, -0.053]], [409, [0.109, -0.082, -0.034]], [410, [0.105, -0.094, -0.014]], [411, [0.101, -0.106, 0.005]], [412, [0.098, -0.118, 0.024]], [413, [0.094, -0.130, 0.043]], [414, [0.090, -0.142, 0.062]], [415, [0.098, -0.095, 0.070]], [416, [0.106, -0.048, 0.079]], [417, [0.114, -0.001, 0.087]], [418, [0.122, 0.045, 0.095]], [419, [0.130, 0.092, 0.104]], [420, [0.138, 0.139, 0.112]], [421, [0.146, 0.186, 0.120]], [422, [0.154, 0.233, 0.129]], [423, [0.162, 0.280, 0.137]], [424, [0.170, 0.326, 0.145]], [425, [0.178, 0.373, 0.154]], [426, [0.186, 0.420, 0.162]], [427, [0.169, 0.406, 0.147]], [428, [0.153, 0.392, 0.131]], [429, [0.136, 0.378, 0.116]], [430, [0.119, 0.364, 0.101]], [431, [0.103, 0.351, 0.085]], [432, [0.086, 0.337, 0.070]], [433, [0.069, 0.323, 0.055]], [434, [0.053, 0.309, 0.039]], [435, [0.036, 0.295, 0.024]], [436, [0.019, 0.281, 0.009]], [437, [0.003, 0.267, -0.007]], [438, [-0.014, 0.253, -0.022]], [439, [-0.031, 0.239, -0.037]], [440, [-0.047, 0.226, -0.053]], [441, [-0.064, 0.212, -0.068]], [442, [-0.081, 0.198, -0.083]], [443, [-0.097, 0.184, -0.099]], [444, [-0.114, 0.170, -0.114]], [445, [-0.099, 0.158, -0.017]], [446, [-0.083, 0.147, 0.081]], [447, [-0.068, 0.135, 0.178]], [448, [-0.053, 0.123, 0.275]], [449, [-0.037, 0.112, 0.373]], [450, [-0.022, 0.100, 0.470]], [451, [-0.036, 0.102, 0.435]], [452, [-0.050, 0.103, 0.400]], [453, [-0.064, 0.105, 0.365]], [454, [-0.078, 0.106, 0.330]]]),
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