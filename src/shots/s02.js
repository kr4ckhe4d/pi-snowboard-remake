import { track } from "../timeline.js";

// S02 32-49: low close-up from the side, slowly pushing in; rider faces picture-right, chest out.
// The camera stands nearly on the snow and creeps toward the rider.
export default {
  id: "S02",
  cast: ["rider"],
  fov: 30,
  cam: {
    pos: track([[32, [0, 0.2, 0]], [40, [-0.04, 0.2, -0.25]], [49, [-0.05, 0.2, -0.45]]]),
    look: track([[32, [0, 0.52, -9.99]], [40, [-0.04, 0.57, -10.25]], [49, [-0.05, 0.57, -10.45]]]),
  },
  rider: {
    pos: track([[32, [-0.08, 0, -4.05]], [49, [-0.08, 0, -4.05]]]),
    yaw: track([[32, Math.PI / 2 - 0.35], [49, Math.PI / 2 - 0.35]]),
    boardYaw: track([[32, -1.22], [49, -1.22]]),
  },
  decor: [
    { t: "tree", p: [-3.5, -9], s: 1.2 }, { t: "tree", p: [2.8, -10], s: 1.4 }, { t: "tree", p: [0.5, -13], s: 1.0 },
    { t: "hill", p: [5, -20], s: 4 }, { t: "hill", p: [-4, -24], s: 3.5 },
  ],
};