import { track } from "../timeline.js";

// S09 240-272: wide and high, following the rider to the right; the rider passes in front of the
// stocking, the row of things (2026 banner, gift, snowman, bauble) lies behind, the bell comes in
// at the right (264) and the rider goes behind it (270-272). Camera height/distance solved from
// the stocking box at 240 (h 1.34, D 12.6) and the bell box at 272 (h 2.07, D 11.1); the keys
// between are interpolated. World frame: the stocking at the origin, the bell right of it.
export default {
  id: "S09",
  cast: ["rider", "stocking", "bell", "gift", "snowman", "bauble", "banner2026"],
  fov: 40,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.06,
  sky: { top: "#6c8593" },
  // T05 session 21: sunlit foreground read (221,213,214) vs the original's (199,194,203) at
  // f258 (keys snowLit #d6d0d4): a weaker sun and a touch less albedo bring it down
  snow: 0.88,
  light: { sunInt: 5.1 },
  shade: [
    { p: [-11, 14], h: 3, w: 16, yaw: -1.044 },
    { p: [-10, 8], h: 3, w: 16, yaw: -1.044 },
    { p: [-9, 0], h: 3, w: 14, yaw: -1.044 },
  ],
  cam: {
    pos: track([
      [240, [-0.04, 1.34, 12.58]], [249, [0.4, 1.5, 11.9]], [258, [0.98, 1.76, 11.2]],
      [264, [1.4, 1.92, 10.7]], [272, [1.74, 2.07, 10.16]],
    ]),
    look: track([
      [240, [-0.04, 0.54, 2.61]], [249, [0.4, 0.42, 1.96]], [258, [0.98, 0.32, 1.31]],
      [264, [1.4, 0.48, 0.81]], [272, [1.74, 0.83, 0.24]],
    ]),
  },
  place: {
    stocking: track([[240, [0, 0, 0]], [272, [0, 0, 0]]]),
    bell: track([[240, [2.18, 0.3, -0.33]], [272, [2.18, 0.3, -0.33]]]),
    // the row behind, unprojected from the 258 sheet (screen 0.10/0.49/0.64/0.94 of the width at
    // depths 14/16/15/13 m): snowman left, then banner, gift, bauble left to right (not measured)
    snowman: track([[240, [-1.31, 0, -2.8]], [272, [-1.31, 0, -2.8]]]),
    banner2026: track([[240, [0.92, 0, -4.8]], [272, [0.92, 0, -4.8]]]),
    gift: track([[240, [1.84, 0, -3.8]], [272, [1.84, 0, -3.8]]]),
    bauble: track([[240, [3.32, 0, -1.8]], [272, [3.32, 0, -1.8]]]),
  },
  rider: {
    // ground points from the board box bottom rays x the camera height of each key
    // T10b session 38: recenter pass (fit-t02 --recenter, all boxes measured at 240-264);
    // 272 is covered (rider behind the bell) and untouched
    pos: track([
      [240, [-0.81, -0.09, 0.59]], [249, [-0.17, -0.1, 1.11]], [258, [0.94, -0.09, 2.23]],
      [264, [2.09, -0.07, 0.04]], [272, [2.3, 0, -0.5]],
    ]),
    lean: track([[240, 0], [249, 0.22], [258, 0.2], [264, 0.58], [272, 0.3]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[240, 0.1916], [249, 0.1364], [258, 0.0711], [264, 0.0544]]),
    headTurn: track([[240, 0.549], [249, 0.3099], [258, 0.3285], [264, 0.107]]),
    headTilt: track([[240, 0.02], [249, -0.16], [258, -0.14], [264, -0.3]]),
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face towards the camera on the sheet at every key (front, front-right at 264): the fitter
    // cannot see facing, so it is locked (fitLock) and typed by eye
    yaw: track([[240, -0.3], [249, -0.1], [258, 0], [264, 0.3], [272, 0.5]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order); 272 is covered and keeps its old yaw/off as
    // the waypoint (the rider is behind the bell there)
    boardOff: track([[240, [-0.078, 0.156, -0.050]], [241, [-0.073, 0.153, -0.021]], [242, [-0.068, 0.149, 0.007]], [243, [-0.063, 0.146, 0.036]], [244, [-0.058, 0.143, 0.065]], [245, [-0.052, 0.139, 0.093]], [246, [-0.047, 0.136, 0.122]], [247, [-0.042, 0.133, 0.151]], [248, [-0.037, 0.129, 0.179]], [249, [-0.032, 0.126, 0.208]], [250, [-0.022, 0.121, 0.145]], [251, [-0.012, 0.115, 0.082]], [252, [-0.001, 0.110, 0.019]], [253, [0.009, 0.105, -0.044]], [254, [0.019, 0.099, -0.108]], [255, [0.029, 0.094, -0.171]], [256, [0.040, 0.089, -0.234]], [257, [0.050, 0.083, -0.297]], [258, [0.060, 0.078, -0.360]], [259, [0.027, 0.078, -0.263]], [260, [-0.007, 0.077, -0.167]], [261, [-0.040, 0.077, -0.070]], [262, [-0.073, 0.077, 0.027]], [263, [-0.107, 0.076, 0.123]], [264, [-0.140, 0.076, 0.220]], [265, [-0.140, 0.076, 0.220]], [266, [-0.140, 0.076, 0.220]], [267, [-0.140, 0.076, 0.220]], [268, [-0.140, 0.076, 0.220]], [269, [-0.140, 0.076, 0.220]], [270, [-0.140, 0.076, 0.220]], [271, [-0.140, 0.076, 0.220]], [272, [-0.140, 0.076, 0.220]]]),
    // T10: the original rider is stubbier and farther than ours at 240-258 (body read x1.34-1.79
    // with the spread arms); a per-key riderScale brings the boxes in, boardOff y follows the
    // 0.521-0.508*rk sole-on-deck relation
    riderScale: track([[240, 0.75], [249, 0.83], [258, 0.88], [264, 0.97], [272, 1]]),
    // T10d: boardScale := riderScale so the steady gate's length ratio is 1 (was 1.33)
    boardScale: track([[240, 0.75], [249, 0.83], [258, 0.88], [264, 0.97], [272, 1]]),
    // T10: the sheet shows the arms out to the sides for balance (240 the near arm raised and
    // bent, the far arm out; 249-258 both horizontal; 264 out with the lean; 272 the far arm out
    // behind the bell), and the board diagonal nose-near at 240, crossing flat after
    armL: track([[240, [1.6, -0.3, 0]], [249, [1.25, 0, 0]], [258, [1.2, 0, 0]], [264, [1.2, 0, 0]], [272, [0.4, 0, 0]]]),
    armR: track([[240, [1.0, 0, 0]], [249, [1.25, 0, 0]], [258, [1.2, 0, 0]], [264, [1.0, 0.15, 0]], [272, [1.1, 0, 0]]]),
    // T10c sheet pass: nose re-sign 264 by -pi (render-preserving); the raw ~pi delta swept the
    // board through the camera-facing stub at 261-262
    // 264 kept at the fit: the -pi re-sign flipped the side gate (264 should show the top)
    boardYaw: track([[240, -0.491], [241, -0.483], [242, -0.475], [243, -0.468], [244, -0.461], [245, -0.454], [246, -0.446], [247, -0.436], [248, -0.425], [249, -0.412], [250, -0.419], [251, -0.421], [252, -0.421], [253, -0.419], [254, -0.418], [255, -0.419], [256, -0.424], [257, -0.436], [258, -0.456], [259, -0.480], [260, -0.515], [261, -0.557], [262, -0.600], [263, -0.639], [264, -0.669], [265, -0.704], [266, -0.733], [267, -0.759], [268, -0.782], [269, -0.803], [270, -0.824], [271, -0.845], [272, -0.869]]),
    boardRoll: track([[240, -0.652], [241, -0.610], [242, -0.567], [243, -0.525], [244, -0.482], [245, -0.440], [246, -0.397], [247, -0.355], [248, -0.312], [249, -0.270], [250, -0.231], [251, -0.192], [252, -0.153], [253, -0.114], [254, -0.074], [255, -0.035], [256, 0.004], [257, 0.043], [258, 0.082], [259, 0.085], [260, 0.087], [261, 0.090], [262, 0.093], [263, 0.095], [264, 0.098], [265, 0.098], [266, 0.098], [267, 0.098], [268, 0.098], [269, 0.098], [270, 0.098], [271, 0.098], [272, 0.098]]),
    boardPitch: track([[240, -0.120], [241, -0.116], [242, -0.112], [243, -0.109], [244, -0.105], [245, -0.101], [246, -0.097], [247, -0.094], [248, -0.090], [249, -0.086], [250, -0.087], [251, -0.087], [252, -0.088], [253, -0.089], [254, -0.089], [255, -0.090], [256, -0.091], [257, -0.091], [258, -0.092], [259, -0.092], [260, -0.092], [261, -0.092], [262, -0.092], [263, -0.092], [264, -0.092], [265, -0.092], [266, -0.092], [267, -0.092], [268, -0.092], [269, -0.092], [270, -0.092], [271, -0.092], [272, -0.092]]),
  },
  // read ONLY by the offline fitters: the yaw is set by eye from the sheet
  fitLock: (ch, f) => (ch === "yaw" ? { 240: -0.3, 249: -0.1, 258: 0, 264: 0.3, 272: 0.5 }[f] : undefined),
  // skyline (T03f): the original's spruces stand 40-60 m out with their bases at the measured
  // horizon (0.30-0.39) and their tops clipped or near the top edge: tall (12-16 m) and slender
  // (sx ~0.4 of the stubby stand-in cone). Two rows; hills peek through the gaps behind them.
  decor: [
    // T12: the bell stands sunk into a low snow heap here, as in the original
    { t: "hill", p: [2.18, -0.33], s: 1.8, sy: 0.25 },
    { t: "bank", p: [0, -46], w: 80, d: 12, top: 1.9 },
    // T06: the original row runs diagonally - near and bushy at the left (f240: trees ~0.55 of
    // the picture height at ~25 m), far and slender at the right (f272: spires at ~55 m) with the
    // hills peeking through the right half; a constant-z row never matches both frames
    // T06 session 23: measured from f240 - the near-left crown is ~560 px tall with its base
    // ~120 px BELOW the horizon, so the row stands ~20 m out (not 40-60) and runs diagonally
    // from (x -4, z -8) near-left to (x 9, z -34) far-right; s 3.4-4.8, sx 0.55-0.45. A second
    // row interleaved 6 m behind fills the gaps. nosh: the tuned shade walls own the snow bands
    // T06 session 24: the sheet shows the original crowns at width/height ~0.5-0.6 (a lush
    // OVERLAPPING wall); sx 0.44-0.56 gives 0.27-0.35 and read as a picket fence of slender
    // spires. sx raised to 0.9 near / 0.7 far so the crowns touch; left cluster a touch bigger
    { t: "tree", p: [-4.0, -8], s: 3.6, sx: 0.9, y: -0.6, nosh: true }, { t: "tree", p: [-2.6, -11], s: 3.8, sx: 0.9, y: -0.6, nosh: true },
    { t: "tree", p: [-1.2, -14], s: 3.6, sx: 0.88, y: -0.6, nosh: true }, { t: "tree", p: [0.4, -17], s: 3.5, sx: 0.86, y: -0.6, nosh: true },
    { t: "tree", p: [2.0, -20], s: 3.8, sx: 0.84, y: -0.6, nosh: true }, { t: "tree", p: [3.8, -23], s: 4.0, sx: 0.8, y: -0.6, nosh: true },
    { t: "tree", p: [5.6, -26], s: 4.2, sx: 0.76, y: -0.6, nosh: true }, { t: "tree", p: [7.6, -29.5], s: 4.3, sx: 0.72, y: -0.6, nosh: true },
    { t: "tree", p: [9.4, -33], s: 4.3, sx: 0.7, y: -0.6, nosh: true },
    { t: "tree", p: [-2.8, -17], s: 3.2, sx: 0.88, y: -0.7, nosh: true }, { t: "tree", p: [-1.2, -20], s: 3.4, sx: 0.86, y: -0.7, nosh: true },
    { t: "tree", p: [0.6, -23], s: 3.3, sx: 0.84, y: -0.7, nosh: true }, { t: "tree", p: [2.4, -26], s: 3.5, sx: 0.8, y: -0.7, nosh: true },
    { t: "tree", p: [4.4, -29], s: 3.7, sx: 0.76, y: -0.7, nosh: true }, { t: "tree", p: [6.4, -32], s: 3.8, sx: 0.72, y: -0.7, nosh: true },
    { t: "tree", p: [8.4, -35], s: 3.8, sx: 0.7, y: -0.7, nosh: true },
    { t: "hill", p: [-8, -70], s: 18 }, { t: "hill", p: [6, -80], s: 22 }, { t: "hill", p: [-1, -95], s: 26 },
    { t: "hill", p: [12, -65], s: 14 },
  ],
};
