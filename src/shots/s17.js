import { track } from "../timeline.js";

// S17 555-674: the camera at rest on the closing map. The worlds come from reference/map.json
// unprojected onto the snow by scripts/solve-t03c.mjs (map camera h 22.15, cz 26.5, pitch
// 68.8 deg, fov 40.85, looking along -z with the 2026 banner far at the top of the picture).
// The side tree rows are the tree boxes of map.json unprojected the same way.
export default {
  id: "S17",
  cast: ["gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house", "banner2026", "banner2027"],
  // T03d2: the closing map reads the house at x0.52 and the wreath at x0.60 (the original map is
  // ~30 m across, our course 13.5 m): per-shot map scale; house and wreath grow from their base
  // (which also lifts their centres onto the measured ones), the 2027 cloth about its centre
  scale: { house: 1.9, wreath: 1.65 },
  // T15h3: the map shrink of the resting banners is a ROOT scale about the base (the clothParts
  // scale only pinned the box at the studs); base on the snow (place y 0).
  // T15h4: q and the cloth height (fy) re-solved by scripts/solve-t15h3.mjs against the original's
  // box width AND height; the camera settles over 555-560 (the original's banner grows 18->24 px
  // there), so both ramp from the 554 join values of s16.js to the 560 solved values and hold.
  scaleRoot: {
    banner2026: track([[555, 0.6838], [560, 0.7392]]),
    banner2027: track([[555, 0.5582], [560, 0.6228]]),
  },
  clothY: {
    banner2026: track([[555, 0.8942], [560, 1.1046]]),
    banner2027: track([[555, 1.4005], [560, 1.3608]]),
  },
  // T15h1: the map diorama lean (see main.js) + the cloths standing taller, so every front face
  // is seen from ~30 deg above the original's slope as in the reference map
  // T15r2: the five things the gate measured from above (gift 55, bauble 61, bell 66, beanie 72,
  // house 75 deg) lean back like the banners, solved from the dir vectors at the resting camera
  // (target ~28 deg above each front); re-measured with the ABOVE eval and adjusted
  lean: { banner2026: 28.1, banner2027: 28.8, wreath: 6.3, stocking: 13.8, snowman: 16.1, gift: 42, bauble: 36.5, bell: 31, beanie: 24.5, house: 22.5 },
  fov: 40.85,
  // T04: lens radius in world units at the focused plane. T15r1: the original's resting map is
  // sharp from front to back (names crisp, things crisp); 0.06 soft-crept the whole map
  lens: 0.005,
  // T15r2: the map keeps a lower bloom pair (the veil washed the detail the fine subcheck reads)
  bloom: [0.16, 0.12],
  // T15r2: the original's map sun stands higher (its thing shadows are short and soft to the
  // right); the low default sun (17.6 deg) laid long hard wedges across the snow. The elevation
  // is raised and the intensity cut so the snow keeps its brightness.
  // T15r2 s169: the sun stands on the FAR side (-z) like the original's: its shadows fall to
  // the right and towards the camera, and the camera-facing sides of the tree crowns and the
  // things go into shade - the dark cracks between the snow pillows that bring the side tree
  // rows down to the original's L43-56 (with the near-side sun every overlap read white-on-white)
  // T15r2 s169: the map's shade rig is darker than the world's: the original's tree-crown
  // shade sides read L50-60 (the band's dominant mode) where the world rig's sky+hemi+fill
  // left every shaded face at L70-90 (57% of the side band over L80)
  light: { sunPos: [-6, 7.5, -7], sunInt: 3.95, sunColor: "#ffe9e0", hemiInt: 0.5, fillInt: 0.28, skyInt: 0.42, ambInt: 0.12 },
  // T15r2 s169: the original's map snow is rose (#d8cccc), the world's neutral #ded5d7 read
  // +5 b (yellow) on the map cells where the original's reads b -1..+3
  snowTint: "#d8cccc",
  // T15h3: the resting map spans 22.1-27 m from the camera; focus 60 left the near 2027 banner
  // ~3 px of lens blur and its digits read as a smudge. Focus at the map centre keeps every
  // cloth sharp (the geometry gates do not see sharpness; only the eyes do).
  focus: 24,
  sky: { top: "#6f8b9c" },
  snow: 1.0,
  // T16: the map blurs into soft light spots; the original is only half-blurred at 639 and
  // fully soft by 645, so the ramp runs 633-645 (track clamps past the last key)
  // T15r2: the original keeps x0.7-1.5 of its own detail at 660; a full defocus left x0.50
  // (the gate's floor), so the ramp tops out at 0.6
  blur: track([[633, 0], [645, 0.42]]),
  cam: {
    pos: track([[555, [0, 22.15, 26.5]], [674, [0, 22.15, 26.5]]]),
    look: track([[555, [0, 12.83, 22.88]], [674, [0, 12.83, 22.88]]]),
  },
  place: {
    banner2026: track([[555, [-0.31, 0, 10.13]], [674, [-0.31, 0, 10.13]]]),
    gift: track([[555, [0.12, 0, 11.24]], [674, [0.12, 0, 11.24]]]),
    snowman: track([[555, [-0.97, 0, 12.74]], [674, [-0.97, 0, 12.74]]]),
    bauble: track([[555, [0.63, 0, 14.16]], [674, [0.63, 0, 14.16]]]),
    stocking: track([[555, [-1.4, 0, 15.57]], [674, [-1.4, 0, 15.57]]]),
    // T15r2: the snow heap under the bell is gone, the bell stands on the snow like the original's
    bell: track([[555, [1.15, 0.05, 17.05]], [674, [1.15, 0.05, 17.05]]]),
    wreath: track([[555, [-1.88, 0, 18.42]], [674, [-1.88, 0, 18.42]]]),
    beanie: track([[555, [1.61, 0, 19.68]], [674, [1.61, 0, 19.68]]]),
    house: track([[555, [-2.05, 0, 20.86]], [674, [-2.05, 0, 20.86]]]),
    banner2027: track([[555, [-0.29, 0, 23.6]], [674, [-0.29, 0, 23.6]]]),
  },
  decor: [
    { t: "tree", look: "lit", nosh: true, p: [-3.8, 24.6], s: 1.04, y: -0.14 }, { t: "tree", look: "lit", nosh: true, p: [3.5, 23.0], s: 1.87, y: -0.24 },
    { t: "tree", look: "lit", nosh: true, p: [4.2, 21.6], s: 1.55, y: -0.2 }, { t: "tree", look: "lit", nosh: true, p: [3.4, 21.0], s: 0.99, y: -0.13 },
    { t: "tree", look: "lit", nosh: true, p: [4.2, 20.3], s: 0.95, y: -0.12 }, { t: "tree", look: "lit", nosh: true, p: [3.5, 20.1], s: 1.24, y: -0.16 },
    { t: "tree", look: "lit", nosh: true, p: [4.4, 19.5], s: 1.09, y: -0.14 }, { t: "tree", look: "lit", nosh: true, p: [4.6, 18.8], s: 0.86, y: -0.11 },
    { t: "tree", look: "lit", nosh: true, p: [4.4, 18.1], s: 1.150, y: -0.15 }, { t: "tree", look: "lit", nosh: true, p: [3.5, 18.0], s: 1.2, y: -0.15 },
    { t: "tree", look: "lit", nosh: true, p: [3.7, 16.9], s: 0.99, y: -0.13 }, { t: "tree", look: "lit", nosh: true, p: [4.5, 16.2], s: 0.95, y: -0.12 },
    { t: "tree", look: "lit", nosh: true, p: [4.0, 15.6], s: 1.1, y: -0.14 }, { t: "tree", look: "lit", nosh: true, p: [4.1, 14.8], s: 0.97, y: -0.13 },
    { t: "tree", look: "lit", nosh: true, p: [4.9, 15.4], s: 0.86, y: -0.11 }, { t: "tree", look: "lit", nosh: true, p: [4.8, 13.8], s: 1.27, y: -0.17 },
    { t: "tree", look: "lit", nosh: true, p: [4.0, 13.6], s: 1.09, y: -0.14 }, { t: "tree", look: "lit", nosh: true, p: [4.1, 12.5], s: 1.5, y: -0.19 },
    { t: "tree", look: "lit", nosh: true, p: [3.8, 11.5], s: 1.660, y: -0.22 }, { t: "tree", look: "lit", nosh: true, p: [4.5, 10.0], s: 1.82, y: -0.24 },
    { t: "tree", look: "lit", nosh: true, p: [3.2, 9.4], s: 2.12, y: -0.28 }, { t: "tree", look: "lit", nosh: true, p: [4.4, 8.4], s: 1.56, y: -0.2 },
    { t: "tree", look: "lit", nosh: true, p: [3.5, 7.4], s: 0.63, y: -0.08 }, { t: "tree", look: "lit", nosh: true, p: [5.4, 8.3], s: 1.24, y: -0.16 },
    { t: "tree", look: "lit", nosh: true, p: [0.8, 7.8], s: 0.79, y: -0.13 }, { t: "tree", look: "lit", nosh: true, p: [-0.5, 7.9], s: 0.85, y: -0.14 },
    { t: "tree", look: "lit", nosh: true, p: [-1.7, 8.0], s: 0.92, y: -0.15 }, { t: "tree", look: "lit", nosh: true, p: [-4.6, 8.8], s: 2.01, y: -0.26 },
    { t: "tree", look: "lit", nosh: true, p: [-4.5, 11.0], s: 2.12, y: -0.28 }, { t: "tree", look: "lit", nosh: true, p: [-5.4, 10.5], s: 2.6, y: -0.34 },
    { t: "tree", look: "lit", nosh: true, p: [-4.1, 22.1], s: 1.29, y: -0.17 }, { t: "tree", look: "lit", nosh: true, p: [-4.0, 21.1], s: 1.43, y: -0.19 },
    { t: "tree", look: "lit", nosh: true, p: [-4.4, 20.2], s: 1.29, y: -0.17 }, { t: "tree", look: "lit", nosh: true, p: [-4.5, 19.1], s: 1.1, y: -0.14 },
    { t: "tree", look: "lit", nosh: true, p: [-4.4, 18.2], s: 1.06, y: -0.14 }, { t: "tree", look: "lit", nosh: true, p: [-4.5, 16.6], s: 0.99, y: -0.13 },
    { t: "tree", look: "lit", nosh: true, p: [-4.7, 15.4], s: 0.74, y: -0.1 }, { t: "tree", look: "lit", nosh: true, p: [-5.0, 15.0], s: 0.63, y: -0.08 },
    { t: "tree", look: "lit", nosh: true, p: [-4.6, 14.5], s: 2.44, y: -0.32 }, { t: "tree", look: "lit", nosh: true, p: [-4.7, 12.5], s: 1.45, y: -0.19 },
    { t: "tree", look: "lit", nosh: true, p: [-4.3, 23.3], s: 1.15, y: -0.18 },
    { t: "tree", look: "lit", nosh: true, p: [-4.5, 17.4], s: 1.0, y: -0.15 },
    { t: "tree", look: "lit", nosh: true, p: [-4.4, 13.4], s: 1.3, y: -0.2 },
    { t: "tree", look: "lit", nosh: true, p: [-4.5, 9.7], s: 1.2, y: -0.18 },
    { t: "tree", look: "lit", nosh: true, p: [4.3, 22.3], s: 1.3, y: -0.2 },
    { t: "tree", look: "lit", nosh: true, p: [4.3, 10.7], s: 1.2, y: -0.18 },
    { t: "tree", look: "lit", nosh: true, p: [4.4, 8.9], s: 1.0, y: -0.15 },
  ],
};