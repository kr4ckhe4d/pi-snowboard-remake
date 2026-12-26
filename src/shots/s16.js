import { track } from "../timeline.js";

// S16 526-554: the 2027 banner seen from below at first, then the camera pulls up and back
// until the whole course is seen steeply from above; it ends exactly on the resting map camera
// of S17 (no cut between the two). Worlds from scripts/solve-t03c.mjs.
export default {
  id: "S16",
  cast: ["gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house", "banner2026", "banner2027"],
  fov: 40.85,
  // T04: lens radius in world units at the focused plane. T15r1: the original's S16 climb is
  // sharp from front to back - 0.06 smeared the banner and its digits (the sharp gate read
  // x0.39 at f526); 0.005 keeps the whole pull-back crisp
  lens: 0.005,
  // T15r2 s169: the map snow reads rose like S17's (the world's neutral snow read +5 b yellow
  // on the map cells); the climb ramps it with the rest of the map light
  snowTint: "#d8cccc",
  // T15r2: the map keeps a lower bloom pair (the veil washed the detail the fine subcheck reads)
  bloom: [0.16, 0.12],
  // T15r2: the climb keeps the DEFAULT low sun until the furrow gate's last frame (f540 reads
  // the tree-shadow contrast across the snow; the higher S17 sun took its misses 1 -> 5), then
  // ramps to the higher map sun by 554 so the 554->555 join carries no shadow pop
  light: {
    sunPos: track([[526, [-6, 2.2, 3.5]], [541, [-6, 2.2, 3.5]], [548, [-6, 7.5, -7]]]),
    sunInt: track([[526, 6.7], [541, 6.7], [548, 3.95]]),
    // T15r2 s169: the rose sun of the map (the world's #ffe2c0 read +5..+14 b on the map cells)
    sunColor: "#ffe9e0",
    // T15r2 s169: the shade rig ramps down with the sun so the furrow window (522-540)
    // keeps the world rig and the 554->555 join carries no shade pop
    hemiInt: track([[526, 0.95], [541, 0.95], [548, 0.5]]),
    fillInt: track([[526, 0.5], [541, 0.5], [548, 0.28]]),
    skyInt: track([[526, 0.8], [541, 0.8], [548, 0.42]]),
    ambInt: track([[526, 0.18], [541, 0.18], [548, 0.12]]),
  },
  // T15h1: the map diorama lean (see main.js): target (pitch - tilt) per thing, from the shape
  // gate's x at the resting camera; the cloths also stand taller on the map (clothY)
  // T15r2: the same diorama lean as S17 (the climb ramps it in with the camera); the five
  // top-down things (gift/bauble/bell/beanie/house) lean back like the banners
  lean: { banner2026: 28.1, banner2027: 28.8, wreath: 6.3, stocking: 13.8, snowman: 16.1, gift: 42, bauble: 36.5, bell: 31, beanie: 24.5, house: 22.5 },
  // T15h3: the clothParts scale is gone (it only pinned the box at the studs); the map shrink
  // is mod.scaleRoot about the base below, with the banner base on the snow (place y 0)
  // T15h1: on the map the cloths are smaller than in the world shots (the original map is ~30 m
  // across, our course 13.5 m): the scale ramps down with the pull-back, and the place y lifts
  // the cloth centre back onto the measured boxes (the cloth hangs at y 1.36 * scale)
  // T15h1: the compressed course reads the snowman/house/gift/bauble/bell at another size than
  // the resting map (their boxes at 534-550 want 0.67-1.65 of the S17 scale); the ramps restore
  // the S17 scales by 554 so the 554->555 join (no cut between S16 and S17) stays seamless.
  // The snowman ramp is corrected from the session-88 solve's size ratios (x1.34 at 537, x1.42
  // at 550 -> ~x1.27 each); house/gift/bauble/bell were in band with the provisional ramps.
  scale: {
    snowman: track([[534, 0.67], [537, 0.68], [540, 0.77], [543, 0.82], [546, 0.84], [550, 0.835], [554, 1]]),
    house: track([[534, 1.65], [554, 1.9]]),
    gift: track([[534, 0.85], [554, 1]]), bauble: track([[534, 0.85], [554, 1]]),
    bell: track([[534, 0.92], [554, 1]]),
  },
  // T15h1: the banner cloth shrink the S16 solve fitted (fit-t16h1.mjs bs per key) is a ROOT
  // scale, not a clothParts one: the cloth's own-centre scale leaves the corner studs outside the
  // shrinking cloth (the measured box would stay pinned at the stud span).
  // T15h3: q re-solved per key (scripts/solve-t15h3.mjs) at base-on-snow so the resting S17 boxes
  // read at the original's size; the 554 keys carry the S17 join values (0.71 / 0.59) so the
  // 554->555 join (no cut between S16 and S17) stays seamless. 1 at 526-543 for 2026 = its first
  // measured key is 546.
  // T15h4: re-solved with the new banner.js (trim/studs/digits children of the cloth) by
  // scripts/solve-t15h3.mjs, now fitting width AND height: q on width, clothY fy on height. The
  // 554 keys carry the S17 join values (s17 ramps from them), the 554->555 join stays seamless.
  scaleRoot: {
    banner2026: track([[526, 1], [531, 1], [543, 1], [546, 0.7654], [550, 0.7654], [554, 0.6838]]),
    banner2027: track([[526, 1.1998], [531, 0.9894], [534, 0.9717], [537, 0.7406], [540, 0.7793], [543, 0.6328], [546, 0.5574], [550, 0.5852], [554, 0.5582]]),
  },
  // T15h4: the cloth height on the map (fy on the cloth, children ride it): the leaning diorama
  // foreshortens the cloth, so the map wants taller cloth than the world shots; solved per key
  // against the original's box height. 1 before the first measured key of each banner.
  clothY: {
    banner2026: track([[526, 1], [543, 1], [546, 1.0802], [550, 0.9758], [554, 0.8942]]),
    banner2027: track([[526, 1], [531, 1], [534, 0.9735], [537, 0.9165], [540, 1.2138], [543, 1.0634], [546, 1.1773], [550, 1.0772], [554, 1.4005]]),
  },
  // T16: the pull-back is a deep-focus map shot - the original's whole course reads sharp;
  // focusing at the look point left every object 10-25 m away soft. T15h3: a rack focus down to
  // the map centre (22-27 m at rest) by 554 - at focus 60 the resting 2027 banner (22.1 m) carried
  // ~3 px of lens blur and its digits read as a smudge; 554 must equal S17's constant (the join).
  focus: track([[526, 60], [534, 45], [546, 30], [550, 26], [554, 24]]),
  sky: { top: "#5f7890" },
  snow: 1.02,
  cam: {
    // T03f: 531 re-solved by scripts/solve-t03f.mjs with the horizon fixed at 0.13 (15.4 deg
    // down, camera 2.5 m up): the old 4.5 m / 41 deg camera stared at the snow and hid the
    // trees, hills and sky the original shows at the top of the frame
    // T15h1: 534-550 re-solved by scripts/fit-t16h1.mjs (session 87, out/s16-cams.json) onto the
    // standing box centres + exact drawn-box fit: pitches 35.8-58.0 (all >= 22 -> horizon
    // "above" holds), the old 543/546 sky-staring cameras (pitch 18.1/11.8, z 37.6/47.7) gone.
    // pos = [cx, h, 23.6+dz], look = [cx+lx, h - dz*tan(pitch), 23.6]; 554 stays the S17
    // resting camera (no cut between the two shots).
    pos: track([
      [526, [-0.29, 1.0, 26.7]], [531, [-0.29, 2.53, 27.52]],
      [534, [-0.03, 6.23, 30.57]], [537, [-0.18, 8.289, 28.675]], [540, [-0.15, 11.5, 29.44]],
      [543, [-0.15, 13.91, 29.35]], [546, [-0.09, 14.45, 30.92]], [550, [-0.15, 18.26, 30.04]],
      [554, [0, 22.15, 26.5]],
    ]),
    look: track([
      [526, [-0.29, 0.6, 23.6]], [531, [-0.29, -0.13, 17.88]],
      [534, [-0.03, 1.199, 23.6]], [537, [-0.18, 3.243, 23.6]], [540, [-0.15, 4.092, 23.6]],
      [543, [-0.15, 5.704, 23.6]], [546, [-0.09, 5.244, 23.6]], [550, [-0.1, 7.958, 23.6]],
      [554, [0, 12.83, 22.88]],
    ]),
  },
  place: {
    banner2026: track([[526, [-0.31, 0, 10.13]], [554, [-0.31, 0, 10.13]]]),
    gift: track([[526, [0.12, 0, 11.24]], [554, [0.12, 0, 11.24]]]),
    snowman: track([[526, [-0.97, 0, 12.74]], [554, [-0.97, 0, 12.74]]]),
    bauble: track([[526, [0.63, 0, 14.16]], [554, [0.63, 0, 14.16]]]),
    stocking: track([[526, [-1.4, 0, 15.57]], [554, [-1.4, 0, 15.57]]]),
    // T15r2: the snow heap under the bell is gone (it read as a white disc on the map, the
    // original's bell stands on the snow), so the bell comes down onto it
    bell: track([[526, [1.15, 0.05, 17.05]], [554, [1.15, 0.05, 17.05]]]),
    wreath: track([[526, [-1.88, 0, 18.42]], [554, [-1.88, 0, 18.42]]]),
    beanie: track([[526, [1.61, 0, 19.68]], [554, [1.61, 0, 19.68]]]),
    house: track([[526, [-2.05, 0, 20.86]], [554, [-2.05, 0, 20.86]]]),
    // T15h1: the compressed course leaves the house->banner2027 gap too short: the solve slides
    // the banner toward the camera at 534-550 (z = 23.6 + bz, back to 23.6 by 554) so its box
    // lands at the frame bottom like the original's. The y at 534 is the old spline's value
    // (0.4666) - the solve captured it; the old 536 key is gone so z never dips.
    banner2027: track([[526, [-0.29, 0, 23.6]], [531, [-0.29, 0, 23.6]],
      [534, [-0.29, 0, 26.12]], [537, [-0.29, 0, 24.7]], [540, [-0.29, 0, 25.28]],
      [543, [-0.29, 0, 24.97]], [546, [-0.29, 0, 25.38]], [550, [-0.29, 0, 24.82]],
      [554, [-0.29, 0, 23.6]]]),
  },
  decor: [
    { t: "tree", look: "lit", nosh: true, p: [-3.8, 24.6], s: 1.04, y: -0.14, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [3.5, 23.0], s: 1.87, y: -0.24, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [4.2, 21.6], s: 1.55, y: -0.2, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [3.4, 21.0], s: 0.99, y: -0.13, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [4.2, 20.3], s: 0.95, y: -0.12, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [3.5, 20.1], s: 1.24, y: -0.16, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [4.4, 19.5], s: 1.09, y: -0.14, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [4.6, 18.8], s: 0.86, y: -0.11, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [4.4, 18.1], s: 1.150, y: -0.15, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [3.5, 18.0], s: 1.2, y: -0.15, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [3.7, 16.9], s: 0.99, y: -0.13, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [4.5, 16.2], s: 0.95, y: -0.12, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [4.0, 15.6], s: 1.1, y: -0.14, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [4.1, 14.8], s: 0.97, y: -0.13, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [4.9, 15.4], s: 0.86, y: -0.11, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [4.8, 13.8], s: 1.27, y: -0.17, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [4.0, 13.6], s: 1.09, y: -0.14, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [4.1, 12.5], s: 1.5, y: -0.19, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [3.8, 11.5], s: 1.660, y: -0.22, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [4.5, 10.0], s: 1.82, y: -0.24, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [3.2, 9.4], s: 2.12, y: -0.28, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [4.4, 8.4], s: 1.56, y: -0.2, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [3.5, 7.4], s: 0.63, y: -0.08, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [5.4, 8.3], s: 1.24, y: -0.16, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [0.8, 7.8], s: 0.79, y: -0.13, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [-0.5, 7.9], s: 0.85, y: -0.14, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [-1.7, 8.0], s: 0.92, y: -0.15, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [-4.6, 8.8], s: 2.01, y: -0.26, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [-4.5, 11.0], s: 2.12, y: -0.28, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [-5.4, 10.5], s: 2.6, y: -0.34, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [-4.1, 22.1], s: 1.29, y: -0.17, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [-4.0, 21.1], s: 1.43, y: -0.19, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [-4.4, 20.2], s: 1.29, y: -0.17, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [-4.5, 19.1], s: 1.1, y: -0.14, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [-4.4, 18.2], s: 1.06, y: -0.14, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [-4.5, 16.6], s: 0.99, y: -0.13, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [-4.7, 15.4], s: 0.74, y: -0.1, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [-5.0, 15.0], s: 0.63, y: -0.08, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [-4.6, 14.5], s: 2.44, y: -0.32, f: [529, 554] }, { t: "tree", look: "lit", nosh: true, p: [-4.7, 12.5], s: 1.45, y: -0.19, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [-4.3, 23.3], s: 1.15, y: -0.18, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [-4.5, 17.4], s: 1.0, y: -0.15, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [-4.4, 13.4], s: 1.3, y: -0.2, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [-4.5, 9.7], s: 1.2, y: -0.18, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [4.3, 22.3], s: 1.3, y: -0.2, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [4.3, 10.7], s: 1.2, y: -0.18, f: [529, 554] },
    { t: "tree", look: "lit", nosh: true, p: [4.4, 8.9], s: 1.0, y: -0.15, f: [529, 554] },
  ],
};