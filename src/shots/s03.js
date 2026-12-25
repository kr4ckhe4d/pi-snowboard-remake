import { track } from "../timeline.js";

// S03 50-77: the gift sweeps in from the lower right, stands left; rider leans ~40 deg towards it.
export default {
  id: "S03",
  cast: ["rider", "gift", "banner2026"],
  fov: 36,
  cam: {
    pos: track([[51, [0.2, 0.8, 4.4]], [77, [0.9, 0.85, 5.4]]]),
    look: track([[51, [0, 0.7, 0]], [77, [0, 0.7, 0]]]),
  },
  place: {
    gift: track([[51, [1.6, 0, 1.4]], [57, [-1.1, 0, 0.3]], [77, [-1.2, 0, 0.2]]]),
    banner2026: track([[51, [-0.6, 0, -6]], [77, [-0.4, 0, -5.4]]]),
  },
  rider: {
    pos: track([[51, [0.8, 0, 1.0]], [66, [0.7, 0, 0.5]], [77, [0.8, 0, 0.4]]]),
    lean: track([[51, 0], [60, 0.5], [77, 0.7]]),
  },
};
