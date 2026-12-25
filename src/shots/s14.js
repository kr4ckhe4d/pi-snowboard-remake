import { track } from "../timeline.js";

// S14 464-487: rider rides right and towards us, the house leaves left; the camera rises
// (474-480: nothing but snow behind) and sinks again; the rider leans more and more.
// Cameras solved offline (scripts/solve-t03b.mjs): height/ground from the wreath boxes at
// 464-477 (wreath world carried from S12/S13), 483/487 by eye (no still things measured).
export default {
  id: "S14",
  cast: ["rider", "wreath", "house"],
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.04,
  sky: { top: "#76909f" },
  // T05 session 21: sunlit snow read +11 L and the mid band +13 L over the original at f471
  // (keys snowLit #d3cdd1): weaker sun, a touch less albedo
  snow: 0.91,
  light: { sunInt: 5.9 },
  shade: [{ p: [-9, -12], h: 3, w: 14, yaw: -1.044 }],
  cam: {
    pos: track([
      [464, [-2.74, 1.04, -2.16]], [471, [-0.46, 1.1, -7.15]], [477, [2.86, 2.3, -6.62]],
      [483, [3.6, 1.5, -7.1]], [487, [4.2, 1.0, -7.3]],
    ]),
    look: track([
      [464, [-2.74, 0.68, -7.15]], [471, [-0.46, 0.55, -12.12]], [477, [2.86, 0.9, -11.6]],
      [483, [3.6, 0.42, -12.0]], [487, [4.2, 0.55, -12.27]],
    ]),
  },
  place: {
    // the house is not measured here; slide it out to the left so it leaves the picture as in the original
    house: track([[464, [-6.5, 0, -19]], [467, [-5, 0, -16]], [471, [-10, 0, -12]], [477, [-12, 0, -10]], [483, [-12, 0, -10]], [487, [-12, 0, -10]]]),
    wreath: track([[464, [-0.06, 0, -37.46]], [471, [0.08, 0, -44.07]], [477, [-0.52, 0, -43.71]]]),
  },
  // rider tracks from scripts/fit-t02.mjs (yaw locked to the sheet, y 0)
  rider: {
    pos: track([
      [464, [-3.85, 0, -10.86]], [471, [-0.71, 0, -13.35]], [477, [2.71, 0, -13.18]], [483, [4.19, 0, -12.96]],
      [487, [4.97, 0, -13.92]],
    ]),
    lean: track([[464, 0.03], [471, 0.09], [477, 0.31], [483, 1.07], [487, 0.63]]),
    yaw: track([[464, -0.2], [471, 0.1], [477, 0.3], [483, 0.4], [487, 0.5]]),
    boardPitch: track([[464, 0.45], [471, -0.48], [477, 0.6], [483, 0.5], [487, -0.4]]),
    boardOff: track([[464, [0.1, 0.09, 0.18]], [471, [0.07, 0.06, -0.03]], [477, [-0.01, 0.17, 0.16]], [483, [-0.39, -0.04, 0.43]], [487, [-0.1, -0.09, 0.09]]]),
  },
  // face towards the camera (the sheet shows the front); the fitter's yaw is untrustworthy
  fitLock: (ch, f) => (ch === "yaw" ? { 464: -0.2, 471: 0.1, 477: 0.3, 483: 0.4, 487: 0.5 }[f] : ch === "y" ? 0 : undefined),
  // skyline: a nearer spruce row whose tops reach the top of the picture, a farther row and
  // hills beyond
  decor: [
    { t: "tree", p: [-11, -58], s: 3.2, y: -1.4 }, { t: "tree", p: [-8, -64], s: 3.5, y: -1.5 },
    { t: "tree", p: [-5, -60], s: 3.3, y: -1.4 }, { t: "tree", p: [-2, -66], s: 3.6, y: -1.6 },
    { t: "tree", p: [1, -61], s: 3.4, y: -1.5 }, { t: "tree", p: [4, -67], s: 3.6, y: -1.6 },
    { t: "tree", p: [7, -62], s: 3.3, y: -1.4 }, { t: "tree", p: [10, -66], s: 3.5, y: -1.5 },
    { t: "tree", p: [-6, -105], s: 4.2, y: -1.9 }, { t: "tree", p: [-2, -115], s: 4.6, y: -2.0 },
    { t: "tree", p: [2, -108], s: 4.3, y: -1.9 }, { t: "tree", p: [6, -118], s: 4.7, y: -2.1 },
    { t: "tree", p: [10, -110], s: 4.3, y: -2.0 },
    { t: "hill", p: [-20, -220], s: 25 }, { t: "hill", p: [20, -260], s: 35 }, { t: "hill", p: [0, -300], s: 45 },
  ],
};