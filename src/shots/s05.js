import { track } from "../timeline.js";

// S05 120-134: face-on close-up, arms out, board nose at the lower left; the blurred snowman
// passes from right to left behind. The rider leans ~20 degrees.
export default {
  id: "S05",
  cast: ["rider", "snowman"],
  fov: 30,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.015,
  sky: { top: "#96a3b0" },
  snow: 1.03,
  shade: [{ p: [-5.6, 0.1], h: 2.6, w: 18, yaw: -1.044 }],
  cam: {
    pos: track([[120, [0, 0.75, 0]], [134, [0, 0.75, 0]]]),
    look: track([[120, [0, 0.75, -10]], [134, [0, 0.7, -10]]]),
  },
  // T09 session 28 strip: the original snowman crosses right-to-left by f124-126 (the remake's
  // 120/126/134 linear sweep was ~4 frames late behind the rider). No snowman box is gated here.
  place: { snowman: track([[120, [1.6, 0, -4.5]], [124, [-0.9, 0, -4.5]], [128, [-1.9, 0, -4.5]], [134, [-1.9, 0, -4.5]]]) },
  // face-on close-up: the yaw search lands on back-facing local optima; keep it face-on
  fitLock: (ch, f) => (ch === "yaw" ? { 120: -0.1, 126: 0.05, 134: 0.2 }[f] : undefined),
  rider: {
    pos: track([[120, [-0.01, 0.02, -3.51]], [126, [0.00, -0.00, -4.03]], [134, [0.16, 0.04, -3.84]]]),
    yaw: track([[120, -0.1], [126, 0.05], [134, 0.2]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): flat on the snow, top showing, running +34..+42
    // T10c fit values re-signed by +2pi on 120/126 (sheet pass): the board is symmetric, so
    // -4.14/-4.22 are the same rotations as 2.14/2.06; typed raw they made the 126->134 gap a
    // 345 deg spin (the strip showed the board edge-on at 129). Short way is -14 deg.
    boardYaw: track([[120, 5.282], [126, 5.202], [134, 4.952]]),
    boardRoll: track([[120, -0.630], [126, -0.260], [134, -0.390]]),
    boardPitch: track([[120, -0.120], [126, -0.100], [134, -0.100]]),
    lean: track([[120, -0.03], [126, -0.07], [134, 0.20]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[120, 0.0851], [126, -0.0264], [134, 0.0504]]),
    headTurn: track([[120, 0.1491], [126, 0.0622], [134, -0.1526]]),
    headTilt: track([[120, 0.08], [126, 0.08], [134, -0.08]]),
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
    // T09: arms spread level to the sides in the face-on close-up (sheet f120-134)
    armL: track([[120, [1.45, 0, 0]], [126, [1.5, 0, 0]], [134, [1.5, -0.1, 0]]]),
    armR: track([[120, [1.45, 0, 0]], [126, [1.5, -0.1, 0]], [134, [1.55, -0.1, 0]]]),
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // T09: the close-up head reads x0.68-0.78 against the measured box (the original head is
    // half the body height); grow it about its own centre like the S04 110-119 read
    headScale: track([[120, 1.15], [126, 1.25], [134, 1.25]]),
    // T10c fit (out/fit-t10c-run2.txt): the board stays under the boots at the fitted offsets
    boardOff: track([[120, [-0.11, -0.04, 0.05]], [126, [-0.06, -0.15, -0.01]], [134, [-0.15, -0.02, 0.45]]])
  },
  decor: [
    { t: "tree", p: [-2.5, -11], s: 1.4 }, { t: "tree", p: [1, -12], s: 1.5 }, { t: "tree", p: [3, -14], s: 1.2 },
    { t: "hill", p: [5, -26], s: 4.5 },
  ],
};