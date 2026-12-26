import { track, trackLinear } from "../timeline.js";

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
  // T15n2 s159: top darker and bluer (#6f87b0: the washed #d2cfd7 was the sun wash), hor the
  // original's pale pink above the hills (#c9aeb3), sunAmt 1.0 -> 0.7 with the narrowed wash
  // T18c s229: the disc nudged 1.6 deg left and 1.1 deg up so the star sits at x ~345 y ~150
  // like the original's (was x ~400 y ~190)
  // T33: that star was the GOGGLE GLINT (the fx above), not the sun - the sun stands at the
  // RIGHT: its white middle at x 622 y 239 in f32, x 689 y 239 in f40 and just outside the
  // right edge in f49. As directions from my camera (azimuth right of -z, elevation up):
  // 6.3 deg right and 11.3 up at f32, 7.8 right at f40, 9.5 right at f49 - so the direction
  // tracks over the shot; sunAmt 1.0
  sky: { top: "#647fa4", hor: "#b09aa8", cloud: "#d8bcc8", cloudAmt: 0.25, sunDir: track([[32, [0.10758, 0.19595, -0.9747]], [40, [0.13309, 0.19595, -0.97155]], [49, [0.16185, 0.19595, -0.96718]]]), sunCol: "#ffcf9e", sunAmt: 1.0 },
  // T15n2: the original's snow reads #dac1ce lit / #c1b3c5 near - mine rendered #ad8fad-#ba9db4
  snow: 1.0,
  // T33: the snow is pale and warm (#e7cdd0 beside the board, #d8c0ce in the middle, #a99eb9
  // at the lower edge) - mine was violet all over; and the shot's own shade colour for the
  // leg shadows (a deep blue, not the global violet)
  snowTint: "#ece2dc",
  shadeCol: [0.06, 0.18, 0.36],
  // T05: the sunset shot: the sun stands low right, behind a tree; pink and purple everywhere.
  // The original's snow reads (185,165,186) and its sky (154,156,184): the pink lives around the
  // glow, the rest stays blue-purple, so the fill/ambient are lavender, not rose.
  light: {
    skyShadow: 0, // T37: no sky-light shadow (the brown stain of the jumps)
    // T15d: the sun light comes from the same direction as the glow - behind the rider and a
    // touch right, low (elevation 8 deg): a backlight with a warm rim on his right side
    // T15n2 s159: the original lights the rider from the RIGHT (warm right side of jacket and
    // face, long soft shadow to the lower left), not from straight behind: sunPos moved right
    // and less behind, shadow still falls left
    sunColor: "#ffcbba", sunInt: 5.4, sunPos: [2.2, 0.7, -1.0],
    // the warm rim light rides on layer 1 (the rider's layer): a warm edge on the rider only
    // T15d: 2.4 was far too strong - it lifted the backlit rider out of the original's near-black
    // silhouette and cost the S02 colour gate 16.9 -> 23.8; halved first (the handoff's order)
    rimColor: "#ff8a5e", rimInt: 1.9, rimPos: [2.6, 1.1, -2.6],
    // T15n2 s159: three.js r187 has no per-object light masking (lights are collected against
    // the CAMERA's layers), so the layer-1 rim was never live; the warmth on the rider's right
    // comes from the sun instead. The fill moves front-left pink so the jacket's camera face
    // (#00055f vs the original's #301f4d) and the glow pillows get light; the shade blobs
    // multiply the snow, so deep shade stays violet.
    // T05 session 21: hemiInt 0.62 / ambInt 0.14 tried to deepen the original's long rider
    // shadow (rows 950-1250 left (179,163,187)): the remake has NO shadow there at all (botL ==
    // botR) - it is a shape/spray miss (T15), and the weaker shade light only darkened the
    // rider (mid -17 -> -26). Session 20's shade lights are kept
    // T15n2 s159: warm + raised fill and hemi so the near-black rider (#232471 vs #603b4b) and
    // the grey-lavender glow trees lift toward the original's warm light
    // T15n2 s159 round 3: the rider's camera-left side and the glow pillows render near-black
    // (#04075c vs #301f4d, pillow #635577 vs #a79aab) - nothing lights the front-left; hemi/amb/
    // sky raised for the shot, fill pinker (orange fill turned the violet shade pink)
    hemiColor: "#a49ac6", hemiGround: "#7f7da6", hemiInt: 1.1,
    // T15n2 s159 round 4: the sky light from above-front-left so the jacket's camera-left face
    // (worst cell x200 y680, #04075c vs #301f4d) gets the sky's blue instead of the fill's pink
    skyColor: "#8a86c0", skyInt: 0.95, skyPos: [-3, 6, 2], fillColor: "#d9a8b4", fillInt: 0.9, fillPos: [-3, 2.5, 4],
    ambColor: "#a6a2c0", ambInt: 0.32,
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
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[32, -0.121], [39, 0.049], [49, 0.04], [50, 0.04]]),
    // T15p: the size of the whole rider - body, head, board and boots together -
    // on top of riderScale/boardScale; straight lines between the keys, 1 where
    // nothing is given (the neck and headScale channels are gone, T15p step 1)
    build: trackLinear([[32, 0.8], [39, 1]]),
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
    boardYaw: track([[32, -0.85], [33, -0.8502], [34, -0.8503], [35, -0.8504], [36, -0.7155], [37, -0.4182], [38, -0.1194], [39, 0.02], [40, 0.0249], [41, 0.0277], [42, 0.0292], [43, 0.0297], [44, 0.0297], [45, 0.0298], [46, 0.0298], [47, 0.0299], [48, 0.0301], [49, 0.0303]]),
    boardRoll: track([[32, 0.11], [33, 0.1104], [34, 0.1126], [35, 0.1153], [36, 0.117], [37, 0.1165], [38, 0.1122], [39, 0.1027], [40, 0.1098], [41, 0.1107], [42, 0.1066], [43, 0.0985], [44, 0.0876], [45, 0.0748], [46, 0.0614], [47, 0.0483], [48, 0.0366], [49, 0.0274]]),
    boardPitch: track([[32, 0.02], [33, 0.0168], [34, 0.0131], [35, 0.0093], [36, 0.0057], [37, 0.0028], [38, 0.0007], [39, 0], [40, 0.0004], [41, 0.0014], [42, 0.003], [43, 0.0051], [44, 0.0075], [45, 0.0101], [46, 0.0127], [47, 0.0154], [48, 0.0178], [49, 0.02]]),
    lean: track([[32, 0.10], [39, 0.04], [49, 0.17]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[32, -0.0289], [39, -0.1329], [49, -0.0236]]),
    headTurn: track([[32, 1.7712], [39, 0.9257], [49, 0.9631]]),
    headTilt: track([[32, -0.4423], [39, -0.6063], [49, -0.6424]]),
    // T09: body faces the camera, head turned to picture-right (the look direction),
    // arms spread level to the sides as in the sheet
    armL: track([[32, [1.35, 0, 0]], [39, [1.4, 0, 0]], [49, [1.45, 0, 0]]]),
    armR: track([[32, [1.3, 0, 0]], [39, [1.35, 0, 0]], [49, [1.4, 0, 0]]]),
    boardOff: track([[32, [0.04, 0.07, -0.29]], [39, [0.08, 0.04, -0.50]], [49, [0.04, 0.09, -0.39]]])
  },
  decor: [
    // T05: the sunset trees stand in the glow: backlit snow, pale lavender, not dark fir
    // T15d: the right tree stands where the original's backlit one does (azimuth ~7 deg right,
    // the sun glow behind its top); the left pair frames the rider as in f49
    // T15n2 s159: the right tree moved right and shrunk so the sky-low calm point at f32
    // (656,428) lands on sky, not on the canopy (the original has the gap there)
    // T15n2 s159 round 2: the right tree back right-of-centre but farther and smaller so its
    // canopy ends above the sky-low calm point; the original's small edge tree at the right and
    // the rounded mound in front of the tree's base
    // T15n2 s159: the left-edge tree of the original (f32 bright snowy fir with a bauble at
    // x0-100, f49 its darker continuation at x0-60) - mine had nothing there (sky at x40 y440,
    // #97aac8 vs the original's #14154e)
    { t: "tree", p: [-3.5, -9], s: 1.2, look: "glow" }, { t: "tree", p: [-1.7, -11], s: 1.1, look: "snowy" }, { t: "tree", p: [1.25, -12], s: 1.1, look: "glow" }, { t: "tree", p: [2.4, -15], s: 0.9, look: "glow" }, { t: "tree", p: [0.5, -13], s: 1.0, look: "glow" },
    // T15n2 s159: the left hill lowered - at f49 its crest sat at the sky-low/left cells and
    // rendered cream (#f0e4de) where the original has pink-lavender sky
    { t: "hill", p: [5, -20], s: 4 }, { t: "hill", p: [-4.5, -26], s: 2.8 },
  ],
};