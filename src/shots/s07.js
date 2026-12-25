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
    boardYaw: track([[170, 4.347], [171, 4.359], [172, 4.371], [173, 4.384], [174, 4.397], [175, 4.283], [176, 4.170], [177, 4.046], [178, 3.756], [179, 3.334], [180, 3.044], [181, 3.060], [182, 3.139], [183, 3.242], [184, 3.328], [185, 3.406], [186, 3.492], [187, 3.554], [188, 3.562], [189, 3.517], [190, 3.454], [191, 3.390], [192, 3.345], [193, 3.481], [194, 3.754], [195, 4.115], [196, 4.518], [197, 4.915], [198, 5.259], [199, 5.489], [200, 5.721], [201, 5.947], [202, 6.160], [203, 6.353], [204, 6.520], [205, 6.703], [206, 6.859], [207, 6.996], [208, 7.120], [209, 7.240], [210, 7.362], [211, 7.494]]),
    boardRoll: track([[170, 0.186], [171, 0.087], [172, -0.012], [173, -0.111], [174, -0.210], [175, -0.260], [176, -0.311], [177, -0.361], [178, -0.411], [179, -0.462], [180, -0.512], [181, -0.497], [182, -0.482], [183, -0.467], [184, -0.452], [185, -0.437], [186, -0.422], [187, -0.407], [188, -0.392], [189, -0.377], [190, -0.362], [191, -0.347], [192, -0.332], [193, -0.315], [194, -0.299], [195, -0.282], [196, -0.265], [197, -0.249], [198, -0.232], [199, -0.134], [200, -0.035], [201, 0.063], [202, 0.161], [203, 0.260], [204, 0.358], [205, 0.409], [206, 0.461], [207, 0.512], [208, 0.564], [209, 0.615], [210, 0.667], [211, 0.718]]),
    boardPitch: track([[170, 0.518], [171, 0.528], [172, 0.537], [173, 0.546], [174, 0.556], [175, 0.430], [176, 0.304], [177, 0.178], [178, 0.052], [179, -0.074], [180, -0.200], [181, -0.193], [182, -0.187], [183, -0.180], [184, -0.173], [185, -0.167], [186, -0.160], [187, -0.153], [188, -0.147], [189, -0.140], [190, -0.133], [191, -0.127], [192, -0.120], [193, -0.085], [194, -0.049], [195, -0.014], [196, 0.021], [197, 0.057], [198, 0.092], [199, 0.094], [200, 0.095], [201, 0.097], [202, 0.099], [203, 0.100], [204, 0.102], [205, 0.094], [206, 0.085], [207, 0.077], [208, 0.069], [209, 0.061], [210, 0.052], [211, 0.044]]),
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
    boardOff: track([[170, [0.124, 0.076, -0.004]], [171, [0.059, 0.084, 0.001]], [172, [-0.006, 0.092, 0.006]], [173, [-0.071, 0.100, 0.011]], [174, [-0.136, 0.108, 0.016]], [175, [-0.049, 0.073, 0.020]], [176, [0.038, 0.037, 0.024]], [177, [0.125, 0.002, 0.028]], [178, [0.212, -0.033, 0.032]], [179, [0.299, -0.069, 0.036]], [180, [0.386, -0.104, 0.040]], [181, [0.387, -0.099, 0.027]], [182, [0.387, -0.095, 0.013]], [183, [0.388, -0.090, -0.001]], [184, [0.388, -0.085, -0.014]], [185, [0.389, -0.081, -0.028]], [186, [0.389, -0.076, -0.041]], [187, [0.390, -0.071, -0.055]], [188, [0.390, -0.067, -0.068]], [189, [0.391, -0.062, -0.081]], [190, [0.391, -0.057, -0.095]], [191, [0.392, -0.053, -0.108]], [192, [0.392, -0.048, -0.122]], [193, [0.337, -0.034, -0.178]], [194, [0.281, -0.019, -0.234]], [195, [0.226, -0.005, -0.290]], [196, [0.171, 0.009, -0.346]], [197, [0.115, 0.024, -0.402]], [198, [0.060, 0.038, -0.458]], [199, [-0.033, 0.042, -0.405]], [200, [-0.127, 0.047, -0.351]], [201, [-0.220, 0.051, -0.298]], [202, [-0.313, 0.055, -0.245]], [203, [-0.407, 0.060, -0.191]], [204, [-0.500, 0.064, -0.138]], [205, [-0.457, 0.054, -0.109]], [206, [-0.414, 0.044, -0.080]], [207, [-0.371, 0.034, -0.051]], [208, [-0.327, 0.024, -0.023]], [209, [-0.284, 0.014, 0.006]], [210, [-0.241, 0.004, 0.035]], [211, [-0.198, -0.006, 0.064]]]),    // T03d2: at 204/211 the whole rider reads x0.66-0.72 but the original board there is long
    // (326 px against a 232 px body); scaling the board 1.4 about its centre fixes the board
    // boxes without moving any centre
    boardScale: track([[198, 1], [204, 1.4], [211, 1.4]])
  },
  decor: [
    { t: "tree", p: [-4, -9], s: 1.2 }, { t: "tree", p: [-2, -11], s: 1.1 },
    { t: "tree", p: [1.8, -11], s: 1.2 }, { t: "tree", p: [3.8, -9], s: 1.3 },
    { t: "hill", p: [5, -22], s: 4 }, { t: "hill", p: [-5, -26], s: 3.5 },
  ],
};