import { track, trackLinear } from "../timeline.js";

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
    // T15f: push 0.9 not 2.0 - at push 2.0 the straight-line extrapolation of a turning
    // rider laid a 4 m soft band across the snow (seen: board 28-31% at 330/332); the
    // original's turn spray is a few grains at the tail of the board
    spray: [{ f0: 324, f1: 334, n: 280, life: 18, size: 0.16, push: 0.9, lift: 0.9, grav: 2.6, lat: 0.8, turb: 1.3, op: 0.22, seed: 101 }],
    // T15f: f 343 not 345 - the original's scrub cloud is up at 342; push 1.6 and op 0.35 keep
    // it behind and below the board so the seen line (board >= 50%) keeps passing at 344/346
    burst: [{ f: 342, n: 180, ng: 320, life: 10, size: 0.2, edge: 1.6, push: 1.6, lift: 1.2, grav: 4.5, op: 0.28, ground: true, seed: 102 }],
    // T15f: the original's take-off column stands from 344 on, is narrow and leans; f0 348
    // spread 1.3 left a faint low smudge at the picture edge instead of the dense grain column.
    // at [-2.6,-1.0]: the old [-7.55,-36.93] sat ~45 m deep, so the column read as a smudge;
    // the original's stands ~9 m out at the picture's left edge (grains 4-10 px, ~4 m tall)
    glitter: [{ f0: 344, f1: 360, n: 1500, life: 26, spread: 0.8, colH: 6.0, size: 0.04, op: 1.0, lean: 1.0, at: [-2.6, -1.0], seed: 103 }],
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
      [273, [0.25, 0.31, 1.84]], [282, [0.23, 0.32, 1.71]], [291, [0.17, 0.31, 1.78]],
      [293, [-0.2, 0.27, -0.55]], [294, [-0.25, 0.25, -0.6]], [298, [-0.2, 0.15, -0.7]], [300, [0.24, 0.1, 0.96]],
      [315, [8, 0.3, 6]], [327, [9, 0, 4]],
      [333, [9, 0, 4]], [345, [4.19, 0.14, -20.07]], [348, [2.3, 0.09, -14.91]], [351, [1.3, 0.76, -15.36]],
      [354, [-0.81, 0.63, -13.33]], [357, [-1.22, 0.86, -15.07]], [360, [-1.31, 0.29, -11.33]],
    ]),
    wreath: track([
      [309, [-6, 0, 6]], [313, [-2, 0, 4.5]], [315, [-0.74, 0, 3.62]], [321, [0.37, 0, 2.35]],
      [327, [0.32, 0, 1.48]], [333, [0.32, 0, 1.48]], [339, [-0.2, 0, 1.48]], [345, [-4, 0, 3]],
    ]),
  },
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[273, 0.123], [282, 0.133], [291, 0.011], [300, -0.035], [309, 0.019], [315, 0.038], [321, -0.002], [327, 0.039], [333, 0.222], [339, 0.232], [342, 0.3003], [345, 0.175], [348, 0.041], [351, 0.029], [354, 0.104], [357, 0.094], [360, 0.14], [361, 0.14]]),
    // T15p: the size of the whole rider - body, head, board and boots together -
    // on top of riderScale/boardScale; straight lines between the keys, 1 where
    // nothing is given (the neck and headScale channels are gone, T15p step 1)
    build: trackLinear([[273, 1.08], [279, 1.11], [285, 1.11], [294, 1], [327, 1], [333, 1.44], [339, 1.2], [342, 1.25], [345, 1.1], [348, 1], [351, 1], [354, 1.55], [357, 1]]),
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
    crouch: track([[273, 0.9], [282, 0.9], [291, 0.8], [333, 0.8], [339, 0.6], [345, 0.5], [351, 0.6], [354, 0.7], [357, 0.2], [360, 0.2]]),
    lean: track([[273, 0.55], [282, 0.64], [291, 0.23], [300, -0.06], [309, 0.07], [315, 0.48], [321, 0.21], [327, -0.07], [333, -0.06], [339, -0.65], [342, -0.17], [345, 0.20], [348, -0.30], [351, -0.18], [354, -0.01], [357, 0.21], [360, -0.50]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[273, -0.4181], [282, -0.6059], [291, -0.5414], [300, 0.0948], [309, -0.0475], [315, 0.145], [321, 0.1931], [327, 0.3016], [333, -0.0006], [339, 0.2202], [342, 0.2298], [345, 0.4053], [348, -0.1559], [351, -0.1559], [354, 0.113], [357, -0.2343], [360, -0.0073]]),
    headTurn: track([[273, 0.7123], [282, 1.2156], [291, 2.0528], [300, 1.7452], [309, 1.7527], [315, 1.9993], [321, 2.1395], [327, 1.8124], [333, 1.5102], [339, 1.8733], [342, 1.2685], [345, 0.8427], [348, 1.7675], [351, 1.8584], [354, -1.8637], [357, -1.4927], [360, 2.9519]]),
    headTilt: track([[273, -0.56], [282, -0.56], [291, -0.34], [300, -0.32], [309, -0.3], [315, -0.48], [321, -0.24], [327, 0.04], [333, 0.18], [339, 0.52], [342, 0.52], [345, 0.48], [348, 0.48], [351, 0.48], [354, -0.34], [357, -0.52], [360, -0.52]]),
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
    boardYaw: track([[273, -0.084], [274, -0.188], [275, -0.292], [276, -0.396], [277, -0.500], [278, -0.604], [279, -0.708], [280, -0.812], [281, -0.916], [282, -1.020], [283, -1.148], [284, -1.274], [285, -1.400], [286, -1.525], [287, -1.651], [288, -1.779], [289, -1.911], [290, -2.046], [291, -2.187], [292, -2.214], [293, -2.252], [294, -2.296], [295, -2.344], [296, -2.391], [297, -2.433], [298, -2.466], [299, -2.487], [300, -2.492], [301, -2.452], [302, -2.358], [303, -2.224], [304, -2.068], [305, -1.903], [306, -1.746], [307, -1.612], [308, -1.518], [309, -1.478], [310, -1.450], [311, -1.456], [312, -1.484], [313, -1.522], [314, -1.558], [315, -1.578], [316, -1.620], [317, -1.660], [318, -1.697], [319, -1.732], [320, -1.763], [321, -1.792], [322, -1.724], [323, -1.658], [324, -1.589], [325, -1.513], [326, -1.426], [327, -1.324], [328, -1.156], [329, -0.977], [330, -0.793], [331, -0.609], [332, -0.430], [333, -0.262], [334, -0.336], [335, -0.509], [336, -0.732], [337, -0.955], [338, -1.128], [339, -1.000], [340, -0.670], [341, -0.520], [342, -0.350], [343, -0.170], [344, 0.040], [345, 0.350], [346, -0.473], [347, -1.297], [348, -2.700], [349, -3.157], [350, -3.081], [351, -3.075], [352, -3.363], [353, -3.721], [354, -4.004], [355, -3.918], [356, -3.756], [357, -3.572], [358, -3.373], [359, -3.151], [360, -2.929]]),
    boardRoll: track([[273, 0.140], [274, 0.148], [275, 0.157], [276, 0.165], [277, 0.174], [278, 0.182], [279, 0.191], [280, 0.199], [281, 0.208], [282, 0.216], [283, 0.236], [284, 0.257], [285, 0.277], [286, 0.298], [287, 0.318], [288, 0.339], [289, 0.359], [290, 0.380], [291, 0.400], [292, 0.381], [293, 0.362], [294, 0.343], [295, 0.324], [296, 0.306], [297, 0.287], [298, 0.268], [299, 0.249], [300, 0.230], [301, 0.193], [302, 0.157], [303, 0.120], [304, 0.083], [305, 0.047], [306, 0.010], [307, -0.027], [308, -0.063], [309, -0.100], [310, -0.136], [311, -0.173], [312, -0.209], [313, -0.245], [314, -0.282], [315, -0.318], [316, -0.300], [317, -0.282], [318, -0.264], [319, -0.246], [320, -0.228], [321, -0.210], [322, -0.256], [323, -0.303], [324, -0.349], [325, -0.395], [326, -0.442], [327, -0.488], [328, -0.537], [329, -0.586], [330, -0.635], [331, -0.684], [332, -0.733], [333, -0.782], [334, -0.754], [335, -0.725], [336, -0.697], [337, -0.669], [338, -0.640], [339, -0.612], [340, -0.588], [341, -0.564], [342, -0.540], [343, -0.516], [344, -0.492], [345, -0.468], [346, -0.535], [347, -0.603], [348, -0.670], [349, -0.632], [350, -0.594], [351, -0.556], [352, -0.487], [353, -0.417], [354, -0.348], [355, -0.046], [356, 0.256], [357, 0.558], [358, 0.309], [359, 0.061], [360, -0.188]]),
    boardPitch: track([[273, -0.092], [274, -0.093], [275, -0.093], [276, -0.094], [277, -0.095], [278, -0.095], [279, -0.096], [280, -0.097], [281, -0.097], [282, -0.098], [283, -0.098], [284, -0.098], [285, -0.099], [286, -0.099], [287, -0.099], [288, -0.099], [289, -0.100], [290, -0.100], [291, -0.100], [292, -0.096], [293, -0.092], [294, -0.087], [295, -0.083], [296, -0.079], [297, -0.075], [298, -0.070], [299, -0.066], [300, -0.062], [301, -0.065], [302, -0.069], [303, -0.072], [304, -0.075], [305, -0.079], [306, -0.082], [307, -0.085], [308, -0.089], [309, -0.092], [310, -0.093], [311, -0.094], [312, -0.095], [313, -0.096], [314, -0.097], [315, -0.098], [316, -0.088], [317, -0.078], [318, -0.068], [319, -0.058], [320, -0.048], [321, -0.038], [322, -0.031], [323, -0.025], [324, -0.018], [325, -0.011], [326, -0.005], [327, 0.002], [328, -0.018], [329, -0.039], [330, -0.059], [331, -0.079], [332, -0.100], [333, -0.120], [334, -0.097], [335, -0.073], [336, -0.050], [337, -0.027], [338, -0.003], [339, 0.020], [340, 0.050], [341, 0.050], [342, 0.050], [343, 0.050], [344, 0.050], [345, 0.050], [346, 0.450], [347, 0.450], [348, 0.418], [349, 0.279], [350, 0.141], [351, 0.002], [352, -0.067], [353, -0.137], [354, -0.206], [355, 0.039], [356, 0.285], [357, 0.530], [358, 0.401], [359, 0.273], [360, 0.144]]),
    // T10: the board stays under the boots at every key (the old x offsets floated it beside the
    // feet in the spin); y keeps the boot soles on the deck
    // T10c fit (out/fit-t10c-run2.txt): the board stays under the boots at the fitted offsets
    boardOff: track([[273, [0.06, -0.15, -0.28]], [274, [0.071, -0.150, -0.284]], [275, [0.082, -0.150, -0.289]], [276, [0.093, -0.150, -0.293]], [277, [0.104, -0.150, -0.298]], [278, [0.116, -0.150, -0.302]], [279, [0.127, -0.150, -0.307]], [280, [0.138, -0.150, -0.311]], [281, [0.149, -0.150, -0.316]], [282, [0.16, -0.15, -0.32]], [283, [0.186, -0.129, -0.309]], [284, [0.211, -0.108, -0.298]], [285, [0.237, -0.087, -0.287]], [286, [0.262, -0.066, -0.276]], [287, [0.288, -0.044, -0.264]], [288, [0.313, -0.023, -0.253]], [289, [0.339, -0.002, -0.242]], [290, [0.364, 0.019, -0.231]], [291, [0.39, 0.04, -0.22]], [292, [0.397, 0.030, -0.182]], [293, [0.403, 0.020, -0.144]], [294, [0.410, 0.010, -0.107]], [295, [0.417, 0.000, -0.069]], [296, [0.423, -0.010, -0.031]], [297, [0.430, -0.020, 0.007]], [298, [0.437, -0.030, 0.044]], [299, [0.443, -0.040, 0.082]], [300, [0.45, -0.05, 0.12]], [301, [0.406, -0.057, 0.106]], [302, [0.361, -0.063, 0.091]], [303, [0.317, -0.070, 0.077]], [304, [0.272, -0.077, 0.062]], [305, [0.228, -0.083, 0.048]], [306, [0.183, -0.090, 0.033]], [307, [0.139, -0.097, 0.019]], [308, [0.094, -0.103, 0.004]], [309, [0.05, -0.11, -0.01]], [310, [0.018, -0.102, -0.008]], [311, [-0.013, -0.093, -0.007]], [312, [-0.045, -0.085, -0.005]], [313, [-0.077, -0.077, -0.003]], [314, [-0.108, -0.068, -0.002]], [315, [-0.14, -0.06, -0.00]], [316, [-0.182, -0.063, -0.017]], [317, [-0.223, -0.067, -0.033]], [318, [-0.265, -0.070, -0.050]], [319, [-0.307, -0.073, -0.067]], [320, [-0.348, -0.077, -0.083]], [321, [-0.39, -0.08, -0.10]], [322, [-0.318, -0.083, -0.025]], [323, [-0.247, -0.087, 0.050]], [324, [-0.175, -0.090, 0.125]], [325, [-0.103, -0.093, 0.200]], [326, [-0.032, -0.097, 0.275]], [327, [0.04, -0.10, 0.35]], [328, [0.035, -0.085, 0.363]], [329, [0.030, -0.070, 0.377]], [330, [0.025, -0.055, 0.390]], [331, [0.020, -0.040, 0.403]], [332, [0.015, -0.025, 0.417]], [333, [0.01, -0.01, 0.43]], [334, [0.012, -0.017, 0.440]], [335, [0.013, -0.023, 0.450]], [336, [0.015, -0.030, 0.460]], [337, [0.017, -0.037, 0.470]], [338, [0.018, -0.043, 0.480]], [339, [0.02, -0.05, 0.49]], [340, [0.030, -0.083, 0.100]], [341, [0.040, -0.117, 0.080]], [342, [0.05, -0.15, 0.060]], [343, [0.027, -0.113, 0.040]], [344, [0.003, -0.077, 0.020]], [345, [-0.02, -0.04, 0.000]], [346, [0.137, -0.007, 0.123]], [347, [0.293, 0.027, 0.027]], [348, [0.45, 0.06, -0.07]], [349, [0.363, 0.037, -0.033]], [350, [0.277, 0.013, 0.003]], [351, [0.19, -0.01, 0.04]], [352, [-0.023, -0.057, -0.123]], [353, [-0.237, -0.103, -0.287]], [354, [-0.45, -0.15, -0.45]], [355, [-0.150, -0.060, -0.430]], [356, [0.150, 0.030, -0.410]], [357, [0.45, 0.12, -0.39]], [358, [0.273, 0.030, -0.230]], [359, [0.097, -0.060, -0.070]], [360, [-0.08, -0.15, 0.09]]]),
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
    // T15f: the old s 1.8 heap at z 2.0 stood between the camera and the rider's board at
    // 296-312 (seen: board 0-16%). The original shows flat snow there (frame 282) with the bell
    // standing on it; a small windowed rise under the bell's own place keeps it seated and is
    // clear of every sight line to the board (checked per frame by hand geometry)
    // T15f session 102: two small windowed rises (the handoff variant): the taller one seats the
    // close bell at its old height, the low one the bell at 300; both clear the sight line to the
    // board at 296-312 (the old s 1.8 dome spanned the whole corridor and hid the board)
    { t: "hill", p: [0.25, 1.6], s: 0.9, sy: 0.55, f: [273, 295] },
    // T15f: window ends at 304 - past that the bell has left and the flat lens of the rise
    // stood alone on the snow as a smooth white ellipse at 306-312 (the original is flat there)
    { t: "hill", p: [0.3, 1.5], s: 0.8, sy: 0.3, f: [296, 304] },
    // T15i: small rises under the far bell during the spin (windowed to the air time), at the
    // re-fitted bell places with their tops (0.7*s*sy) ~5 cm under the bell's rim
    // T15f: each rise sits under ONE bell key frame - with the shared window [346,360] all five
    // stood at once, so at 354 two lens-shaped lumps framed the bell where the original has
    // flat snow; the bell keeps its seat at every measured key
    { t: "hill", p: [2.3, -14.91], s: 0.9, sy: 0.15, nosh: true, f: [347, 349] },
    { t: "hill", p: [1.3, -15.36], s: 1.3, sy: 0.78, nosh: true, f: [350, 352] },
    { t: "hill", p: [-0.81, -13.33], s: 1.1, sy: 0.75, nosh: true, f: [353, 355] },
    { t: "hill", p: [-1.22, -15.07], s: 1.4, sy: 0.83, nosh: true, f: [356, 358] },
    { t: "hill", p: [-1.31, -11.33], s: 0.9, sy: 0.38, nosh: true, f: [359, 360] },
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
