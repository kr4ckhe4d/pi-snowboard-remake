import { track, trackLinear } from "../timeline.js";

// S01 0-31: start gate from the front; the rider comes from under the 2026 banner straight at us,
// the picture is tilted ~3 deg and levels out while the camera moves back.
// World: the camera looks along -z, picture-right is +x, the snow is y = 0 (src/solve.js).
export default {
  id: "S01",
  // T15: powder mist behind the rider as it comes out of the gate
  fx: { mist: [{ f0: -6, f1: 31, n: 70, life: 45, size: 0.8, op: 0.12, rise: 0.45, seed: 11 }] },
  cast: ["rider", "banner2026"],
  fov: 34,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.045,
  sky: { top: "#7a94a8" },
  snow: 1.0,
  // T05: firs outside the picture cast the blue bands across the foreground snow. Measured on the
  // original f9: the band is a near-horizontal strip at rows ~870-1280 (world z -2..-7), the trees
  // behind it stay lit. Two low walls along x to the left: their shadow strips (along the sun,
  // (0.86,0,-0.5)) cover that strip without reaching the trees at z -7..-12.
  // T05 session 20: the original band is rows ~870-1280 at f9 (left shaded, right sunlit),
  // partial at f21, gone at f31: h 2.6 puts the strip at z -0.5..-6.3 (rows 867-1280 at f9),
  // the walls end at x -7.1 so the shadow edge runs near picture centre, and f [0,24] removes
  // the band by f31 where the original has none.
  // A straight wall's shadow edge runs at dx/dz -1.72 (sun azimuth) while the original's band
  // edge is far shallower (it is a multi-tree shadow, T06/T15), and the foreground frame is
  // only +-1 m wide at z -2..-6, so no wall placement makes "left shaded, right sunlit":
  // h 2.6 walls put the whole strip outside the frame and h 3.2 (session 19) covers rows
  // 750-1280 full width. Kept session 19's geometry, gated to f 0-24 where the original has
  // the band (gone by f31); the band's darkness/width residual is logged for T06/T15.
  shade: [
    { p: [-9.9, -2.2], h: 3.2, w: 7, yaw: 0, box: true, f: [0, 24] },
    { p: [-7, -0.5], h: 3.2, w: 10, yaw: 0, box: true, f: [0, 24] },
  ],
  cam: {
    pos: track([[0, [0.04, 1.23, -1.22]], [9, [-0.03, 0.92, -0.46]], [21, [-0.03, 0.85, 0.14]], [31, [0.03, 0.84, 1.54]]]),
    look: track([[0, [0.04, 0.56, -11.2]], [9, [-0.03, 0.43, -10.45]], [21, [-0.03, 0.36, -9.85]], [31, [0.03, 0.29, -8.44]]]),
    roll: track([[0, 0.05], [31, 0]]),
  },
  place: { banner2026: track([[0, [-0.03, 0, -9.4]], [31, [-0.03, 0, -9.4]]]) },
  rider: {
    // T15p: headLift - the derived head place (unifyRider puts the head middle on the
    // camera ray through the pre-unify head place); the pos keys were fitted for the old
    // rig, so the head rode high; these shift the ray (and the figure above the boots)
    // down to the measured place. Solved in-page per head key frame (session 110).
    headLift: trackLinear([[0, 0.026], [9, 0.061], [21, 0.079], [31, 0.071], [32, 0.071]]),
    pos: track([[0, [-0.14, 0.03, -11.26]], [9, [-0.20, 0.03, -8.51]], [21, [-0.18, 0.08, -5.96]], [31, [-0.11, 0.08, -3.86]]]),
    yaw: track([[0, 0], [31, 0]]),
    // T09 session 28: the original's board nose points at the camera but rotated ~28 deg to
    // picture-left in every key (the top surface reads as a parallelogram, not a nose cap):
    // yaw -PI/2 puts the nose straight at the lens (a round lump); -PI/2-0.5 angles it left.
    // session 28, second pass: 0.5 rad read too side-on (a flat horizontal slab); the original's
    // nose-to-tail screen diagonal is ~35-40 deg, which is a much smaller yaw off front-on.
    // T25 (typed here for T15y's lean clause): the original's board points straight at us and we
    // look down onto its deck (+22 deg); this read 16-18 deg off and +6..+8. boardYaw 1.55 and
    // boardPitch 0.115 through the whole shot met slope and lean in the outside trial (26 Dec)
    // with every rider check still passing.
    boardYaw: track([[0, 1.55], [31, 1.55]]),
    boardPitch: track([[0, 0.115], [31, 0.115]]),
    // T09: the original's arms are BENT (no elbow in the rig): elbows out a little, the mittens
    // held IN FRONT of the chest/waist, overlapping the torso. Spread only tilts the shoulder;
    // the forward swing (pitch ~-1.1) is what brings the mittens over the torso in front view.
    // Session 28 sheet: f0 right mitten at the chest (more pitch), left at the waist; f9-31 both
    // at the waist-chest, elbows slightly out.
    // session 28, third pass: the S01 camera looks DOWN on the chest, so a forward-swung arm
    // projects down-and-out on screen (mittens outside the torso, as on the sheet). The original's
    // mittens overlap the torso INSIDE the silhouette, so the one arm segment has to angle in:
    // spread slightly NEGATIVE (shoulder->mitten down-inward) plus a strong forward pitch.
    armL: track([[0, [-0.12, -1.0, 0]], [9, [-0.15, -1.1, 0]], [21, [-0.16, -1.15, 0]], [31, [-0.16, -1.1, 0]]]),
    armR: track([[0, [-0.12, -1.3, 0]], [9, [-0.14, -1.2, 0]], [21, [-0.16, -1.15, 0]], [31, [-0.18, -1.2, 0]]]),
    // T15b head solve (scripts/solve-head.mjs): the head's own nod/turn/tilt, keyed at the
    // face frames of keys.json, so the face marker sits where the original's T sits in the
    // head box, level (the tilt the gate reads) and looking where the original's looks
    headNod: track([[0, 0.2716], [9, 0.4345], [21, 0.3287], [31, 0.1357]]),
    headTurn: track([[0, -1.6225], [9, -1.6471], [21, -1.6074], [31, -1.581]]),
    headTilt: track([[0, -0.0823], [9, -0.0576], [21, -0.05], [31, -0.0233]]),
    // T09: the start-gate rider reads ~1.25x the measured world height (the original starts
    // small under the banner); scale the body per shot and lift the board to keep the boots on
    riderScale: track([[0, 0.85], [31, 0.85]]),
    // T10d: boardScale := riderScale so the steady gate's length ratio is 1 (was 1.18)
    boardScale: track([[0, 0.85], [31, 0.85]]),
    boardOff: track([[0, [0.05, 0.04, -0.03]], [9, [0.02, 0.05, 0.01]], [21, [0.03, -0.01, -0.02]], [31, [0.03, -0.01, -0.02]]]),
  },
  decor: [
    // T15e session 99: the edge wall moved BEHIND every measured plane (banner -9.4, rider
    // -11.3..-3.9): at z -4.6..-7.5 the close trees stood between camera and subject and their
    // pillows covered the rider (seen), the banner box (things) and the sky calm spots
    // (backdrop). Sizes from the original f9 footprints: left cluster inner edge ~px 170.
    { t: "tree", p: [-2.3, -13.5], s: 2.8, sx: 0.66, nosh: true },
    { t: "tree", p: [-3.2, -16.5], s: 2.8, sx: 0.66, nosh: true },
    { t: "tree", p: [-0.2, -14.5], s: 2.8, sx: 0.5, nosh: true },  // centre-left behind banner
    { t: "tree", p: [2.4, -13.5], s: 2.0, sx: 0.5, nosh: true },   // right edge sliver
    { t: "tree", p: [3.4, -17.0], s: 2.2, sx: 0.5, nosh: true },
    // nosh: original f9 rows 700-870 (the ground behind the band) reads lit (190,179,193);
    // the cone shadows fell there and made it L-38
    // T06: placed from the S01 sheet: a near tree at the left edge (rows 0-750 at f0), a
    // medium one centre-left behind the banner, two at the right (one a sliver at the edge),
    // one far centre for f21-31 where the camera has pulled back
    { t: "tree", p: [-1.9, -6.0], s: 1.3, nosh: true },
    // T09 session 28 strip: at z -9.5 this tree stood IN FRONT of the far rider (z -10.7) and hid
    // him at f0-4; the original's centre-left spruce is BEHIND the rider. Pushed past his path.
    { t: "tree", p: [-0.5, -12.5], s: 1.3, sx: 0.85, nosh: true },
    { t: "tree", p: [-0.7, -15.5], s: 1.6, sx: 0.55, nosh: true }, { t: "tree", p: [0.7, -11.0], s: 1.25, sx: 0.7, nosh: true },
    { t: "tree", p: [1.7, -8.5], s: 1.4, sx: 0.6, nosh: true },
    { t: "hill", p: [6, -24], s: 5.5 }, { t: "hill", p: [-7, -28], s: 4.5 }, { t: "hill", p: [0, -40], s: 7 },
  ],
};