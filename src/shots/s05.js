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
    pos: track([[120, [0, 0, -2.59]], [134, [0, 0, -2.59]]]),
    yaw: track([[120, 0], [134, 0]]),
    boardYaw: track([[120, -2.09], [134, -2.09]]),
    lean: track([[120, -0.2], [134, -0.35]]),
  },
  decor: [
    { t: "tree", p: [-2.5, -11], s: 1.4 }, { t: "tree", p: [1, -12], s: 1.5 }, { t: "tree", p: [3, -14], s: 1.2 },
    { t: "hill", p: [5, -26], s: 4.5 },
  ],
};