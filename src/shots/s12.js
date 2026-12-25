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
    pos: track([[393, [0.74, 0.07, -1.12]], [399, [0.67, 0.13, -0.73]], [405, [0.59, -0.04, -0.54]], [414, [-2.73, 0.01, 1.57]], [426, [-0.37, 0.06, -21.75]], [435, [-2.3, 0, -20.6]], [444, [-2.17, 0.09, -20.07]], [450, [-2.31, -0.07, -20.62]], [454, [-2.25, -0.02, -20.34]]]),
    // T10 session 31: lean down at the first beats - the lean swing lifts a boot sole through
    // the deck (no ankle joint) and the remake read black sole plates under the board
    // T15g1: the crouch of the dive (original up 0.99-1.18 at 426-454). Session 73: the fold
    // (CROUCH_FOLD) carries the read; the drops stay inside the posture budget (the original's
    // head is already at 1.0-1.2 head sizes there, the remake matched) so the crouch values only
    // rise a little; 393-414 were clamped at the first key's 0.6 - the original rides those
    // beats near upright (405 folds over the board with the mitten at the chest)
    crouch: track([[393, 0.15], [399, 0.15], [405, 0.5], [414, 0.2], [426, 0.5], [444, 0.9], [450, 1.1], [454, 0.9]]),
    lean: track([[393, 0.25], [399, 0.15], [405, 0.15], [414, -0.07], [426, 0.06], [435, 0.18], [444, 0.30], [450, 0.04], [454, 0.08]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[393, -0.0739], [399, 0.0325], [405, -0.0203], [414, 0.4036], [444, 0.3612], [450, -0.1776], [454, 0.0606]]),
    headTurn: track([[393, -0.1931], [399, -0.0586], [405, 0.1953], [414, 0.9165], [444, 1.1717], [450, 0.3672], [454, 0.4325]]),
    headTilt: track([[393, -0.04], [399, -0.04], [405, -0.04], [414, -0.04], [444, -0.5], [450, -0.22], [454, -0.14]]),
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    bodyTurn: track([[393, -0.72], [394, -0.86], [395, -1], [396, -1.16], [397, -1.28], [398, -1.34], [399, -1.4], [400, -1.46], [401, -1.49], [402, -1.52], [403, -1.54], [404, -1.55], [405, -1.56], [406, -1.43], [407, -1.3], [408, -1.04], [409, -0.74], [410, -0.4], [421, -0.2], [422, -0.32], [423, -0.44], [424, -0.56], [425, -0.66], [426, -0.76], [427, -0.84], [428, -0.92], [429, -1], [430, -1.08], [431, -1.15], [432, -1.22], [433, -1.26], [434, -1.3], [435, -1.3], [436, -1.3], [437, -1.26], [438, -1.21], [439, -1.16], [440, -1.1], [441, -1.04], [442, -1], [443, -0.96], [444, -0.96], [445, -0.78], [446, -0.66], [447, -0.52], [448, -0.4], [449, -0.28], [450, -0.14]]),
    // T10 session 31: the sheet's second beat shows the FACE at every key (426-454); the old
    // yaws (1.54/-1.27/-1.42) turned the rider's back to the camera
    yaw: track([[393, 0.15], [399, 0.78], [405, 0.72], [414, -1.42], [426, -0.4], [435, 0.14], [444, -0.2], [450, 0.1], [454, 0.2]]),
    // T10 session 31: 450/454 read the board END-ON as in original frame 450 (narrow strip,
    // nose towards the camera); the first beat keeps the session-30 boardYaw: the original's
    // steep top-face diagonal there was NOT solved (three orientation attempts, see decisions)
    // and the session-30 values are the ones that pass the size gate
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): flat on the snow running the measured way;
    // 435 is covered and keeps its old values as the waypoints
    boardYaw: track([[393, -1.996], [394, -2.133], [395, -2.286], [396, -2.440], [397, -2.576], [398, -2.677], [399, -2.726], [400, -2.754], [401, -2.781], [402, -2.804], [403, -2.822], [404, -2.834], [405, -2.837], [406, -2.761], [407, -2.573], [408, -2.306], [409, -1.992], [410, -1.665], [411, -1.358], [412, -1.104], [413, -0.936], [414, -0.886], [415, -0.917], [416, -0.974], [417, -1.054], [418, -1.152], [419, -1.263], [420, -1.385], [421, -1.513], [422, -1.643], [423, -1.771], [424, -1.893], [425, -2.005], [426, -2.102], [427, -2.176], [428, -2.255], [429, -2.335], [430, -2.411], [431, -2.482], [432, -2.542], [433, -2.590], [434, -2.620], [435, -2.630], [436, -2.617], [437, -2.585], [438, -2.538], [439, -2.483], [440, -2.425], [441, -2.371], [442, -2.324], [443, -2.291], [444, -2.278], [445, -2.120], [446, -1.990], [447, -1.875], [448, -1.767], [449, -1.655], [450, -1.528], [451, -1.486], [452, -1.435], [453, -1.381], [454, -1.329]]),
    boardRoll: track([[393, -0.480], [394, -0.478], [395, -0.475], [396, -0.473], [397, -0.471], [398, -0.468], [399, -0.466], [400, -0.479], [401, -0.492], [402, -0.505], [403, -0.518], [404, -0.531], [405, -0.544], [406, -0.538], [407, -0.533], [408, -0.527], [409, -0.522], [410, -0.516], [411, -0.511], [412, -0.505], [413, -0.500], [414, -0.494], [415, -0.486], [416, -0.478], [417, -0.470], [418, -0.461], [419, -0.453], [420, -0.445], [421, -0.437], [422, -0.429], [423, -0.421], [424, -0.412], [425, -0.404], [426, -0.396], [427, -0.393], [428, -0.389], [429, -0.386], [430, -0.383], [431, -0.379], [432, -0.376], [433, -0.373], [434, -0.369], [435, -0.366], [436, -0.363], [437, -0.359], [438, -0.356], [439, -0.353], [440, -0.349], [441, -0.346], [442, -0.343], [443, -0.339], [444, -0.336], [445, -0.213], [446, -0.090], [447, 0.033], [448, 0.156], [449, 0.279], [450, 0.402], [451, 0.429], [452, 0.457], [453, 0.484], [454, 0.512]]),
    boardPitch: track([[393, -0.100], [394, -0.100], [395, -0.100], [396, -0.100], [397, -0.100], [398, -0.100], [399, -0.100], [400, -0.102], [401, -0.104], [402, -0.106], [403, -0.108], [404, -0.110], [405, -0.112], [406, -0.111], [407, -0.109], [408, -0.108], [409, -0.107], [410, -0.105], [411, -0.104], [412, -0.103], [413, -0.101], [414, -0.100], [415, -0.100], [416, -0.100], [417, -0.100], [418, -0.099], [419, -0.099], [420, -0.099], [421, -0.099], [422, -0.099], [423, -0.099], [424, -0.098], [425, -0.098], [426, -0.098], [427, -0.095], [428, -0.093], [429, -0.090], [430, -0.087], [431, -0.085], [432, -0.082], [433, -0.079], [434, -0.077], [435, -0.074], [436, -0.071], [437, -0.069], [438, -0.066], [439, -0.063], [440, -0.061], [441, -0.058], [442, -0.055], [443, -0.053], [444, -0.050], [445, -0.058], [446, -0.066], [447, -0.074], [448, -0.082], [449, -0.090], [450, -0.098], [451, -0.099], [452, -0.099], [453, -0.100], [454, -0.100]]),
    boardOff: track([[393, [0.21, -0.15, 0.01]], [394, [0.247, -0.133, 0.083]], [395, [0.283, -0.117, 0.157]], [396, [0.320, -0.100, 0.230]], [397, [0.357, -0.083, 0.303]], [398, [0.393, -0.067, 0.377]], [399, [0.43, -0.05, 0.45]], [400, [0.357, -0.067, 0.363]], [401, [0.283, -0.083, 0.277]], [402, [0.210, -0.100, 0.190]], [403, [0.137, -0.117, 0.103]], [404, [0.063, -0.133, 0.017]], [405, [-0.01, -0.15, -0.07]], [406, [-0.022, -0.150, -0.062]], [407, [-0.034, -0.150, -0.054]], [408, [-0.047, -0.150, -0.047]], [409, [-0.059, -0.150, -0.039]], [410, [-0.071, -0.150, -0.031]], [411, [-0.083, -0.150, -0.023]], [412, [-0.096, -0.150, -0.016]], [413, [-0.108, -0.150, -0.008]], [414, [-0.12, -0.15, -0.00]], [415, [-0.077, -0.116, 0.005]], [416, [-0.035, -0.082, 0.010]], [417, [0.008, -0.047, 0.015]], [418, [0.050, -0.013, 0.020]], [419, [0.093, 0.021, 0.025]], [420, [0.135, 0.055, 0.030]], [421, [0.178, 0.089, 0.035]], [422, [0.220, 0.123, 0.040]], [423, [0.263, 0.158, 0.045]], [424, [0.305, 0.192, 0.050]], [425, [0.347, 0.226, 0.055]], [426, [0.39, 0.26, 0.06]], [427, [0.349, 0.249, 0.053]], [428, [0.309, 0.238, 0.046]], [429, [0.268, 0.227, 0.038]], [430, [0.228, 0.216, 0.031]], [431, [0.187, 0.204, 0.024]], [432, [0.147, 0.193, 0.017]], [433, [0.106, 0.182, 0.009]], [434, [0.066, 0.171, 0.002]], [435, [0.025, 0.160, -0.005]], [436, [-0.016, 0.149, -0.012]], [437, [-0.056, 0.138, -0.019]], [438, [-0.097, 0.127, -0.027]], [439, [-0.137, 0.116, -0.034]], [440, [-0.178, 0.104, -0.041]], [441, [-0.218, 0.093, -0.048]], [442, [-0.259, 0.082, -0.056]], [443, [-0.299, 0.071, -0.063]], [444, [-0.34, 0.06, -0.07]], [445, [-0.272, 0.075, 0.007]], [446, [-0.203, 0.090, 0.083]], [447, [-0.135, 0.105, 0.160]], [448, [-0.067, 0.120, 0.237]], [449, [0.002, 0.135, 0.313]], [450, [0.07, 0.15, 0.39]], [451, [0.055, 0.145, 0.338]], [452, [0.040, 0.140, 0.285]], [453, [0.025, 0.135, 0.232]], [454, [0.01, 0.13, 0.18]]]),
    // T15g1 session 72: the old dips (426 0.8, 444 0.69, 450/454 0.7) read the head high with the
    // new build; the rebuilt body still reads ~15% big at 444/450 (boxes x1.51), so a PARTIAL
    // flat 0.85 over 426-454 comes back on both channels (same track: steady ratio 1)
    riderScale: track([[393, 1], [420, 1], [426, 0.85], [454, 0.85]]),
    // T10d: boardScale := riderScale so the steady gate's length ratio is 1
    boardScale: track([[393, 1], [420, 1], [426, 0.85], [454, 0.85]]),
    // T10: 393/399 the carve round the beanie with ONE mitten bent up beside the head (the sheet
    // shows it picture-RIGHT with the face to the camera: armR, session 30 had it mirrored);
    // 405 a mitten in front of the chest; the high view and the dive read the arms at the sides
    // T15g1 session 73: the crouch of 426-454 wraps the arms in front over the knees (the
    // original's mittens sit at the chest/knees there; the old 0.4 spread read as arms at the
    // sides on a standing rider)
    armL: track([[393, [0.35, 0, 0]], [399, [0.35, 0, 0]], [405, [0.3, -1.1, 0]], [414, [0.4, 0, 0]], [426, [-0.25, -0.9, 0]], [435, [-0.25, -0.9, 0]], [444, [-0.25, -0.9, 0]], [450, [-0.25, -0.9, 0]], [454, [-0.25, -0.9, 0]]]),
    armR: track([[393, [1.9, -0.35, 0]], [399, [1.9, -0.35, 0]], [405, [0.4, 0, 0]], [414, [0.4, 0, 0]], [426, [-0.25, -0.9, 0]], [435, [-0.25, -0.9, 0]], [444, [-0.25, -0.9, 0]], [450, [-0.25, -0.9, 0]], [454, [-0.25, -0.9, 0]]]),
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