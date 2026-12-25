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
    boardPitch: track([[212, -0.098], [213, -0.099], [214, -0.101], [215, -0.102], [216, -0.104], [217, -0.105], [218, -0.106], [219, -0.108], [220, -0.109], [221, -0.111], [222, -0.112], [223, -0.086], [224, -0.060], [225, -0.035], [226, -0.009], [227, 0.017], [228, 0.043], [229, 0.068], [230, 0.094], [231, 0.120], [232, 0.120], [233, 0.120], [234, 0.120], [235, 0.120], [236, 0.120], [237, 0.120], [238, 0.120], [239, 0.120]]),
    boardYaw: track([[212, 6.001], [213, 6.023], [214, 6.047], [215, 6.074], [216, 6.100], [217, 6.126], [218, 6.150], [219, 6.170], [220, 6.187], [221, 6.197], [222, 6.201], [223, 6.276], [224, 6.348], [225, 6.416], [226, 6.481], [227, 6.545], [228, 6.608], [229, 6.671], [230, 6.734], [231, 6.799], [232, 6.792], [233, 6.784], [234, 6.776], [235, 6.767], [236, 6.759], [237, 6.751], [238, 6.742], [239, 6.734]]),
    boardRoll: track([[212, -0.348], [213, -0.338], [214, -0.328], [215, -0.318], [216, -0.308], [217, -0.298], [218, -0.288], [219, -0.278], [220, -0.268], [221, -0.258], [222, -0.248], [223, -0.146], [224, -0.043], [225, 0.059], [226, 0.162], [227, 0.264], [228, 0.367], [229, 0.469], [230, 0.572], [231, 0.674], [232, 0.676], [233, 0.679], [234, 0.681], [235, 0.684], [236, 0.686], [237, 0.689], [238, 0.692], [239, 0.694]]),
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
    boardOff: track([[212, [0.116, 0.026, 0.314]], [213, [0.061, 0.016, 0.289]], [214, [0.006, 0.007, 0.264]], [215, [-0.050, -0.003, 0.238]], [216, [-0.105, -0.012, 0.213]], [217, [-0.160, -0.022, 0.188]], [218, [-0.215, -0.032, 0.163]], [219, [-0.270, -0.041, 0.138]], [220, [-0.326, -0.051, 0.112]], [221, [-0.381, -0.060, 0.087]], [222, [-0.436, -0.070, 0.062]], [223, [-0.424, -0.063, 0.050]], [224, [-0.413, -0.056, 0.037]], [225, [-0.401, -0.049, 0.025]], [226, [-0.390, -0.042, 0.012]], [227, [-0.378, -0.034, -0.000]], [228, [-0.367, -0.027, -0.013]], [229, [-0.355, -0.020, -0.025]], [230, [-0.344, -0.013, -0.038]], [231, [-0.332, -0.006, -0.050]], [232, [-0.294, -0.002, -0.035]], [233, [-0.257, 0.002, -0.020]], [234, [-0.220, 0.006, -0.005]], [235, [-0.182, 0.010, 0.010]], [236, [-0.144, 0.014, 0.025]], [237, [-0.107, 0.018, 0.040]], [238, [-0.069, 0.022, 0.055]], [239, [-0.032, 0.026, 0.070]]])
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