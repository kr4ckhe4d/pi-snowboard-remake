import { track } from "../timeline.js";

// S01 0-31: start gate from the front, rider comes from under the 2026 banner, picture levels out.
export default {
  id: "S01",
  cast: ["rider", "banner2026"],
  fov: 34,
  cam: {
    pos: track([[0, [0, 0.8, 6.4]], [31, [0, 0.9, 5.2]]]),
    look: track([[0, [0, 0.75, 0]], [31, [0, 0.75, 0]]]),
    roll: track([[0, 0.05], [31, 0]]),
  },
  place: { banner2026: track([[0, [0, 0, -3.5]], [31, [0, 0, -2.6]]]) },
  rider: { pos: track([[0, [0, 0, 3.6]], [31, [0, 0, 1.4]]]) },
};
