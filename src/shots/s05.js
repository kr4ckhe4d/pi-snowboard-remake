import { track } from "../timeline.js";

// S05 120-134: face-on close-up, arms out, board nose at the lower left; the blurred snowman
// passes from right to left behind. The rider leans ~20 degrees.
export default {
  id: "S05",
  cast: ["rider", "snowman"],
  fov: 30,
  cam: {
    pos: track([[120, [0, 0.75, 0]], [134, [0, 0.75, 0]]]),
    look: track([[120, [0, 0.75, -10]], [134, [0, 0.7, -10]]]),
  },
  place: { snowman: track([[120, [1.6, 0, -4.5]], [126, [0, 0, -4.5]], [134, [-1.8, 0, -4.5]]]) },
  rider: {
    pos: track([[120, [0, -0.04, -3.17]], [126, [0, 0, -3.2]], [134, [0.1, 0, -3.15]]]),
    yaw: track([[120, 0], [134, 0]]),
    boardYaw: track([[120, -1.88], [126, -1.58], [134, -1.88]]),
    boardPitch: track([[120, 0.08], [126, 0.56], [134, 0.18]]),
    lean: track([[120, 0.09], [126, -0.36], [134, -0.36]]),
    headTilt: track([[120, 0.32], [126, 0.48], [134, -0.54]]),
    boardOff: track([[120, [0.16, 0.14, 0]], [126, [-0.05, 0, 0]], [134, [-0.39, 0, 0.01]]])
  },
  decor: [
    { t: "tree", p: [-2.5, -11], s: 1.4 }, { t: "tree", p: [1, -12], s: 1.5 }, { t: "tree", p: [3, -14], s: 1.2 },
    { t: "hill", p: [5, -26], s: 4.5 },
  ],
};