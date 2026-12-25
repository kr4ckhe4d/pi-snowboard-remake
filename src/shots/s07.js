import { track } from "../timeline.js";

// S07 170-211: cut in the jump, board nose up; lands ~184; stocking sweeps in and stands right;
// the rider spins, back towards us at 195-201, facing right by 211.
export default {
  id: "S07",
  cast: ["rider", "stocking"],
  fov: 38,
  cam: {
    pos: track([[170, [0, 0.35, 3.4]], [184, [0, 0.5, 3.6]], [192, [0, 0.8, 4.0]], [211, [0.2, 0.8, 4.4]]]),
    look: track([[170, [0, 0.9, 0]], [184, [0, 0.7, 0]], [211, [0.2, 0.7, 0]]]),
  },
  place: { stocking: track([[185, [-2.4, 0, 1.2]], [187, [1.2, 0, 0.2]], [211, [1.3, 0, 0.2]]]) },
  rider: {
    pos: track([[170, [0, 0.4, 0]], [177, [0, 1.1, 0]], [184, [0, 0.15, 0]], [211, [0.2, 0, 0]]]),
    boardRoll: track([[170, 0.8], [180, 0.7], [186, 0]]),
    yaw: track([[186, 0], [198, Math.PI], [204, Math.PI * 1.5], [211, Math.PI * 2]]),
  },
};
