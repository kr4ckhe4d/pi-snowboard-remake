// T15n: the soft violet shade patches on the snow, per shot (src/scene.js setShade).
// T37: every fitted ellipse is OUT - the snow's colour is a picture-space field now
// (src/snow-field.js, fitted by scripts/solve-snow.mjs) and the field comes on top of whatever
// is left here. The ONLY exception is S02, hand-typed in T33: its leg shadows and the patch in
// front are the contract (the old fit chased the gate's violet cells and never produced them).
// Each entry: [x, z, angleDeg, radiusAlong, radiusAcross, strength]
// an ellipse on the snow plane (metres), angle from +x towards +z, radii in metres,
// strength 0..1 (the snow is multiplied by the shade colour at that share; the
// edge fades over the whole radius, overlapping patches melt: 1 - product of (1 - s f)).
export const SHADE_BLOBS = {
  // T49 s277: S01's blue mid-ground shade band. The original carries a full-width band of
  // shade at y 560-640 (L 55-80) with the sunlit snow resuming below y 640 and the dome lobes
  // above it; our snow read plain white there (the spray gate counted 22/19/15 fields at
  // f24/28/30). One soft ellipse on the snow at 24-34 m, x 0..4 m, strength 0.55: it lands the
  // band without touching the sunlit snow in front (y >= 640) or the white pocket at x 300-380.
  // T52: S01's shade is the task's own (src/s0102bg.js: the line mask, his broad shadow laid on
  // twice and an oval under each tree, written every frame); the old fitted band is gone
  S02: [ // T33 HAND-TYPED: the two long blue leg shadows to the lower left (three blobs per
    // leg, direction 95/89 deg from +x towards +z) plus the darker snow in front; the solver
    // must leave this list alone (its fit chased the gate's violet cells)
    [-0.135, -3.3, 95, 1.0, 0.105, 1],
    [-0.21, -2.5, 95, 1.0, 0.1, 1],
    [-0.285, -1.7, 95, 0.9, 0.09, 1],
    [-0.48, -3.9, 89, 0.9, 0.1, 1],
    [-0.46, -3.1, 89, 0.9, 0.09, 1],
    [-0.44, -2.4, 89, 0.7, 0.08, 1],
    [0, -0.6, 0, 4.0, 1.75, 0.6],
  ],
};