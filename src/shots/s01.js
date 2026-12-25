import { track } from "../timeline.js";

// S01 0-31: start gate from the front; the rider comes from under the 2026 banner straight at us,
// the picture is tilted ~3 deg and levels out while the camera moves back.
// World: the camera looks along -z, picture-right is +x, the snow is y = 0 (src/solve.js).
export default {
  id: "S01",
  cast: ["rider", "banner2026"],
  fov: 34,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.045,
  sky: { top: "#7a94a8" },
  snow: 1.0,
  // T05: firs outside the picture cast the blue bands across the foreground snow
  shade: [
    { p: [-8.1, 1.1], h: 2.6, w: 16, yaw: -1.044 },
    { p: [-7, -6], h: 3, w: 14, yaw: -1.044 },
  ],
  cam: {
    pos: track([[0, [0.04, 1.23, -1.22]], [9, [-0.03, 0.92, -0.46]], [21, [-0.03, 0.85, 0.14]], [31, [0.03, 0.84, 1.54]]]),
    look: track([[0, [0.04, 0.56, -11.2]], [9, [-0.03, 0.43, -10.45]], [21, [-0.03, 0.36, -9.85]], [31, [0.03, 0.29, -8.44]]]),
    roll: track([[0, 0.05], [31, 0]]),
  },
  place: { banner2026: track([[0, [-0.03, 0, -9.4]], [31, [-0.03, 0, -9.4]]]) },
  rider: {
    pos: track([[0, [-0.12, 0, -10.7]], [9, [-0.18, 0, -8.2]], [21, [-0.17, 0, -5.7]], [31, [-0.1, 0, -3.6]]]),
    yaw: track([[0, 0], [31, 0]]),
    boardYaw: track([[0, -Math.PI / 2], [31, -Math.PI / 2]]),
    headTilt: track([[0, 0], [31, 0]])
  },
  decor: [
    { t: "tree", p: [-5.5, -7], s: 4.0 }, { t: "tree", p: [-3.4, -9.5], s: 3.4 },
    { t: "tree", p: [-0.6, -11], s: 2.4 }, { t: "tree", p: [3.4, -9], s: 3.4 },
    { t: "tree", p: [5.5, -12], s: 4.2 },
    { t: "hill", p: [6, -24], s: 5.5 }, { t: "hill", p: [-7, -28], s: 4.5 }, { t: "hill", p: [0, -40], s: 7 },
  ],
};