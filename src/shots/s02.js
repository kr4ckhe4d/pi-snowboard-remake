import { track } from "../timeline.js";

// S02 32-49: low side close-up, slowly pushing in; rider faces picture-right.
export default {
  id: "S02",
  cast: ["rider"],
  fov: 30,
  cam: {
    pos: track([[32, [0.4, 0.62, 2.9]], [49, [0.3, 0.58, 2.3]]]),
    look: track([[32, [0, 0.6, 0]], [49, [0, 0.6, 0]]]),
  },
  rider: { pos: track([[32, [0, 0, 0]], [49, [0, 0, 0]]]), yaw: track([[32, Math.PI / 2], [49, Math.PI / 2]]) },
};
