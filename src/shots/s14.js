import { track } from "../timeline.js";

// S14 464-487: rider rides right and towards us, the house leaves left; the camera rises
// (474-480: nothing but snow behind) and sinks again; the rider leans more and more.
// Cameras solved offline (scripts/solve-t03b.mjs): height/ground from the wreath boxes at
// 464-477 (wreath world carried from S12/S13), 483/487 by eye (no still things measured).
export default {
  id: "S14",
  cast: ["rider", "wreath", "house"],
  fov: 36,
  cam: {
    pos: track([
      [464, [-2.74, 1.04, 17.44]], [471, [-0.46, 1.1, 12.45]], [477, [2.86, 2.3, 12.68]],
      [483, [3.6, 1.5, 12.2]], [487, [4.2, 1.0, 12.0]],
    ]),
    look: track([
      [464, [-2.74, 0.68, 12.45]], [471, [-0.46, 0.55, 7.48]], [477, [2.86, 0.9, 7.88]],
      [483, [3.6, 0.42, 7.32]], [487, [4.2, 0.55, 7.02]],
    ]),
  },
  place: {
    house: track([[464, [-1.6, 0, -0.3]], [471, [-1.6, 0, -0.3]], [477, [-1.6, 0, -0.3]], [483, [-1.6, 0, -0.3]], [487, [-1.6, 0, -0.3]]]),
    wreath: track([[464, [-0.06, 0, -17.86]], [471, [0.08, 0, -24.47]], [477, [-0.52, 0, -24.54]]]),
  },
  // rider tracks from scripts/fit-t02.mjs (yaw locked to the sheet, y 0)
  rider: {
    pos: track([
      [464, [-3.83, 0, 8.86]], [471, [-0.71, 0, 6.08]], [477, [2.76, 0, 6.59]], [483, [4.19, 0, 6.33]],
      [487, [4.98, 0, 5.42]],
    ]),
    lean: track([[464, 0.04], [471, 0.09], [477, 0.36], [483, 1.07], [487, 0.63]]),
    yaw: track([[464, -0.2], [471, 0.1], [477, 0.3], [483, 0.4], [487, 0.5]]),
    boardPitch: track([[464, -0.14], [471, -0.6], [477, 0.18], [483, 0.55], [487, -0.6]]),
    boardOff: track([[464, [0.08, 0.1, 0.17]], [471, [0.05, 0.06, 0.04]], [477, [-0.01, 0.21, 0]], [483, [-0.39, -0.04, 0.43]], [487, [-0.12, -0.07, 0.07]]]),
  },
  // face towards the camera (the sheet shows the front); the fitter's yaw is untrustworthy
  fitLock: (ch, f) => (ch === "yaw" ? { 464: -0.2, 471: 0.1, 477: 0.3, 483: 0.4, 487: 0.5 }[f] : ch === "y" ? 0 : undefined),
  // skyline: spruce rows at the horizon, hills beyond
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