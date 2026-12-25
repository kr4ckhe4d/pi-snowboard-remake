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
    // T15i: re-fit to the reshaped bell (fit-props s09:bell:1, free y): the entry at 264 is a
    // small sliver at the right edge (the original's is far, on a rise), and by 272 it stands
    // sunk in the snow heap here
    bell: track([[240, [2.18, 0.3, -0.33]], [258, [2.4, 0.2, -0.2]], [264, [3.33, 0.0, 2.25]], [272, [2.13, 0.45, 0.45]]]),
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
    pos: track([[240, [-0.82, 0.11, 0.66]], [249, [-0.27, -0.02, 0.68]], [258, [0.86, 0.03, 1.29]], [264, [2.04, 0.02, -0.52]], [272, [2.3, 0, -0.5]]]),
    lean: track([[240, -0.03], [249, 0.09], [258, 0.06], [264, 0.53], [272, 0.3]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[240, 0.1718], [249, 0.0997], [258, 0.0066], [264, 0.0624]]),
    headTurn: track([[240, 0.5431], [249, 0.3211], [258, 0.3191], [264, 0.1509]]),
    headTilt: track([[240, 0], [249, -0.04], [258, -0.02], [264, -0.24]]),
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
    // face towards the camera on the sheet at every key (front, front-right at 264): the fitter
    // cannot see facing, so it is locked (fitLock) and typed by eye
    yaw: track([[240, -0.3], [249, -0.1], [258, 0], [264, 0.3], [272, 0.5]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order); 272 is covered and keeps its old yaw/off as
    // the waypoint (the rider is behind the bell there)
    boardOff: track([[240, [-0.02, 0.03, 0.06]], [241, [-0.019, 0.028, 0.053]], [242, [-0.018, 0.026, 0.047]], [243, [-0.017, 0.023, 0.040]], [244, [-0.016, 0.021, 0.033]], [245, [-0.014, 0.019, 0.027]], [246, [-0.013, 0.017, 0.020]], [247, [-0.012, 0.014, 0.013]], [248, [-0.011, 0.012, 0.007]], [249, [-0.01, 0.01, 0.00]], [250, [0.004, 0.011, 0.050]], [251, [0.019, 0.012, 0.100]], [252, [0.033, 0.013, 0.150]], [253, [0.048, 0.014, 0.200]], [254, [0.062, 0.016, 0.250]], [255, [0.077, 0.017, 0.300]], [256, [0.091, 0.018, 0.350]], [257, [0.106, 0.019, 0.400]], [258, [0.12, 0.02, 0.45]], [259, [0.072, 0.015, 0.450]], [260, [0.023, 0.010, 0.450]], [261, [-0.025, 0.005, 0.450]], [262, [-0.073, 0.000, 0.450]], [263, [-0.122, -0.005, 0.450]], [264, [-0.17, -0.01, 0.45]], [265, [-0.170, -0.010, 0.450]], [266, [-0.170, -0.010, 0.450]], [267, [-0.170, -0.010, 0.450]], [268, [-0.170, -0.010, 0.450]], [269, [-0.170, -0.010, 0.450]], [270, [-0.170, -0.010, 0.450]], [271, [-0.170, -0.010, 0.450]], [272, [-0.170, -0.010, 0.450]]]),
    // T15g1 session 72: the T10 dip came out with the build refit (it read the head high with the
    // old build); with the new build the boxes still miss at 240 (x1.36 with 0.85) and 258-264
    // (x0.63-0.72), and the old ramp shape fits the new proportions (1.36*0.75/0.85=1.20 in,
    // 0.72*0.97/0.85=0.82 in) - the ramp is back on both channels (steady ratio 1)
    riderScale: track([[240, 0.75], [249, 0.83], [258, 0.88], [264, 0.97], [272, 1]]),
    // T10d: boardScale := riderScale so the steady gate's length ratio is 1 (was 1.33)
    boardScale: track([[240, 0.75], [249, 0.83], [258, 0.88], [264, 0.97], [272, 1]]),
    // T15g1 session 72: with the ramp the body/board land but the new build's head box reads
    // x0.72-0.74 at 240-264 (just under the 0.75 limit); a +6-8% head scale about its own
    // centre brings the three heads in without moving the posture (centre fixed)
    headScale: track([[240, 1.06], [249, 1.05], [258, 1.06], [264, 1.08], [272, 1]]),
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
    // T15i: sy 0.25 -> 0.37 - the re-fitted bell stands at y 0.45 at 272 (the heap centre
    // surface then meets its rim instead of leaving a gap under it)
    { t: "hill", p: [2.18, -0.33], s: 1.8, sy: 0.37 },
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
