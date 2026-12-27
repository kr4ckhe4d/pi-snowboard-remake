import { track, trackLinear } from "../timeline.js";

// S13 455-463: rider at the left of the house, goggles and headphone rings shining cyan;
// it slides right in front of the house.
// Cameras solved offline (scripts/solve-t03b.mjs) from the house boxes at 455/459; the 463
// camera continues the path (house covered there). House and wreath stay at their S12 worlds.
export default {
  id: "S13",
  // T99g: the cast is rider, wreath, house, banner2026 and stocking - the gate and the stocking
  // stay the NAMED objects (the `behind` gate measures their far boxes at 455/459/463) and the
  // scenery block places and scales them; the snowman and the balls are props of their own.
  // The gift is gone from the cast (the original's "gift" box at 455/459/463 is the far ball's).
  cast: ["rider", "wreath", "house", "banner2026", "stocking"],
  fov: 34,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.0115, // T99f
  // T18c s229: the original's sky above the hills here is cool pale blue, not the warm cream
  // default - set the horizon colour too
  // T37: the sky light casts no shadow here (the brown stain of the
  // jumps was its shadow where the blue is missing); the field and the mounds
  // carry the snow's colour instead
  light: { skyShadow: 0 },
  sky: { top: "#8a9bad", hor: "#a2b2bf" },
  snow: 0.9,
  cam: {
    pos: track([[455, [-1.58, 1.32, -13.66]], [459, [-1.54, 1.2, -13.62]], [463, [-0.24, 1.0, -11.99]]]),
    look: track([[455, [-1.58, 0.54, -18.6]], [459, [-1.54, 0.52, -18.57]], [463, [-0.24, 0.43, -16.96]]]),
  },
  place: {
    // T76: the task's house places measured frame by frame (it goes to the left, behind him), y 0
    house: track([
      [455, [-1.598, 0, -20.378]], [457, [-1.591, 0, -20.416]], [459, [-1.604, 0, -20.414]],
      [460, [-1.536, 0, -20.188]], [461, [-1.19, 0, -19.684]], [462, [-1.164, 0, -19.684]],
      [463, [-0.982, 0, -19.265]],
    ]),
    wreath: track([[455, [0.18, 0, -42.3]], [459, [-0.53, 0, -39.0]], [463, [0.02, 0, -40.5]]]),
    // T76: the house is .93 in S13 - the house's own place track stays; the gate, the gift and
    // the stocking left `place` with T99g (the scenery block places them now)
  },
  scale: {
    // T76: the house is .93 in S13
    house: 0.93,
  },
  // T99g: the things that go by behind him (the task's table in reference/passing-things.json:
  // frame, foot x, foot y, width in px of 720x1280). `cap` is the greatest distance at which
  // sceneryAt may put this thing instead of its 24 m - it keeps the stocking, the snowman, the
  // gate and the far ball BEHIND the wreath (the old place rows had them floating in the air
  // apart from the ground; the gate's cloth hung from nothing). The snowman and the balls are
  // props of their own; the gate and the stocking are the shot's named objects.
  scenery: {
    banner2026: { w: 1.81, cap: 48, table: [[455, 533, 286, 59], [456, 533, 286, 59], [457, 504, 322, 59], [458, 479, 351, 58], [459, 479, 351, 58], [460, 463, 366, 58], [461, 463, 366, 58], [462, 443, 386, 57], [463, 437, 388, 57]] },
    snowman: { w: 0.8, cap: 44, table: [[455, 526, 308, 24], [456, 526, 308, 24], [457, 500, 341, 24], [458, 475, 370, 24], [459, 475, 370, 24], [460, 459, 384, 24], [461, 459, 384, 24], [462, 440, 404, 24], [463, 432, 405, 24]] },
    stocking: { w: 0.62, cap: 38, table: [[455, 517, 344, 37], [456, 517, 344, 37], [457, 491, 377, 37], [458, 467, 402, 37], [459, 467, 402, 37], [460, 452, 417, 37], [461, 452, 417, 37], [462, 433, 436, 37], [463, 426, 437, 36]] },
    ball1: { w: 1, cap: 46, table: [[455, 617, 302, 22], [456, 617, 302, 22], [457, 588, 335, 22], [458, 562, 365, 22], [459, 562, 365, 22], [460, 545, 379, 22], [461, 545, 379, 22], [462, 527, 400, 22], [463, 519, 401, 22]] },
    ballA: { w: 1, table: [[462, 726, 417, 46], [463, 717, 418, 46]] },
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
  // T18b: the shot's old decor trees and hills are thrown away - the background group of
  // src/background.js (data in src/background-data.js) hangs them on the camera and turns
  // them as one piece.
};