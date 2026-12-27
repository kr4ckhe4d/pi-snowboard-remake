import { track, trackLinear } from "../timeline.js";

// S05 120-134: face-on close-up, arms out, board nose at the lower left; the blurred snowman
// passes from right to left behind. The rider leans ~20 degrees.
export default {
  id: "S05",
  cast: ["rider", "snowman"],
  fov: 30,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.015,
  // T37: the sky light casts no shadow here (the brown stain of the
  // jumps was its shadow where the blue is missing); the field and the mounds
  // carry the snow's colour instead
  light: { skyShadow: 0 },
  sky: { top: "#96a3b0" },
  snow: 1.03,
  // T15n: the wide shade wall is OUT - the original has snow where this wall put a dark band
  // (the trial's "S05 trees where the original has snow"; the shade gate read the remake's
  // darkest tenth 52 vs the original's 65 with hard edges 7.5 vs 2.0). The soft blobs of
  // src/shades.js cover what shade the original really has here.
  shade: [],
  cam: {
    pos: track([[120, [0, 0.75, 0]], [134, [0, 0.75, 0]]]),
    look: track([[120, [0, 0.75, -10]], [134, [0, 0.7, -10]]]),
  },
  // T09 session 28 strip: the original snowman crosses right-to-left by f124-126 (the remake's
  // 120/126/134 linear sweep was ~4 frames late behind the rider). No snowman box is gated here.
  // T18f s216: the original's snowman is IN frame at the left through 120-134 (its absence is
  // the f126 colour delta); the sweep now crosses the left of frame instead of off-screen
  // T18f s217: at 4.5 m it read ~1.6x the original's apparent width and sharp against its
  // blurred small one (f126 colour 17.7 vs cap 17). The original's sits ~7.5 m out: half the
  // width, DoF-blurred, centre x ~130 at 124, ~94 at 126, a sliver at the left edge by 128 and
  // gone by 132. x keys re-solved for the new depth (ndc held by x/dist)
  // T18f s217: the original's snowman is ~300 px tall at f126 (hat to foot), the remake's at
  // 7.5 m was 414: scale 0.75 about the base brings it to ~310. The sweep keys are denser so
  // the smoothstep legs stay linear in frame: centre x ~155 at 124, ~92 at 126, off-frame left
  // by 129 (the original's is gone by 128)
  // s358: the model grew x1.33 (PART 1.08), the track divides by it - the render holds
  place: { snowman: track([[120, [0.5, 0, -7.5]], [124, [-0.91, 0, -7.5]], [126, [-0.97, 0, -7.5]], [128, [-1.5, 0, -7.5]], [134, [-2.4, 0, -7.5]]]) },
  scale: { snowman: 0.564 },
  // T44: the gift and the 2026 gate small in the background at 126-132 (the task's table: frame,
  // foot x, foot y, width in px); props of their own - S05 casts neither, and keys.json gives them
  // no box here, so no gate measures them (the `extra` line counts only drawn objects)
  scenery: {
    gift: { w: 0.74, table: [[126, 850, 716, 112], [128, 728, 716, 112], [130, 617, 714, 112], [132, 520, 714, 112]] },
    banner2026: { w: 1.81, table: [[126, 785, 680, 196], [128, 597, 680, 196], [130, 497, 680, 196], [132, 400, 680, 196]] },
  },
  // face-on close-up: the yaw search lands on back-facing local optima; keep it face-on
  fitLock: (ch, f) => (ch === "yaw" ? { 120: -0.1, 126: 0.05, 134: 0.2 }[f] : undefined),
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[120, 0.162], [126, 0.282], [134, 0.115], [135, 0.115]]),
    // T15p: the size of the whole rider - body, head, board and boots together -
    // on top of riderScale/boardScale; straight lines between the keys, 1 where
    // nothing is given (the neck and headScale channels are gone, T15p step 1)
    // T15w s136: f120 x0.80 -> /0.80 (rider gate head size); 126/134 keys untouched
    build: trackLinear([[120, 1.24], [126, 1.56], [134, 1.20]]),
    pos: track([[120, [-0.01, 0.02, -3.51]], [126, [0.00, -0.00, -4.03]], [134, [0.16, 0.04, -3.84]]]),
    yaw: track([[120, -0.1], [126, 0.05], [134, 0.2]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): flat on the snow, top showing, running +34..+42
    // T10c fit values re-signed by +2pi on 120/126 (sheet pass): the board is symmetric, so
    // -4.14/-4.22 are the same rotations as 2.14/2.06; typed raw they made the 126->134 gap a
    // 345 deg spin (the strip showed the board edge-on at 129). Short way is -14 deg.
    boardYaw: track([[120, -1.0364], [121, -1.0446], [122, -1.0514], [123, -1.0586], [124, -1.0678], [125, -1.0804], [126, -1.0979], [127, -1.1205], [128, -1.1467], [129, -1.1757], [130, -1.2067], [131, -1.2388], [132, -1.2712], [133, -1.3029], [134, -1.3332]]),
    boardRoll: track([[120, -0.3525], [121, -0.3007], [122, -0.2386], [123, -0.1765], [124, -0.1248], [125, -0.0936], [126, -0.0933], [127, -0.1156], [128, -0.1445], [129, -0.1785], [130, -0.2161], [131, -0.2557], [132, -0.2958], [133, -0.3349], [134, -0.3715]]),
    boardPitch: track([[120, -0.1032], [121, -0.103], [122, -0.1021], [123, -0.1006], [124, -0.0989], [125, -0.0975], [126, -0.0971], [127, -0.0972], [128, -0.0973], [129, -0.0974], [130, -0.0975], [131, -0.0978], [132, -0.0981], [133, -0.0986], [134, -0.0993]]),
    lean: track([[120, -0.03], [126, -0.07], [134, 0.20]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[120, 0.0029], [126, -0.122], [134, 0.0326]]),
    headTurn: track([[120, 1.2142], [126, 1.1479], [134, 1.2368]]),
    headTilt: track([[120, 0.1811], [126, 0.1341], [134, -0.1197]]),
    // T09: arms spread level to the sides in the face-on close-up (sheet f120-134)
    armL: track([[120, [1.45, 0, 0]], [126, [1.5, 0, 0]], [134, [1.5, -0.1, 0]]]),
    armR: track([[120, [1.45, 0, 0]], [126, [1.5, -0.1, 0]], [134, [1.55, -0.1, 0]]]),
    // T09: the close-up head reads x0.68-0.78 against the measured box (the original head is
    // half the body height); grow it about its own centre like the S04 110-119 read
    // T10c fit (out/fit-t10c-run2.txt): the board stays under the boots at the fitted offsets
    boardOff: track([[120, [-0.11, -0.04, 0.05]], [126, [-0.06, -0.15, -0.01]], [134, [-0.15, -0.02, 0.45]]])
  },
  // T15s2 session 124: the original's background mass slides right (f120 cols 12-17) -> middle
  // (f126 cols 9-14) -> left (f134 cols 1-5) because its camera pans while ours stays put; the
  // forest map in out/check.json asks for each key frame separately, so the row is cut into
  // three windows (main.js zeroes the instance matrices outside d.f). The pop at the window
  // edges (124/125, 130/131) sits between the gated keys, on blurred background trees.
  // T18b: the shot's old decor trees and hills are thrown away - the background group of
  // src/background.js (data in src/background-data.js) hangs them on the camera and turns
  // them as one piece.
};