import { track } from "../timeline.js";

// S16 526-554: the 2027 banner and the groove, seen from higher up; the camera pulls up and
// back until the whole course is seen steeply from above.
export default {
  id: "S16",
  cast: ["banner2027", "banner2026"],
  fov: 40,
  cam: {
    pos: track([[526, [0, 1.2, 2.2]], [534, [0, 3.5, 4.5]], [554, [0, 8, 9]]]),
    look: track([[526, [0, 0.8, 0]], [554, [0, 0, -2]]]),
  },
  place: {
    banner2027: track([[526, [0, 0, 0]], [554, [0, 0, 0]]]),
    banner2026: track([[554, [0, 0, -6]], [554, [0, 0, -6]]]),
  },
};
