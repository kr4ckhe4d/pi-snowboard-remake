import { track, trackLinear } from "../timeline.js";

// S01 0-31: start gate from the front; the rider comes from under the 2026 banner straight at us,
// the picture is tilted ~3 deg and levels out while the camera moves back.
// World: the camera looks along -z, picture-right is +x, the snow is y = 0 (src/solve.js).
export default {
  id: "S01",
  // T15: powder mist behind the rider as it comes out of the gate
  // T29: was size 0.8 / op 0.12 - 200-800 px soft discs over the whole lower picture (the spray
  // gate counted 33-44 white fields at f24/28/30). Now a thin see-through haze of small puffs
  fx: { mist: [{ f0: -6, f1: 31, n: 90, life: 30, size: 0.16, op: 0.035, rise: 0.3, seed: 11 }] },
  cast: ["rider", "banner2026"],
  fov: 34,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.045,
  // T37: the sky light casts no shadow here (the brown stain of the
  // jumps was its shadow where the blue is missing); the field and the mounds
  // carry the snow's colour instead
  light: { skyShadow: 0 },
  sky: { top: "#75899e", hor: "#a2919d", reach: 0.179 },
  snow: 1.0,
  // T15n: the two shade walls are OUT - their shadow edges were the `shade` gate's hard-edge
  // fail (edges 6.7 vs the original's 3.1) and the task says the shade is done in the ground's
  // own shader, not with walls. The soft violet blob over this band is fitted from the deficit
  // data by scripts/solve-shade.mjs (src/shades.js).
  // T05 session 20 history: the original band is rows ~870-1280 at f9 (left shaded, right
  // sunlit), partial at f21, gone at f31; no straight wall's shadow edge (dx/dz -1.72) ever
  // matched its shallower multi-tree edge.
  shade: [],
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
    // T15o s183 v4: the original's S01 backdrop is a wall of tall spruces left+centre (tips at
    // the frame top in all four sky keys), a white lobe dome in the gap between them (top
    // y~150-240), the centre spruce behind the banner (cols 14-20 top y0), the baseline right
    // slivers + low domes (they hold the sky-low / snow-far backdrop calm points) and a pillow
    // tree at col 21-22. Trees behind every measured plane (banner -9.4, rider -11.3..-3.9);
    // nosh = no cast shadow (original f9 rows 700-870 read lit).
    // T29 s205: the left wall's white snow pillows sat exactly on the spray gate's dark cells
    // (x0-40 y580-620, orig L 10-36 vs mine 87-92); the original's wall reads dark needles down
    // to the snow, so the wall takes the dark look (gray pillows, not white)
    { t: "tree", p: [-2.7, -12.5], s: 3.2, sx: 0.8, nosh: true, dark: true },   // left wall, cols 0-5
    { t: "tree", p: [-0.6, -16.0], s: 3.0, sx: 0.64, nosh: true },  // centre behind banner, cols 14-20 (T35 s240: 0.71 -> 0.64, the T35 crown's mid-height fringe covered the sky-low calm point at f31)
    // T32: the three small trees the original does not have are OUT (the two dark ones beside
    // the posts and the pillow behind the gate's right half); the right edge takes the original's
    // big dark spruce whose lowest branches reach in to x 540 at y 600 (spray needs it there)
    { t: "tree", p: [2.45, -13.5], s: 2.5, sx: 0.85, nosh: true, dark: true },
    { t: "tree", p: [3.4, -17.0], s: 2.2, sx: 0.5, nosh: true },    // right sliver far
    // T32: TWO separate round snow domes behind the middle tree, not one wide wall
    // T49 s277: the three near domes sit at -36, not -32/-24: at 24-32 m their white flanks
    // reached down into the spray gate's rows (y 560-620, where the original carries its blue
    // mid-ground shade band); at 36 m the base of a dome projects at y ~557, above the band.
    { t: "hill", p: [1.6, -36], s: 3.4, sy: 2.4 },                  // right dome
    { t: "hill", p: [-3.4, -36], s: 4.2, sy: 1.8 },                 // left dome
    { t: "hill", p: [0, -40], s: 7 }, { t: "hill", p: [6, -36], s: 5.5 }, { t: "hill", p: [-7, -28], s: 4.5 },
  ],
};