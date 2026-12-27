import { track, trackLinear } from "../timeline.js";

// T27: the baseline auto-focus distances (camera to the OLD rider head) per key. The hem/neck
// recipe moved the head (the lens focus point) ~0.15 m at the spin keys; the depth-of-field
// shift re-blurred the tree crowns behind the rider and flipped one boundary backdrop point
// (S10 342, x56 y252) over the line. As in s11 (T15g1), pin the focus to the distances the
// gates saw before the rider change.
const focusDist = track([
  [273, 7.88], [282, 8.5], [291, 8.41], [300, 7.62], [309, 6.41], [315, 6.4], [321, 6.47],
  [327, 6.61], [333, 5.94], [339, 5.27], [342, 4.66], [345, 4.89], [348, 3.55], [351, 4.06],
  [354, 7.98], [357, 5.19], [360, 5.44],
]);

// S10 273-360: bell at the left, rider very low to the right of it; rides left upright (300-312);
// the wreath sweeps in from the left front (315-319) and stands while the rider passes behind it;
// crouch (339), take-off (346) and a full spin in the air (348 side-back, 351 back, 354 from
// below, 357 front, 360 ready to land) with a small bell far below. Camera solved from the bell
// box at 273 (h 0.92, D 7.0), low, tilting up with the jump.
export default {
  id: "S10",
  // T15: spray at the turn (327), the take-off burst (345) and the glittering cloud of the spin
  // T99q item 3 TAKE AWAY: the dark zigzag band on the snow of f298-345 was the authored track
  // fx.groove - the original has one thin, faint, nearly straight line there instead: the two
  // "thin track across the slope" rows at the END of src/furrows.js (picture-space strips, the
  // task's measured ones, reference/far-things.json "track10" - the numbers typed there)
  // T79 TAKE AWAY: the turn spray and the take-off burst of S10 are gone - the original's
  // powder here is the picture-space cloud of src/clouds.js (T79 PART 1)
  // T96 TAKE AWAY: the big dots of the spin (glitter) are gone - the fountain of
  // src/fountain.js (f349-360) is the original's column here
  fx: {},
  cast: ["rider", "bell", "wreath", "banner2026", "gift", "snowman", "stocking"],
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.011, // T99f
  // T27: pin the focus to the baseline auto distances (see focusDist above)
  focus: tf => focusDist(tf),
  // T18c s229: the original's sky just above the hills is warm cream at f273-310 on the left of
  // the picture and gone by f342; my camera never yaws, so the glow fades with time instead
  // T37: the sky light casts no shadow here (the brown stain of the
  // jumps was its shadow where the blue is missing); the field and the mounds
  // carry the snow's colour instead
  light: { skyShadow: 0 },
  sky: {
    top: "#6e8499",
    warmDir: [-0.156, 0, -0.988],
    warmCol: "#f2e8d8",
    warmAmt: track([[264, 0], [270, 0.9], [309, 1], [322, 0.8], [334, 0]]),
  },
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
      // T15i: re-fit to the reshaped bell (fit-props s10:bell:1, free y, every keyed frame
      // within 1 px): the close bell sits a touch higher on its heap (y 0.34-0.37) and the far
      // bell stands on the windowed rises at y 0.63-0.86 during the spin
      // T15f session 102: the rim sits ON the windowed rise (top 0.35 at 273-295), as the
      // original stands it above the snow; the re-seat at 0.09-0.12 put the flare under the
      // snow line and the things gate lost the bell's bronze cluster (16% instead of 33%)
      // T15q s121: at 294-298 the bell goes BEHIND the rider (z -0.6/-0.7 vs rider -0.2/0.0/
      // -0.6) and peeks LEFT of him like the original (screen centres ~295/384/485 vs body left
      // edges 337/343/326); behind in z the screen overlap does not matter. The 298->300 leg
      // pops the bell forward-right as it exits (at 299 its box clears the body by 2 px). The
      // between midpoint 296 (pair 291-300) stays ~7% - no new flag. Lateral-only alternatives
      // (x -0.40/-0.75) would cost a between flag at 296 (~19%) - do not use them.
      // T15u: the close bell STANDS ON THE FLAT SNOW (rim y 0) at the solved snow points, and the
      // mod.scale bell track (s' = D'/D) keeps the screen place and size of the old raised track;
      // the windowed white dome under it is gone (the original has flat snow, frame 282).
      // T18f: the far bell during the spin (345-360) was lifted onto the windowed rises (y 0.63-
      // 0.86) and read as floating a whole height over the snow (sits -16 to -104%). The sits
      // gate wants its bottom at y 0, so each of its keys is re-solved on the snow plane: the ray
      // through the original box's bottom-centre pixel meets y 0 at (x, z) and the box height at
      // that distance gives the scale (out/solve in session 215); the screen boxes land within a
      // few px of the original's at every key
      // T76: the task's measured near-bell places at 273/282/291 (x z, rim y 0); 293..360 as before
      [273, [-0.004, 0, -0.61]], [282, [-0.148, 0, -2.0]], [291, [-0.071, 0, -1.78]],
      [293, [-0.4, 0, -3.92]], [294, [-0.37, 0, -3.64]], [298, [-0.07, 0, -2.3]], [300, [0.39, 0, 0.16]],
      [315, [8, 0.3, 6]], [327, [9, 0, 4]],
      [333, [9, 0, 4]], [345, [4.31, 0, -20.68]], [348, [2.29, 0, -14.65]], [351, [3.8, 0, -44.5]],
      [354, [-0.88, 0, -31.17]], [357, [-2.61, 0, -78.62]], [360, [-1.51, 0, -18.05]],
    ]),
    // T76: the task's wreath places measured frame by frame (it comes in at the left, passes in
    // front of him, leaves again at the left BEHIND him); every frame typed, y 0
    wreath: track([
      [309, [-6, 0, 6]], [313, [-2, 0, 4.5]], [315, [-0.828, 0, 3.116]], [316, [-0.828, 0, 3.116]],
      [317, [-0.372, 0, 2.714]], [318, [-0.14, 0, 2.518]], [319, [0.085, 0, 2.272]],
      // T76 (s364): the wreath reads 6-14 px low at the passing keys (the box's centre gate is
      // 12 px); sinking it a hair through the pass keeps its foot in the snow and the centre in
      [320, [0.382, 0.006, 1.884]], [321, [0.382, 0.006, 1.884]], [322, [0.474, 0.006, 1.715]],
      [323, [0.497, 0.006, 1.576]], [324, [0.482, 0.006, 1.415]], [325, [0.42, 0.006, 1.27]],
      [326, [0.42, 0.006, 1.27]], [327, [0.335, 0.012, 1.11]], [328, [0.262, 0.012, 0.97]],
      [329, [0.169, 0.012, 0.92]], [330, [-0.043, 0.012, 0.848]], [331, [-0.043, 0.012, 0.848]],
      [332, [-0.242, 0.012, 0.675]], [333, [-0.407, 0.012, 0.479]], [334, [-0.541, 0.012, 0.36]],
      [335, [-0.71, 0.012, 0.324]], [336, [-0.71, 0.012, 0.324]], [337, [-0.5, 0.012, 0.557]],
      [338, [-0.54, 0.012, 0.674]], [339, [-0.87, 0.012, 0.654]], [340, [-1.103, 0.012, 0.669]],
      [341, [-1.496, 0.012, 0.676]], [343, [-3, 0, 1.5]], [345, [-4, 0, 3]],
    ]),
    // T99q item 1 TAKE AWAY: the far banner2026, gift, snowman and stocking left `place` - the
    // scenery block below stands them on the snow under this shot's own camera ray at the task's
    // measured foot pixels (the old tracks shrank the gate's cloth about its own middle and left
    // the posts, and the gift floated)
  },
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[273, 0.190], [282, 0.217], [291, 0.097], [300, -0.035], [309, 0.019], [315, 0.008], [321, -0.002], [327, 0.039], [333, 0.222], [339, 0.264], [342, 0.28], [345, 0.175], [348, 0.041], [351, 0.029], [354, 0.104], [357, 0.094], [360, 0.14], [361, 0.14]]),
    // T15p: the size of the whole rider - body, head, board and boots together -
    // on top of riderScale/boardScale; straight lines between the keys, 1 where
    // nothing is given (the neck and headScale channels are gone, T15p step 1)
    // T15w s136: f291 x0.85, f339 x0.85, f342 x0.83 (rider gate); the spin frames 348/354/357 are
    // left alone (their k oscillates with the spin orientation, T15w2)
    build: trackLinear([[273, 1.08], [279, 1.11], [285, 1.11], [291, 1.22], [294, 1], [327, 1], [333, 1.44], [339, 1.412], [342, 1.2], [345, 1.1], [348, 1], [351, 1], [354, 1.55], [357, 1]]),
    // T15g2: 340-345 the board lies UNDER the hips again (boardOff z brought to ~0), so the root
    // carries the old board world z; without it the hips hang 0.45 m in front of the boots and the
    // trouser bridge (LMAX 0.185) cannot span it (the float seen on the 342 sheet)
    pos: track([[273, [0.90, 0.33, 0.02]], [282, [0.90, 0.27, -0.70]], [291, [0.80, -0.03, -1.16]], [300, [-0.75, 0.03, -0.48]], [309, [-0.74, 0.09, 0.72]], [315, [-0.36, 0.14, 1.50]], [321, [-0.18, 0.04, 0.99]], [327, [-0.57, 0.09, 0.33]], [333, [-0.90, -0.07, -0.17]], [339, [-0.34, -0.10, 1.38]], [340, [-0.41, -0.10, 1.70]], [341, [-0.49, -0.10, 1.67]], [342, [-0.57, -0.10, 1.60]], [343, [-0.65, -0.06, 1.95]], [344, [-0.74, -0.04, 2.29]], [345, [-0.83, -0.02, 2.64]], [348, [-0.71, 0.72, 4.70]], [351, [-0.43, 1.16, 3.70]], [354, [-0.49, 1.88, 1.08]], [357, [-0.61, 1.23, 3.37]], [360, [-0.37, 1.08, 2.44]]]),
    // T10: the sheet shows 273/282 deep into the lean, 291 medium and 300-333 UPRIGHT (the old
    // 0.7/0.49/0.47 were fitter garbage: they slid the body box centre off the board centre)
    // T15g1: the low crouch beside the bell and the pre-jump tuck (original up 1.0-1.2 there)
    // T15g1 session 73: the spin tucks in the air (original 351/354 up 1.34/1.02 vs the remake's
    // 1.43/1.43): 351-354 fold in with the tuck; 333-345 keep the bell/pre-jump crouch
    // session 73: the landing (357-360) EXTENDS in the original (up 1.26) - the tuck clamp at
    // 0.7 through the roll read the head 0.4 low there; only the air spin (351-354) tucks
    // T20 (s342): the spin tuck deepened (348-354) so the jacket hem falls to the boots like the
    // original's (the old 0.6-0.7 left a long white trouser column) and 333 crouches a touch more
    crouch: track([[273, 0.9], [282, 0.9], [291, 0.8], [333, 0.68], [339, 0.6], [345, 0.5], [348, 0.42], [351, 0.55], [354, 0.62], [357, 0.2], [360, 0.2]]),
    // T20 (s342): 333 leans forward like the original's ~40 deg carve crouch (was -0.06 upright)
    lean: track([[273, 0.55], [282, 0.64], [291, 0.23], [300, -0.06], [309, 0.07], [315, 0.48], [321, 0.21], [327, -0.07], [333, 0.12], [339, -0.65], [342, -0.17], [345, 0.20], [348, -0.30], [351, -0.18], [354, -0.01], [357, 0.21], [360, -0.50]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[273, -0.2694], [282, -0.4812], [291, -0.5213], [300, 0.0225], [309, -0.113], [315, 0.1831], [321, 0.3023], [327, 0.2191], [333, -0.617], [339, 0.6965], [342, 0.0236], [345, 0.0639], [348, -0.2403], [351, -0.2403], [354, -0.1553], [357, -0.3391], [360, -0.1374]]),

    headTurn: track([[273, 0.5512], [282, 1.2519], [291, 2.1905], [300, 1.8874], [309, 1.9043], [315, 2.0257], [321, 2.1241], [327, 1.7969], [333, 1.3198], [339, 1.6959], [342, 0.9583], [345, 0.6211], [348, 1.35], [351, 1.5], [354, -1.35], [357, -1.4942], [360, 3.0141]]),
    headTilt: track([[273, -0.4064], [282, -0.4534], [291, -0.275], [300, -0.1731], [309, -0.15], [315, -0.5672], [321, -0.3128], [327, 0.028], [333, -0.104], [339, 1.1753], [342, -0.0401], [345, -0.2017], [348, -0.2017], [351, -0.2017], [354, 0.1529], [357, -0.4662], [360, -0.4114]]),
    // T10: the sheet shows the ground part facing picture-LEFT (the old fitter yaw faced right and
    // the board stood vertical: boardPitch was fitter garbage, the measured board boxes are wide
    // flat slabs at every ground key). One continuous increasing turn in the air.
    yaw: track([[273, -0.7], [282, -0.6], [291, -0.5], [300, -0.15], [309, -1.1], [315, -0.7], [321, -0.4], [327, -0.2], [333, -0.3], [339, 0.6], [345, 0], [348, 2.2], [351, 3.14], [354, 4.71], [357, 5.6], [360, 6.28]]),
    bodyTurn: track([[285, -0.14], [286, -0.24], [287, -0.36], [288, -0.48], [289, -0.6], [290, -0.74], [291, -0.86], [292, -0.88], [293, -0.92], [294, -0.96], [295, -1], [296, -1.04], [297, -1.08], [298, -1.1], [299, -1.12], [300, -1.12], [301, -1.08], [302, -1], [303, -0.86], [304, -0.7], [305, -0.54], [306, -0.4], [307, -0.26], [308, -0.16], [309, -0.14], [310, -0.1], [311, -0.12], [312, -0.14], [313, -0.18], [314, -0.22], [315, -0.26], [316, -0.3], [317, -0.32], [318, -0.36], [319, -0.38], [320, -0.42], [321, -0.44], [322, -0.38], [323, -0.3], [324, -0.24], [325, -0.16], [341, -0.14], [342, -0.16], [343, -0.14], [346, -0.32], [347, -0.98], [348, -0.63], [349, -0.27], [350, 0.08], [351, 0.43], [352, 0.79], [353, 1.14], [354, 0.84], [355, 1], [356, 1.13], [357, 1.25], [358, 1.38], [359, 1.74], [360, 2.02]]),
    // board world span angle = yaw + boardYaw; the targets are the sheet's screen angles (flat on
    // the snow on the ground, transverse across the picture in the spin)
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): flat on the snow on the ground keys, the
    // measured spin in the air (348-360); the fit re-centred the board under the boots
    // T15g2: 340-347 the board lies FLAT and SIDE-ON like the original (world yaw = rider yaw +
    // boardYaw stays near 0..20 deg); the old chain swept through -90 deg (nose at the camera,
    // standing on one end) which is what slope f342/f345 and the ground tilt at 342 measured.
    // The spin still starts at 348 (world yaw -34 deg, slope -20 vs the original's -23)
    boardYaw: track([[273, -0.1349], [274, -0.2346], [275, -0.334], [276, -0.4339], [277, -0.5339], [278, -0.6335], [279, -0.7336], [280, -0.8336], [281, -0.9335], [282, -1.0336], [283, -1.1388], [284, -1.2685], [285, -1.3982], [286, -1.5271], [287, -1.6572], [288, -1.7894], [289, -1.9261], [290, -2.066], [291, -2.2123], [292, -2.2365], [293, -2.2719], [294, -2.3134], [295, -2.3592], [296, -2.4043], [297, -2.4445], [298, -2.4757], [299, -2.4952], [300, -2.4989], [301, -2.462], [302, -2.3715], [303, -2.2412], [304, -2.0891], [305, -1.8782], [306, -1.7163], [307, -1.5767], [308, -1.4759], [309, -1.4285], [310, -1.403], [311, -1.4116], [312, -1.4424], [313, -1.4833], [314, -1.5223], [315, -1.5454], [316, -1.589], [317, -1.6309], [318, -1.6703], [319, -1.7081], [320, -1.7422], [321, -1.7748], [322, -1.7116], [323, -1.6493], [324, -1.5837], [325, -1.5104], [326, -1.4251], [327, -1.3243], [328, -1.1547], [329, -0.9765], [330, -0.7955], [331, -0.6168], [332, -0.4455], [333, -0.2873], [334, -0.3564], [335, -0.5243], [336, -0.7425], [337, -0.9606], [338, -1.1286], [339, -0.9958], [340, -0.6561], [341, -0.5028], [342, -0.3295], [343, -0.1498], [344, 0.0599], [345, 0.3696], [346, -0.5129], [347, -1.7824], [348, -2.3274], [349, -2.9297], [350, -2.9783], [351, 3.2095], [352, 2.887], [353, 2.5146], [354, 2.2396], [355, 2.369], [356, 2.5289], [357, 2.6614], [358, 2.8394], [359, 3.0578], [360, 3.2938]]),
    boardRoll: track([[273, 0.6089], [274, 0.5793], [275, 0.5507], [276, 0.521], [277, 0.4924], [278, 0.4628], [279, 0.4341], [280, 0.4045], [281, 0.3759], [282, 0.3462], [283, 0.1434], [284, 0.202], [285, 0.2596], [286, 0.3183], [287, 0.3759], [288, 0.4345], [289, 0.4921], [290, 0.5507], [291, 0.6083], [292, 0.5778], [293, 0.5473], [294, 0.5168], [295, 0.4863], [296, 0.4568], [297, 0.4262], [298, 0.3957], [299, 0.3651], [300, 0.3345], [301, 0.3381], [302, 0.3427], [303, 0.3463], [304, 0.3498], [305, -0.2604], [306, -0.3378], [307, -0.4153], [308, -0.4916], [309, -0.569], [310, -0.5731], [311, -0.5782], [312, -0.5823], [313, -0.5864], [314, -0.5916], [315, -0.5957], [316, -0.5954], [317, -0.5951], [318, -0.5947], [319, -0.5944], [320, -0.594], [321, -0.5937], [322, -0.5932], [323, -0.5938], [324, -0.5933], [325, -0.5928], [326, -0.5933], [327, -0.5927], [328, -0.5952], [329, -0.5976], [330, -0.6002], [331, -0.6028], [332, -0.6056], [333, -0.6085], [334, -0.5773], [335, -0.5451], [336, -0.5139], [337, -0.4829], [338, -0.4509], [339, -0.42], [340, -0.3207], [341, -0.2211], [342, -0.1216], [343, -0.1034], [344, -0.0852], [345, -0.067], [346, -0.6028], [347, -1.0593], [348, 0.2986], [349, 0.2558], [350, 0.197], [351, 0.1247], [352, 0.0298], [353, -0.0651], [354, -0.1599], [355, 0.0528], [356, 0.2616], [357, 0.4821], [358, 0.1423], [359, -0.2022], [360, -0.5502]]),
    boardPitch: track([[273, -0.1111], [274, -0.11], [275, -0.1078], [276, -0.107], [277, -0.1062], [278, -0.1044], [279, -0.1039], [280, -0.1035], [281, -0.102], [282, -0.1018], [283, -0.0963], [284, -0.0967], [285, -0.0985], [286, -0.0996], [287, -0.1011], [288, -0.1029], [289, -0.1063], [290, -0.109], [291, -0.1123], [292, -0.1064], [293, -0.1008], [294, -0.0943], [295, -0.089], [296, -0.0839], [297, -0.079], [298, -0.0732], [299, -0.0685], [300, -0.0639], [301, -0.0676], [302, -0.0724], [303, -0.076], [304, -0.0796], [305, -0.0817], [306, -0.0869], [307, -0.0929], [308, -0.1008], [309, -0.1087], [310, -0.1097], [311, -0.1106], [312, -0.1113], [313, -0.1119], [314, -0.1123], [315, -0.1125], [316, -0.1016], [317, -0.0905], [318, -0.0793], [319, -0.0679], [320, -0.0564], [321, -0.0448], [322, -0.0362], [323, -0.0288], [324, -0.0204], [325, -0.0122], [326, -0.0055], [327, 0.0021], [328, -0.0187], [329, -0.0393], [330, -0.0576], [331, -0.0743], [332, -0.0904], [333, -0.1037], [334, -0.0844], [335, -0.0639], [336, -0.044], [337, -0.0239], [338, -0.0027], [339, 0.0179], [340, 0.0438], [341, 0.0433], [342, 0.0432], [343, 0.0437], [344, 0.0442], [345, 0.0447], [346, 0.4715], [347, 0.8212], [348, 0.3394], [349, 0.2317], [350, 0.119], [351, 0.0017], [352, -0.0592], [353, -0.1255], [354, -0.196], [355, 0.039], [356, 0.2854], [357, 0.5053], [358, 0.3851], [359, 0.2783], [360, 0.1661]]),
    // T10: the board stays under the boots at every key (the old x offsets floated it beside the
    // feet in the spin); y keeps the boot soles on the deck
    // T10c fit (out/fit-t10c-run2.txt): the board stays under the boots at the fitted offsets
    boardOff: track([[273, [0.06, -0.15, -0.28]], [274, [0.071, -0.150, -0.284]], [275, [0.082, -0.150, -0.289]], [276, [0.093, -0.150, -0.293]], [277, [0.104, -0.150, -0.298]], [278, [0.116, -0.150, -0.302]], [279, [0.127, -0.150, -0.307]], [280, [0.138, -0.150, -0.311]], [281, [0.149, -0.150, -0.316]], [282, [0.16, -0.15, -0.32]], [283, [0.186, -0.129, -0.309]], [284, [0.211, -0.108, -0.298]], [285, [0.237, -0.087, -0.287]], [286, [0.262, -0.066, -0.276]], [287, [0.288, -0.044, -0.264]], [288, [0.313, -0.023, -0.253]], [289, [0.339, -0.002, -0.242]], [290, [0.364, 0.019, -0.231]], [291, [0.39, 0.04, -0.22]], [292, [0.397, 0.030, -0.182]], [293, [0.403, 0.020, -0.144]], [294, [0.410, 0.010, -0.107]], [295, [0.417, 0.000, -0.069]], [296, [0.423, -0.010, -0.031]], [297, [0.430, -0.020, 0.007]], [298, [0.437, -0.030, 0.044]], [299, [0.443, -0.040, 0.082]], [300, [0.45, -0.05, 0.12]], [301, [0.406, -0.057, 0.106]], [302, [0.361, -0.063, 0.091]], [303, [0.317, -0.070, 0.077]], [304, [0.272, -0.077, 0.062]], [305, [0.228, -0.083, 0.048]], [306, [0.183, -0.090, 0.033]], [307, [0.139, -0.097, 0.019]], [308, [0.094, -0.103, 0.004]], [309, [0.05, -0.11, -0.01]], [310, [0.018, -0.102, -0.008]], [311, [-0.013, -0.093, -0.007]], [312, [-0.045, -0.085, -0.005]], [313, [-0.077, -0.077, -0.003]], [314, [-0.108, -0.068, -0.002]], [315, [-0.14, -0.06, -0.00]], [316, [-0.182, -0.063, -0.017]], [317, [-0.223, -0.067, -0.033]], [318, [-0.265, -0.070, -0.050]], [319, [-0.307, -0.073, -0.067]], [320, [-0.348, -0.077, -0.083]], [321, [-0.39, -0.08, -0.10]], [322, [-0.318, -0.083, -0.025]], [323, [-0.247, -0.087, 0.050]], [324, [-0.175, -0.090, 0.125]], [325, [-0.103, -0.093, 0.200]], [326, [-0.032, -0.097, 0.275]], [327, [0.04, -0.10, 0.35]], [328, [0.035, -0.085, 0.363]], [329, [0.030, -0.070, 0.377]], [330, [0.025, -0.055, 0.390]], [331, [0.020, -0.040, 0.403]], [332, [0.015, -0.025, 0.417]], [333, [0.01, -0.01, 0.43]], [334, [0.012, -0.017, 0.440]], [335, [0.013, -0.023, 0.450]], [336, [0.015, -0.030, 0.460]], [337, [0.017, -0.037, 0.470]], [338, [0.018, -0.043, 0.480]], [339, [0.02, -0.05, 0.49]], [340, [0.030, -0.083, 0.100]], [341, [0.040, -0.117, 0.080]], [342, [0.05, -0.15, 0.060]], [343, [0.027, -0.113, 0.040]], [344, [0.003, -0.077, 0.020]], [345, [-0.02, -0.04, 0.000]], [346, [0.137, -0.007, 0.123]], [347, [0.293, 0.027, 0.027]], [348, [0.45, 0.06, -0.07]], [349, [0.363, 0.037, -0.033]], [350, [0.277, 0.013, 0.003]], [351, [0.19, -0.01, 0.04]], [352, [-0.023, -0.057, -0.123]], [353, [-0.237, -0.103, -0.287]], [354, [-0.45, -0.15, -0.45]], [355, [-0.150, -0.060, -0.430]], [356, [0.150, 0.030, -0.410]], [357, [0.45, 0.12, -0.39]], [358, [0.273, 0.030, -0.230]], [359, [0.097, -0.060, -0.070]], [360, [-0.08, -0.15, 0.09]]]),
    // T10: arms - 273/282 the far arm out for balance and the near arm down to the snow, 291 one
    // bent up; 300-327 mittens in front of the chest; 339 crouch folded; 345 both out; the spin
    // balances with arms out and one arm up (351 the near arm bent up, 354-360 the leading arm up)
    armL: track([[273, [0.5, -0.5, 0]], [282, [0.5, -0.5, 0]], [291, [0.5, -0.5, 0]], [300, [0.15, -1.15, 0]], [309, [0.15, -1.1, 0]], [315, [0.15, -1.1, 0]], [321, [0.15, -1.1, 0]], [327, [0.15, -1.1, 0]], [333, [0.7, -0.5, 0]], [339, [0.15, -1.1, 0]], [345, [1.1, -0.1, 0]], [348, [0.35, -0.9, 0]], [351, [1.0, 0.2, 0]], [354, [1.0, 0.2, 0]], [357, [0.9, 0.2, 0]], [360, [0.7, 0.3, 0]]]),
    armR: track([[273, [1.25, 0, 0]], [282, [1.25, 0, 0]], [291, [1.6, -0.3, 0]], [300, [0.15, -1.15, 0]], [309, [0.15, -1.1, 0]], [315, [0.15, -1.1, 0]], [321, [0.15, -1.1, 0]], [327, [0.15, -1.1, 0]], [333, [0.35, -1.0, 0]], [339, [0.15, -1.1, 0]], [345, [1.1, -0.1, 0]], [348, [0.35, -0.9, 0]], [351, [2.3, -0.3, 0]], [354, [0.4, -2.2, 0]], [357, [1.9, -0.5, 0]], [360, [1.7, -0.4, 0]]]),
  },
  scale: {
    // T15u: per-key bell scale = distance ratio of the seated solve; 1 from 315 on (the far bell
    // during the spin keeps its old size and its windowed rises)
    // T18f: the far bell's new snow-plane solve distances (28.8-86.6 m) need their scales to keep
    // the screen size; the ramp starts at 342 so the 327/333 boxes (scale 1 today) do not move
    // T76: every value x 0.95/0.874 = 1.08696 (the new bell model is x .874, the old was x .95);
    // the task's 345-on sizes 1.39/1.31/3.26/2.60/4.80/1.535 are exactly old x 1.087
    bell: trackLinear([[273, 1.639], [282, 1.658], [291, 1.622], [293, 1.523], [294, 1.478], [298, 1.291], [300, 1.215], [315, 1.087], [342, 1.087], [345, 1.393], [348, 1.309], [351, 3.263], [354, 2.605], [357, 4.801], [360, 1.535]]),
    // T99q item 1 TAKE AWAY: the far things' scale windows left `scale` - the scenery block's
    // table sizes them (width in px at the foot's depth), one rigid piece about the foot
  },
  // T99q item 1: the far presents and the gate of f298-345, the task's measured table (frame,
  // foot x, foot y, width in px of 720x1280; reference/far-things.json "scene10", read-only -
  // the numbers typed here): src/scenery.js stands each on the snow under this shot's own camera
  // ray through the foot and sizes it from the width. The four presents and the gate stay in
  // `cast` (the named objects, the `behind` gate reads their far boxes); the bauble is a prop.
  scenery: {
    banner2026: { w: 1.81, table: [[298, 351, 508, 60], [300, 379, 471, 58], [302, 396, 463, 57], [304, 420, 446, 57], [306, 452, 443, 59], [308, 487, 444, 59], [309, 502, 446, 60], [310, 535, 454, 61], [312, 550, 457, 62], [314, 566, 467, 62], [316, 573, 477, 62], [318, 576, 488, 62], [320, 563, 503, 62], [322, 557, 509, 61], [324, 542, 521, 60], [326, 526, 530, 60], [328, 503, 537, 59], [329, 487, 535, 58], [330, 437, 526, 58], [332, 404, 513, 58], [333, 366, 500, 58], [334, 318, 487, 58], [336, 237, 463, 56], [338, 157, 433, 56], [339, 116, 418, 56], [340, 98, 419, 57], [341, 65, 408, 57], [342, 25, 402, 57], [344, -4, 417, 57]] },
    gift: { w: 0.68, table: [[298, 367, 518, 36], [300, 395, 484, 34], [302, 411, 472, 33], [304, 444, 460, 33], [306, 490, 456, 32], [308, 536, 458, 32], [309, 555, 460, 32], [310, 602, 468, 31], [312, 622, 470, 32], [314, 648, 479, 31], [316, 661, 488, 31], [318, 667, 499, 31], [320, 658, 513, 31], [322, 651, 519, 30], [324, 637, 530, 29], [326, 622, 539, 29], [328, 596, 545, 29], [329, 579, 544, 29], [330, 531, 536, 28], [332, 499, 525, 28], [333, 460, 511, 28], [334, 412, 498, 28], [336, 329, 472, 28], [338, 249, 443, 27], [339, 208, 428, 27], [340, 192, 429, 27], [341, 160, 418, 27], [342, 117, 412, 26], [344, 88, 431, 27], [345, 88, 431, 27]] },
    snowman: { w: 0.72, table: [[273, 16, 596, 31], [279, 36, 597, 31], [284, 55, 588, 31], [289, 75, 574, 31], [291, 85, 569, 31], [294, 103, 557, 31], [296, 116, 550, 32], [298, 141, 531, 33], [300, 187, 497, 33], [302, 209, 484, 33], [304, 252, 472, 33], [306, 310, 467, 33], [308, 371, 468, 33], [309, 397, 471, 33], [310, 454, 478, 33], [312, 481, 482, 32], [314, 516, 487, 33], [316, 539, 498, 31], [318, 554, 505, 30], [320, 551, 513, 30], [322, 548, 519, 30], [324, 543, 529, 29], [326, 527, 538, 29], [328, 506, 545, 29], [329, 490, 543, 28], [330, 437, 534, 28], [332, 405, 523, 28], [333, 366, 509, 28], [334, 317, 496, 28], [336, 235, 471, 28], [338, 148, 442, 28], [339, 106, 427, 27], [340, 86, 436, 27], [341, 53, 426, 27], [342, 12, 421, 26], [344, -20, 436, 26]] },
    stocking: { w: 0.84, table: [[306, -30, 520, 75], [308, 103, 520, 75], [309, 160, 521, 75], [310, 286, 526, 73], [312, 341, 528, 71], [314, 419, 531, 71], [316, 473, 539, 72], [318, 510, 545, 68], [320, 529, 555, 69], [322, 536, 561, 66], [324, 524, 572, 64], [326, 508, 581, 64], [328, 487, 587, 63], [329, 471, 585, 63], [330, 423, 575, 62], [332, 392, 561, 62], [333, 358, 547, 61], [334, 312, 533, 60], [336, 238, 506, 59], [338, 143, 486, 61], [339, 102, 470, 58], [340, 72, 473, 56], [341, 40, 463, 56], [342, -2, 457, 56], [343, -34, 460, 56]] },
    bauble: { w: 0.64, table: [[298, 367, 571, 45], [300, 448, 516, 45], [302, 477, 505, 46], [304, 541, 491, 47], [306, 625, 489, 48], [308, 705, 489, 48], [309, 728, 490, 48], [310, 780, 497, 48], [329, 800, 560, 40], [331, 759, 552, 37], [332, 725, 539, 37], [333, 683, 526, 37], [334, 630, 515, 37], [336, 548, 487, 35], [338, 466, 460, 34], [339, 425, 445, 34], [340, 401, 446, 33], [341, 366, 436, 33], [342, 316, 432, 33], [344, 284, 445, 34], [345, 284, 445, 34]] },
  },
  fitLock: (ch, f) => (ch === "yaw" ? { 273: -0.7, 282: -0.6, 291: -0.5, 300: -0.15, 309: -1.1, 315: -0.7, 321: -0.4, 327: -0.2, 333: -0.3, 339: 0.6, 345: 0, 348: 2.2, 351: 3.14, 354: 4.71, 357: 5.6, 360: 6.28 }[f] : undefined),
  // skyline (T03f): like S09 but the camera is lower and nearer the tree line: the original's
  // spruces stand ~36-45 m out, bases just under the horizon (0.38-0.42), tops at ~0.25-0.30,
  // slender. The jump (346-360) looks up past the tree line: plain sky, so the skyline is
  // windowed to 273-345 (d.f)
  // T18b: the shot's old decor trees and hills are thrown away - the background group of
  // src/background.js (data in src/background-data.js) hangs them on the camera and turns
  // them as one piece.
};
