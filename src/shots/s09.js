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
  lens: 0.020, // T99f
  sky: { top: "#708693" },
  // T05 session 21: sunlit foreground read (221,213,214) vs the original's (199,194,203) at
  // f258 (keys snowLit #d6d0d4): a weaker sun and a touch less albedo bring it down
  snow: 0.88,
  light: { sunInt: 5.1, skyShadow: 0 },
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
  // T86: the places and heights of the five things are the task's measured rows (frame, x, z,
  // and how high the thing stands above the snow in world units; go straight from row to row).
  // scale = H / thingH per row (the sink block preserves the visible height, so this is exact);
  // every scale window spans the whole shot [240,272] with 0 keys outside its seen window
  // (trackLinear returns 1 outside its key range). The half-frame seen-edges ramp the scale over
  // the frame straddling the edge: 0 at 249 -> full at 250 crosses 249.5 at half.
  place: {
    stocking: track([[240, [0.01, 0, -0.24]], [246, [0.09, 0, -0.39]], [248, [-0.09, 0, -0.47]], [250, [-0.60, 0, -0.95]], [251, [-0.62, 0, -0.98]], [252, [-0.88, 0, -1.27]], [253, [-1.20, 0, -1.52]], [254, [-1.85, 0, -1.69]]]),
    // the bell comes in from the right at the end (not in the picture before f262.5)
    bell: track([[263, [4.10, 0, 1.50]], [264, [3.51, 0, 1.28]], [265, [2.97, 0, 1.07]], [266, [2.94, 0, 0.89]], [267, [2.89, 0, 0.48]], [268, [2.72, 0, 0.14]], [269, [2.52, 0, -0.25]], [270, [2.19, 0, -0.53]], [271, [2.19, 0, -0.76]], [272, [2.21, 0, -1.30]]]),
    // the far snowman (seen f249.5-260.5), the far gift (f253.5-262.5) and the bauble
    // (f255.5-266.5) cross behind the row
    snowman: track([[250, [6.29, 0, -19.76]], [252, [5.35, 0, -18.56]], [254, [3.08, 0, -19.69]], [256, [0.43, 0, -19.18]], [258, [-2.81, 0, -20.04]], [260, [-6.20, 0, -20.90]]]),
    // banner2026's far row is NOT given by the task and stays as it was
    banner2026: track([[258, [1.77, 0, -71.7]]]),
    gift: track([[254, [12.36, 0, -32.52]], [256, [8.27, 0, -34.52]], [258, [3.60, 0, -37.12]], [260, [-4.60, 0, -39.92]], [262, [-13.00, 0, -42.00]]]),
    bauble: track([[256, [8.00, 0, -7.00]], [258, [4.72, 0, -8.70]], [260, [1.63, 0, -10.60]], [262, [0.84, 0, -12.23]], [264, [-1.73, 0, -13.66]], [266, [-4.60, 0, -15.20]]]),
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
  // T86: the scale windows of the task's seen edges; scale = H / thingH per row
  // (snowman 1.2335, bell 0.8432, stocking 0.7852, gift 0.7363, bauble 0.8817)
  scale: {
    snowman: trackLinear([[240, 0], [249, 0], [250, 1.1755], [252, 1.1512], [254, 1.1593], [256, 1.1593], [258, 1.1593], [260, 1.1188], [261, 0], [272, 0]]),
    bell: trackLinear([[240, 0], [262, 0], [263, 1.1385], [264, 1.1741], [265, 1.2334], [266, 1.2690], [267, 1.3045], [268, 1.3401], [269, 1.3638], [270, 1.3994], [271, 1.4706], [272, 1.5417]]),
    stocking: trackLinear([[240, 0.9679], [255, 0.9679], [256, 0], [272, 0]]),
    // banner2026's window is NOT given by the task and stays as it was
    banner2026: trackLinear([[240, 0], [256, 0], [258, 2.58], [260, 0], [272, 0]]),
    bauble: trackLinear([[240, 0], [255, 0], [256, 1.1001], [258, 1.2135], [260, 1.3496], [262, 1.4630], [264, 1.4857], [266, 1.4403], [267, 0], [272, 0]]),
    gift: trackLinear([[240, 0], [253, 0], [254, 1.7656], [256, 1.7792], [258, 1.7792], [260, 1.9693], [262, 2.0236], [263, 0], [272, 0]]),
  },
  // read ONLY by the offline fitters: the yaw is set by eye from the sheet
  fitLock: (ch, f) => (ch === "yaw" ? { 240: -0.3, 249: -0.1, 258: 0, 264: 0.3, 272: 0.5 }[f] : undefined),
  // skyline (T03f): the original's spruces stand 40-60 m out with their bases at the measured
  // horizon (0.30-0.39) and their tops clipped or near the top edge: tall (12-16 m) and slender
  // (sx ~0.4 of the stubby stand-in cone). Two rows; hills peek through the gaps behind them.
  decor: [
    // T18b: the shot's trees and hills are thrown away - the background group of
    // src/background.js (data in src/background-data.js) hangs them on the camera and
    // turns them as one piece. T18i: the bank is out too - at 46 m it read as a flat
    // cream band right across the picture (f249).
  ],
};
