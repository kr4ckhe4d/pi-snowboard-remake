import { track } from "../timeline.js";

// S13 455-463: rider at the left of the house, goggles and headphone rings shining cyan;
// it slides right in front of the house.
// Cameras solved offline (scripts/solve-t03b.mjs) from the house boxes at 455/459; the 463
// camera continues the path (house covered there). House and wreath stay at their S12 worlds.
export default {
  id: "S13",
  cast: ["rider", "wreath", "house"],
  fov: 34,
  cam: {
    pos: track([[455, [-1.58, 1.32, 6.04]], [459, [-1.54, 1.2, 6.08]], [463, [-0.24, 1.0, 7.61]]]),
    look: track([[455, [-1.58, 0.54, 1.1]], [459, [-1.54, 0.52, 1.13]], [463, [-0.24, 0.43, 2.64]]]),
  },
  place: {
    house: track([[455, [-1.6, 0, -0.3]], [459, [-1.6, 0, -0.3]], [463, [-1.6, 0, -0.3]]]),
    wreath: track([[455, [0, 0, -18.7]], [459, [0, 0, -18.7]], [463, [0, 0, -18.7]]]),
  },
  // rider tracks from scripts/fit-t02.mjs (yaw locked to the sheet, y 0)
  rider: {
    pos: track([[455, [-2.1, 0, 0.29]], [459, [-2.1, 0, 0.07]], [463, [-0.68, 0, 1.81]]]),
    lean: track([[455, 0.08], [459, 0.04], [463, 0.17]]),
    yaw: track([[455, 0.1], [459, 0.1], [463, 0.2]]),
    boardYaw: track([[455, 0.38], [459, 0.69], [463, -0.09]]),
    boardOff: track([[455, [-0.01, 0.14, -0.22]], [459, [0, 0, -0.42]], [463, [-0.01, -0.01, -0.22]]]),
  },
  // face towards the camera (the sheet shows the front); the fitter's yaw is untrustworthy
  fitLock: (ch, f) => (ch === "yaw" ? { 455: 0.1, 459: 0.1, 463: 0.2 }[f] : ch === "y" ? 0 : undefined),
  // skyline: spruce rows at the horizon (0.24-0.31), hills beyond, like S11
  decor: [
    { t: "tree", p: [-4, -26], s: 6.2, y: -2.8 }, { t: "tree", p: [-1.8, -28], s: 5.5, y: -2.5 },
    { t: "tree", p: [0.4, -25.6], s: 6.4, y: -2.9 }, { t: "tree", p: [2.6, -28.4], s: 5.6, y: -2.5 },
    { t: "tree", p: [4.8, -26.2], s: 6.2, y: -2.8 },
    { t: "tree", p: [-6, -35], s: 7.9, y: -3.55 }, { t: "tree", p: [-3.6, -39], s: 7.0, y: -3.15 },
    { t: "tree", p: [-1.2, -34.5], s: 8.2, y: -3.7 }, { t: "tree", p: [1.2, -38.5], s: 7.2, y: -3.25 },
    { t: "tree", p: [3.6, -35.5], s: 8.0, y: -3.6 }, { t: "tree", p: [6, -39], s: 7.0, y: -3.15 },
    { t: "hill", p: [-6, -42], s: 14 }, { t: "hill", p: [5, -52], s: 18 }, { t: "hill", p: [0, -66], s: 22 },
  ],
};