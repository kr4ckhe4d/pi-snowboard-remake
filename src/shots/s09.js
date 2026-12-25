import { track } from "../timeline.js";

// S09 240-272: wide and high, following the rider to the right; the bell comes in at the right.
export default {
  id: "S09",
  cast: ["rider", "stocking", "bell"],
  fov: 40,
  cam: {
    pos: track([[240, [0, 2.2, 6.5]], [272, [1.6, 2.0, 6.0]]]),
    look: track([[240, [0, 0.6, 0]], [272, [1.2, 0.6, 0]]]),
  },
  place: {
    stocking: track([[240, [-1.4, 0, 0]], [272, [-1.4, 0, 0]]]),
    bell: track([[264, [2.6, 0, 0.4]], [272, [1.8, 0, 0.2]]]),
  },
  rider: { pos: track([[240, [-1.6, 0, 0.4]], [258, [0.4, 0, 0.2]], [272, [1.6, 0, 0]]]) },
};
