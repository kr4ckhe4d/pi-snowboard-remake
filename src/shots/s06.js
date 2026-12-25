import { track } from "../timeline.js";

// S06 135-169: bauble centre front, rider leans on it as in S03; from 160 rides left and pops
// off the snow at 167-169.
export default {
  id: "S06",
  cast: ["rider", "bauble"],
  fov: 36,
  cam: {
    pos: track([[135, [0, 0.75, 4.0]], [169, [0.2, 0.9, 4.6]]]),
    look: track([[135, [0, 0.7, 0]], [169, [0.2, 0.8, 0]]]),
  },
  place: { bauble: track([[135, [0, 0.45, 0.8]], [150, [0.1, 0.45, 0.6]], [165, [2.2, 0.45, 0.4]]]) },
  rider: {
    pos: track([[135, [0.3, 0, 0.2]], [156, [0.6, 0, 0.3]], [169, [0.9, 0.5, 0.4]]]),
    lean: track([[135, 0], [144, 0.6], [156, 0.7], [162, 0]]),
  },
};
