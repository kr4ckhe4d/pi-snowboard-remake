import { track } from "../timeline.js";

// S06 135-169: bauble centre front, the rider behind it, then leaning on it as in S03; from 160
// it rides left upright, the bauble leaves right (165) and it pops off the snow at 167-169.
export default {
  id: "S06",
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
    pos: track([[135, [0.3, 0, -5.6]], [144, [0.44, 0.01, -5.38]], [150, [0.52, 0.01, -4.54]], [156, [0.8, 0.14, -4.91]], [162, [0.55, 0.15, -5.1]], [169, [0.35, 0.9, -4.98]]]),
    yaw: track([[135, 0], [144, -0.11], [150, -0.67], [156, 0.47], [162, -0.42], [169, 1.42]]),
    boardYaw: track([[135, -0.46], [144, -0.73], [150, -1.0], [156, -0.7], [162, -2.0], [169, -2.42]]),
    boardPitch: track([[144, 0.22], [150, 0.62], [156, -0.22], [162, -0.08], [169, 0.67]]),
    lean: track([[135, 0.1], [144, 0.45], [150, 0.49], [156, 0.68], [162, 0.01], [169, 0.2]]),
    // T09: 135-150 lean on the bauble with the left arm reaching and the right raised;
    // 156-169 arms folded in front while riding left and popping off the snow
    armL: track([[135, [0.8, 0, 0]], [144, [1.0, -0.5, 0]], [150, [1.0, -0.5, 0]], [156, [0.15, -1.25, -0.3]], [162, [0.15, -1.25, -0.3]], [169, [0.15, -1.25, -0.3]]]),
    armR: track([[135, [1.2, -0.4, 0]], [144, [1.2, -0.5, 0]], [150, [1.2, -0.5, 0]], [156, [0.15, -1.25, 0.3]], [162, [0.15, -1.25, 0.3]], [169, [0.15, -1.25, 0.3]]]),
    headTurn: track([[135, 0.2], [144, -0.1], [150, -0.1], [156, 0], [162, 0], [169, 0.2]]),
    headTilt: track([[135, 0], [144, -0.08], [150, -0.08], [156, -0.62], [162, 0.47], [169, 0.48]]),
    boardOff: track([[144, [0.05, -0.01, -0.42]], [150, [-0.15, -0.05, -0.45]], [156, [-0.25, -0.1, -0.01]], [162, [0.1, -0.04, 0.15]], [169, [0.18, 0, 0]]])
  },
  decor: [
    // T06 session 23: the original's cluster sits LEFT of the props at every key; the row was
    // centred on x 0 and put trees at the picture-right where the original has open snow
    { t: "tree", p: [-7.5, -11], s: 1.4 }, { t: "tree", p: [-5.5, -13], s: 1.2 }, { t: "tree", p: [-2.5, -14], s: 1.5 },
    { t: "tree", p: [-0.2, -12], s: 1.3 }, { t: "tree", p: [1.6, -14], s: 1.2 },
    { t: "hill", p: [6, -26], s: 5 }, { t: "hill", p: [-6, -30], s: 4 },
  ],
};