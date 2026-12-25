import { track } from "../timeline.js";

// S10 273-360: bell left, rider low beside it; wreath sweeps in from the left front; the rider
// crouches, takes off at 346 and spins a full turn in the air.
export default {
  id: "S10",
  cast: ["rider", "bell", "wreath"],
  fov: 36,
  cam: {
    pos: track([[273, [0, 0.6, 3.0]], [300, [0, 0.8, 3.6]], [345, [0, 0.9, 4.2]], [360, [0, 1.6, 5.0]]]),
    look: track([[273, [0, 0.7, 0]], [300, [0, 0.7, 0]], [360, [0, 1.0, 0]]]),
  },
  place: {
    bell: track([[273, [-1.3, 0, 0.2]], [360, [-1.3, 0, 0.2]]]),
    wreath: track([[315, [-2.6, 0, 1.2]], [319, [0.9, 0, 0.3]], [327, [1.0, 0, 0.2]]]),
  },
  rider: {
    pos: track([[273, [-0.6, 0, 0.4]], [300, [0, 0, 0.2]], [321, [0.8, 0, 0.4]], [339, [0.9, 0.3, 0.3]], [346, [0.4, 1.0, 0.2]], [360, [0.2, 0.1, 0.2]]]),
    lean: track([[273, 0.8], [282, 0.6], [300, 0], [339, 0.6]]),
    yaw: track([[345, 0], [351, Math.PI], [357, Math.PI * 1.75], [360, Math.PI * 2]]),
  },
};
