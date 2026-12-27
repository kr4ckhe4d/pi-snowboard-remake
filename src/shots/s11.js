import { track, trackLinear } from "../timeline.js";

// T15g1: the baseline auto-focus distances (camera to the old rider head) per key - see focus
const focusDist = track([[361, 7.57], [372, 6.44], [384, 6.07], [392, 5.94]]);

// S11 361-392: lands leaning about 40 degrees; the beanie sweeps in from the right (363-366),
// then stands left with the rider right of it, one arm raised; the camera hardly moves.
// Camera solved from the beanie boxes at 372/384/392 (h 0.86-0.95, D 5.4-6.0), beanie at [-1.1,-0.2].
export default {
  id: "S11",
  // T15: the landing of the S10 spin bursts the snow at 361
  fx: {
    // T15f: burst and spray gone by +10/+8 frames so 374-384 show no cloud over the rider (seen)
    // T15f s105: the original shows NO puff over the board at 361-368 (reference 361/364/368
    // are clean snow), so the burst is a faint trace only: ground:true, low op/size, short life
    burst: [{ f: 361, n: 100, life: 7, size: 0.16, push: 1.8, lift: 1.2, grav: 4.5, op: 0.2, ground: true, seed: 111 }],
    spray: [{ f0: 362, f1: 372, n: 90, life: 8, size: 0.12, push: 1.4, lift: 0.4, grav: 4.2, op: 0.3, seed: 112 }],
  },
  cast: ["rider", "beanie", "banner2026", "bell"],
  fov: 34,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.02,
  // T15g1: autofocus follows the rider's head; the pose refit moved the rider ~1 m back at
  // 384/392, so the beanie sat 1.2 m in front of the focal plane (0.27 m at baseline) and the
  // rib blur deepened the word's local-contrast ring until the labels gate read dark lettering.
  // The track pins the focus to the baseline's auto distances (measured at the old rider head),
  // so the beanie renders as it did when labels passed; the rider sits ~1 m off the plane, a
  // ~1 px blur at this lens.
  focus: tf => focusDist(tf),
  // T05 session 20: #5e708d is the calibrated skyTop of f361 (#6e8cb1) but f366-392 read
  // #7892b3..#839bb6; #677891 renders near the mean (#7c96b4) and lifts the top zone L-5..-8
  // T37: the sky light casts no shadow here (the brown stain of the
  // jumps was its shadow where the blue is missing); the field and the mounds
  // carry the snow's colour instead
  light: { skyShadow: 0 },
  sky: { top: "#5c718a", hor: "#d2d7db", reach: 0.195 },
  snow: 0.97,
  cam: {
    pos: track([
      [361, [-0.8, 0.85, 5.2]], [366, [-0.79, 0.86, 5.21]], [372, [-0.78, 0.86, 5.22]],
      [384, [-0.66, 0.94, 5.56]], [392, [-0.62, 0.95, 5.8]],
    ]),
    look: track([
      [361, [-0.8, 0.85, -4.8]], [366, [-0.79, 0.37, -4.78]], [372, [-0.78, 0.3, -4.76]],
      [384, [-0.66, 0.24, -4.42]], [392, [-0.62, 0.25, -4.18]],
    ]),
  },
  place: {
    // T75: the measured beanie track (frame x z) - it sweeps in from picture-right and stands
    // left of the rider
    beanie: track([
      [361, [3, 0, -0.5]], [362, [2, 0, -0.5]], [363, [0.415, 0, -0.10]], [364, [-0.015, 0, 0.33]],
      [365, [-0.026, 0, 0.43]], [366, [-0.503, 0, 0.185]], [367, [-0.656, 0, 0.064]],
      [369, [-0.915, 0, -0.193]], [372, [-1.107, 0, -0.40]], [384, [-1.115, 0, -0.42]],
      [392, [-1.12, 0, -0.42]],
    ]),
  },
  // T75: the beanie's measured size (straight lines between the frames)
  scale: { beanie: trackLinear([[361, 1.12], [367, 1.12], [369, 1.06], [372, 1], [392, 1]]) },
  // T44: the 2026 gate, the bell and the gift small in the background at 361-392 (the task's
  // table: frame, foot x, foot y, width in px of 720x1280). The gate and the bell stay the
  // NAMED objects (S11 casts them; the `behind` gate measures their far boxes at 372/384) and
  // the scenery block places and scales them; the gift is a prop. The old place window (372/384)
  // and the scale window (370-386) are gone - they popped the two in and out while the original
  // shows them through the whole shot; the bell here is plain gold (the dress is hidden in S11).
  scenery: {
    banner2026: { w: 1.81, table: [[361, 142, 662, 55], [363, 124, 613, 52], [366, 103, 563, 53], [372, 65, 506, 54], [378, 63, 497, 53], [384, 60, 491, 55], [388, 56, 483, 53], [392, 56, 483, 53]] },
    bell: { w: 0.7, table: [[361, 262, 688, 66], [363, 212, 650, 65], [366, 155, 602, 64], [372, 100, 553, 60], [378, 91, 547, 62], [384, 86, 538, 63], [388, 85, 535, 60], [392, 86, 532, 62]] },
    gift: { w: 0.74, table: [[361, 169, 665, 32], [363, 146, 625, 33], [366, 112, 570, 30], [372, 70, 510, 30], [378, 69, 502, 32], [384, 65, 495, 30], [388, 64, 487, 28], [392, 62, 490, 31]] },
  },
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[361, 0.091], [372, 0.089], [384, 0.054], [392, 0.076], [393, 0.076]]),
    // T10b session 38: recenter pass (fit-t02 --recenter, all boxes measured at 361/372/384/392);
    // 366 is covered and keeps its role as the midpoint waypoint of the new endpoints
    pos: track([[361, [-0.33, 0.51, -1.45]], [366, [-0.29, 0.08, -1.6]], [372, [-0.44, 0.10, -1.33]], [384, [-0.39, 0.01, -2.01]], [392, [-0.38, 0.03, -1.64]]]),
    // T10 session 31: the sheet's lean is ~35 deg at the landing and ~30 from 372 on; the old
    // 0.83/0.8 read as near-horizontal with the legs swinging out
    // T15k: post-unify the lean is only the head's line of sight (the jacket's axis is derived
    // from M->head), and 0.7 at 366 aimed the head sideways past the boots, laying the jacket
    // flat (legs gate q2 90 at 365-369); 0.35 keeps the head above the boots as the original does
    lean: track([[361, 0.48], [366, 0.35], [372, 0.58], [384, 0.51], [392, 0.40]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[361, 0.3698], [372, -0.0048], [384, 0.0239], [392, 0.0396]]),
    headTurn: track([[361, -0.2353], [372, 0.6686], [384, 0.6022], [392, 0.603]]),
    headTilt: track([[361, -0.3034], [372, -0.3], [384, -0.3], [392, -0.239]]),
    // face towards the camera from 372 on, front-left at the landing; locked for the fitter
    yaw: track([[361, -0.6], [366, -0.3], [372, 0.1], [384, 0.1], [392, 0.1]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order); 366 is covered and keeps its old values as
    // the waypoints
    // T10c sheet pass: nose re-sign 384 by -pi (render-preserving); the raw ~pi deltas swept the
    // board through the camera-facing stub at 378-381
    boardYaw: track([[361, 0.9213], [362, 0.8266], [363, 0.7416], [364, 0.652], [365, 0.543], [366, 0.4], [367, 0.1856], [368, -0.0964], [369, -0.3986], [370, -0.6736], [371, -0.8742], [372, -0.9531], [373, -0.9536], [374, -0.9497], [375, -0.9421], [376, -0.9316], [377, -0.9191], [378, -0.9053], [379, -0.8913], [380, -0.8779], [381, -0.8661], [382, -0.8569], [383, -0.8514], [384, -0.8505], [385, -0.8553], [386, -0.8669], [387, -0.884], [388, -0.9051], [389, -0.9287], [390, -0.9531], [391, -0.9767], [392, -0.9981]]),
    boardRoll: track([[361, 0.6058], [362, 0.6033], [363, 0.6004], [364, 0.5968], [365, 0.5928], [366, 0.5883], [367, 0.5836], [368, 0.5788], [369, 0.5739], [370, 0.5692], [371, 0.5649], [372, 0.5612], [373, 0.5642], [374, 0.568], [375, 0.5724], [376, 0.5769], [377, 0.5815], [378, 0.5859], [379, 0.5898], [380, 0.5934], [381, 0.5964], [382, 0.599], [383, 0.6013], [384, 0.6033], [385, 0.6087], [386, 0.609], [387, 0.6051], [388, 0.5981], [389, 0.5889], [390, 0.5788], [391, 0.5689], [392, 0.5609]]),
    boardPitch: track([[361, 0.158], [362, 0.1251], [363, 0.0912], [364, 0.058], [365, 0.0271], [366, 0], [367, -0.025], [368, -0.0496], [369, -0.0718], [370, -0.0899], [371, -0.102], [372, -0.1063], [373, -0.1023], [374, -0.0909], [375, -0.0736], [376, -0.0517], [377, -0.0267], [378, 0], [379, 0.0268], [380, 0.0522], [381, 0.0748], [382, 0.0928], [383, 0.1049], [384, 0.1093], [385, 0.1037], [386, 0.0871], [387, 0.0622], [388, 0.0318], [389, -0.0016], [390, -0.0352], [391, -0.0668], [392, -0.094]]),
    // T10 session 31: boardOff y 0.02 = the sole on the deck and the deck on the snow (the old
    // -0.15..0 floated the board 25-30 px above the snow with the boots in the air)
    // T10b session 38: recenter pass (boots ride the board; 366 = midpoint of the new 361/372)
    // T10c fit (out/fit-t10c-run2.txt); 366 keeps its old offset (covered midpoint waypoint)
    boardOff: track([[361, [0.28, -0.15, 0.28]], [366, [0.18, 0.02, 0.2]], [372, [0.08, -0.05, -0.07]], [384, [0.15, -0.06, -0.01]], [392, [0.13, -0.07, -0.03]]]),
    // T03d2 pattern: the S11 board reads x0.78-1.03, a touch small side-on
    boardScale: track([[361, 1.12], [392, 1.12]]),
    // T10: the sheet shows the landing with one arm out and one up, and from 372 on the raised
    // arm beside the beanie (the near arm up, the far arm down towards the hat). Session 31:
    // with lean ~0.6 the body tips the left arm down ~35 deg, so its spread has to open to ~1.6
    // to read out-and-slightly-below-horizontal like the original; the right arm up ~1.75
    armL: track([[361, [1.6, 0, 0]], [366, [0.8, 0, 0]], [372, [0.7, -0.4, 0]], [384, [0.7, -0.4, 0]], [392, [0.7, -0.4, 0]]]),
    armR: track([[361, [1.75, -0.3, 0]], [366, [1.5, -0.2, 0]], [372, [1.9, -0.3, 0]], [384, [1.9, -0.3, 0]], [392, [1.9, -0.3, 0]]]),
  },
  fitLock: (ch, f) => (ch === "yaw" ? { 361: -0.6, 366: -0.3, 372: 0.1, 384: 0.1, 392: 0.1 }[f] : undefined),
  // skyline (T03f): the original's spruces cluster at the right, bases at the horizon (0.385),
  // tops at 0.07-0.25, slender, ~45-60 m out; a few small ones at the left. Two rows.
  decor: [
    // T18b: the shot's trees and hills are thrown away - the background group of
    // src/background.js (data in src/background-data.js) hangs them on the camera and
    // turns them as one piece. T18i: the bank is out (same flat cream band as S09).
  ],
};
