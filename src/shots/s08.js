import { track, trackLinear } from "../timeline.js";

// S08 212-239: closer; the board is on its edge with spray while the rider reaches out and
// touches the cuff of the stocking (222-234); the camera eases back.
export default {
  id: "S08",
  // T15: board on its edge throwing spray while it reaches for the stocking cuff
  fx: {
    spray: [{ f0: 212, f1: 228, n: 150, life: 24, size: 0.28, push: 1.6, lift: 1.6, lat: 0.8, op: 0.5, seed: 81 }],
  },
  cast: ["rider", "stocking"],
  fov: 32,
  // T15t s199: the original's S08 sun is high (shadows short, ~37 deg): at the default 17 deg
  // the rider's own shadow fell across the stocking's front at 239 (raycast: rider mesh 0.5-0.6 m
  // up-sun of the front face) and the whole thing read #3a0207 against the original's lit crimson.
  // The contact shades are decals (T25), so touch does not depend on the sun's elevation.
  // T15t s199 NOTE: the raised sun ([-6,5,3.5]) lit the stocking front at 239 but brightened the
  // cuff behind the lit name at 231 and labels fell to x0.47 (floor 0.5) - reverted; the
  // stocking alike miss at S08 stays accepted.
  // light: { sunPos: [-6, 5.0, 3.5] },
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.02,
  // T37: the sky light casts no shadow here (the brown stain of the
  // jumps was its shadow where the blue is missing); the field and the mounds
  // carry the snow's colour instead
  light: { skyShadow: 0 },
  sky: { top: "#5f738d", hor: "#8f92a1", reach: 0.12 },
  snow: 0.98,
  cam: {
    pos: track([[212, [0, 0.78, -0.54]], [222, [-0.03, 0.79, -0.33]], [231, [-0.01, 0.81, 0.16]], [239, [0.03, 0.79, 0.71]]]),
    look: track([[212, [0, 0.38, -10.53]], [222, [-0.03, 0.33, -10.32]], [231, [0.01, 0.35, -10.26]], [239, [0.03, 0.39, -9.28]]]),
  },
  place: { stocking: track([[212, [0.23, 0, -5.73]], [239, [0.23, 0, -5.73]]]) },
  // T44: the 2026 gate, the snowman and the gift small in the background at 212-239 (the task's
  // table: frame, foot x, foot y, width in px of 720x1280); all three are PROPS - S08 casts only
  // the rider and the stocking
  scenery: {
    banner2026: { w: 1.81, table: [[212, 330, 551, 100], [217, 320, 548, 104], [222, 314, 547, 108], [227, 312, 558, 109], [231, 316, 573, 108], [235, 325, 591, 100], [239, 329, 591, 98]] },
    snowman: { w: 0.86, table: [[212, 357, 548, 55], [217, 350, 548, 56], [222, 345, 542, 58], [227, 342, 550, 57], [231, 345, 562, 54], [235, 354, 582, 50], [239, 359, 584, 50]] },
    gift: { w: 0.74, table: [[212, 526, 550, 47], [217, 521, 547, 50], [222, 523, 543, 50], [227, 523, 560, 50], [231, 522, 578, 48], [235, 528, 588, 45], [239, 530, 590, 45]] },
  },
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[212, 0.102], [222, 0.085], [231, 0.133], [239, 0.216], [240, 0.087]]),
    // T15p: the size of the whole rider - body, head, board and boots together -
    // on top of riderScale/boardScale; straight lines between the keys, 1 where
    // nothing is given (the neck and headScale channels are gone, T15p step 1)
    // T15w s136: f231 x0.84, f239 x0.81 (rider gate); keys added so 212/222 do not move
    build: trackLinear([[212, 1.09], [222, 1], [231, 1.03], [239, 1.235]]),
    pos: track([[212, [-0.50, 0.03, -6.43]], [222, [-0.55, 0.08, -5.46]], [231, [-0.47, 0.12, -4.92]], [239, [-0.42, 0.06, -5.19]]]),
    // face towards the camera on the sheet (front at 212/239, front-left three-quarter at
    // 222-231 while the arm reaches right): the fitter's +0.7..+1.4 put the face right, mirrored
    // T09 session 28 sheet: the original is three-quarter LEFT at every key (muzzle and goggles
    // angled left, never front-on); the old headTurn +0.2..+0.4 turned the face back to the
    // right and cancelled the yaw, which is why the remake read front-on.
    yaw: track([[212, -0.8], [222, -1.0], [231, -0.9], [239, -0.8]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): flat on the snow, the measured way across
    boardPitch: track([[212, -0.1156], [213, -0.1069], [214, -0.0989], [215, -0.0897], [216, -0.0813], [217, -0.0718], [218, -0.0621], [219, -0.0533], [220, -0.0434], [221, -0.0345], [222, -0.0244], [223, -0.0253], [224, -0.0272], [225, -0.028], [226, -0.0289], [227, -0.0308], [228, -0.0317], [229, -0.0326], [230, -0.0345], [231, -0.0354], [232, -0.0404], [233, -0.0464], [234, -0.0515], [235, -0.0575], [236, -0.0636], [237, -0.0687], [238, -0.0748], [239, -0.0799]]),
    boardYaw: track([[212, -1.1308], [213, -1.0895], [214, -1.0455], [215, -1.0006], [216, -0.9549], [217, -0.9103], [218, -0.8677], [219, -0.8283], [220, -0.7939], [221, -0.7645], [222, -0.7421], [223, -0.689], [224, -0.64], [225, -0.594], [226, -0.5509], [227, -0.509], [228, -0.469], [229, -0.428], [230, -0.387], [231, -0.3441], [232, -0.32], [233, -0.295], [234, -0.271], [235, -0.2459], [236, -0.2218], [237, -0.1977], [238, -0.1735], [239, -0.1494]]),
    boardRoll: track([[212, -0.6], [213, -0.4888], [214, -0.3786], [215, -0.2674], [216, -0.1573], [217, -0.0461], [218, 0.0651], [219, 0.1752], [220, 0.2864], [221, 0.3965], [222, 0.5077], [223, 0.3618], [224, 0.2159], [225, 0.071], [226, -0.0748], [227, -0.2207], [228, -0.3666], [229, -0.5114], [230, -0.6573], [231, -0.8032], [232, -0.7811], [233, -0.7579], [234, -0.7358], [235, -0.7137], [236, -0.6915], [237, -0.6684], [238, -0.6463], [239, -0.6241]]),
    lean: track([[212, 0.03], [222, -0.04], [231, 0.07], [239, -0.01]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[212, 0.114], [222, 0.2356], [231, 0.0468], [239, -0.0682]]),
    headTurn: track([[212, 2.2088], [222, 2.2382], [231, 1.8882], [239, 1.5606]]),
    headTilt: track([[212, 0.0055], [222, 0.123], [231, -0.0332], [239, -0.0759]]),
    // T09: the right arm reaches out and touches the stocking cuff (222-234), the left
    // arm balances out left; both open again at 239
    // T09 session 28: 212/239 the right mitten is folded at the chest (pitch ~-0.9), 222/231 it
    // reaches right to the cuff; the left arm balances out left at 231-239.
    armL: track([[212, [0.4, -0.6, 0]], [222, [0.9, 0.1, 0]], [231, [0.9, 0.1, 0]], [239, [1.1, -0.2, 0]]]),
    armR: track([[212, [0.5, -0.9, 0]], [222, [1.5, -0.25, 0]], [231, [1.5, -0.2, 0]], [239, [0.6, -0.9, 0]]]),
    // T10c fit (out/fit-t10c-run2.txt): the board centred under the boots at the fitted offsets
    boardOff: track([[212, [-0.07, 0.02, 0.07]], [213, [-0.066, 0.012, 0.061]], [214, [-0.062, 0.004, 0.052]], [215, [-0.058, -0.004, 0.043]], [216, [-0.054, -0.012, 0.034]], [217, [-0.050, -0.020, 0.025]], [218, [-0.046, -0.028, 0.016]], [219, [-0.042, -0.036, 0.007]], [220, [-0.038, -0.044, -0.002]], [221, [-0.034, -0.052, -0.011]], [222, [-0.03, -0.06, -0.02]], [223, [-0.056, -0.054, -0.020]], [224, [-0.081, -0.049, -0.020]], [225, [-0.107, -0.043, -0.020]], [226, [-0.132, -0.038, -0.020]], [227, [-0.158, -0.032, -0.020]], [228, [-0.183, -0.027, -0.020]], [229, [-0.209, -0.021, -0.020]], [230, [-0.234, -0.016, -0.020]], [231, [-0.26, -0.01, -0.02]], [232, [-0.233, -0.011, -0.009]], [233, [-0.205, -0.013, 0.003]], [234, [-0.177, -0.014, 0.014]], [235, [-0.150, -0.015, 0.025]], [236, [-0.122, -0.016, 0.036]], [237, [-0.095, -0.018, 0.048]], [238, [-0.068, -0.019, 0.059]], [239, [-0.04, -0.02, 0.07]]])
  },
  // T18b: the shot's old decor trees and hills are thrown away - the background group of
  // src/background.js (data in src/background-data.js) hangs them on the camera and turns
  // them as one piece.
};