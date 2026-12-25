import { track } from "../timeline.js";

// S04 78-119: gift and banner slide out right, snowman sweeps in from the left front and stands
// right; the rider drops into a carve, then swings up heading right in front of it.
export default {
  id: "S04",
  cast: ["rider", "gift", "snowman", "banner2026"],
  fov: 36,
  cam: {
    pos: track([[78, [0, 0.8, 4.2]], [119, [0.3, 0.85, 4.8]]]),
    look: track([[78, [0, 0.7, 0]], [119, [0.2, 0.7, 0]]]),
  },
  place: {
    gift: track([[78, [1.1, 0, 0.2]], [90, [2.8, 0, -1.2]]]),
    banner2026: track([[78, [-0.5, 0, -5]], [90, [2.5, 0, -6]]]),
    snowman: track([[92, [-2.6, 0, 1.6]], [96, [1.3, 0, 0.3]], [119, [1.4, 0, 0.2]]]),
  },
  rider: {
    pos: track([[78, [-0.8, 0, 0.4]], [90, [-0.2, 0, 0.2]], [96, [-0.4, 0, 0.3]], [108, [0, 0, 0.6]], [119, [0.9, 0, 0.4]]]),
    lean: track([[78, 0], [102, 0.8], [108, 0.9], [114, 0]]),
  },
};
