import { track } from "../timeline.js";

// S02 32-49: low close-up from the side, slowly pushing in; rider faces picture-right, chest out.
// The camera stands nearly on the snow and creeps toward the rider.
export default {
  id: "S02",
  // T15: the star glint on the goggles and a light groove under the gliding board
  fx: { glint: { f0: 32, f1: 49, s: 0.15 }, groove: { w: 0.26, step: 2.0 } },
  cast: ["rider"],
  fov: 30,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.05,
  // T05 session 21: top left read (126,129,161) vs the original's (135,147,180) once the wide
  // halo was narrowed: the top colour goes a shade lighter and bluer
  // T15d: the sun itself stands in the picture, right of the rider, behind the backlit tree
  // (the original's f32-49: a warm glow at the picture's right, the tree a bright silhouette);
  // azimuth 6.4 deg right, elevation 7.6 deg puts the glow at x ~627 of 720
  sky: { top: "#7f92b4", hor: "#a89ab8", cloud: "#d8bcc8", cloudAmt: 0.25, sunDir: [0.11, 0.13, -0.985], sunCol: "#ffcf9e", sunAmt: 1.0 },
  snow: 0.92,
  // T05: the sunset shot: the sun stands low right, behind a tree; pink and purple everywhere.
  // The original's snow reads (185,165,186) and its sky (154,156,184): the pink lives around the
  // glow, the rest stays blue-purple, so the fill/ambient are lavender, not rose.
  light: {
    // T15d: the sun light comes from the same direction as the glow - behind the rider and a
    // touch right, low (elevation 8 deg): a backlight with a warm rim on his right side
    sunColor: "#ffcbba", sunInt: 6.4, sunPos: [0.4, 0.5, -3.4],
    // the warm rim light rides on layer 1 (the rider's layer): a warm edge on the rider only
    // T15d: 2.4 was far too strong - it lifted the backlit rider out of the original's near-black
    // silhouette and cost the S02 colour gate 16.9 -> 23.8; halved first (the handoff's order)
    rimColor: "#ff8a5e", rimInt: 1.2, rimPos: [2.6, 1.1, -2.6],
    // T05 session 21: hemiInt 0.62 / ambInt 0.14 tried to deepen the original's long rider
    // shadow (rows 950-1250 left (179,163,187)): the remake has NO shadow there at all (botL ==
    // botR) - it is a shape/spray miss (T15), and the weaker shade light only darkened the
    // rider (mid -17 -> -26). Session 20's shade lights are kept
    hemiColor: "#a49ac6", hemiGround: "#7f7da6", hemiInt: 0.8,
    skyColor: "#8a86c0", skyInt: 0.85, fillColor: "#a89cc4", fillInt: 0.5,
    ambColor: "#a6a2c0", ambInt: 0.22,
  },
  cam: {
    pos: track([[32, [0, 0.2, 0]], [40, [-0.04, 0.2, -0.25]], [49, [-0.05, 0.2, -0.45]]]),
    look: track([[32, [0, 0.52, -9.99]], [40, [-0.04, 0.57, -10.25]], [49, [-0.05, 0.57, -10.45]]]),
  },
  // fitLock: the chest faces the camera; boardYaw is the T10c fit (YXZ order: yaw about the
  // vertical); the fitter (scripts/fit-t02.mjs) keeps these channels and moves only root and
  // board offset
  fitLock: (ch, f) => (ch === "yaw" ? 0 : ch === "boardYaw" ? { 32: -0.85, 39: 0.02, 49: 0.03 }[f] : undefined),
  rider: {
    // T10b recenter: root dropped and pushed out with the boots on the board (fit-t02 --recenter,
    // boxes measured like the tool: body with boots, board without)
    pos: track([[32, [-0.13, -0.07, -2.80]], [39, [-0.17, -0.04, -2.93]], [49, [-0.10, -0.10, -2.61]]]),
    yaw: track([[32, 0], [49, 0]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order): yaw about the vertical, roll the carve about
    // the length, pitch the nose; the board lies flat on the snow running the measured way
    // T10c sheet pass: the grazing camera (y 0.2) compresses the board's screen line (k ~0.06),
    // so only the stub orientations near the camera-facing angle are visible. Session 44: the
    // stub at 36-38 survived the holds because the 35->39 leg (-0.85 -> -3.12) still swept the
    // camera-facing band (line m mod pi went 2.29 -> 0.02 straight through it). Re-signing the
    // WHOLE 39-49 leg to the far end of the same line (+0.02, m 0.02) makes the 35->39 leg run
    // the COMPLEMENT arc (m 2.29 -> pi -> 0 -> 0.02, ~27 deg of turn) which never enters the
    // stub band; S02 has no side target and the slope keys keep their line, so no gate moves.
    // (A +-pi re-sign is only render-preserving while roll/pitch stay small - roll here 0.11-0.19.)
    boardYaw: track([[32, -0.85], [35, -0.85], [39, 0.02], [44, 0.03], [49, 0.03]]),
    boardRoll: track([[32, 0.11], [39, 0.19], [49, 0.01]]),
    boardPitch: track([[32, 0.02], [39, 0], [49, 0.02]]),
    lean: track([[32, 0.10], [39, 0.04], [49, 0.17]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[32, 0.1199], [39, -0.0587], [49, 0.1299]]),
    headTurn: track([[32, 1.1098], [39, 1.0744], [49, 1.153]]),
    headTilt: track([[32, -0.06], [39, -0.28], [49, -0.28]]),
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
    // T09: body faces the camera, head turned to picture-right (the look direction),
    // arms spread level to the sides as in the sheet
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    armL: track([[32, [1.35, 0, 0]], [39, [1.4, 0, 0]], [49, [1.45, 0, 0]]]),
    armR: track([[32, [1.3, 0, 0]], [39, [1.35, 0, 0]], [49, [1.4, 0, 0]]]),
    boardOff: track([[32, [0.04, 0.07, -0.29]], [39, [0.08, 0.04, -0.50]], [49, [0.04, 0.09, -0.39]]])
  },
  decor: [
    // T05: the sunset trees stand in the glow: backlit snow, pale lavender, not dark fir
    // T15d: the right tree stands where the original's backlit one does (azimuth ~7 deg right,
    // the sun glow behind its top); the left pair frames the rider as in f49
    { t: "tree", p: [-3.5, -9], s: 1.2, look: "glow" }, { t: "tree", p: [1.3, -10], s: 1.2, look: "glow" }, { t: "tree", p: [0.5, -13], s: 1.0, look: "glow" },
    { t: "hill", p: [5, -20], s: 4 }, { t: "hill", p: [-4, -24], s: 3.5 },
  ],
};