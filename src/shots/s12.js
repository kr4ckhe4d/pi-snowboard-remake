import { track, trackLinear } from "../timeline.js";

// S12 393-454: the camera shoots up into a high view, the rider carves round the beanie; the
// house comes in at the left; from 441 the camera dives down to them.
// Cameras solved offline (scripts/solve-t03b.mjs): height from solveStand on the measured
// beanie/house/wreath boxes, ground from the anchor things (beanie [0,0], house [-1.6,-20],
// the two bends of the groove), horizon linear between the measured 399/450 where none.
export default {
  id: "S12",
  // T15: the big fan of spray while it carves round the beanie in the high view
  fx: {
    // T15h2: the lit trail is a thin warm line with sparks (core ~6 px), not a broad white tube
    // T15f: from 420 (the house bend) the original's trail runs back to the RIGHT and up the
    // hill past the things, not down the path behind the board: a hand-authored run of world
    // offsets from the board (camera looks -z here, +x picture-right, +z towards it), blended
    // in over the dive; before that the carve loop behind the board is the path trail
    groove: {
      w: 0.12, step: 0.8, warm: true, spark: 26,
      // T15z-a: the original's snow below the rider is smooth through 414-430 (the stray line
      // of the fold); the groove is windowed off there and the authored curve carries 426-454
      off: [414, 425],
      curve: {
        f0: 420,
        p: [[0, 0], [1.6, 0.45], [3.0, 0.8], [4.2, 0.95], [5.2, 0.9], [6.0, 0.75], [6.6, 0.35], [7.0, -0.3]],
      },
    },
    // T15h2: the fan belongs to 398-414 (the original's 426-444 show no plume, and the old
    // 22-frame life left a veil over the rider at 444)
    spray: [{ f0: 398, f1: 414, n: 300, life: 16, size: 0.2, push: 1.8, lift: 1.6, grav: 2.2, lat: 0.8, turb: 1.1, op: 0.35, seed: 121 }],
  },
  cast: ["rider", "beanie", "wreath", "house", "banner2026", "bell", "bauble", "gift", "snowman", "stocking"],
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
  // T15h2: the hard shade wall is gone - the original's shaded slope comes from soft tree
  // shadows reaching in from the left (the left row below casts them, sun at [-6, 2.2, 3.5])
  shade: [],
  cam: {
    // T15h2: the five "above" keys re-solved steeply (scripts/solve-t15h2b.mjs, pitch ~21 deg so
    // no sky shows and the snow reaches the top edge; residuals <=26 px with the wreath world
    // pulled ~6 m nearer - the typed layout was fitted to the old shallow cameras)
    pos: track([
      [393, [0.29, 1.32, 5.64]], [399, [0.12, 1.94, 7.18]], [405, [-0.49, 5.48, 14.24]],
      [414, [-3.13, 7.23, 21.10]], [426, [1.45, 7.83, -2.17]], [435, [-0.09, 7.37, -2.81]],
      [444, [-1.18, 4.54, -9.75]], [450, [-1.54, 2.28, -13.55]], [454, [-1.59, 1.82, -14.23]],
    ]),
    look: track([
      [393, [0.29, 0.58, 0.7]], [399, [0.12, 0.89, 2.29]], [405, [-0.49, 1.89, 4.90]],
      [414, [-3.16, 3.63, 11.77]], [426, [1.37, 4.25, -11.51]], [435, [-0.20, 3.79, -12.15]],
      [444, [-1.18, 0.95, -19.08]], [450, [-1.54, 0.82, -18.63]], [454, [-1.59, 0.55, -19.37]],
    ]),
  },
  place: {
    beanie: track([[393, [0, 0, 0]], [399, [0, 0, 0]], [405, [0, 0, 0]], [414, [0, 0, 0]]]),
    house: track([[393, [-12, 0, -14]], [420, [-12, 0, -14]], [423, [-7, 0, -17]], [426, [-1.67, 0, -20.64]], [435, [-1.64, 0, -20.7]], [444, [-1.61, 0, -20.54]], [450, [-1.61, 0, -20.55]], [454, [-1.6, 0, -20.49]]]),
    // T15h2: wreath world re-solved with the steep cameras (was -46.0/-45.4/-41.0)
    wreath: track([[426, [1.82, 0, -39.61]], [435, [2.86, 0, -38.99]], [444, [2.27, 0, -35.70]], [450, [1.58, 0, -38.14]], [454, [1.32, 0, -40.54]]]),
    // T15z-b2: the passed things at their `far` boxes (scripts/t15zb-place.py): one solved
    // place+scale per far frame; the scale windows hide them outside their frames.
    banner2026: track([[393, [0.0, 0, -78.0]], [399, [-8.0, 0, -80.0]], [414, [-13.5, 0, -76.094]], [426, [15.0, 0, -79.0]]]),
    bell: track([[393, [0.0, 0, -19.0]], [399, [-3.0, 0, -35.0]], [405, [-3.688, 0, -17.25]], [414, [-2.531, 0, -18.438]]]),
    bauble: track([[399, [-8.0, 0, -79.0]], [405, [-9.0, 0, -40.875]], [414, [-6.0, 0, -43.0]]]),
    gift: track([[405, [-17.0, 0, -76.0]], [414, [-12.0, 0, -80.0]]]),
    snowman: track([[414, [-16.0, 0, -65.0]], [426, [13.0, 0, -80.0]], [450, [11.0, 0, -77.0]]]),
    stocking: track([[426, [7.0, 0, -61.0]], [444, [7.0, 0, -51.0]], [450, [5.0, 0, -53.0]]]),
  },
  scale: {
    // T15z-b2: passed things only around their far frames; snowman over BASE_SCALE 1.3
    banner2026: trackLinear([[393, 1.5], [399, 1.9], [414, 2.523], [426, 2.5], [428, 0], [454, 0]]),
    bell: trackLinear([[393, 1.1], [399, 1.7], [405, 0.991], [414, 0.981], [416, 0], [454, 0]]),
    bauble: trackLinear([[393, 0], [397, 0], [399, 2.5], [405, 1.3], [414, 1.3], [416, 0], [454, 0]]),
    gift: trackLinear([[393, 0], [403, 0], [405, 1.5], [414, 1.4], [416, 0], [454, 0]]),
    snowman: trackLinear([[393, 0], [412, 0], [414, 1.154], [426, 1.231], [450, 1.923], [452, 0], [454, 0]]),
    stocking: trackLinear([[393, 0], [424, 0], [426, 1.2], [444, 1.5], [450, 1.2], [452, 0], [454, 0]]),
  },
  // rider tracks from scripts/fit-t02.mjs (y locked to 0); 435 is covered, interpolated
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[393, 0.237], [399, 0.117], [405, 0.147], [414, 0.1058], [426, 0.0819], [444, 0.064], [450, -0.038], [454, -0.031], [455, 0.015]]),
    // T15w s136: build - the rider gate reads the head x0.82 at 393; grow the whole rider there,
    // pinned back to 1 by 399 so the other S12 keys do not move
    build: trackLinear([[393, 1.22], [399, 1]]),
    pos: track([[393, [0.74, 0.07, -1.12]], [399, [0.67, 0.13, -0.73]], [405, [0.62, -0.1, -0.42]], [414, [-2.61, 0.05, 2.96]], [426, [-0.3, -0.1, -22.69]], [435, [-2.3, 0, -20.6]], [444, [-2.21, 0.18, -20.34]], [450, [-2.31, -0.07, -20.62]], [454, [-2.25, -0.02, -20.34]]]),
    // T10 session 31: lean down at the first beats - the lean swing lifts a boot sole through
    // the deck (no ankle joint) and the remake read black sole plates under the board
    // T15g1: the crouch of the dive (original up 0.99-1.18 at 426-454). Session 73: the fold
    // (CROUCH_FOLD) carries the read; the drops stay inside the posture budget (the original's
    // head is already at 1.0-1.2 head sizes there, the remake matched) so the crouch values only
    // rise a little; 393-414 were clamped at the first key's 0.6 - the original rides those
    // beats near upright (405 folds over the board with the mitten at the chest)
    crouch: track([[393, 0.15], [399, 0.15], [405, 0.5], [414, 0.2], [426, 0.5], [444, 0.9], [450, 1.1], [454, 0.9]]),
    lean: track([[393, 0.25], [399, 0.15], [405, 0.24], [414, 0.54], [426, -0.08], [435, 0.18], [444, 0.44], [450, 0.04], [454, 0.08]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[393, -0.2931], [399, -0.0546], [405, 0.1903], [414, 0.5675], [444, 0.3672], [450, 0.4979], [454, 0.5636]]),
    headTurn: track([[393, 1.3117], [399, 1.4506], [405, 1.6473], [414, 1.6089], [444, 2.5819], [450, 1.7104], [454, 1.5807]]),
    headTilt: track([[393, -0.25], [399, -0.3022], [405, -0.3022], [414, -0.3022], [444, -0.2], [450, 0.0417], [454, 0.186]]),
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
    boardYaw: track([[393, -1.996], [394, -2.133], [395, -2.286], [396, -2.44], [397, -2.576], [398, -2.677], [399, -2.726], [400, -2.7617], [401, -2.7964], [402, -2.827], [403, -2.8526], [404, -2.8722], [405, -2.8828], [406, -2.8045], [407, -2.6139], [408, -2.3446], [409, -2.0284], [410, -1.6988], [411, -1.3896], [412, -1.1335], [413, -0.963], [414, -0.9109], [415, -0.9407], [416, -0.9964], [417, -1.0751], [418, -1.1716], [419, -1.2813], [420, -1.3651], [421, -1.4949], [422, -1.6267], [423, -1.7564], [424, -1.8802], [425, -1.9938], [426, -2.0924], [427, -2.1666], [428, -2.2457], [429, -2.3259], [430, -2.4021], [431, -2.4732], [432, -2.5335], [433, -2.5817], [434, -2.6118], [435, -2.6221], [436, -2.6093], [437, -2.5775], [438, -2.5308], [439, -2.476], [440, -2.4182], [441, -2.3645], [442, -2.3177], [443, -2.2849], [444, -2.2722], [445, -2.1143], [446, -1.9955], [447, -1.8804], [448, -1.7723], [449, -1.66], [450, -1.5325], [451, -1.4895], [452, -1.4373], [453, -1.3822], [454, -1.329]]),
    boardRoll: track([[393, -0.48], [394, -0.478], [395, -0.475], [396, -0.473], [397, -0.471], [398, -0.468], [399, -0.466], [400, -0.4095], [401, -0.3531], [402, -0.2966], [403, -0.2402], [404, -0.1837], [405, -0.1273], [406, -0.1406], [407, -0.1548], [408, -0.1681], [409, -0.1824], [410, -0.1956], [411, -0.2099], [412, -0.2232], [413, -0.2375], [414, -0.2508], [415, -0.2558], [416, -0.2608], [417, -0.2659], [418, -0.2699], [419, -0.2749], [420, -0.6099], [421, -0.5889], [422, -0.5679], [423, -0.5469], [424, -0.5249], [425, -0.5039], [426, -0.4828], [427, -0.4808], [428, -0.4778], [429, -0.4758], [430, -0.4738], [431, -0.4708], [432, -0.4688], [433, -0.4667], [434, -0.4637], [435, -0.4617], [436, -0.4597], [437, -0.4567], [438, -0.4547], [439, -0.4527], [440, -0.4496], [441, -0.4476], [442, -0.4456], [443, -0.4426], [444, -0.4406], [445, -0.3071], [446, -0.0064], [447, 0.1061], [448, 0.2186], [449, 0.3311], [450, 0.4437], [451, 0.4603], [452, 0.4778], [453, 0.4944], [454, 0.512]]),
    boardPitch: track([[393, -0.1], [394, -0.1], [395, -0.1], [396, -0.1], [397, -0.1], [398, -0.1], [399, -0.1], [400, -0.0987], [401, -0.0977], [402, -0.097], [403, -0.0966], [404, -0.0964], [405, -0.0966], [406, -0.0962], [407, -0.095], [408, -0.0946], [409, -0.0943], [410, -0.0931], [411, -0.0927], [412, -0.0924], [413, -0.0912], [414, -0.0909], [415, -0.0914], [416, -0.0919], [417, -0.0924], [418, -0.092], [419, -0.0925], [420, -0.1091], [421, -0.1079], [422, -0.1068], [423, -0.1058], [424, -0.1038], [425, -0.1029], [426, -0.1021], [427, -0.099], [428, -0.0969], [429, -0.0938], [430, -0.0907], [431, -0.0886], [432, -0.0855], [433, -0.0824], [434, -0.0803], [435, -0.0772], [436, -0.0741], [437, -0.072], [438, -0.0689], [439, -0.0657], [440, -0.0637], [441, -0.0605], [442, -0.0574], [443, -0.0553], [444, -0.0522], [445, -0.0595], [446, -0.0657], [447, -0.0744], [448, -0.083], [449, -0.0915], [450, -0.0999], [451, -0.1005], [452, -0.1001], [453, -0.1006], [454, -0.1]]),
    boardOff: track([[393, [0.21, -0.15, 0.01]], [394, [0.247, -0.133, 0.083]], [395, [0.283, -0.117, 0.157]], [396, [0.32, -0.1, 0.23]], [397, [0.357, -0.083, 0.303]], [398, [0.393, -0.067, 0.377]], [399, [0.43, -0.05, 0.45]], [400, [0.35, -0.067, 0.375]], [401, [0.27, -0.083, 0.3]], [402, [0.19, -0.1, 0.225]], [403, [0.11, -0.117, 0.15]], [404, [0.03, -0.133, 0.075]], [405, [-0.05, -0.15, 0.0]], [406, [-0.094, -0.15, -0.001]], [407, [-0.138, -0.15, -0.002]], [408, [-0.184, -0.15, -0.004]], [409, [-0.228, -0.15, -0.005]], [410, [-0.272, -0.15, -0.005]], [411, [-0.316, -0.15, -0.006]], [412, [-0.362, -0.15, -0.008]], [413, [-0.406, -0.15, -0.009]], [414, [-0.45, -0.15, -0.01]], [415, [-0.374, -0.119, -0.003]], [416, [-0.3, -0.087, 0.003]], [417, [-0.224, -0.054, 0.01]], [418, [-0.15, -0.023, 0.017]], [419, [-0.074, 0.009, 0.023]], [420, [0.0, 0.04, 0.03]], [421, [0.076, 0.071, 0.037]], [422, [0.15, 0.103, 0.043]], [423, [0.226, 0.136, 0.05]], [424, [0.3, 0.167, 0.057]], [425, [0.374, 0.199, 0.063]], [426, [0.45, 0.23, 0.07]], [427, [0.407, 0.216, 0.067]], [428, [0.366, 0.201, 0.065]], [429, [0.323, 0.187, 0.061]], [430, [0.281, 0.173, 0.059]], [431, [0.239, 0.157, 0.056]], [432, [0.197, 0.143, 0.054]], [433, [0.154, 0.129, 0.05]], [434, [0.113, 0.114, 0.048]], [435, [0.07, 0.1, 0.045]], [436, [0.027, 0.086, 0.042]], [437, [-0.014, 0.071, 0.04]], [438, [-0.057, 0.057, 0.036]], [439, [-0.099, 0.043, 0.034]], [440, [-0.141, 0.027, 0.031]], [441, [-0.183, 0.013, 0.029]], [442, [-0.226, -0.001, 0.025]], [443, [-0.267, -0.016, 0.023]], [444, [-0.31, -0.03, 0.02]], [445, [-0.247, 0.0, 0.082]], [446, [-0.183, 0.03, 0.143]], [447, [-0.12, 0.06, 0.205]], [448, [-0.057, 0.09, 0.267]], [449, [0.007, 0.12, 0.328]], [450, [0.07, 0.15, 0.39]], [451, [0.055, 0.145, 0.338]], [452, [0.04, 0.14, 0.285]], [453, [0.025, 0.135, 0.232]], [454, [0.01, 0.13, 0.18]]]),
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
    // T15s session 123: the two huge trees that stood in the middle of the empty slope right in
    // front of the rider (f420-454) are REMOVED - the original has trees only at the top-left
    // corner and along the top edge there (forest map f426). Adding the top-edge row is T15s2.
    // T15s2b: pushed left and back - at [-4.5,-12]/[-7,-16] they filled rows 0-510 of the left
    // edge as a near-black mass where the original shows snow and the shade band (f444)
    { t: "tree", p: [-13, -30], s: 3.8, nosh: true },  // nearer left
    { t: "tree", p: [-17, -37], s: 4.2, nosh: true },
    // T15s2b: the original's dive shade - a soft pale-violet band reaching in from the left
    // edge over rows ~350-900 and fading before the middle (f426-454). A gradient decal on
    // the snow: the shadow casters' bands were hard grey edges across the whole frame.
    // s144: the plane covers x -18..+2, z -56..-10; the world-x fade (-6..+1.5) and the z
    // ramps put the strong violet over rows ~350-900 from the left edge, gone before the
    // middle and gone on the near snow, as in the original's f426-454
    { t: "tree", p: [-8, -44], s: 3.6 },    // T15e widen 393-404 row (s161: pushed back+shrunk - stood on the f399 sky calm spot)
    // T18a s209: the mid row read as a dark band 250 px deep over the open slope at f401-445
    // (raycast: (8,-40) 4 hits, (0,-34) 4, (4,-58) 3, (8,-64) 3 over the band); the original's
    // top centre there is plain snow with a thin sliver at the very edge. Pushed back and shrunk
    // to a far sliver instead of windowed (a window would pop them in mid-shot, `stay`).
    { t: "tree", p: [8, -58], s: 3.0 },
    { t: "tree", p: [6, -18], s: 3.6, nosh: true },   // T15e right mass 446-454
    { t: "tree", p: [9, -24], s: 4.0, nosh: true },
    // T15o s182 forest fix: [3.5,-16] REMOVED. It was the single biggest source of fir-map extra
    // cells (the f426-435 close-right mass: 160 of the shot's 663 more cells, match ratio 0.67,
    // i.e. mostly fir where the original has open snow). Removing it alone lifts S12 forest
    // k 0.69 -> 0.72 (limit 0.7) with u held at 0.99; backdrop S12 9->9 and skyline 5.05->4.55
    // unchanged-or-better (scripts/t15o-proj-s12.py attributes the cells, forest-loop confirms).
    // T15s2 s126 round 2: the mid row sat left of the original's f405/414 right mass: shifted right
    { t: "tree", p: [0, -50], s: 2.5 },  // s161: 0,-30 pushed back+shrunk - stood on the f414 sky calm spot; T18a s209: -34->-50, far sliver
    // T15o s186: the mid-right row was at z -30 for the f405/414 camera (z +14..+21, so -30 is
    // 44-51 m ahead); at the f426/435 camera (z -2) that is only 28 m ahead, so the row grew into
    // a thick fir mass over rows 3-19 cols 9-17 where the original has OPEN SNOW (forest fir map
    // f426: 117 extra cells right of col 9; backdrop calm f426 x548 y152 / f435 x656 y152 are dark
    // fir (57,63,53)/(65,70,59) over the original's white (218,210,208)). Pushed back to the far
    // band so only the crowns read at the top edge, as the original's thin row 0-2 band.
    { t: "tree", p: [4, -76], s: 3.0 },
    { t: "tree", p: [8, -82], s: 3.0 },
    // T15h2: the first beats keep a horizon row (grown - the original's 393/399 trees are big)
    // T15s2 s126 round 2: the 393-404 horizon row's outer pair and [2.2,-42] fired where the
    // original has sky (f393 cols 0-3/13-17, f399 cols 10-11): the row is the middle three now
    { t: "tree", p: [-2.6, -41], s: 4.5, y: -1.0 },
    { t: "tree", p: [-0.2, -38.5], s: 4.3, y: -0.95 },
    // T15h2: the top band of the steep view - a right cluster for 400-419 (the original 405/414
    // cut trees at the top right) and a near-left row for the whole steep view: its crowns cut
    // by the top/left edge as the original's band, and (no nosh) its shadows reach in from the
    // left as the original's soft bands instead of the old hard shade wall
    { t: "tree", p: [7, -26], s: 4.2, y: 0 }, { t: "tree", p: [10, -34], s: 4.6, y: 0 },
    { t: "tree", p: [13, -22], s: 4.0, y: 0 }, { t: "tree", p: [9, -46], s: 4.4, y: 0 },
    // session 99 bisect: at f426 the crowns in the middle of the frame (seen: board 43%) are the
    // TOP-RIGHT row {1.5,-20}/{4,-24}/{7.5,-30} f420-454, NOT this dark row (render identical
    // with the window gated to 432); the window stays as T15h2 verified it. The 426 board sliver
    // is a residual of the top-right row for T15f/seen.
    // T15s2 s126: the crest wall of 426-454 - trees beyond the slope crest with their crowns cut
    // by the top edge (steep cameras, pitch ~-21 deg), dark like the original's band (it reads
    // (94,93,95)-(72,80,86) and feeds the trees-gate dark share). The old dark row below filled
    // rows 1-8 at f414 where the original shows only the top row: its window starts at 420.
    // round 3: at 450/454 the diving camera looks PAST the crest: the wall stood mid-frame over
    // the rider (rows 4-7 cols 6-12 extras) - its window ends at 446, where the original's band
    // is still on the top edge
    // T15s2b s144: pushed back to z -37..-44 - at z -26..-30 the three of them filled rows
    // 0-510 of the left edge as a near-black mass at f444 (base row ~451) where the original
    // shows rows 0-~230; at ~40 m the bases land at row ~260-320 and the tops cut at the top
    // edge like the original's band. trees-gate margin measured first: S12 dark median 29.4
    // vs original 36.2 (ratio 0.81, floor 0.5) and f444's 60.6 is the MAX not the median,
    // so shrinking the mass does not move the per-shot median the gate reads.
    { t: "tree", p: [-2, -40], s: 4.4, y: 0, look: "dark", nosh: true },
    { t: "tree", p: [-4.5, -37], s: 4.6, y: 0, look: "dark", nosh: true },
    { t: "tree", p: [-7, -44], s: 4.8, y: 0, look: "dark", nosh: true },
    // the top band's right half (the original's row 0-1 cols 10-17 at 426/450-454): far and big so
    // only the crowns read at the top edge
    // T18a s209: the right half of the band only from 446 (the original's row 0-1 cols 10-17);
    // before that it stood mid-picture over plain snow
    { t: "tree", p: [3.5, -70], s: 6.0, y: -1.5, look: "dark", nosh: true, f: [446, 454] },
    { t: "tree", p: [6.5, -80], s: 6.5, y: -1.5, look: "dark", nosh: true, f: [446, 454] },
    // T15s2b: nosh - their shadows were the hard grey bands across the middle of the frame;
    // the soft violet band above replaces them
    { t: "tree", p: [-6.8, -17], s: 4.2, y: 0, look: "dark", nosh: true },
    { t: "tree", p: [-8, -24], s: 4.6, y: 0, look: "dark", nosh: true }, { t: "tree", p: [-11, -32], s: 5.2, y: 0, look: "dark", nosh: true },
    // T15s2 s126 round 2: the far dark row's shadow landed on the backdrop's snow-far sample at
    // f450 x248 y228 - nosh, its fir stays, the shadow goes
    // T18a s209: windowed - the original's left top band exists only from f426 (rows 0-250);
    // at 401-424 the dive's top centre is plain snow in the original (f424 checked) and a full
    // dark band here read as a wall over the open slope
    { t: "tree", p: [-14, -42], s: 5.6, y: 0, look: "dark", nosh: true, f: [426, 454] }, { t: "tree", p: [-9, -52], s: 5.0, y: 0, look: "dark", nosh: true, f: [426, 454] },
    { t: "tree", p: [-13, -62], s: 5.4, y: 0, look: "dark", nosh: true, f: [426, 454] },
    // T15h2: the far row only where the original has a top band (400-419 the climb, 446-454 the
    // dive); at 420-445 it floated as a row in mid-picture over plain snow
    // T18a s209: the far row stood s 6.5-7.2 with five DUPLICATE instances at the same places;
    // at 150 m they towered to a 250 px dark band over plain snow where the original f424 shows
    // a thin pale sliver at the top edge (and the skyline's own ridge says ours sat 60-200 px too
    // HIGH at f393/f454). Deduped and shrunk ~30%: one row, crowns at the top edge only.
    { t: "tree", p: [-7, -150], s: 4.6, y: -2.9 }, { t: "tree", p: [-4, -170], s: 5.0, y: -3.1 },
    { t: "tree", p: [-1, -155], s: 4.7, y: -2.9 }, { t: "tree", p: [2, -175], s: 5.1, y: -3.2 },
    { t: "tree", p: [5, -160], s: 4.7, y: -3.0 }, { t: "tree", p: [8, -180], s: 5.0, y: -3.1 },
    { t: "tree", p: [2, -78], s: 3.1, y: 0 }, { t: "tree", p: [4.5, -88], s: 3.2, y: 0 },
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
    // T15h2: the dark row moved further left and back so it reads as the shaded far end of the
    // left band, not a mass filling the top left (the original 426-444 left band is snowy)
    { t: "tree", p: [-16, -50], s: 4.4, y: 0.4, look: "dark", nosh: true },
    { t: "tree", p: [-19, -58], s: 4.8, y: 0.4, look: "dark", nosh: true },
    { t: "hill", p: [-40, -260], s: 40 }, { t: "hill", p: [30, -300], s: 55 },
    { t: "hill", p: [-10, -340], s: 70 },
  ],
};