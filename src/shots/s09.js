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
    // face towards the camera on the sheet at every key (front, front-right at 264): the fitter
    // cannot see facing, so it is locked (fitLock) and typed by eye
    yaw: track([[240, -0.3], [249, -0.1], [258, 0], [264, 0.3], [272, 0.5]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order); 272 is covered and keeps its old yaw/off as
    // the waypoint (the rider is behind the bell there)
    boardOff: track([[240, [-0.078, 0.156, -0.050]], [241, [-0.072, 0.153, -0.019]], [242, [-0.066, 0.149, 0.013]], [243, [-0.061, 0.146, 0.044]], [244, [-0.055, 0.143, 0.075]], [245, [-0.049, 0.139, 0.107]], [246, [-0.043, 0.136, 0.138]], [247, [-0.038, 0.133, 0.169]], [248, [-0.032, 0.129, 0.201]], [249, [-0.026, 0.126, 0.232]], [250, [-0.016, 0.119, 0.159]], [251, [-0.006, 0.113, 0.085]], [252, [0.005, 0.106, 0.012]], [253, [0.015, 0.099, -0.061]], [254, [0.025, 0.093, -0.135]], [255, [0.035, 0.086, -0.208]], [256, [0.046, 0.079, -0.281]], [257, [0.056, 0.073, -0.355]], [258, [0.066, 0.066, -0.428]], [259, [0.044, 0.069, -0.345]], [260, [0.022, 0.071, -0.262]], [261, [0.000, 0.074, -0.179]], [262, [-0.022, 0.077, -0.096]], [263, [-0.044, 0.079, -0.013]], [264, [-0.066, 0.082, 0.070]], [265, [-0.066, 0.082, 0.070]], [266, [-0.066, 0.082, 0.070]], [267, [-0.066, 0.082, 0.070]], [268, [-0.066, 0.082, 0.070]], [269, [-0.066, 0.082, 0.070]], [270, [-0.066, 0.082, 0.070]], [271, [-0.066, 0.082, 0.070]], [272, [-0.066, 0.082, 0.070]]]),
    // T10: the original rider is stubbier and farther than ours at 240-258 (body read x1.34-1.79
    // with the spread arms); a per-key riderScale brings the boxes in, boardOff y follows the
    // 0.521-0.508*rk sole-on-deck relation
    riderScale: track([[240, 0.75], [249, 0.83], [258, 0.88], [264, 0.97], [272, 1]]),
    // T10: the sheet shows the arms out to the sides for balance (240 the near arm raised and
    // bent, the far arm out; 249-258 both horizontal; 264 out with the lean; 272 the far arm out
    // behind the bell), and the board diagonal nose-near at 240, crossing flat after
    armL: track([[240, [1.6, -0.3, 0]], [249, [1.25, 0, 0]], [258, [1.2, 0, 0]], [264, [1.2, 0, 0]], [272, [0.4, 0, 0]]]),
    armR: track([[240, [1.0, 0, 0]], [249, [1.25, 0, 0]], [258, [1.2, 0, 0]], [264, [1.0, 0.15, 0]], [272, [1.1, 0, 0]]]),
    // T10c sheet pass: nose re-sign 264 by -pi (render-preserving); the raw ~pi delta swept the
    // board through the camera-facing stub at 261-262
    // 264 kept at the fit: the -pi re-sign flipped the side gate (264 should show the top)
    boardYaw: track([[240, 0.300], [241, 0.277], [242, 0.254], [243, 0.230], [244, 0.206], [245, 0.182], [246, 0.159], [247, 0.138], [248, 0.118], [249, 0.100], [250, 0.098], [251, 0.101], [252, 0.107], [253, 0.114], [254, 0.121], [255, 0.125], [256, 0.125], [257, 0.119], [258, 0.105], [259, 0.078], [260, 0.040], [261, -0.005], [262, -0.051], [263, -0.093], [264, -0.125], [265, -0.160], [266, -0.190], [267, -0.215], [268, -0.238], [269, -0.259], [270, -0.280], [271, -0.302], [272, -0.325]]),
    boardRoll: track([[240, -0.652], [241, -0.605], [242, -0.557], [243, -0.510], [244, -0.463], [245, -0.415], [246, -0.368], [247, -0.321], [248, -0.273], [249, -0.226], [250, -0.184], [251, -0.141], [252, -0.099], [253, -0.056], [254, -0.014], [255, 0.029], [256, 0.071], [257, 0.114], [258, 0.156], [259, 0.220], [260, 0.285], [261, 0.349], [262, 0.413], [263, 0.478], [264, 0.542], [265, 0.542], [266, 0.542], [267, 0.542], [268, 0.542], [269, 0.542], [270, 0.542], [271, 0.542], [272, 0.542]]),
    boardPitch: track([[240, -0.120], [241, -0.115], [242, -0.110], [243, -0.105], [244, -0.100], [245, -0.094], [246, -0.089], [247, -0.084], [248, -0.079], [249, -0.074], [250, -0.076], [251, -0.078], [252, -0.080], [253, -0.082], [254, -0.084], [255, -0.086], [256, -0.088], [257, -0.090], [258, -0.092], [259, -0.093], [260, -0.095], [261, -0.096], [262, -0.097], [263, -0.099], [264, -0.100], [265, -0.100], [266, -0.100], [267, -0.100], [268, -0.100], [269, -0.100], [270, -0.100], [271, -0.100], [272, -0.100]]),
  },
  // read ONLY by the offline fitters: the yaw is set by eye from the sheet
  fitLock: (ch, f) => (ch === "yaw" ? { 240: -0.3, 249: -0.1, 258: 0, 264: 0.3, 272: 0.5 }[f] : undefined),
  // skyline (T03f): the original's spruces stand 40-60 m out with their bases at the measured
  // horizon (0.30-0.39) and their tops clipped or near the top edge: tall (12-16 m) and slender
  // (sx ~0.4 of the stubby stand-in cone). Two rows; hills peek through the gaps behind them.
  decor: [
    // T12: the bell stands sunk into a low snow heap here, as in the original
    { t: "hill", p: [2.18, -0.33], s: 1.0, sy: 0.47 },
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
