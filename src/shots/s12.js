import { track } from "../timeline.js";

// S12 393-454: the camera shoots up into a high view, the rider carves round the beanie; the
// house comes in at the left; from 441 the camera dives down to them.
export default {
  id: "S12",
  cast: ["rider", "beanie", "wreath", "house"],
  fov: 40,
  cam: {
    pos: track([[393, [0, 1.2, 4.4]], [405, [0, 4.5, 6.5]], [414, [0, 5.5, 7.0]], [444, [0, 3.0, 5.0]], [454, [0, 1.0, 3.6]]]),
    look: track([[393, [0, 0.7, 0]], [414, [0, 0.4, 0]], [454, [0, 0.7, 0]]]),
  },
  place: {
    beanie: track([[393, [0, 0, 0]], [454, [0, 0, 0]]]),
    wreath: track([[426, [2.4, 0, -1]], [454, [1.6, 0, -0.6]]]),
    house: track([[423, [-2.6, 0, 0.6]], [435, [-1.6, 0, 0.3]], [454, [-1.4, 0, 0.2]]]),
  },
  rider: {
    pos: track([[393, [0.8, 0, 0.6]], [414, [-0.8, 0, 0.9]], [426, [-1.6, 0, 0.4]], [435, [-1.8, 0, -0.4]], [444, [-1.2, 0, -0.8]], [454, [-0.6, 0, -0.4]]]),
    lean: track([[393, 0], [414, 0.5], [444, 0.4], [454, 0]]),
  },
};
