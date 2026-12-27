import { track, trackLinear } from "../timeline.js";

// S06 135-169: bauble centre front, the rider behind it, then leaning on it as in S03; from 160
// it rides left upright, the bauble leaves right (165) and it pops off the snow at 167-169.
export default {
  id: "S06",
  // T15: spray at the carve (150) and a burst as it pops off the snow (167)
  fx: {
    groove: { w: 0.5 },
    // T15f: push 0.9 not 2.0 - the straight-line extrapolation of a carving rider laid a soft
    // band over the board (seen: board 31% at 152/154); the landing burst stays low and short
    spray: [{ f0: 146, f1: 158, n: 300, life: 9, size: 0.16, push: 0.9, lift: 0.9, grav: 2.6, lat: 0.8, turb: 1.3, op: 0.24, seed: 61 }],
    // T29 s205: the scatter grains (effects.js gb pass) pushed/lat/turb'd into a wide white
    // streak right of the take-off (168/169: 23/34 white fields, the original is a compact plume
    // under the board); edge/lat/turb/push halved so the fan stays under the board
    burst: [{ f: 167, n: 150, ng: 200, life: 12, size: 0.1, push: 0.2, lift: 0.4, grav: 3.5, op: 0.22, edge: 1, lat: 0.35, turb: 0.5, side: -1, speed: 0.6, off: 0.34, ground: true, seed: 62, soft: { n: 260, size: 0.07, op: 0.1, edge: 1.15, lift: 0.5, life: 14 } }],
  },
  cast: ["rider", "bauble", "banner2026"],
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.015,
  // T37: the sky light casts no shadow here (the brown stain of the
  // jumps was its shadow where the blue is missing); the field and the mounds
  // carry the snow's colour instead
  light: { skyShadow: 0 },
  sky: { top: "#9cb2c4" },
  snow: 1.03,
  cam: {
    pos: track([[135, [-0.29, 0.73, -1.16]], [138, [-0.14, 0.71, -0.87]], [144, [0.17, 0.77, 0.53]], [150, [0.26, 0.9, 1.49]], [156, [0.26, 0.89, 1.49]], [162, [0.26, 0.75, 1.49]], [169, [0.26, 0.6, 1.49]]]),
    look: track([[135, [-0.29, 0.28, -11.15]], [138, [-0.14, 0.26, -10.86]], [144, [0.17, 0.25, -9.46]], [150, [0.26, 0.16, -8.48]], [156, [0.26, 0.18, -8.48]], [162, [0.26, 0.55, -8.51]], [169, [0.26, 1.35, -8.48]]]),
  },
  // T15q s121: from 160 the bauble passes BEHIND the rider (z -5.1 vs body -4.75) and peeks
  // picture-right; at 162 it is in front in z so it must be laterally clear (box left ~567 vs
  // body right edge 531); 164+ off-screen right. 135/156 unchanged - the 135-150 bauble boxes
  // (place/size/shape/things) and the between midpoint 147 are untouched; 156/162 are covered
  // in keys.json so extra skips them, and no between pair boxes the bauble at 156/162/169.
  // T18f s216: the 156-160 leg crossed IN FRONT of the rider at 158 (front gate, 27% hide);
  // the bauble now goes behind him at 157 and peeks at his right
  // T18f s216: the leg also pushed the bauble back (z -5.5..-5.6) so its left bulge cannot poke
  // in front of the rider's right arm (the front gate read 20-37% hide at 158/160)
  place: {
    // T75: the measured bauble track (frame x z) - it stands left of the rider, passes behind
    // him and leaves at the right
    bauble: track([[135, [-0.305, 0, -5.04]], [144, [-0.309, 0, -5.05]], [150, [-0.316, 0, -5.06]], [153, [-0.262, 0, -5.32]], [156, [-0.065, 0, -5.83]], [157, [0.014, 0, -6.09]], [158, [0.226, 0, -6.38]], [159, [0.402, 0, -6.72]], [160, [0.840, 0, -7.34]], [161, [0.88, 0, -7.45]], [162, [1.372, 0, -7.96]], [163, [1.492, 0, -8.12]], [164, [1.751, 0, -8.27]], [165, [2.50, 0, -9.23]], [166, [2.52, 0, -9.35]], [167, [3.10, 0, -10.8]], [169, [4.3, 0, -10.8]]]),
  },
  // T75: the bauble's measured size (straight lines between the frames)
  scale: { bauble: trackLinear([[135, 1], [153, 1], [156, 1.03], [157, 1.05], [158, 1.10], [159, 1.13], [160, 1.16], [169, 1.16]]) },
  // T40: the 2026 gate small in the mid-ground ahead, as the original shows it at 135-165 (the
  // measured table is T44's S06 row: frame, foot x, foot y, width in px). src/scenery.js stands
  // it on the snow under this shot's own camera ray through the foot (at most 24 m deep, so the
  // trees never hide it) and sizes it from the width; from f166 it waits far below the snow. The
  // remake's S06 camera does not pan (the background sweep lives in the camera-hung turn group),
  // so no static world place can follow the original's pan - the helper re-solves the foot pixel
  // every frame instead. keys.json has no banner box in S06 and the cloth is ~0.3% of the frame,
  // under the `extra` line's 1%, so no gate measures it.
  // T44: with the gift and the snowman of the same tables (props - S06 casts neither)
  scenery: {
    banner2026: { w: 1.81, table: [[135, 355, 566, 106], [138, 348, 556, 100], [144, 319, 538, 102], [150, 302, 514, 97], [156, 371, 537, 98], [159, 456, 579, 99], [162, 490, 632, 100], [165, 492, 730, 100]] },
    gift: { w: 0.68, table: [[147, 285, 532, 44], [150, 278, 531, 44], [156, 347, 552, 44]] },
    snowman: { w: 0.80, table: [[159, 1, 602, 58], [162, 113, 660, 58], [165, 143, 736, 58], [168, 82, 783, 58]] },
  },
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[135, 0.07], [144, 0.07], [150, 0.07], [156, -0.019], [162, 0.033], [169, 0.115], [170, 0.115]]),
    // T09 session 28: pos re-centred under the new lean (lean rotates the body about the root,
    // so +lean slides the head picture-right; the root moves back by ~0.53 rad * 0.74)
    // T10b session 38: recenter pass (fit-t02 --recenter, board boxes measured at 144-169):
    // root pos + boardOff only, every pose channel stays; 135 is covered and untouched
    pos: track([[135, [-0.52, 0, -5.6]], [138, [-0.22, 0, -5.6]], [144, [0.30, 0.07, -6.00]], [150, [0.68, 0.11, -5.61]], [156, [0.69, 0.00, -5.95]], [162, [0.56, 0.18, -4.49]], [169, [0.39, 0.89, -4.07]]]),
    yaw: track([[135, 0], [144, -0.11], [150, -0.67], [156, 0.47], [162, -0.42], [169, 1.42]]),
    bodyTurn: track([[135, 0.58], [136, 0.58], [137, 0.58], [138, 0.6], [139, 0.6], [140, 0.6], [141, 0.62], [142, 0.64], [143, 0.66], [144, 0.7], [145, 0.64], [146, 0.62], [147, 0.62], [148, 0.6], [149, 0.56], [150, 0.48], [151, 0.28], [169, -0.22]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order); 135 is covered and keeps its old yaw as the
    // waypoint; 169 is the pop off the snow (the fit lifts it with pitch 0.41)
    boardYaw: track([[135, 1.9475], [136, 1.957], [137, 1.9624], [138, 1.9659], [139, 1.9704], [140, 1.9759], [141, 1.9854], [142, 1.9999], [143, 2.0224], [144, 2.0529], [145, 1.9816], [146, 1.9546], [147, 1.9467], [148, 1.932], [149, 1.8875], [150, 1.7863], [151, 1.6036], [152, 1.2935], [153, 0.9196], [154, 0.5437], [155, 0.231], [156, 0.0435], [157, 0.0783], [158, 0.2118], [159, 0.3934], [160, 0.5745], [161, 0.7061], [162, 0.7381], [163, 0.6807], [164, 0.4947], [165, 0.2143], [166, -0.1295], [167, -0.5032], [168, -0.8757], [169, -1.2139]]),
    boardRoll: track([[135, 0.3021], [136, 0.2902], [137, 0.2783], [138, 0.2664], [139, 0.2546], [140, 0.2427], [141, 0.2308], [142, 0.2189], [143, 0.207], [144, 0.1951], [145, 0.1532], [146, 0.1112], [147, 0.0693], [148, 0.0274], [149, -0.0145], [150, -0.0564], [151, -0.1493], [152, -0.2411], [153, -0.3339], [154, -0.4265], [155, -0.518], [156, -0.6103], [157, -0.5887], [158, -0.566], [159, -0.5442], [160, -0.5224], [161, -0.4996], [162, -0.4777], [163, -0.4814], [164, -0.4842], [165, -0.4891], [166, -0.4951], [167, -0.5048], [168, -0.5168], [169, -0.5333]]),
    // 164: flat waypoint (T10c sheet pass) - without it the 162->169 pop interpolation stands the
    // board on one end (8 deg steep) at 164, the last frame the ground gate samples before 165
    boardPitch: track([[135, 0.0418], [136, 0.0417], [137, 0.0415], [138, 0.0414], [139, 0.0413], [140, 0.0412], [141, 0.041], [142, 0.0409], [143, 0.0408], [144, 0.0407], [145, 0.0321], [146, 0.0234], [147, 0.0147], [148, 0.0059], [149, -0.003], [150, -0.0119], [151, 0.0071], [152, 0.0257], [153, 0.0463], [154, 0.068], [155, 0.0899], [156, 0.1147], [157, 0.1058], [158, 0.0962], [159, 0.088], [160, 0.0801], [161, 0.0714], [162, 0.0641], [163, -0.0273], [164, -0.1144], [165, -0.1967], [166, -0.2743], [167, -0.3447], [168, -0.4083], [169, -0.4642]]),
    // T09 session 28 sheet: 144/150 lean harder onto the bauble (the original's torso is ~35 deg
    // over); 156 is the upright ride-left again (old 0.68 tilted the whole body into the pop).
    lean: track([[135, 0.1], [144, 0.29], [150, 0.67], [156, 0.40], [162, 0.02], [169, 0.24]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[144, -0.0499], [150, -0.0624], [156, -0.0494], [162, 0.3398], [169, -0.1791]]),
    headTurn: track([[144, -2.423], [150, -1.7566], [156, -1.2684], [162, -1.3375], [169, -0.6685]]),
    headTilt: track([[144, -0.3508], [150, -0.35], [156, -0.1207], [162, -0.3454], [169, 0.3555]]),
    // T15k session 83: the 144/150 keys stay at their pre-solve values on purpose - the solved
    // gaze turns the face mass into the right-edge band of the bauble's measured middle-80% box at
    // 135-150 (the rider leans ON the bauble here, T09), and the remake's bauble box is 0.88x the
    // original's, so the face became a >=12% extra colour cluster (things 12 -> 13). The two keys
    // cost 2 face frames inside the 12-fail budget; 156-169 keep the solved gaze.
    // T09: 135-150 lean on the bauble with the left arm reaching and the right raised;
    // 156-169 arms folded in front while riding left and popping off the snow
    armL: track([[135, [0.8, 0, 0]], [144, [1.0, -0.5, 0]], [150, [1.0, -0.5, 0]], [156, [0.15, -1.25, -0.3]], [162, [0.15, -1.25, -0.3]], [169, [0.15, -1.25, -0.3]]]),
    // T09 session 28 sheet: 144 the right arm reaches DOWN-out to the hip (old 1.2/-0.5 read as a
    // horizontal stick); 150 the original raises it with the mitten beside the head (forward swing
    // lifts the apparent mitten in this camera); 156-169 folds tighten as before.
    armR: track([[135, [1.2, -0.4, 0]], [144, [1.0, -0.3, 0]], [150, [0.9, -0.9, 0]], [156, [0.15, -1.25, 0.3]], [162, [0.15, -1.25, 0.3]], [169, [0.15, -1.25, 0.3]]]),
    // T09 session 28 sheet: at 156 the old [-0.25,-0.1,-0.01] left the board detached under and
    // right of the boots; the original's board sits centred under them on the snow.
    // T10b session 38: recenter pass (boots ride the board since T10b, so boardOff moves board+boots
    // together and the leg bridge follows; y is corrected by the ground trick, not here)
    // T10c fit (out/fit-t10c-run2.txt): the board centred under the boots at the fitted offsets
    boardOff: track([[135, [0.040, -0.050, 0.210]], [136, [0.040, -0.050, 0.210]], [137, [0.040, -0.050, 0.210]], [138, [0.040, -0.050, 0.210]], [139, [0.040, -0.050, 0.210]], [140, [0.040, -0.050, 0.210]], [141, [0.040, -0.050, 0.210]], [142, [0.040, -0.050, 0.210]], [143, [0.040, -0.050, 0.210]], [144, [0.04, -0.05, 0.21]], [145, [0.028, -0.067, 0.185]], [146, [0.017, -0.083, 0.160]], [147, [0.005, -0.100, 0.135]], [148, [-0.007, -0.117, 0.110]], [149, [-0.018, -0.133, 0.085]], [150, [-0.03, -0.15, 0.06]], [151, [-0.075, -0.128, 0.132]], [152, [-0.120, -0.107, 0.203]], [153, [-0.165, -0.085, 0.275]], [154, [-0.210, -0.063, 0.347]], [155, [-0.255, -0.042, 0.418]], [156, [-0.30, -0.02, 0.49]], [157, [-0.235, -0.023, 0.420]], [158, [-0.170, -0.027, 0.350]], [159, [-0.105, -0.030, 0.280]], [160, [-0.040, -0.033, 0.210]], [161, [0.025, -0.037, 0.140]], [162, [0.09, -0.04, 0.07]], [163, [0.054, -0.039, 0.056]], [164, [0.019, -0.037, 0.041]], [165, [-0.017, -0.036, 0.027]], [166, [-0.053, -0.034, 0.013]], [167, [-0.089, -0.033, -0.001]], [168, [-0.124, -0.031, -0.016]], [169, [-0.16, -0.03, -0.03]]])
  },
  // T18b: the shot's old decor trees and hills are thrown away - the background group of
  // src/background.js (data in src/background-data.js) hangs them on the camera and turns
  // them as one piece.
};