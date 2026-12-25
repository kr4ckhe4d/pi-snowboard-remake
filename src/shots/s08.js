import { track } from "../timeline.js";

// S08 212-239: closer; the board is on its edge with spray while the rider reaches out and
// touches the cuff of the stocking (222-234); the camera eases back.
export default {
  id: "S08",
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
    // board on its edge, nose down-left about 35 deg (the sheet), easing to flatter at 239
    boardPitch: track([[212, -0.45], [222, -0.6], [231, -0.6], [239, -0.3]]),
    // board on its edge, nose down-LEFT and ~60 deg off side-on (compact box on the sheet):
    // total board yaw = rider yaw + boardYaw ~= pi + 1.1
    boardYaw: track([[212, 4.39], [222, 4.84], [231, 4.64], [239, 4.24]]),
    boardRoll: track([[212, 0.13], [222, 0.18], [231, -0.12], [239, -0.14]]),
    lean: track([[212, 0.05], [222, -0.15], [231, 0.01], [239, -0.01]]),
    // T09: the right arm reaches out and touches the stocking cuff (222-234), the left
    // arm balances out left; both open again at 239
    // T09 session 28: 212/239 the right mitten is folded at the chest (pitch ~-0.9), 222/231 it
    // reaches right to the cuff; the left arm balances out left at 231-239.
    armL: track([[212, [0.4, -0.6, 0]], [222, [0.9, 0.1, 0]], [231, [0.9, 0.1, 0]], [239, [1.1, -0.2, 0]]]),
    armR: track([[212, [0.5, -0.9, 0]], [222, [1.5, -0.25, 0]], [231, [1.5, -0.2, 0]], [239, [0.6, -0.9, 0]]]),
    headTurn: track([[212, 0], [222, 0], [231, 0.1], [239, 0]]),
    headTilt: track([[212, -0.04], [222, 0.07], [231, 0.15], [239, 0.1]]),
    // boardOff is local: pre-rotated so the WORLD pivot sits at the measured board-box centre
    // (left of the body centre at 222/231, level at 239)
    boardOff: track([[212, [-0.11, 0.04, -0.04]], [222, [-0.33, 0, -0.02]], [231, [-0.47, 0, -0.25]], [239, [-0.10, 0.04, -0.13]]])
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