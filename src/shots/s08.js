import { track } from "../timeline.js";

// S08 212-239: closer; the board is on its edge with spray while the rider reaches out and
// touches the cuff of the stocking (222-234); the camera eases back.
export default {
  id: "S08",
  cast: ["rider", "stocking"],
  fov: 32,
  cam: {
    pos: track([[212, [0, 0.78, -0.54]], [222, [-0.03, 0.79, -0.33]], [231, [-0.01, 0.81, 0.16]], [239, [0.03, 0.79, 0.71]]]),
    look: track([[212, [0, 0.38, -10.53]], [222, [-0.03, 0.33, -10.32]], [231, [0.01, 0.35, -10.26]], [239, [0.03, 0.39, -9.28]]]),
  },
  place: { stocking: track([[212, [0.23, 0, -5.73]], [239, [0.23, 0, -5.73]]]) },
  rider: {
    pos: track([[212, [-0.5, 0, -5.9]], [222, [-0.55, 0, -4.83]], [231, [-0.5, 0, -4.59]], [239, [-0.37, 0, -4.39]]]),
    yaw: track([[212, 1.2], [239, 1.2]]),
    boardRoll: track([[212, 0.5], [231, 0.5], [239, 0.2]]),
    lean: track([[212, 0], [222, -0.4], [231, -0.4], [239, 0]]),
  },
  decor: [
    { t: "tree", p: [-3.6, -9], s: 1.3 }, { t: "tree", p: [-2, -11], s: 1.2 },
    { t: "tree", p: [1.2, -11], s: 1.2 }, { t: "tree", p: [2.8, -13], s: 1.3 },
    { t: "hill", p: [5, -24], s: 4.5 },
  ],
};