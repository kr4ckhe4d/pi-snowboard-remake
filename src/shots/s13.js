import { track } from "../timeline.js";

// S13 455-463: rider at the left of the house, goggles and headphone rings shining cyan;
// it slides right in front of the house.
// Cameras solved offline (scripts/solve-t03b.mjs) from the house boxes at 455/459; the 463
// camera continues the path (house covered there). House and wreath stay at their S12 worlds.
export default {
  id: "S13",
  cast: ["rider", "wreath", "house"],
  fov: 34,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.015,
  sky: { top: "#8a9aa6" },
  snow: 0.9,
  cam: {
    pos: track([[455, [-1.58, 1.32, -13.66]], [459, [-1.54, 1.2, -13.62]], [463, [-0.24, 1.0, -11.99]]]),
    look: track([[455, [-1.58, 0.54, -18.6]], [459, [-1.54, 0.52, -18.57]], [463, [-0.24, 0.43, -16.96]]]),
  },
  place: {
    house: track([[455, [-1.6, 0, -20.2]], [459, [-1.6, 0, -20.2]], [463, [-1.6, 0, -20.2]]]),
    wreath: track([[455, [0.18, 0, -42.3]], [459, [-0.53, 0, -39.0]], [463, [0.02, 0, -40.5]]]),
  },
  // rider tracks from scripts/fit-t02.mjs (yaw locked to the sheet, y 0)
  rider: {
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
    headNod: track([[455, 0.1526], [459, 0.0985], [463, 0.2951]]),
    headTurn: track([[455, 0.4968], [459, 0.5402], [463, 0.7104]]),
    headTilt: track([[455, -0.1], [459, 0.04], [463, 0.04]]),
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    yaw: track([[455, 0.1], [459, 0.1], [463, 0.2]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): flat on the snow, the underside showing
    boardYaw: track([[455, -0.66], [459, -0.6], [463, -1.08]]),
    boardRoll: track([[455, -0.27], [459, -0.27], [463, 0.35]]),
    boardPitch: track([[455, -0.01], [459, -0.02], [463, 0.05]]),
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