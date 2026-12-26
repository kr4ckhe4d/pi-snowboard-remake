import { track, trackLinear } from "../timeline.js";

// S13 455-463: rider at the left of the house, goggles and headphone rings shining cyan;
// it slides right in front of the house.
// Cameras solved offline (scripts/solve-t03b.mjs) from the house boxes at 455/459; the 463
// camera continues the path (house covered there). House and wreath stay at their S12 worlds.
export default {
  id: "S13",
  cast: ["rider", "wreath", "house", "banner2026", "gift", "stocking"],
  fov: 34,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.015,
  sky: { top: "#8a9bad" },
  snow: 0.9,
  cam: {
    pos: track([[455, [-1.58, 1.32, -13.66]], [459, [-1.54, 1.2, -13.62]], [463, [-0.24, 1.0, -11.99]]]),
    look: track([[455, [-1.58, 0.54, -18.6]], [459, [-1.54, 0.52, -18.57]], [463, [-0.24, 0.43, -16.96]]]),
  },
  place: {
    house: track([[455, [-1.6, 0, -20.2]], [459, [-1.6, 0, -20.2]], [463, [-1.6, 0, -20.2]]]),
    wreath: track([[455, [0.18, 0, -42.3]], [459, [-0.53, 0, -39.0]], [463, [0.02, 0, -40.5]]]),
    // T15z-b2: the passed things at their `far` boxes (scripts/t15zb-place.py); the whole shot
    // is their window (all three far frames are the shot's keys)
    banner2026: track([[455, [0.0, 0, -38.0]], [459, [-0.31, 0, -35.66]], [463, [0.69, 0, -36.97]]]),
    gift: track([[455, [4.0, 0, -60.0]], [459, [3.0, 0, -63.0]], [463, [3.0, 0, -57.0]]]),
    stocking: track([[455, [0.0, 0, -38.0]], [459, [0.0, 0, -38.0]], [463, [1.0, 0, -38.0]]]),
  },
  scale: {
    // T15z-b2: passed things across the whole shot (the cut in and out)
    banner2026: trackLinear([[455, 0.4], [459, 0.4], [463, 0.49]]),
    gift: trackLinear([[455, 0.6], [459, 0.7], [463, 0.6]]),
    stocking: trackLinear([[455, 0.6], [459, 0.5], [463, 0.6]]),
  },
  // rider tracks from scripts/fit-t02.mjs (yaw locked to the sheet, y 0)
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[455, 0.068], [459, 0.069], [463, 0.062], [464, 0.062]]),
    // T10 session 31: the original crouches over the board (head top ~house-sign height); the
    // root drops 0.15 with riderScale 0.75 and boardOff y lifts the deck to the soles
    pos: track([[455, [-2.11, -0.02, -19.61]], [459, [-2.12, -0.01, -19.31]], [463, [-0.69, -0.04, -17.59]]]),
    // T15g1: the original's head sits low at the house (up 1.19-1.26)
    // T15g1 session 73: the remake read the head 0.1-0.12 LOW here before the fold; the fold
    // drops it further, so the drops come back down
    crouch: track([[455, 0.4], [459, 0.3]]),
    lean: track([[455, 0.11], [459, -0.03], [463, 0.14]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[455, 0.3416], [459, 0.277], [463, 0.4218]]),
    headTurn: track([[455, 1.0934], [459, 1.0536], [463, 1.6335]]),
    headTilt: track([[455, 0.0742], [459, 0.1198], [463, 0.0347]]),
    yaw: track([[455, 0.1], [459, 0.1], [463, 0.2]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): flat on the snow, the underside showing
    boardYaw: track([[455, -0.6565], [456, -0.6378], [457, -0.6171], [458, -0.6003], [459, -0.5935], [460, -0.6466], [461, -0.7838], [462, -0.9578], [463, -1.119]]),
    boardRoll: track([[455, -0.5667], [456, -0.5623], [457, -0.5579], [458, -0.5536], [459, -0.5492], [460, -0.6079], [461, -0.5698], [462, -0.4926], [463, -0.4345]]),
    boardPitch: track([[455, -0.0114], [456, -0.0148], [457, -0.0185], [458, -0.0214], [459, -0.0226], [460, -0.0147], [461, 0.0074], [462, 0.0327], [463, 0.0518]]),
    // T10c fit (out/fit-t10c-run2.txt): the board under the feet at the fitted offsets
    boardOff: track([[455, [-0.06, 0.09, 0.04]], [459, [-0.01, 0.08, 0.04]], [463, [-0.05, 0.10, 0.28]]]),
    // T15g1 session 72: the old 0.75 dip read the head high with the new build; the body still
    // reads ~10% big at 455 (x1.37), so a PARTIAL 0.9 comes back on both channels (ratio 1)
    riderScale: track([[455, 0.9], [463, 0.9]]),
    // T10d: boardScale := riderScale so the steady gate's length ratio is 1
    boardScale: track([[455, 0.9], [463, 0.9]]),
    // T10: the sheet shows both arms out to the sides, ~40 deg below horizontal
    armL: track([[455, [0.95, 0, 0]], [459, [0.95, 0, 0]], [463, [0.95, 0, 0]]]),
    armR: track([[455, [0.95, 0, 0]], [459, [0.95, 0, 0]], [463, [0.95, 0, 0]]]),
  },
  // face towards the camera (the sheet shows the front); the fitter's yaw is untrustworthy
  fitLock: (ch, f) => (ch === "yaw" ? { 455: 0.1, 459: 0.1, 463: 0.2 }[f] : ch === "y" ? 0 : undefined),
  // skyline: a nearer spruce row whose tops reach the top of the picture, a farther row and
  // hills beyond (like S09-S11 but farther, the camera is lower here than the S12 high view)
  decor: [
    { t: "tree", p: [-6, -38], s: 2.8 },   // T15e nearer row
    { t: "tree", p: [-3.5, -44], s: 2.5 },  // s161: -3,-40 pushed back+shrunk - stood on the f459 sky calm spot
    { t: "tree", p: [0, -42], s: 2.4 },     // s161: 0,-38 pushed back+shrunk - stood on the f455 sky calm spot
    { t: "tree", p: [3.5, -44], s: 2.5 },   // s161: 3,-40 pushed back+shrunk - stood on the f463 snow calm spot
    { t: "tree", p: [6, -38], s: 2.8 },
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