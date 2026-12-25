import { track } from "../timeline.js";

// S14 464-487: rider rides right and towards us, the house leaves left; the camera rises and
// sinks again; the rider leans more and more.
export default {
  id: "S14",
  cast: ["rider", "wreath", "house"],
  fov: 36,
  cam: {
    pos: track([[464, [0, 0.9, 3.4]], [477, [0, 2.6, 4.2]], [487, [0, 1.0, 3.6]]]),
    look: track([[464, [0.2, 0.7, 0]], [477, [0.4, 0.4, 0]], [487, [0.4, 0.7, 0]]]),
  },
  place: {
    wreath: track([[464, [1.4, 0, -0.4]], [487, [2.4, 0, -0.6]]]),
    house: track([[464, [-1.4, 0, 0]], [487, [-3.0, 0, -0.4]]]),
  },
  rider: {
    pos: track([[464, [0, 0, 0.3]], [487, [1.4, 0, 1.2]]]),
    lean: track([[464, 0], [487, 0.6]]),
  },
};
