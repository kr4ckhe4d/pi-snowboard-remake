import { track, trackLinear } from "../timeline.js";

// S03 50-77: the gift sweeps in from the lower right, stands left; the rider leans ~40 deg towards
// it with the board throwing spray at the lower right. The camera drifts right and back.
// T75: the measured gift track (frame x z) - it sweeps in from the lower right and stands left
const gift = track([[51, [0.20, 0, -3.85]], [52, [0.09, 0, -3.96]], [53, [-0.01, 0, -4.07]], [54, [-0.122, 0, -4.23]], [55, [-0.35, 0, -5.06]], [56, [-0.35, 0, -5.20]], [57, [-0.437, 0, -5.71]], [58, [-0.45, 0, -5.80]], [59, [-0.445, 0, -5.86]], [60, [-0.447, 0, -5.90]], [77, [-0.455, 0, -5.91]]]);
const riderPos = track([[51, [-0.32, 0.17, -7.99]], [54, [-0.60, 0.24, -11.28]], [60, [0.21, 0.17, -6.81]], [66, [0.37, 0.17, -6.06]], [72, [0.29, 0.06, -5.26]], [77, [0.49, 0.06, -4.17]]]);

export default {
  id: "S03",
  // T79 TAKE AWAY: the groove and the spray of S03 are gone (the splinters) - the original's
  // powder here is the picture-space cloud of src/clouds.js (T79 PART 1)
  fx: {},
  cast: ["rider", "gift", "banner2026"],
  // T99q item 4 TAKE AWAY: the 2026 gate left `scale` (the old 0.92 about the cloth centre left
  // it a third too wide from f52 to f77) - the scenery block below sizes it from the task's
  // measured width pixels instead, one rigid piece about its foot
  // T75: the gift's measured size there, straight lines between the keys
  scale: { gift: trackLinear([[50, 0.96], [51, 0.96], [54, 0.96], [55, 1], [56, 1], [57, 1.08], [58, 1.09], [60, 1.145], [77, 1.145]]) },
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md).
  // The gift stands ~1.2 m nearer than the rider's head: focus between the two keeps both sharp
  // while the trees behind and the snow in front go soft, as in the original.
  lens: 0.0065, // T99f: the original's background is sharper here than .012 gave
  // T37: the sky light casts no shadow here (the brown stain of the
  // jumps was its shadow where the blue is missing); the field and the mounds
  // carry the snow's colour instead
  light: { skyShadow: 0 },
  sky: { top: "#929eb4", hor: "#e6d2cf", reach: 0.277 },
  snow: 1.02,
  focus: (tf, cam) => {
    const g = gift(tf), r = riderPos(tf);
    const mx = (g[0] + r[0]) / 2, my = (0.5 + r[1] + 0.95) / 2, mz = (g[2] + r[2]) / 2;
    return Math.hypot(cam.position.x - mx, cam.position.y - my, cam.position.z - mz);
  },
  cam: {
    pos: track([[51, [-0.4, 0.7, -1.94]], [54, [-0.4, 0.65, -1.94]], [57, [-0.4, 0.75, -1.94]], [60, [-0.11, 0.75, -0.92]], [66, [0.07, 0.76, 0.22]], [72, [0.17, 0.72, 1.18]], [77, [0.27, 0.76, 1.46]]]),
    look: track([[51, [-0.4, 0.39, -11.94]], [54, [-0.4, 0.25, -11.93]], [57, [-0.4, 0.44, -11.93]], [60, [-0.11, 0.36, -10.91]], [66, [0.07, 0.31, -9.77]], [72, [0.17, 0.27, -8.81]], [77, [0.27, 0.24, -8.53]]]),
  },
  place: {
    gift,
    // T99q item 4 TAKE AWAY: the 2026 gate left `place` - the scenery block stands it on the
    // snow under this shot's own camera ray at the task's measured foot pixels
  },
  // T99q item 4: the 2026 gate behind him, the task's measured table (frame, foot x, foot y,
  // width in px of 720x1280; reference/far-things.json "scene3", read-only - the numbers typed
  // here): src/scenery.js stands it on the snow and sizes the cloth from the width. It stays in
  // `cast`, so the place/size gates read its box at 51-77.
  scenery: {
    banner2026: { w: 1.81, table: [[50, 340, 641, 244], [51, 333, 639, 242], [54, 299, 621, 230], [57, 263, 613, 218], [60, 221, 594, 202], [66, 182, 569, 197], [72, 117, 563, 196], [77, -12, 575, 194]] },
  },
  // the fitter cannot resolve yaw at f54 (the gift hides the body): keep it between the keys
  fitLock: (ch, f) => (ch === "yaw" && f === 54 ? 0.49 : undefined),
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[50, 0.096], [51, 0.096], [54, 0.233], [60, 0.095], [66, 0.112], [72, 0.086], [77, -0.097], [78, 0.057]]),
    // T15p: the size of the whole rider - body, head, board and boots together -
    // on top of riderScale/boardScale; straight lines between the keys, 1 where
    // nothing is given (the neck and headScale channels are gone, T15p step 1)
    // T15w s136: [72,1] pins the tail so only f77 moves; the rider gate reads the head x1.20 there
    build: trackLinear([[51, 1], [54, 1.46], [60, 1], [72, 1], [77, 0.833]]),
    // T15m: the neck channel scales the body where the line of sight passes the boots farther than
    // the rig reaches, bringing reach()[3] back to its median (and the small head up with it)
    pos: riderPos,
    yaw: track([[51, 0.15], [54, 0.1], [60, 0.05], [66, -0.05], [72, -0.1], [77, -0.25]]),
    // T09 session 29 zoom: the original's nose tip is the NEAR end at picture-left at 51, so the
    // board yaw sign flips there (session-28's -0.68 put the nose near-right); 60+ was right.
    // T10c fit (out/fit-t10c-run2.txt, YXZ order); 54 has no board box (the gift hides it) and
    // keeps its old value as the interpolation waypoint
    // T10c sheet pass: nose re-signs 66/77 by -pi (render-preserving at the keys); removes the
    // ~pi sweeps between keys that showed as a foreshortened board at 53-57/73-76 on the strip
    // 77 re-signed by -pi (no gate moved); 66 kept at the fit: the -pi re-sign there flipped the
    // side gate (66 should show the top) - a nose swap is NOT render-preserving when roll/pitch
    // tilt the normal against the view
    boardYaw: track([[50, -1.446], [51, -1.446], [52, -1.415], [53, -1.383], [54, -1.354], [55, -1.329], [56, -1.307], [57, -1.286], [58, -1.265], [59, -1.243], [60, -1.218], [61, -1.223], [62, -1.226], [63, -1.227], [64, -1.228], [65, -1.231], [66, -1.236], [67, -1.234], [68, -1.236], [69, -1.240], [70, -1.242], [71, -1.241], [72, -1.233], [73, -1.195], [74, -1.151], [75, -1.104], [76, -1.055], [77, -1.009]]),
    boardRoll: track([[50, -0.380], [51, -0.380], [52, -0.358], [53, -0.337], [54, -0.315], [55, -0.294], [56, -0.272], [57, -0.251], [58, -0.229], [59, -0.208], [60, -0.186], [61, -0.145], [62, -0.103], [63, -0.062], [64, -0.021], [65, 0.021], [66, 0.062], [67, 0.071], [68, 0.081], [69, 0.090], [70, 0.099], [71, 0.109], [72, 0.118], [73, 0.139], [74, 0.160], [75, 0.182], [76, 0.203], [77, 0.224]]),
    boardPitch: track([[50, 0.000], [51, 0.000], [52, -0.008], [53, -0.016], [54, -0.023], [55, -0.031], [56, -0.039], [57, -0.047], [58, -0.054], [59, -0.062], [60, -0.070], [61, -0.069], [62, -0.067], [63, -0.066], [64, -0.065], [65, -0.063], [66, -0.062], [67, -0.064], [68, -0.066], [69, -0.068], [70, -0.070], [71, -0.072], [72, -0.074], [73, -0.040], [74, -0.005], [75, 0.029], [76, 0.064], [77, 0.098]]),
    // T09 session 28 strip: the fitter's 1.15 at 54 laid the body horizontal (the gift hides the
    // body box there, so nothing pulled it back); the original rides an upright ~30 deg lean.
    lean: track([[51, 0.51], [54, 0.08], [60, 0.60], [66, 0.54], [72, 0.21], [77, 0.32]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[51, 0.1081], [54, 0.1276], [60, 0.0195], [66, 0.0557], [72, 0.0026], [77, 0.1563]]),
    headTurn: track([[51, 1.3392], [54, 1.2803], [60, 1.076], [66, 0.9881], [72, 1.169], [77, 1.0053]]),
    headTilt: track([[51, -0.3881], [54, -0.7943], [60, -0.444], [66, -0.4237], [72, -0.4], [77, -0.3643]]),
    // T09: sheet f51 both arms open; f54 the right arm raises; f60-72 the left arm reaches
    // toward the gift while the right stays behind the body; f77 both open leaving
    // T09 session 29 zoom: the face is front-on at 51/54 (goggles symmetric), so headTurn ~0;
    // it turns toward the gift (picture-left) only from 60 on
    // T09 session 29 zoom: the original's mittens sit IN FRONT of the chest (bent look = small
    // spread + strong forward pitch), not out to the sides; with lean 0.5 even spread 0.3 read as
    // tilted sticks, so the spread stays under 0.25 until 77
    armL: track([[51, [0.15, -1.2, 0]], [54, [0.15, -1.2, 0]], [60, [0.2, -1.15, 0]], [66, [0.2, -1.15, 0]], [72, [0.25, -1.05, 0]], [77, [0.35, -1.0, 0]]]),
    // T09 session 28/29: the right arm stays in front of the chest too; the twist that raised it
    // to a horizontal stick is gone
    armR: track([[51, [0.15, -1.2, 0]], [54, [0.2, -1.25, 0]], [60, [0.2, -1.15, 0]], [66, [0.2, -1.15, 0]], [72, [0.25, -1.05, 0]], [77, [0.35, -1.0, 0.2]]]),
    // T09: head tilts TOWARD the gift (picture-left = positive), and the board sits right of
    // the boots at 72/77 with the nose down-right
    // T10c fit (out/fit-t10c-run2.txt); 54 keeps its old offset (no board box there)
    boardOff: track([[50, [-0.060, -0.080, 0.040]], [51, [-0.06, -0.08, 0.04]], [52, [0.097, -0.103, -0.123]], [53, [0.253, -0.127, -0.287]], [54, [0.41, -0.15, -0.45]], [55, [0.338, -0.138, -0.380]], [56, [0.267, -0.127, -0.310]], [57, [0.195, -0.115, -0.240]], [58, [0.123, -0.103, -0.170]], [59, [0.052, -0.092, -0.100]], [60, [-0.02, -0.08, -0.03]], [61, [-0.010, -0.087, -0.037]], [62, [-0.000, -0.093, -0.043]], [63, [0.010, -0.100, -0.050]], [64, [0.020, -0.107, -0.057]], [65, [0.030, -0.113, -0.063]], [66, [0.04, -0.12, -0.07]], [67, [0.068, -0.107, -0.053]], [68, [0.097, -0.093, -0.037]], [69, [0.125, -0.080, -0.020]], [70, [0.153, -0.067, -0.003]], [71, [0.182, -0.053, 0.013]], [72, [0.21, -0.04, 0.03]], [73, [0.186, -0.040, 0.028]], [74, [0.162, -0.040, 0.026]], [75, [0.138, -0.040, 0.024]], [76, [0.114, -0.040, 0.022]], [77, [0.09, -0.04, 0.02]]])
  },
  // T18b: the shot's old decor trees and hills are thrown away - the background group of
  // src/background.js (data in src/background-data.js) hangs them on the camera and turns
  // them as one piece.
};