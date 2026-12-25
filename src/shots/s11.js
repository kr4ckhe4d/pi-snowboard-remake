import { track } from "../timeline.js";

// T15g1: the baseline auto-focus distances (camera to the old rider head) per key - see focus
const focusDist = track([[361, 7.57], [372, 6.44], [384, 6.07], [392, 5.94]]);

// S11 361-392: lands leaning about 40 degrees; the beanie sweeps in from the right (363-366),
// then stands left with the rider right of it, one arm raised; the camera hardly moves.
// Camera solved from the beanie boxes at 372/384/392 (h 0.86-0.95, D 5.4-6.0), beanie at [-1.1,-0.2].
export default {
  id: "S11",
  // T15: the landing of the S10 spin bursts the snow at 361
  fx: {
    burst: [{ f: 361, n: 120, life: 26, size: 0.32, push: 1.5, lift: 1.7, op: 0.5, seed: 111 }],
    spray: [{ f0: 362, f1: 372, n: 90, life: 22, size: 0.24, push: 1.1, lift: 1.1, op: 0.4, seed: 112 }],
  },
  cast: ["rider", "beanie"],
  fov: 34,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.035,
  // T15g1: autofocus follows the rider's head; the pose refit moved the rider ~1 m back at
  // 384/392, so the beanie sat 1.2 m in front of the focal plane (0.27 m at baseline) and the
  // rib blur deepened the word's local-contrast ring until the labels gate read dark lettering.
  // The track pins the focus to the baseline's auto distances (measured at the old rider head),
  // so the beanie renders as it did when labels passed; the rider sits ~1 m off the plane, a
  // ~1 px blur at this lens.
  focus: tf => focusDist(tf),
  // T05 session 20: #5e708d is the calibrated skyTop of f361 (#6e8cb1) but f366-392 read
  // #7892b3..#839bb6; #677891 renders near the mean (#7c96b4) and lifts the top zone L-5..-8
  sky: { top: "#677891" },
  snow: 0.97,
  cam: {
    pos: track([
      [361, [-0.8, 0.85, 5.2]], [366, [-0.79, 0.86, 5.21]], [372, [-0.78, 0.86, 5.22]],
      [384, [-0.66, 0.94, 5.56]], [392, [-0.62, 0.95, 5.8]],
    ]),
    look: track([
      [361, [-0.8, 0.85, -4.8]], [366, [-0.79, 0.37, -4.78]], [372, [-0.78, 0.3, -4.76]],
      [384, [-0.66, 0.24, -4.42]], [392, [-0.62, 0.25, -4.18]],
    ]),
  },
  place: {
    beanie: track([
      [361, [3, 0, 2]], [363, [1.5, 0, 2.5]], [366, [-0.49, 0, 0.05]], [372, [-1.1, 0, -0.18]],
      [384, [-1.1, 0, -0.21]], [392, [-1.11, 0, -0.27]],
    ]),
  },
  rider: {
    // T10b session 38: recenter pass (fit-t02 --recenter, all boxes measured at 361/372/384/392);
    // 366 is covered and keeps its role as the midpoint waypoint of the new endpoints
    pos: track([[361, [-0.33, 0.51, -1.45]], [366, [-0.29, 0.08, -1.6]], [372, [-0.44, 0.10, -1.33]], [384, [-0.39, 0.01, -2.01]], [392, [-0.38, 0.03, -1.64]]]),
    // T10 session 31: the sheet's lean is ~35 deg at the landing and ~30 from 372 on; the old
    // 0.83/0.8 read as near-horizontal with the legs swinging out
    // T15k: post-unify the lean is only the head's line of sight (the jacket's axis is derived
    // from M->head), and 0.7 at 366 aimed the head sideways past the boots, laying the jacket
    // flat (legs gate q2 90 at 365-369); 0.35 keeps the head above the boots as the original does
    lean: track([[361, 0.48], [366, 0.35], [372, 0.58], [384, 0.51], [392, 0.40]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[361, 0.6502], [372, -0.0053], [384, 0.0285], [392, 0.0445]]),
    headTurn: track([[361, 0.6978], [372, -0.3383], [384, -0.3189], [392, -0.396]]),
    headTilt: track([[361, 0], [372, -0.24], [384, -0.24], [392, -0.18]]),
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
    // face towards the camera from 372 on, front-left at the landing; locked for the fitter
    yaw: track([[361, -0.6], [366, -0.3], [372, 0.1], [384, 0.1], [392, 0.1]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order); 366 is covered and keeps its old values as
    // the waypoints
    // T10c sheet pass: nose re-sign 384 by -pi (render-preserving); the raw ~pi deltas swept the
    // board through the camera-facing stub at 378-381
    boardYaw: track([[361, 0.84], [366, 0.4], [372, -0.9], [384, -0.91], [392, -0.94]]),
    boardRoll: track([[361, 0.07], [372, 0.04], [384, 0.03], [392, -0.1]]),
    boardPitch: track([[361, 0.13], [366, 0], [372, -0.09], [384, 0.09], [392, -0.08]]),
    // T10 session 31: boardOff y 0.02 = the sole on the deck and the deck on the snow (the old
    // -0.15..0 floated the board 25-30 px above the snow with the boots in the air)
    // T10b session 38: recenter pass (boots ride the board; 366 = midpoint of the new 361/372)
    // T10c fit (out/fit-t10c-run2.txt); 366 keeps its old offset (covered midpoint waypoint)
    boardOff: track([[361, [0.28, -0.15, 0.28]], [366, [0.18, 0.02, 0.2]], [372, [0.08, -0.05, -0.07]], [384, [0.15, -0.06, -0.01]], [392, [0.13, -0.07, -0.03]]]),
    // T03d2 pattern: the S11 board reads x0.78-1.03, a touch small side-on
    boardScale: track([[361, 1.12], [392, 1.12]]),
    // T10 session 31: the head reads x1.05-1.11 at 372-392; scaled about its own centre
    headScale: track([[361, 1], [372, 0.94], [392, 0.94]]),
    // T10: the sheet shows the landing with one arm out and one up, and from 372 on the raised
    // arm beside the beanie (the near arm up, the far arm down towards the hat). Session 31:
    // with lean ~0.6 the body tips the left arm down ~35 deg, so its spread has to open to ~1.6
    // to read out-and-slightly-below-horizontal like the original; the right arm up ~1.75
    armL: track([[361, [1.6, 0, 0]], [366, [0.8, 0, 0]], [372, [0.7, -0.4, 0]], [384, [0.7, -0.4, 0]], [392, [0.7, -0.4, 0]]]),
    armR: track([[361, [1.75, -0.3, 0]], [366, [1.5, -0.2, 0]], [372, [1.9, -0.3, 0]], [384, [1.9, -0.3, 0]], [392, [1.9, -0.3, 0]]]),
  },
  fitLock: (ch, f) => (ch === "yaw" ? { 361: -0.6, 366: -0.3, 372: 0.1, 384: 0.1, 392: 0.1 }[f] : undefined),
  // skyline (T03f): the original's spruces cluster at the right, bases at the horizon (0.385),
  // tops at 0.07-0.25, slender, ~45-60 m out; a few small ones at the left. Two rows.
  decor: [
    { t: "bank", p: [0, -50], w: 80, d: 12, top: 0.6 },
    // session 24: the original S11 row spans the WHOLE width at medium-small size (f361-384);
    // the remake had two thin cones left, a gap centre-left and an oversized blob cluster right.
    // Row shifted left, shrunk ~30%, widened (sx 0.6), left/centre-left trees added;
    // session 24 end: whole row another 2.5 m left (original f392 cluster sits centre-frame)
    { t: "tree", p: [-12.0, -44], s: 2.6, sx: 0.6, y: -0.4 }, { t: "tree", p: [-9.5, -45], s: 2.4, sx: 0.6, y: -0.2 },
    { t: "tree", p: [-7.0, -45], s: 3.0, sx: 0.6, y: -0.5 }, { t: "tree", p: [-5.0, -46.5], s: 2.7, sx: 0.6, y: -0.4 },
    { t: "tree", p: [-2.0, -44.5], s: 3.6, sx: 0.6, y: -0.9 }, { t: "tree", p: [0.0, -46], s: 3.9, sx: 0.6, y: -1.1 },
    { t: "tree", p: [2.0, -44.5], s: 4.1, sx: 0.6, y: -1.2 }, { t: "tree", p: [4.0, -45.5], s: 3.9, sx: 0.6, y: -1.1 },
    { t: "tree", p: [6.0, -44], s: 3.6, sx: 0.6, y: -1.0 },
    { t: "tree", p: [0.5, -52], s: 4.6, sx: 0.6, y: -1.6 }, { t: "tree", p: [3.0, -53.5], s: 5.0, sx: 0.6, y: -1.7 },
    { t: "tree", p: [5.5, -52.5], s: 4.7, sx: 0.6, y: -1.6 }, { t: "tree", p: [8.0, -53.5], s: 4.4, sx: 0.6, y: -1.5 },
    { t: "hill", p: [-6, -70], s: 14 }, { t: "hill", p: [5, -80], s: 18 }, { t: "hill", p: [0, -95], s: 22 },
  ],
};
