import { track } from "../timeline.js";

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
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.02,
  sky: { top: "#5f738d" },
  snow: 0.98,
  cam: {
    pos: track([[212, [0, 0.78, -0.54]], [222, [-0.03, 0.79, -0.33]], [231, [-0.01, 0.81, 0.16]], [239, [0.03, 0.79, 0.71]]]),
    look: track([[212, [0, 0.38, -10.53]], [222, [-0.03, 0.33, -10.32]], [231, [0.01, 0.35, -10.26]], [239, [0.03, 0.39, -9.28]]]),
  },
  place: { stocking: track([[212, [0.23, 0, -5.73]], [239, [0.23, 0, -5.73]]]) },
  rider: {
    pos: track([[212, [-0.50, 0.03, -6.43]], [222, [-0.55, 0.08, -5.46]], [231, [-0.47, 0.12, -4.92]], [239, [-0.42, 0.06, -5.19]]]),
    // face towards the camera on the sheet (front at 212/239, front-left three-quarter at
    // 222-231 while the arm reaches right): the fitter's +0.7..+1.4 put the face right, mirrored
    // T09 session 28 sheet: the original is three-quarter LEFT at every key (muzzle and goggles
    // angled left, never front-on); the old headTurn +0.2..+0.4 turned the face back to the
    // right and cancelled the yaw, which is why the remake read front-on.
    yaw: track([[212, -0.8], [222, -1.0], [231, -0.9], [239, -0.8]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): flat on the snow, the measured way across
    boardPitch: track([[212, -0.120], [213, -0.110], [214, -0.101], [215, -0.091], [216, -0.082], [217, -0.072], [218, -0.062], [219, -0.053], [220, -0.043], [221, -0.034], [222, -0.024], [223, -0.025], [224, -0.027], [225, -0.028], [226, -0.029], [227, -0.031], [228, -0.032], [229, -0.033], [230, -0.035], [231, -0.036], [232, -0.041], [233, -0.047], [234, -0.052], [235, -0.058], [236, -0.064], [237, -0.069], [238, -0.075], [239, -0.080]]),
    boardYaw: track([[212, 5.160], [213, 5.200], [214, 5.243], [215, 5.287], [216, 5.332], [217, 5.376], [218, 5.418], [219, 5.457], [220, 5.491], [221, 5.520], [222, 5.542], [223, 5.595], [224, 5.644], [225, 5.690], [226, 5.733], [227, 5.775], [228, 5.815], [229, 5.856], [230, 5.897], [231, 5.940], [232, 5.964], [233, 5.989], [234, 6.013], [235, 6.038], [236, 6.062], [237, 6.086], [238, 6.110], [239, 6.134]]),
    boardRoll: track([[212, -0.652], [213, -0.539], [214, -0.427], [215, -0.314], [216, -0.202], [217, -0.089], [218, 0.024], [219, 0.136], [220, 0.249], [221, 0.361], [222, 0.474], [223, 0.330], [224, 0.186], [225, 0.043], [226, -0.101], [227, -0.245], [228, -0.389], [229, -0.532], [230, -0.676], [231, -0.820], [232, -0.796], [233, -0.771], [234, -0.747], [235, -0.723], [236, -0.699], [237, -0.674], [238, -0.650], [239, -0.626]]),
    lean: track([[212, 0.03], [222, -0.04], [231, 0.07], [239, -0.01]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[212, 0.2048], [222, 0.2616], [231, 0.2112], [239, 0.1318]]),
    headTurn: track([[212, 0.998], [222, 1.5316], [231, 1.6387], [239, 1.4798]]),
    headTilt: track([[212, -0.04], [222, 0], [231, 0], [239, 0]]),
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
    // T09: the right arm reaches out and touches the stocking cuff (222-234), the left
    // arm balances out left; both open again at 239
    // T09 session 28: 212/239 the right mitten is folded at the chest (pitch ~-0.9), 222/231 it
    // reaches right to the cuff; the left arm balances out left at 231-239.
    armL: track([[212, [0.4, -0.6, 0]], [222, [0.9, 0.1, 0]], [231, [0.9, 0.1, 0]], [239, [1.1, -0.2, 0]]]),
    armR: track([[212, [0.5, -0.9, 0]], [222, [1.5, -0.25, 0]], [231, [1.5, -0.2, 0]], [239, [0.6, -0.9, 0]]]),
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // T10c fit (out/fit-t10c-run2.txt): the board centred under the boots at the fitted offsets
    boardOff: track([[212, [-0.07, 0.02, 0.07]], [213, [-0.066, 0.012, 0.061]], [214, [-0.062, 0.004, 0.052]], [215, [-0.058, -0.004, 0.043]], [216, [-0.054, -0.012, 0.034]], [217, [-0.050, -0.020, 0.025]], [218, [-0.046, -0.028, 0.016]], [219, [-0.042, -0.036, 0.007]], [220, [-0.038, -0.044, -0.002]], [221, [-0.034, -0.052, -0.011]], [222, [-0.03, -0.06, -0.02]], [223, [-0.056, -0.054, -0.020]], [224, [-0.081, -0.049, -0.020]], [225, [-0.107, -0.043, -0.020]], [226, [-0.132, -0.038, -0.020]], [227, [-0.158, -0.032, -0.020]], [228, [-0.183, -0.027, -0.020]], [229, [-0.209, -0.021, -0.020]], [230, [-0.234, -0.016, -0.020]], [231, [-0.26, -0.01, -0.02]], [232, [-0.233, -0.011, -0.009]], [233, [-0.205, -0.013, 0.003]], [234, [-0.177, -0.014, 0.014]], [235, [-0.150, -0.015, 0.025]], [236, [-0.122, -0.016, 0.036]], [237, [-0.095, -0.018, 0.048]], [238, [-0.068, -0.019, 0.059]], [239, [-0.04, -0.02, 0.07]]])
  },
  decor: [
    // session 24: the original keeps ALL its trees at the left (a pair of tall spruces at the
    // edge + a medium one, f212-239) and a round hill at the right; the old right-centre pair
    // read as blob trees where the original has plain hill
    { t: "tree", p: [-3.2, -10], s: 2.0 }, { t: "tree", p: [-2.0, -11.5], s: 1.7 },
    { t: "tree", p: [-0.6, -13], s: 1.2 },
    { t: "hill", p: [5, -24], s: 4.5 },
  ],
};