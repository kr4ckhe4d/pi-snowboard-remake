import { track } from "../timeline.js";

// S13 455-463: rider at the left of the house, goggles and headphone rings shining cyan;
// it slides right in front of the house.
export default {
  id: "S13",
  cast: ["rider", "wreath", "house"],
  fov: 34,
  cam: {
    pos: track([[455, [0, 0.8, 3.2]], [463, [0.2, 0.8, 3.4]]]),
    look: track([[455, [0, 0.7, 0]], [463, [0.1, 0.7, 0]]]),
  },
  place: {
    house: track([[455, [-1.0, 0, 0]], [463, [-1.0, 0, 0]]]),
    wreath: track([[455, [1.4, 0, -0.4]], [463, [1.4, 0, -0.4]]]),
  },
  rider: { pos: track([[455, [-0.8, 0, 0.4]], [463, [0.6, 0, 0.5]]]) },
};
