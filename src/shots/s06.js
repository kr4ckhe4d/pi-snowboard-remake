import { track } from "../timeline.js";

// S06 135-169: bauble centre front, the rider behind it, then leaning on it as in S03; from 160
// it rides left upright, the bauble leaves right (165) and it pops off the snow at 167-169.
export default {
  id: "S06",
  // T15: spray at the carve (150) and a burst as it pops off the snow (167)
  fx: {
    groove: { w: 0.5 },
    spray: [{ f0: 146, f1: 158, n: 300, life: 18, size: 0.16, push: 2.0, lift: 0.9, grav: 2.6, lat: 0.8, turb: 1.3, op: 0.32, seed: 61 }],
    burst: [{ f: 167, n: 90, life: 22, size: 0.3, push: 1.2, lift: 2.0, op: 0.5, ground: true, seed: 62 }],
  },
  cast: ["rider", "bauble"],
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.015,
  sky: { top: "#7f97a8" },
  snow: 1.03,
  cam: {
    pos: track([[135, [-0.29, 0.73, -1.16]], [138, [-0.14, 0.71, -0.87]], [144, [0.17, 0.77, 0.53]], [150, [0.26, 0.9, 1.49]], [156, [0.26, 0.89, 1.49]], [162, [0.26, 0.75, 1.49]], [169, [0.26, 0.6, 1.49]]]),
    look: track([[135, [-0.29, 0.28, -11.15]], [138, [-0.14, 0.26, -10.86]], [144, [0.17, 0.25, -9.46]], [150, [0.26, 0.16, -8.48]], [156, [0.26, 0.18, -8.48]], [162, [0.26, 0.55, -8.51]], [169, [0.26, 1.35, -8.48]]]),
  },
  place: { bauble: track([[135, [-0.3, 0, -4.85]], [156, [-0.3, 0, -4.85]], [165, [2.6, 0, -4.6]]]) },
  rider: {
    // T09 session 28: pos re-centred under the new lean (lean rotates the body about the root,
    // so +lean slides the head picture-right; the root moves back by ~0.53 rad * 0.74)
    // T10b session 38: recenter pass (fit-t02 --recenter, board boxes measured at 144-169):
    // root pos + boardOff only, every pose channel stays; 135 is covered and untouched
    pos: track([[135, [0.3, 0, -5.6]], [144, [0.53, -0.09, -5.74]], [150, [0.6, -0.1, -5.65]], [156, [0.73, -0.09, -5.59]], [162, [0.55, 0.06, -5.18]], [169, [0.38, 0.92, -5.51]]]),
    yaw: track([[135, 0], [144, -0.11], [150, -0.67], [156, 0.47], [162, -0.42], [169, 1.42]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order); 135 is covered and keeps its old yaw as the
    // waypoint; 169 is the pop off the snow (the fit lifts it with pitch 0.41)
    boardYaw: track([[135, 2.618], [136, 2.628], [137, 2.634], [138, 2.638], [139, 2.643], [140, 2.649], [141, 2.659], [142, 2.674], [143, 2.696], [144, 2.728], [145, 2.795], [146, 2.906], [147, 3.035], [148, 3.159], [149, 3.252], [150, 3.288], [151, 3.192], [152, 2.969], [153, 2.683], [154, 2.397], [155, 2.174], [156, 2.078], [157, 2.150], [158, 2.321], [159, 2.541], [160, 2.761], [161, 2.931], [162, 3.003], [163, 2.864], [164, 2.606], [165, 2.263], [166, 1.866], [167, 1.447], [168, 1.039], [169, 0.674]]),
    boardRoll: track([[135, 0.108], [136, 0.108], [137, 0.108], [138, 0.108], [139, 0.108], [140, 0.108], [141, 0.108], [142, 0.108], [143, 0.108], [144, 0.108], [145, 0.144], [146, 0.181], [147, 0.217], [148, 0.253], [149, 0.290], [150, 0.326], [151, 0.330], [152, 0.334], [153, 0.338], [154, 0.342], [155, 0.346], [156, 0.350], [157, 0.284], [158, 0.219], [159, 0.153], [160, 0.087], [161, 0.022], [162, -0.044], [163, 0.016], [164, 0.076], [165, 0.136], [166, 0.196], [167, 0.256], [168, 0.316], [169, 0.376]]),
    // 164: flat waypoint (T10c sheet pass) - without it the 162->169 pop interpolation stands the
    // board on one end (8 deg steep) at 164, the last frame the ground gate samples before 165
    boardPitch: track([[135, 0.092], [136, 0.092], [137, 0.092], [138, 0.092], [139, 0.092], [140, 0.092], [141, 0.092], [142, 0.092], [143, 0.092], [144, 0.092], [145, 0.075], [146, 0.058], [147, 0.041], [148, 0.024], [149, 0.007], [150, -0.010], [151, -0.025], [152, -0.041], [153, -0.056], [154, -0.071], [155, -0.087], [156, -0.102], [157, -0.096], [158, -0.091], [159, -0.085], [160, -0.079], [161, -0.074], [162, -0.068], [163, 0.001], [164, 0.069], [165, 0.138], [166, 0.206], [167, 0.275], [168, 0.343], [169, 0.412]]),
    // T09 session 28 sheet: 144/150 lean harder onto the bauble (the original's torso is ~35 deg
    // over); 156 is the upright ride-left again (old 0.68 tilted the whole body into the pop).
    lean: track([[135, 0.1], [144, 0.52], [150, 0.56], [156, 0.4], [162, 0.01], [169, 0.2]]),
    // T09: 135-150 lean on the bauble with the left arm reaching and the right raised;
    // 156-169 arms folded in front while riding left and popping off the snow
    armL: track([[135, [0.8, 0, 0]], [144, [1.0, -0.5, 0]], [150, [1.0, -0.5, 0]], [156, [0.15, -1.25, -0.3]], [162, [0.15, -1.25, -0.3]], [169, [0.15, -1.25, -0.3]]]),
    // T09 session 28 sheet: 144 the right arm reaches DOWN-out to the hip (old 1.2/-0.5 read as a
    // horizontal stick); 150 the original raises it with the mitten beside the head (forward swing
    // lifts the apparent mitten in this camera); 156-169 folds tighten as before.
    armR: track([[135, [1.2, -0.4, 0]], [144, [1.0, -0.3, 0]], [150, [0.9, -0.9, 0]], [156, [0.15, -1.25, 0.3]], [162, [0.15, -1.25, 0.3]], [169, [0.15, -1.25, 0.3]]]),
    headTurn: track([[135, 0.2], [144, -0.1], [150, -0.1], [156, 0], [162, 0], [169, 0.2]]),
    headTilt: track([[135, 0], [144, -0.08], [150, -0.08], [156, -0.3], [162, 0.47], [169, 0.48]]),
    // T09 session 28 sheet: at 156 the old [-0.25,-0.1,-0.01] left the board detached under and
    // right of the boots; the original's board sits centred under them on the snow.
    // T10b session 38: recenter pass (boots ride the board since T10b, so boardOff moves board+boots
    // together and the leg bridge follows; y is corrected by the ground trick, not here)
    // T10c fit (out/fit-t10c-run2.txt): the board centred under the boots at the fitted offsets
    boardOff: track([[135, [-0.028, 0.006, -0.220]], [136, [-0.028, 0.006, -0.220]], [137, [-0.028, 0.006, -0.220]], [138, [-0.028, 0.006, -0.220]], [139, [-0.028, 0.006, -0.220]], [140, [-0.028, 0.006, -0.220]], [141, [-0.028, 0.006, -0.220]], [142, [-0.028, 0.006, -0.220]], [143, [-0.028, 0.006, -0.220]], [144, [-0.028, 0.006, -0.220]], [145, [-0.074, -0.018, -0.267]], [146, [-0.121, -0.043, -0.313]], [147, [-0.167, -0.067, -0.360]], [148, [-0.213, -0.091, -0.407]], [149, [-0.260, -0.116, -0.453]], [150, [-0.306, -0.140, -0.500]], [151, [-0.309, -0.109, -0.337]], [152, [-0.313, -0.079, -0.175]], [153, [-0.316, -0.048, -0.012]], [154, [-0.319, -0.017, 0.151]], [155, [-0.323, 0.013, 0.313]], [156, [-0.326, 0.044, 0.476]], [157, [-0.250, 0.036, 0.428]], [158, [-0.173, 0.028, 0.381]], [159, [-0.097, 0.020, 0.333]], [160, [-0.021, 0.012, 0.285]], [161, [0.056, 0.004, 0.238]], [162, [0.132, -0.004, 0.190]], [163, [0.042, -0.014, 0.160]], [164, [-0.049, -0.023, 0.130]], [165, [-0.139, -0.033, 0.100]], [166, [-0.229, -0.043, 0.070]], [167, [-0.319, -0.053, 0.040]], [168, [-0.410, -0.062, 0.010]], [169, [-0.500, -0.072, -0.020]]])
  },
  decor: [
    // T06 session 23: the original's cluster sits LEFT of the props at every key; the row was
    // centred on x 0 and put trees at the picture-right where the original has open snow
    { t: "tree", p: [-7.5, -11], s: 1.4 }, { t: "tree", p: [-5.5, -13], s: 1.2 }, { t: "tree", p: [-2.5, -14], s: 1.5 },
    { t: "tree", p: [-0.2, -12], s: 1.3 }, { t: "tree", p: [1.6, -14], s: 1.2 },
    { t: "hill", p: [6, -26], s: 5 }, { t: "hill", p: [-6, -30], s: 4 },
  ],
};