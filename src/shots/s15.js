import { track } from "../timeline.js";

// S15 488-525: rider at the right edge facing left; the 2027 banner passes over the camera;
// it hops under the banner (504-507) and jumps past the camera on the right (510-516).
export default {
  id: "S15",
  cast: ["rider", "banner2027"],
  fov: 38,
  cam: {
    pos: track([[488, [0, 0.9, 3.0]], [504, [0, 1.2, 2.6]], [516, [0, 1.0, 2.2]], [525, [0, 1.4, 2.8]]]),
    look: track([[488, [0.4, 0.8, 0]], [504, [0, 1.2, 0]], [516, [-0.4, 0.8, 0]], [525, [0, 1.0, 0]]]),
  },
  place: { banner2027: track([[488, [0, 1.6, 0.6]], [525, [0, 1.7, 0.2]]]) },
  rider: {
    pos: track([[488, [1.2, 0, 0.2]], [498, [0.4, 0, 0]], [504, [0, 0.35, -0.2]], [507, [0, 0.3, -0.2]], [513, [-0.8, 0.6, 0.6]], [516, [-1.6, 0.2, 1.0]], [525, [-2.0, 0, 0.6]]]),
    yaw: track([[488, -Math.PI / 2], [497, 0], [516, -Math.PI / 2]]),
  },
};
