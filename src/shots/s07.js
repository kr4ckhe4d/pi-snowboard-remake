import { track } from "../timeline.js";

// S07 170-211: cut in the jump, board nose up ~45 deg against the sky; lands ~184; the stocking
// sweeps in from the left front and stands right; the rider spins, back towards us 195-201,
// facing right by 211.
export default {
  id: "S07",
  // T15: landing burst at 184 and a short spray while it rides out of the jump
  fx: {
    burst: [{ f: 184, n: 120, life: 26, size: 0.32, push: 1.4, lift: 1.6, op: 0.5, seed: 71 }],
    spray: [{ f0: 186, f1: 196, n: 90, life: 22, size: 0.26, push: 1.2, lift: 1.2, op: 0.4, seed: 72 }],
  },
  cast: ["rider", "stocking"],
  fov: 38,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.015,
  sky: { top: "#586e80" },
  snow: 1.0,
  cam: {
    pos: track([[170, [0.07, 0.35, -0.34]], [174, [0.07, 0.4, -0.34]], [180, [0.07, 0.5, -0.34]], [186, [0.07, 0.8, -0.34]], [192, [0.07, 0.81, -0.34]], [198, [-0.07, 0.78, 0.34]], [204, [-0.07, 0.76, 0.34]], [211, [-0.07, 0.72, 0.34]]]),
    look: track([[170, [0.07, 1.31, -10.29]], [174, [0.07, 1.43, -10.29]], [180, [0.07, 0.84, -10.33]], [186, [0.07, 0.52, -10.34]], [192, [0.07, 0.26, -10.32]], [198, [-0.07, 0.23, -9.64]], [204, [-0.07, 0.21, -9.64]], [211, [-0.07, 0.17, -9.64]]]),
  },
  place: { stocking: track([[182, [-2.8, 0, -3.2]], [185, [-0.5, 0, -4.05]], [186, [-0.25, 0.1, -4.23]], [187, [-0.4, 0, -4.6]], [192, [0.34, 0, -5.66]], [211, [0.34, 0, -5.66]]]) },
  rider: {
    // the jump is in FRONT of the camera (the camera looks along -z); the root is the body
    // place from the solver, the board sticks out in front of it according to boardYaw
    pos: track([[170, [0.07, 0.5, -4.27]], [174, [-0.04, 0.72, -4.65]], [177, [-0.2, 0.58, -5.0]], [180, [-0.41, 0.42, -5.45]], [184, [-0.62, 0.34, -6.7]], [188, [-0.72, 0.26, -7.5]], [190, [-0.72, 0.1, -7.8]], [192, [-0.61, 0.09, -7.95]], [198, [-0.57, 0.04, -7.25]], [204, [-0.5, -0.07, -7.31]], [211, [-0.45, -0.05, -6.72]]]),
    // one continuous spin, read off the reference sheet: left profile at 192, back at ~196-198,
    // facing right at 204, right-front at 211. Unwrapped, decreasing throughout (~13 deg/frame
    // 192-204, easing out after). The fitter's raw yaw at 204/211 (0.18/-2.83) was a local
    // optimum: it put the rider face-on and back-left, a 330 deg wobble in 7 frames.
    // T09 session 28: 170-177 are the airborne jump: the original is a LEFT PROFILE with the
    // muzzle to the left and the goggles edge-on (yaw ~-1.5), not the front-on read the old
    // -0.4/0.58 gave; 180 lands three-quarter to the camera-left (muzzle and goggles visible).
    yaw: track([[170, -1.45], [174, -1.5], [177, -1.55], [180, -0.95], [184, -1.35], [188, -1.7], [192, -1.6], [198, -3.2], [204, -4.6], [211, -5.4]]),
    // board rides with the body: relative yaw +90 deg puts its world axis at facing + 90 deg
    // (side-on and wide at 204/211, three-quarter at 192/198, as on the sheet)
    // T09 session 28: with the profile yaw the board has to carry +2.4..2.6 of its own yaw so the
    // span runs across the flight path (the old -0.76 pointed the nose at the lens: a vertical
    // slab under the boots on the sheet).
    // T09 session 28, second pass: 2.4-2.6 mirrored the span (nose up-RIGHT on the sheet); the
    // original's nose is up-LEFT and away, i.e. world span angle ~2.2-2.4 rad.
    // T09 session 29, third pass (reference sheet 170/174 looked at full size): the board is a
    // slab at ~40 deg nose-up-LEFT with the PLAIN face to the camera and the boots peeking over
    // its upper-right edge. Solved with a three.js probe of the rotation order: span on screen
    // (-0.72,+0.69,~0) with the geometric TOP (plain face - the UV bands land inverted, the
    // snowflakes are on the geometric bottom) normal toward camera: by 4.1 roll 0.75 pitch 1.5.
    // The old 3.7 pointed the span AWAY: the vertical crimson sliver on the strip.
    // T10c fit (out/fit-t10c-run2.txt, YXZ order); 177 keeps its old value as a waypoint (no
    // board box); the old 184/188 waypoints are gone - they carried old-order pitch and left the
    // board 11 deg steep at 188, just outside the jump window
    boardYaw: track([[170, 4.312], [171, 4.324], [172, 4.336], [173, 4.349], [174, 4.362], [175, 4.393], [176, 4.426], [177, 4.447], [178, 4.303], [179, 4.026], [180, 3.882], [181, 3.901], [182, 3.983], [183, 4.088], [184, 4.177], [185, 4.259], [186, 4.347], [187, 4.412], [188, 4.423], [189, 4.381], [190, 4.320], [191, 4.260], [192, 4.218], [193, 4.226], [194, 4.370], [195, 4.604], [196, 4.878], [197, 5.148], [198, 5.364], [199, 5.524], [200, 5.686], [201, 5.842], [202, 5.986], [203, 6.109], [204, 6.206], [205, 6.434], [206, 6.635], [207, 6.816], [208, 6.986], [209, 7.150], [210, 7.318], [211, 7.494]]),
    boardRoll: track([[170, 0.170], [171, 0.165], [172, 0.161], [173, 0.156], [174, 0.152], [175, 0.147], [176, 0.141], [177, 0.136], [178, 0.131], [179, 0.125], [180, 0.120], [181, 0.143], [182, 0.166], [183, 0.190], [184, 0.213], [185, 0.236], [186, 0.259], [187, 0.282], [188, 0.305], [189, 0.329], [190, 0.352], [191, 0.375], [192, 0.398], [193, 0.388], [194, 0.378], [195, 0.368], [196, 0.358], [197, 0.348], [198, 0.338], [199, 0.342], [200, 0.347], [201, 0.351], [202, 0.355], [203, 0.360], [204, 0.364], [205, 0.417], [206, 0.471], [207, 0.524], [208, 0.578], [209, 0.631], [210, 0.685], [211, 0.738]]),
    boardPitch: track([[170, 0.624], [171, 0.618], [172, 0.612], [173, 0.606], [174, 0.600], [175, 0.473], [176, 0.346], [177, 0.219], [178, 0.092], [179, -0.035], [180, -0.162], [181, -0.157], [182, -0.152], [183, -0.147], [184, -0.142], [185, -0.137], [186, -0.132], [187, -0.127], [188, -0.122], [189, -0.117], [190, -0.112], [191, -0.107], [192, -0.102], [193, -0.068], [194, -0.035], [195, -0.001], [196, 0.033], [197, 0.066], [198, 0.100], [199, 0.100], [200, 0.101], [201, 0.101], [202, 0.101], [203, 0.102], [204, 0.102], [205, 0.093], [206, 0.084], [207, 0.075], [208, 0.065], [209, 0.056], [210, 0.047], [211, 0.038]]),
    lean: track([[170, 0.08], [174, 0.17], [177, 0.2], [180, 0.25], [184, 0.1], [188, -0.3], [192, -0.57], [198, 0.11], [204, -0.18], [211, 0.03]]),
    // T09: in the air the arms tuck; at 174 one hand reaches the board; at the landing both
    // open; through the spin they stay open for balance
    armL: track([[170, [0.35, -0.8, 0]], [174, [0.35, -0.6, 0]], [177, [0.7, -0.2, 0]], [180, [0.6, -0.8, 0]], [184, [0.9, 0, 0]], [188, [0.9, 0, 0]], [192, [1.1, -0.3, 0]], [198, [0.7, 0.1, 0]], [204, [1.2, -0.2, 0]], [211, [1.3, -0.2, 0]]]),
    armR: track([[170, [0.35, -0.8, 0]], [174, [0.45, -0.9, 0]], [177, [0.7, -0.2, 0]], [180, [0.6, -0.8, 0]], [184, [0.9, 0, 0]], [188, [0.9, 0, 0]], [192, [1.1, -0.3, 0]], [198, [0.7, 0.1, 0]], [204, [1.2, -0.2, 0]], [211, [1.3, -0.2, 0]]]),
    headTurn: track([[170, 0.3], [174, 0.2], [180, 0], [192, 0], [204, -0.2], [211, 0.2]]),
    // T09 session 29: the reference head is upright in the air (0.8 rad of roll made the remake
    // head read as a tilted ball); the tilt only re-appears through the spin
    headTilt: track([[170, 0.15], [174, 0.2], [177, 0.3], [180, 0.01], [184, 0.05], [188, 0.1], [192, 0.12], [198, 0.77], [204, 0.16], [211, 0.8]]),
    // boardOff is local to the rider: from 184 on it is pre-rotated by the yaw change so the
    // WORLD pivot of the board stays where the fitter matched it (old Ry(yaw) * old bo)
    // T09 session 28 strip, second pass: the old offsets (matched to the wrong front-on board
    // box) put the board behind-right of the rider in profile; centre it under the boots at
    // 170-177 where the original carries it.
    // T09 session 29: boardOff = boot soles minus the rotated deck offset (probed), so the boots
    // sit ON the deck with the board at the new orientation
    // T10c fit (out/fit-t10c-run2.txt); 184/188 keep their old offsets (no board box there)
    boardOff: track([[170, [-0.062, 0.100, 0.002]], [171, [-0.075, 0.103, -0.001]], [172, [-0.089, 0.107, -0.003]], [173, [-0.103, 0.111, -0.005]], [174, [-0.116, 0.114, -0.008]], [175, [-0.031, 0.074, 0.000]], [176, [0.053, 0.035, 0.008]], [177, [0.138, -0.005, 0.016]], [178, [0.223, -0.045, 0.024]], [179, [0.307, -0.084, 0.032]], [180, [0.392, -0.124, 0.040]], [181, [0.394, -0.118, 0.027]], [182, [0.397, -0.112, 0.014]], [183, [0.399, -0.106, 0.001]], [184, [0.401, -0.101, -0.012]], [185, [0.404, -0.095, -0.025]], [186, [0.406, -0.089, -0.038]], [187, [0.408, -0.083, -0.051]], [188, [0.411, -0.077, -0.064]], [189, [0.413, -0.071, -0.077]], [190, [0.415, -0.066, -0.090]], [191, [0.418, -0.060, -0.103]], [192, [0.420, -0.054, -0.116]], [193, [0.366, -0.038, -0.180]], [194, [0.313, -0.021, -0.244]], [195, [0.259, -0.005, -0.308]], [196, [0.205, 0.011, -0.372]], [197, [0.152, 0.028, -0.436]], [198, [0.098, 0.044, -0.500]], [199, [-0.002, 0.047, -0.440]], [200, [-0.101, 0.051, -0.379]], [201, [-0.201, 0.054, -0.319]], [202, [-0.301, 0.057, -0.259]], [203, [-0.400, 0.061, -0.198]], [204, [-0.500, 0.064, -0.138]], [205, [-0.468, 0.057, -0.099]], [206, [-0.436, 0.049, -0.060]], [207, [-0.404, 0.042, -0.021]], [208, [-0.372, 0.034, 0.019]], [209, [-0.340, 0.027, 0.058]], [210, [-0.308, 0.019, 0.097]], [211, [-0.276, 0.012, 0.136]]])
  },
  decor: [
    { t: "tree", p: [-4, -9], s: 1.2 }, { t: "tree", p: [-2, -11], s: 1.1 },
    { t: "tree", p: [1.8, -11], s: 1.2 }, { t: "tree", p: [3.8, -9], s: 1.3 },
    { t: "hill", p: [5, -22], s: 4 }, { t: "hill", p: [-5, -26], s: 3.5 },
  ],
};