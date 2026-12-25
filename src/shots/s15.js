import { track } from "../timeline.js";

// S15 488-525: the rider at the right edge, side view facing left; it rides left, turns towards
// us (497) while the 2027 banner passes over the camera; it hops under the banner (504-507) and
// jumps past the camera on the right (510-516). The banner world is the end of the map course
// (scripts/solve-t03c.mjs); the camera creeps up to it from the course side.
export default {
  id: "S15",
  cast: ["rider", "banner2027"],
  // T03d2: at 498 the cloth is clipped full-width and reads x0.72; 1.35 about the cloth centre
  // brings it to ~1.0 and back to 1 by 501 (504-507 read 1.16-1.24 at scale 1)
  scale: { banner2027: track([[495, 1.35], [501, 1.0]]) },
  fov: 40,
  cam: {
    // T03e: 488/492 yaw ~19/26.5 deg to picture-right so the 2027 banner and its posts leave
    // the picture (the original shows none there); the rider is re-fitted under these cameras
    pos: track([
      [488, [-0.29, 1.05, 33.85]], [492, [-0.29, 0.75, 27.4]], [498, [-0.29, 2.4, 28.55]],
      [501, [-0.29, 1.1, 26.2]], [504, [-0.29, 1.75, 27.25]], [507, [-0.29, 2.2, 27.55]],
      [510, [-0.29, 2.25, 26.15]], [513, [-0.29, 2.15, 26.05]], [516, [-0.07, 1.2, 28.95]],
      [522, [-0.29, 1.2, 27.6]], [525, [-0.29, 0.8, 25.7]],
    ]),
    look: track([
      [488, [3.24, 0.3, 23.6]], [492, [1.61, 0.64, 23.6]], [498, [-0.29, -0.2, 23.6]],
      [501, [-0.29, 0.9, 23.6]], [504, [-0.29, 0.9, 23.6]], [507, [-0.29, 0.9, 23.6]],
      [510, [-0.29, 0.1, 23.6]], [513, [-0.29, 0.1, 23.6]], [516, [-0.07, 0.9, 23.6]],
      [522, [-0.29, 0.6, 23.6]], [525, [-0.29, 0.9, 23.6]],
    ]),
  },
  place: { banner2027: track([[488, [-0.29, 0, 23.6]], [525, [-0.29, 0, 23.6]]]) },
  // rider tracks from scripts/fit-t02.mjs at every fitted key (the hop at 504-510 and the
  // fly-past 513-516 need y free); 525 is the exit, extended by hand
  rider: {
    pos: track([
      [488, [3.0, 0.16, 27.45]], [492, [3.72, 0.05, 21.09]], [498, [-0.35, -0.03, 25.13]],
      [501, [-0.23, 0.03, 21.06]], [504, [-0.4, -0.05, 21.63]], [507, [-0.28, -0.1, 21.73]],
      [510, [-0.32, 0.09, 24.04]], [513, [0.05, 0.05, 24.02]], [516, [1.01, 0.01, 22.62]],
      [525, [1.5, 0, 28.5]],
    ]),
    // the fitter's yaw is untrustworthy (the head/body silhouettes are symmetric): locked by
    // eye to the sheet - side view facing left at 488-492, face-on from 497 on
    yaw: track([
      [488, -1.57], [492, -1.57], [498, 0], [501, 0], [504, 0], [507, 0],
      [510, 0], [513, 0], [516, 0.2], [525, 0.2],
    ]),
    lean: track([
      [488, 0.35], [492, 0.2], [498, 0.2], [501, 0.52], [504, -0.03], [507, -0.04],
      [510, -0.43], [513, -0.05], [516, 0.2], [525, 0.2],
    ]),
    boardYaw: track([
      [488, 1.57], [492, 1.57], [498, 1.72], [501, 1.75], [504, 0], [507, 0],
      [510, 0], [513, 0], [516, -0.2], [525, -0.2],
    ]),
    boardOff: track([
      [488, [0.24, -0.14, -0.04]], [492, [0.1, -0.1, 0.04]], [498, [0, 0.03, 0.01]],
      [501, [-0.06, -0.15, -0.15]], [504, [0.16, -0.14, 0.13]], [507, [0.24, -0.15, 0.36]],
      [510, [0.33, -0.15, -0.12]], [513, [0.03, -0.04, -0.01]], [516, [0, 0, 0]],
      [525, [0, 0, 0]],
    ]),
    // T03d2: 498 (board into the camera under the banner) and the 510/513 fly-by read the board
    // x1.67-2.27; the original sees it foreshortened / clipped. Scale keyed at the sampled keys;
    // scaling about the board centre does not move the box centre
    boardScale: track([
      [492, 1], [497, 1], [498, 0.51], [499, 1], [507, 1], [509, 0.6], [513, 0.45], [515, 1], [525, 1],
    ]),
  },
  fitLock: (ch, f) => {
    if (ch === "yaw") return { 488: -1.57, 492: -1.57, 498: 0, 501: 0, 504: 0, 507: 0, 510: 0, 513: 0, 516: 0.2, 525: 0.2 }[f];
    // the board is side-on (long axis across the picture) at every key except the turn at 498-501,
    // where it points a little towards the camera; the fitter's boardYaw wandered (board ended up
    // end-on or missing), so it is locked here by eye from the sheets as well
    if (ch === "boardYaw") return { 488: 1.57, 492: 1.57, 498: 1.72, 501: 1.75, 504: 0, 507: 0, 510: 0, 513: 0, 516: -0.2, 525: -0.2 }[f];
    if (ch === "lean" && f === 510) return -0.05;
    // 516: the rider has left the picture, only the board tip is measured - keep the board under
    // the body (offset 0) so the root goes to the right edge instead of the body staying mid-frame
    if (f === 516 && (ch === "box" || ch === "boy" || ch === "boz")) return 0;
    return undefined;
  },
};