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
  S02: [ // T33 HAND-TYPED, T92 re-typed from reference/start.json scene2.shades: two broad soft
    // shadows run from his legs to the lower left (two ovals each) and a patch lies under the
    // front tip; the wide faint one of T33 stays. The solver must leave this list alone
    [-0.105, -3.75, 95, 0.95, 0.14, 0.9],
    [-0.2, -2.7, 95, 1.55, 0.135, 0.92],
    [-0.56, -4.5, 91, 0.95, 0.135, 0.85],
    [-0.52, -3.0, 91, 1.55, 0.13, 0.85],
    // T99j item 3: the fifth of the eight was almost the same as the sixth and goes; its place
    // takes the blue shade under the whole board (the white grains die out there by themselves,
    // they read these ovals as uniforms in src/snow.js)
    [-0.1, -4.4, 0, 1.0, 0.85, 0.95],
    [0.24, -3.85, 95, 1.0, 0.17, 0.9],
    [-0.26, -4.28, 54, 0.66, 0.15, 0.85],
    [0, -0.6, 0, 4.0, 1.75, 0.6],
    // T92b: the tree-base bleed is NOT a shade oval here - at f40-f49 the field x 560-700
    // y 738-750 is the defocused tree skirt at 38-42 m (in front of the snow at 31 m+ and under
    // the sun veil's tail), so a snow-plane oval cannot touch it; it is the picture-space
    // multiply band in src/s0102bg.js instead (s431 probe: raycast stack at those rows).
  ],
};