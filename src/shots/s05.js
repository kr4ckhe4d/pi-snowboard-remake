import { track } from "../timeline.js";

// S05 120-134: face-on close-up, arms out, the blurred snowman passes right to left behind.
export default {
  id: "S05",
  cast: ["rider", "snowman"],
  fov: 30,
  cam: {
    pos: track([[120, [0, 0.7, 2.4]], [134, [0, 0.7, 2.1]]]),
    look: track([[120, [0, 0.65, 0]], [134, [0, 0.65, 0]]]),
  },
  place: { snowman: track([[120, [2.4, 0, -1.6]], [134, [-2.4, 0, -1.6]]]) },
  rider: { pos: track([[120, [0, 0, 0]], [134, [0, 0, 0]]]), lean: track([[120, 0.2], [134, 0.35]]) },
};
