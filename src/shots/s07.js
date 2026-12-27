import { track, trackLinear } from "../timeline.js";

// S07 170-211: cut in the jump, board nose up ~45 deg against the sky; lands ~184; the stocking
// sweeps in from the left front and stands right; the rider spins, back towards us 195-201,
// facing right by 211.
export default {
  // T15t s199: the original's S07 body shows a clear terminator down the right of the leg -
  // the default sun's +3.5 z lit the whole front; a more side-on azimuth puts the right in shade
  light: { sunPos: [-7, 2.4, 1.8], skyShadow: 0 },
  id: "S07",
  // T79 TAKE AWAY: the landing burst and the spray of S07 are gone - the original's powder
  // here is the picture-space cloud of src/clouds.js (T79 PART 1)
  fx: {},
  cast: ["rider", "stocking"],
  fov: 38,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.015,
  sky: { top: "#687f8f" },
  snow: 1.0,
  cam: {
    pos: track([[170, [0.07, 0.35, -0.34]], [174, [0.07, 0.4, -0.34]], [180, [0.07, 0.5, -0.34]], [186, [0.07, 0.8, -0.34]], [192, [0.07, 0.81, -0.34]], [198, [-0.07, 0.78, 0.34]], [204, [-0.07, 0.76, 0.34]], [211, [-0.07, 0.72, 0.34]]]),
    look: track([[170, [0.07, 1.31, -10.29]], [174, [0.07, 1.43, -10.29]], [180, [0.07, 0.84, -10.33]], [186, [0.07, 0.52, -10.34]], [192, [0.07, 0.26, -10.32]], [198, [-0.07, 0.23, -9.64]], [204, [-0.07, 0.21, -9.64]], [211, [-0.07, 0.17, -9.64]]]),
  },
  // T99: the stocking sweeps in from the left edge at FULL size - no growing: hidden before
  // f183, at f183 it stands outside the picture on the left, and from there it moves. The rows
  // are the task's measured ones (frame: x, z in place; size in scale's units, y stays 0).
  // (The old T86 window grew it from 0 at f184, which left f185 a tiny one low at the edge.)
  place: { stocking: track([[183, [-1.6, 0, -3.5]], [184, [-0.943, 0, -3.955]], [185, [-0.432, 0, -4.528]], [186, [-0.432, 0, -4.528]], [187, [-0.115, 0, -5.121]], [188, [0.002, 0, -5.252]], [189, [0.095, 0, -5.377]], [190, [0.239, 0, -5.555]], [191, [0.239, 0, -5.555]], [192, [0.328, 0, -5.755]], [194, [0.357, 0, -5.907]], [198, [0.319, 0, -5.786]], [200, [0.313, 0, -6.06]], [204, [0.302, 0, -6.357]], [209, [0.25, 0, -6.35]], [211, [0.204, 0, -6.284]]]) },
  scale: { stocking: trackLinear([[170, 0], [182, 0], [183, 1.30], [184, 1.283], [185, 1.216], [186, 1.216], [187, 1.147], [188, 1.109], [189, 1.076], [190, 1.032], [191, 1.032], [192, 0.992], [194, 0.981], [198, 0.957], [200, 0.942], [204, 0.950], [209, 0.930], [211, 0.917]]) },
  // T44: the 2026 gate, the snowman and the gift small in the background at 180-211 (the task's
  // table: frame, foot x, foot y, width in px of 720x1280); all three are PROPS - S07 casts only
  // the rider and the stocking, and keys.json gives them no box here, so no gate measures them
  // T99p item 3: the rows 170-184 (the jump) are the task's measured ones - they take the place
  // of the first row (180) of each table; the rows from 186 on stay
  scenery: {
    banner2026: { w: 1.81, table: [[170, 260, 814, 84], [172, 193, 829, 84], [174, 137, 831, 84], [176, 132, 811, 84], [178, 196, 753, 84], [180, 284, 690, 82], [182, 345, 651, 81], [184, 378, 622, 83], [186, 388, 616, 84], [192, 376, 553, 78], [198, 377, 544, 80], [204, 378, 560, 80], [211, 379, 569, 78]] },
    snowman: { w: 0.80, table: [[170, 10, 827, 54], [172, -20, 837, 54], [174, -22, 836, 54], [176, 12, 827, 54], [178, 100, 771, 54], [180, 222, 712, 50], [182, 318, 678, 47], [184, 358, 651, 47], [186, 396, 626, 45], [192, 397, 548, 45], [198, 399, 540, 42], [204, 399, 547, 41], [211, 397, 558, 40]] },
    gift: { w: 0.68, table: [[170, 336, 819, 50], [172, 283, 837, 50], [174, 244, 839, 50], [176, 253, 818, 49], [178, 328, 761, 48], [180, 426, 697, 44], [182, 490, 660, 44], [184, 525, 633, 43], [186, 538, 615, 45], [192, 529, 552, 39], [198, 527, 542, 38], [204, 526, 554, 39], [211, 525, 566, 40]] },
  },
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[170, -0.045], [174, 0.075], [180, 0.101], [192, 0.093], [198, 0.008], [204, 0.269], [211, 0.133], [212, 0.133]]),
    // T15p: the size of the whole rider - body, head, board and boots together -
    // on top of riderScale/boardScale; straight lines between the keys, 1 where
    // nothing is given (the neck and headScale channels are gone, T15p step 1)
    // T15w s136: f204 x0.85 -> /0.85 (rider gate head size)
    build: trackLinear([[170, 0.75], [174, 0.92], [180, 1], [198, 1], [204, 1.671], [211, 1.23]]),
    // the jump is in FRONT of the camera (the camera looks along -z); the root is the body
    // place from the solver, the board sticks out in front of it according to boardYaw
    pos: track([[170, [0.07, 0.52, -3.83]], [174, [-0.04, 0.70, -4.14]], [177, [-0.2, 0.58, -5.0]], [180, [-0.46, 0.48, -5.61]], [184, [-0.62, 0.34, -6.7]], [188, [-0.72, 0.26, -7.5]], [190, [-0.72, 0.1, -7.8]], [192, [-0.69, 0.15, -6.06]], [198, [-0.56, 0.13, -7.26]], [204, [-0.42, -0.03, -8.22]], [211, [-0.46, 0.03, -6.88]]]),
    // one continuous spin, read off the reference sheet: left profile at 192, back at ~196-198,
    // facing right at 204, right-front at 211. Unwrapped, decreasing throughout (~13 deg/frame
    // 192-204, easing out after). The fitter's raw yaw at 204/211 (0.18/-2.83) was a local
    // optimum: it put the rider face-on and back-left, a 330 deg wobble in 7 frames.
    // T09 session 28: 170-177 are the airborne jump: the original is a LEFT PROFILE with the
    // muzzle to the left and the goggles edge-on (yaw ~-1.5), not the front-on read the old
    // -0.4/0.58 gave; 180 lands three-quarter to the camera-left (muzzle and goggles visible).
    yaw: track([[170, -1.45], [174, -1.5], [177, -1.55], [180, -0.95], [184, -1.35], [188, -1.7], [192, -1.6], [198, -3.2], [204, -4.6], [211, -5.4]]),
    bodyTurn: track([[180, -0.32], [181, -0.22], [197, 0.3], [198, 0.01], [199, -0.28], [200, -0.58], [201, -0.87], [202, -1.16], [203, -0.78], [204, -0.44], [205, -0.34], [206, -0.28], [207, -0.24], [208, -0.22], [209, -0.18], [210, -0.16], [211, -0.12]]),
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
    boardYaw: track([[170, -0.5078], [171, -0.4827], [172, -0.4579], [173, -0.4321], [174, -0.4055], [175, -0.4864], [176, -0.5767], [177, -0.691], [178, -0.9818], [179, -1.3514], [180, -1.5627], [181, -1.4787], [182, -1.4946], [183, -1.3192], [184, -1.1601], [185, -1.0097], [186, -0.852], [187, -0.7175], [188, -0.6376], [189, -0.6104], [190, -0.6023], [191, -0.5938], [192, -0.5669], [193, -0.285], [194, 0.1321], [195, 0.6389], [196, 1.1888], [197, 1.7112], [198, 2.1891], [199, 2.6023], [200, -3.2666], [201, -2.8576], [202, -2.4616], [203, -1.9897], [204, -1.7967], [205, -1.7006], [206, -1.63], [207, -1.5787], [208, -1.5387], [209, -1.503], [210, -1.4644], [211, -1.4139]]),
    boardRoll: track([[170, 0.4579], [171, 0.44], [172, 0.4211], [173, 0.4033], [174, 0.3845], [175, 0.4207], [176, 0.4575], [177, 0.4953], [178, 0.5316], [179, -0.2658], [180, -0.3364], [181, -0.3826], [182, 0.5114], [183, 0.4709], [184, 0.4314], [185, 0.3907], [186, 0.3511], [187, 0.3105], [188, 0.2708], [189, 0.2301], [190, 0.1904], [191, 0.1506], [192, 0.1098], [193, -0.0488], [194, -0.2064], [195, -0.365], [196, -0.5236], [197, -0.4728], [198, -0.5097], [199, -0.5538], [200, -0.5968], [201, -0.6408], [202, -0.6849], [203, -1.1256], [204, -0.1809], [205, -0.2399], [206, -0.2989], [207, -0.3579], [208, -0.4158], [209, -0.4746], [210, -0.5333], [211, -0.592]]),
    boardPitch: track([[170, 0.4216], [171, 0.4197], [172, 0.4175], [173, 0.415], [174, 0.4122], [175, 0.3203], [176, 0.2247], [177, 0.125], [178, 0.0206], [179, -0.0779], [180, -0.1787], [181, -0.1763], [182, -0.1824], [183, -0.1719], [184, -0.1618], [185, -0.153], [186, -0.1436], [187, -0.1344], [188, -0.1266], [189, -0.118], [190, -0.1097], [191, -0.1026], [192, -0.0947], [193, -0.0918], [194, -0.0921], [195, -0.0937], [196, -0.098], [197, -0.0932], [198, -0.0917], [199, -0.0949], [200, -0.097], [201, -0.0999], [202, -0.1028], [203, -0.182], [204, -0.078], [205, -0.0821], [206, -0.0865], [207, -0.0913], [208, -0.0965], [209, -0.1022], [210, -0.1086], [211, -0.1156]]),
    // T15g1 session 73: the old single key clamped 165-203 at 0.6 - the jump beats 170-198 are
    // extended in the original (head 1.28-1.61 above the board); only the 204 landing folds
    crouch: track([[165, 0.1], [186, 0.15], [204, 0.6]]),
    lean: track([[170, -0.20], [174, -0.27], [177, 0.2], [180, -0.42], [184, 0.1], [188, -0.3], [192, 0.23], [198, 0.13], [204, -0.06], [211, -0.02]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[170, -0.2062], [174, -0.4585], [180, -0.0911], [192, 0.0211], [198, 0.0211], [204, -0.3458], [211, -0.1291]]),
    headTurn: track([[170, 1.2801], [174, 1.275], [180, 2.4322], [192, 0.5312], [198, -0.8416], [204, 1.6478], [211, 1.8238]]),
    headTilt: track([[170, 0.2143], [174, 0.286], [180, -0.247], [192, -0.247], [198, -0.247], [204, -0.247], [211, 0.1942]]),
    // T09: in the air the arms tuck; at 174 one hand reaches the board; at the landing both
    // open; through the spin they stay open for balance
    armL: track([[170, [0.35, -0.8, 0]], [174, [0.35, -0.6, 0]], [177, [0.7, -0.2, 0]], [180, [0.6, -0.8, 0]], [184, [0.9, 0, 0]], [188, [0.9, 0, 0]], [192, [1.1, -0.3, 0]], [198, [0.7, 0.1, 0]], [204, [1.2, -0.2, 0]], [211, [1.3, -0.2, 0]]]),
    armR: track([[170, [0.35, -0.8, 0]], [174, [0.45, -0.9, 0]], [177, [0.7, -0.2, 0]], [180, [0.6, -0.8, 0]], [184, [0.9, 0, 0]], [188, [0.9, 0, 0]], [192, [1.1, -0.3, 0]], [198, [0.7, 0.1, 0]], [204, [1.2, -0.2, 0]], [211, [1.3, -0.2, 0]]]),
    // T09 session 29: the reference head is upright in the air (0.8 rad of roll made the remake
    // head read as a tilted ball); the tilt only re-appears through the spin
    // boardOff is local to the rider: from 184 on it is pre-rotated by the yaw change so the
    // WORLD pivot of the board stays where the fitter matched it (old Ry(yaw) * old bo)
    // T09 session 28 strip, second pass: the old offsets (matched to the wrong front-on board
    // box) put the board behind-right of the rider in profile; centre it under the boots at
    // 170-177 where the original carries it.
    // T09 session 29: boardOff = boot soles minus the rotated deck offset (probed), so the boots
    // sit ON the deck with the board at the new orientation
    // T10c fit (out/fit-t10c-run2.txt); 184/188 keep their old offsets (no board box there)
    boardOff: track([[170, [-0.18, 0.07, -0.04]], [171, [-0.165, 0.070, -0.037]], [172, [-0.150, 0.070, -0.035]], [173, [-0.135, 0.070, -0.033]], [174, [-0.12, 0.07, -0.03]], [175, [-0.025, 0.033, -0.040]], [176, [0.070, -0.003, -0.050]], [177, [0.165, -0.040, -0.060]], [178, [0.260, -0.077, -0.070]], [179, [0.355, -0.113, -0.080]], [180, [0.45, -0.15, -0.09]], [181, [0.412, -0.135, -0.103]], [182, [0.373, -0.120, -0.117]], [183, [0.335, -0.105, -0.130]], [184, [0.297, -0.090, -0.143]], [185, [0.258, -0.075, -0.157]], [186, [0.220, -0.060, -0.170]], [187, [0.182, -0.045, -0.183]], [188, [0.143, -0.030, -0.197]], [189, [0.105, -0.015, -0.210]], [190, [0.067, 0.000, -0.223]], [191, [0.028, 0.015, -0.237]], [192, [-0.01, 0.03, -0.25]], [193, [0.015, 0.032, -0.278]], [194, [0.040, 0.033, -0.307]], [195, [0.065, 0.035, -0.335]], [196, [0.090, 0.037, -0.363]], [197, [0.115, 0.038, -0.392]], [198, [0.14, 0.04, -0.42]], [199, [0.072, 0.038, -0.372]], [200, [0.003, 0.037, -0.323]], [201, [-0.065, 0.035, -0.275]], [202, [-0.133, 0.033, -0.227]], [203, [-0.202, 0.032, -0.178]], [204, [-0.27, 0.03, -0.13]], [205, [-0.250, 0.017, -0.111]], [206, [-0.230, 0.004, -0.093]], [207, [-0.210, -0.009, -0.074]], [208, [-0.190, -0.021, -0.056]], [209, [-0.170, -0.034, -0.037]], [210, [-0.150, -0.047, -0.019]], [211, [-0.13, -0.06, 0.00]]]),    // T03d2: at 204/211 the whole rider reads x0.66-0.72 but the original board there is long
  },
  // T18b: the shot's old decor trees and hills are thrown away - the background group of
  // src/background.js (data in src/background-data.js) hangs them on the camera and turns
  // them as one piece.
};