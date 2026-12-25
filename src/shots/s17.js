import { track } from "../timeline.js";

// S17 555-674: the closing map from above; all eight things and both banners at their places
// (rough row for now, T03/T16 build it from map.json), the groove lights up, names fade in.
export default {
  id: "S17",
  cast: ["gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house", "banner2026", "banner2027"],
  fov: 40,
  cam: {
    pos: track([[555, [0, 9, 0.01]], [674, [0, 9, 0]]]),
    look: track([[555, [0, 0, 0]], [674, [0, 0, 0]]]),
  },
  place: {
    banner2026: track([[555, [0, 0, 4.5]], [674, [0, 0, 4.5]]]),
    banner2027: track([[555, [0, 0, -5.5]], [674, [0, 0, -5.5]]]),
    gift: track([[555, [-1.5, 0, 3]], [674, [-1.5, 0, 3]]]),
    snowman: track([[555, [1.5, 0, 2]], [674, [1.5, 0, 2]]]),
    bauble: track([[555, [-1.5, 0, 1]], [674, [-1.5, 0, 1]]]),
    stocking: track([[555, [1.5, 0, 0]], [674, [1.5, 0, 0]]]),
    bell: track([[555, [-1.5, 0, -1]], [674, [-1.5, 0, -1]]]),
    wreath: track([[555, [1.5, 0, -2]], [674, [1.5, 0, -2]]]),
    beanie: track([[555, [-1.5, 0, -3]], [674, [-1.5, 0, -3]]]),
    house: track([[555, [1.5, 0, -4]], [674, [1.5, 0, -4]]]),
  },
};
