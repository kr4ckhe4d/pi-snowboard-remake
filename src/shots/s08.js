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
    pos: track([[212, [-0.52, 0, -6.37]], [222, [-0.55, 0, -5.45]], [231, [-0.48, 0.01, -5.21]], [239, [-0.42, 0, -4.99]]]),
    // face towards the camera on the sheet (front at 212/239, front-left three-quarter at
    // 222-231 while the arm reaches right): the fitter's +0.7..+1.4 put the face right, mirrored
    // T09 session 28 sheet: the original is three-quarter LEFT at every key (muzzle and goggles
    // angled left, never front-on); the old headTurn +0.2..+0.4 turned the face back to the
    // right and cancelled the yaw, which is why the remake read front-on.
    yaw: track([[212, -0.8], [222, -1.0], [231, -0.9], [239, -0.8]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): flat on the snow, the measured way across
    boardPitch: track([[212, 0.120], [213, 0.098], [214, 0.076], [215, 0.053], [216, 0.031], [217, 0.009], [218, -0.013], [219, -0.035], [220, -0.058], [221, -0.080], [222, -0.102], [223, -0.077], [224, -0.053], [225, -0.028], [226, -0.003], [227, 0.021], [228, 0.046], [229, 0.071], [230, 0.095], [231, 0.120], [232, 0.120], [233, 0.120], [234, 0.120], [235, 0.120], [236, 0.120], [237, 0.120], [238, 0.120], [239, 0.120]]),
    boardYaw: track([[212, 5.477], [213, 5.552], [214, 5.629], [215, 5.707], [216, 5.786], [217, 5.864], [218, 5.940], [219, 6.013], [220, 6.082], [221, 6.145], [222, 6.201], [223, 6.276], [224, 6.348], [225, 6.416], [226, 6.481], [227, 6.545], [228, 6.608], [229, 6.671], [230, 6.734], [231, 6.799], [232, 6.792], [233, 6.784], [234, 6.776], [235, 6.767], [236, 6.759], [237, 6.751], [238, 6.742], [239, 6.734]]),
    boardRoll: track([[212, 0.652], [213, 0.541], [214, 0.431], [215, 0.320], [216, 0.210], [217, 0.099], [218, -0.012], [219, -0.122], [220, -0.233], [221, -0.343], [222, -0.454], [223, -0.322], [224, -0.189], [225, -0.057], [226, 0.076], [227, 0.208], [228, 0.341], [229, 0.473], [230, 0.606], [231, 0.738], [232, 0.727], [233, 0.716], [234, 0.706], [235, 0.695], [236, 0.684], [237, 0.673], [238, 0.663], [239, 0.652]]),
    lean: track([[212, 0.05], [222, -0.15], [231, 0.01], [239, -0.01]]),
    // T09: the right arm reaches out and touches the stocking cuff (222-234), the left
    // arm balances out left; both open again at 239
    // T09 session 28: 212/239 the right mitten is folded at the chest (pitch ~-0.9), 222/231 it
    // reaches right to the cuff; the left arm balances out left at 231-239.
    armL: track([[212, [0.4, -0.6, 0]], [222, [0.9, 0.1, 0]], [231, [0.9, 0.1, 0]], [239, [1.1, -0.2, 0]]]),
    armR: track([[212, [0.5, -0.9, 0]], [222, [1.5, -0.25, 0]], [231, [1.5, -0.2, 0]], [239, [0.6, -0.9, 0]]]),
    headTurn: track([[212, 0], [222, 0], [231, 0.1], [239, 0]]),
    headTilt: track([[212, -0.04], [222, 0.07], [231, 0.15], [239, 0.1]]),
    // T10c fit (out/fit-t10c-run2.txt): the board centred under the boots at the fitted offsets
    boardOff: track([[212, [0.136, 0.044, 0.190]], [213, [0.084, 0.036, 0.182]], [214, [0.032, 0.027, 0.174]], [215, [-0.020, 0.019, 0.167]], [216, [-0.072, 0.010, 0.159]], [217, [-0.124, 0.002, 0.151]], [218, [-0.176, -0.006, 0.143]], [219, [-0.228, -0.015, 0.135]], [220, [-0.280, -0.023, 0.128]], [221, [-0.332, -0.032, 0.120]], [222, [-0.384, -0.040, 0.112]], [223, [-0.380, -0.036, 0.094]], [224, [-0.375, -0.032, 0.076]], [225, [-0.371, -0.029, 0.058]], [226, [-0.366, -0.025, 0.040]], [227, [-0.362, -0.021, 0.022]], [228, [-0.357, -0.017, 0.004]], [229, [-0.353, -0.014, -0.014]], [230, [-0.348, -0.010, -0.032]], [231, [-0.344, -0.006, -0.050]], [232, [-0.304, -0.003, -0.035]], [233, [-0.264, 0.001, -0.020]], [234, [-0.225, 0.004, -0.005]], [235, [-0.185, 0.007, 0.010]], [236, [-0.145, 0.010, 0.025]], [237, [-0.106, 0.014, 0.040]], [238, [-0.066, 0.017, 0.055]], [239, [-0.026, 0.020, 0.070]]])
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