import { track } from "../timeline.js";

// S02 32-49: low close-up from the side, slowly pushing in; rider faces picture-right, chest out.
// The camera stands nearly on the snow and creeps toward the rider.
export default {
  id: "S02",
  cast: ["rider"],
  fov: 30,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.05,
  cam: {
    pos: track([[32, [0, 0.2, 0]], [40, [-0.04, 0.2, -0.25]], [49, [-0.05, 0.2, -0.45]]]),
    look: track([[32, [0, 0.52, -9.99]], [40, [-0.04, 0.57, -10.25]], [49, [-0.05, 0.57, -10.45]]]),
  },
  // fitLock: the chest faces the camera and the board lies side-on; the fitter (scripts/fit-t02.mjs)
  // keeps these channels at these values and moves only root, lean and board offset
  fitLock: { yaw: 0, boardYaw: 0 },
  rider: {
    pos: track([[32, [-0.18, 0, -3.53]], [39, [-0.18, 0, -3.53]], [49, [-0.16, 0.01, -3.37]]]),
    yaw: track([[32, 0], [49, 0]]),
    boardYaw: track([[32, 0], [49, 0]]),
    lean: track([[32, 0.07], [39, 0.07], [49, 0.14]]),
    headTilt: track([[32, 0.45], [39, 0.45], [49, 0.45]]),
    boardOff: track([[32, [0.1, 0.05, -0.45]], [39, [0.1, 0.07, -0.43]], [49, [0.08, 0.04, -0.45]]])
  },
  decor: [
    { t: "tree", p: [-3.5, -9], s: 1.2 }, { t: "tree", p: [2.8, -10], s: 1.4 }, { t: "tree", p: [0.5, -13], s: 1.0 },
    { t: "hill", p: [5, -20], s: 4 }, { t: "hill", p: [-4, -24], s: 3.5 },
  ],
};