import { track } from "../timeline.js";

// S11 361-392: lands leaning; the beanie sweeps in from the right and stands left, rider right
// of it with one arm raised; the camera hardly moves.
export default {
  id: "S11",
  cast: ["rider", "beanie"],
  fov: 34,
  cam: {
    pos: track([[361, [0, 0.8, 3.6]], [392, [0, 0.8, 3.4]]]),
    look: track([[361, [0, 0.7, 0]], [392, [0, 0.7, 0]]]),
  },
  place: { beanie: track([[363, [2.4, 0, 0.8]], [366, [-1.1, 0, 0.2]], [392, [-1.2, 0, 0.2]]]) },
  rider: {
    pos: track([[361, [0.6, 0, 0.4]], [392, [0.8, 0, 0.3]]]),
    lean: track([[361, 0.7], [372, 0]]),
  },
};
