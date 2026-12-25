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
    boardYaw: track([[170, 5.81], [174, 5.94], [177, 4.1], [180, 3.68], [192, 2.71], [198, 1.62], [204, 0.6], [211, 1.41]]),
    boardRoll: track([[170, 0.56], [174, 0.47], [177, 0], [180, -1.08], [192, 0.71], [198, -0.69], [204, -0.73], [211, 0.49]]),
    boardPitch: track([[170, 0.46], [174, 0.38], [177, 0.6], [180, -0.23], [192, 0.13], [198, -0.13], [204, 0.13], [211, 0.03]]),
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
    boardOff: track([[170, [0.5, 0.07, -0.01]], [174, [0.37, 0.07, -0.04]], [177, [-0.016, -0.02, 0.023]], [180, [0.43, -0.06, 0.04]], [184, [0.0, 0.0, -0.29]], [188, [0.18, 0.0, -0.3]], [192, [0.45, -0.01, -0.06]], [198, [0.11, 0.07, -0.41]], [204, [-0.48, 0.09, -0.02]], [211, [-0.2, -0.05, 0.04]]]),    // T03d2: at 204/211 the whole rider reads x0.66-0.72 but the original board there is long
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