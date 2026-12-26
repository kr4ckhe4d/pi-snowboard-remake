import { track, trackLinear } from "../timeline.js";

// S09 240-272: wide and high, following the rider to the right; the rider passes in front of the
// stocking, the row of things (2026 banner, gift, snowman, bauble) lies behind, the bell comes in
// at the right (264) and the rider goes behind it (270-272). Camera height/distance solved from
// the stocking box at 240 (h 1.34, D 12.6) and the bell box at 272 (h 2.07, D 11.1); the keys
// between are interpolated. World frame: the stocking at the origin, the bell right of it.
export default {
  id: "S09",
  cast: ["rider", "stocking", "bell", "gift", "snowman", "bauble", "banner2026"],
  // T15z-a: the track he has left - one smooth world curve through the places he passed (the
  // unprojected track places of keys f258/f264), a wide curve from the things down to him.
  // dips() needs a screen-horizontal band at each gate: the 258 row and the 264 point force
  // contradictory orientations in one curve (scripts/t15za-fit.py), so the 264 place gets its
  // own short dash that cross-fades in under the main curve's left end
  fx: {
    groove: {
      abs: [
        {
          f0: 240, f1: 272, w: 0.8, op: 0.8,
          p: [[-2.352, -7.409], [-1.563, -3.911], [0.142, -4.347], [3.333, -4.678], [6.032, -6.634], [8.774, -7.847]],
        },
        {
          f0: 262, f1: 268, xf: 2, w: 0.8, op: 0.8,
          p: [[-3.542, -10.501], [-2.538, -9.119], [-0.328, -9.035]],
        },
      ],
    },
  },
  fov: 40,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.06,
  sky: { top: "#708693" },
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
    // T15u: the bell STANDS ON THE FLAT SNOW (rim y 0), seated by solving each key's snow point
    // so the rim keeps the screen place the old raised track had (scripts/probe-t15u-bell.mjs);
    // the mod.scale bell track keeps the screen size (s' = D'/D). The old white dome under it is
    // gone - the original has flat snow there.
    bell: track([[240, [2.4, 0, -1.6]], [258, [2.49, 0, -0.89]], [264, [3.38, 0, 2.02]], [272, [2.15, 0, -0.04]]]),
    // T15z-b2: the passed row at its `far` boxes (scripts/t15zb-place.py, per-box solves):
    // each far frame gets its own place+scale; the row follows its moving far boxes because my
    // camera does not pan like the original's. The scale windows below hide them elsewhere.
    // T15z-b2 s194: re-solved IN FRONT of the decor tree wall (the s193 solves knew nothing of
    // the trees and hid 44 of the 62 far boxes behind it: scripts/t15zb-occl.js + t15zb-place2.py)
    snowman: track([[258, [-1.0, 0, -7.0]]]),
    banner2026: track([[258, [1.0, 0, -13.0]]]),
    gift: track([[258, [3.0, 0, -16.0]]]),
    bauble: track([[258, [5.0, 0, -9.0]], [264, [-1.0, 0, -7.0]]]),
  },
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[240, 0.213], [249, 0.113], [258, 0.106], [264, 0.134], [273, 0.134]]),
    // T15p: the size of the whole rider - body, head, board and boots together -
    // on top of riderScale/boardScale; straight lines between the keys, 1 where
    // nothing is given (the neck and headScale channels are gone, T15p step 1)
    build: trackLinear([[240, 1.24], [249, 1.09], [258, 1.16], [264, 1.21]]),
    // ground points from the board box bottom rays x the camera height of each key
    // T10b session 38: recenter pass (fit-t02 --recenter, all boxes measured at 240-264);
    // 272 is covered (rider behind the bell) and untouched
    pos: track([[240, [-0.82, 0.11, 0.66]], [249, [-0.27, -0.02, 0.68]], [258, [0.86, 0.03, 1.29]], [264, [2.04, 0.02, -0.52]], [272, [2.3, 0, -0.5]]]),
    lean: track([[240, -0.03], [249, 0.09], [258, 0.06], [264, 0.53], [272, 0.3]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[240, 0.1948], [249, 0.0829], [258, 0.0977], [264, 0.1768]]),
    headTurn: track([[240, 1.1002], [249, 0.7645], [258, 0.7528], [264, 0.7424]]),
    headTilt: track([[240, 0.019], [249, -0.1201], [258, -0.1851], [264, -0.2]]),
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
    // T10: the sheet shows the arms out to the sides for balance (240 the near arm raised and
    // bent, the far arm out; 249-258 both horizontal; 264 out with the lean; 272 the far arm out
    // behind the bell), and the board diagonal nose-near at 240, crossing flat after
    armL: track([[240, [1.6, -0.3, 0]], [249, [1.25, 0, 0]], [258, [1.2, 0, 0]], [264, [1.2, 0, 0]], [272, [0.4, 0, 0]]]),
    armR: track([[240, [1.0, 0, 0]], [249, [1.25, 0, 0]], [258, [1.2, 0, 0]], [264, [1.0, 0.15, 0]], [272, [1.1, 0, 0]]]),
    // T10c sheet pass: nose re-sign 264 by -pi (render-preserving); the raw ~pi delta swept the
    // board through the camera-facing stub at 261-262
    // 264 kept at the fit: the -pi re-sign flipped the side gate (264 should show the top)
    boardYaw: track([[240, -0.4986], [241, -0.4844], [242, -0.4705], [243, -0.458], [244, -0.446], [245, -0.4344], [246, -0.4223], [247, -0.4083], [248, -0.394], [249, -0.3781], [250, -0.392], [251, -0.4004], [252, -0.406], [253, -0.4093], [254, -0.4135], [255, -0.4195], [256, -0.4296], [257, -0.4469], [258, -0.4725], [259, -0.5011], [260, -0.5409], [261, -0.5879], [262, -0.6361], [263, -0.6805], [264, -0.7162], [265, -0.7451], [266, -0.7683], [267, -0.7887], [268, -0.8064], [269, -0.8223], [270, -0.8383], [271, -0.8544], [272, -0.8737]]),
    boardRoll: track([[240, -0.6], [241, -0.6004], [242, -0.5998], [243, -0.6002], [244, -0.5996], [245, -0.6001], [246, -0.5996], [247, -0.6001], [248, -0.5996], [249, -0.6002], [250, -0.5052], [251, -0.4103], [252, -0.3152], [253, -0.2202], [254, -0.1242], [255, -0.0292], [256, 0.0658], [257, 0.1608], [258, 0.2558], [259, 0.3051], [260, 0.3534], [261, 0.4027], [262, 0.452], [263, 0.5003], [264, 0.5496], [265, 0.4995], [266, 0.4493], [267, 0.3992], [268, 0.349], [269, 0.2988], [270, 0.2486], [271, 0.1984], [272, 0.1482]]),
    boardPitch: track([[240, -0.1156], [241, -0.1152], [242, -0.1145], [243, -0.1143], [244, -0.1127], [245, -0.1108], [246, -0.1084], [247, -0.1068], [248, -0.1038], [249, -0.1005], [250, -0.0968], [251, -0.0931], [252, -0.0915], [253, -0.0906], [254, -0.0894], [255, -0.09], [256, -0.0912], [257, -0.0921], [258, -0.0948], [259, -0.0961], [260, -0.0977], [261, -0.0996], [262, -0.1019], [263, -0.1044], [264, -0.1074], [265, -0.1043], [266, -0.1017], [267, -0.0994], [268, -0.0974], [269, -0.0958], [270, -0.0945], [271, -0.0934], [272, -0.0926]]),
  },
  // T15u: per-key bell scale = distance ratio of the seated solve (screen size stays as fitted)
  // T15z-b: the passed things are shown ONLY where keys.json shows them (258 far row, 264/272
  // bell+bauble); scale them to 0 elsewhere so the around-rider cluster leaves the picture
  // (stay skips things, so these windows are safe). bell keeps its fitted size at 264/272.
  scale: {
    // T15z-b2: the row visible only around its far frames (258, and the bauble also 264);
    // snowman scale is over its BASE_SCALE 1.3 (the solver's s was on the unit box)
    snowman: trackLinear([[240, 0], [256, 0], [258, 0.769], [260, 0], [272, 0]]),
    bell: trackLinear([[240, 0], [260, 0], [262, 1.05], [264, 1.027], [272, 1.051]]),
    stocking: trackLinear([[240, 1], [250, 1], [252, 0], [272, 0]]),
    banner2026: trackLinear([[240, 0], [256, 0], [258, 1.3], [260, 0], [272, 0]]),
    bauble: trackLinear([[240, 0], [256, 0], [258, 1.5], [264, 1.1], [266, 0], [272, 0]]),
    gift: trackLinear([[240, 0], [256, 0], [258, 1.1], [260, 0], [272, 0]]),
  },
  // read ONLY by the offline fitters: the yaw is set by eye from the sheet
  fitLock: (ch, f) => (ch === "yaw" ? { 240: -0.3, 249: -0.1, 258: 0, 264: 0.3, 272: 0.5 }[f] : undefined),
  // skyline (T03f): the original's spruces stand 40-60 m out with their bases at the measured
  // horizon (0.30-0.39) and their tops clipped or near the top edge: tall (12-16 m) and slender
  // (sx ~0.4 of the stubby stand-in cone). Two rows; hills peek through the gaps behind them.
  decor: [
    // T15f/T15u: the old s 1.8 heap (top 0.47) stood IN FRONT of the rider's sight line at
    // 262-272 and hid the board (seen); the small windowed rise that replaced it read as a white
    // dome under the bell. T15u seats the bell on the flat snow instead (see place.bell).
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
    // T15n2 s162: baseline wall (trees gate dark% 16.0 vs 11.6 need). The seven sky/snow calm
    // spots at 240-272 still stand on it - UNRESOLVED: removing or sinking the covering trees
    // loses too much dark (6 removed: 6.3; sunk -2.6: 4.3). Next session: shift those trees
    // SIDEWAYS out of the calm pixels, or f-window them per frame, keeping full height.
    // T18a s209: sx raised ~+40% - the original's S09 trees are lush (W/H ~0.55-0.6, trees.jpg
    // 471/240) while sx 0.7-0.9 read as slender pickets with a dominant spire; the stage spruce
    // gate measures sx 1 only, so row width is free to grow. Dark fir area grows with it (trees
    // gate margin was 17.4 vs 11.1).
    { t: "tree", p: [-4.0, -8], s: 3.6, sx: 1.25, y: -0.6, nosh: true }, { t: "tree", p: [-2.6, -11], s: 3.8, sx: 1.25, y: -0.6, nosh: true },
    // T18a s210: the three centre-left trees moved LEFT (-1.2->-2.3, 0.4->-2.0, and the row-B
    // 0.6->2.6 moved right): at f264-272 the original's centre-left is open snow (the hill of
    // T18b will stand there) while its left edge keeps one tree cluster; the shift keeps them
    // on the original's left trees at f240-258 (forest k was 0.75, the f264/272 frames 0.64/0.59)
    { t: "tree", p: [-2.3, -14], s: 3.6, sx: 1.23, y: -0.6, nosh: true }, { t: "tree", p: [-2.0, -17], s: 3.5, sx: 1.2, y: -0.6, nosh: true },
    { t: "tree", p: [2.0, -20], s: 3.8, sx: 1.18, y: -0.6, nosh: true }, { t: "tree", p: [3.8, -23], s: 4.0, sx: 1.12, y: -0.6, nosh: true },
    { t: "tree", p: [5.6, -26], s: 4.2, sx: 1.06, y: -0.6, nosh: true }, { t: "tree", p: [7.6, -29.5], s: 4.3, sx: 1.0, y: -0.6, nosh: true },
    { t: "tree", p: [9.4, -33], s: 4.3, sx: 1.0, y: -0.6, nosh: true },
    // T18a s209: three of the seven interleaved trees removed - the two rows 2-3 m apart read as
    // a continuous picket wall with no sky gaps; the original f240-272 shows individual crowns
    // with sky between them. The right-hand row stays (the skyline's f272 right edge needs it).
    // trees-gate margin was 17.5 vs 11.1 need.
    { t: "tree", p: [-2.8, -17], s: 3.2, sx: 1.23, y: -0.7, nosh: true }, { t: "tree", p: [2.6, -23], s: 3.3, sx: 1.18, y: -0.7, nosh: true },
    { t: "tree", p: [4.4, -29], s: 3.7, sx: 1.06, y: -0.7, nosh: true },
    { t: "tree", p: [8.4, -35], s: 3.8, sx: 1.0, y: -0.7, nosh: true },
    { t: "hill", p: [-8, -70], s: 18 }, { t: "hill", p: [6, -80], s: 22 }, { t: "hill", p: [-1, -95], s: 26 },
    { t: "hill", p: [12, -65], s: 14 },
  ],
};
