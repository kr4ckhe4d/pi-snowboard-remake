import { track } from "../timeline.js";
import { mapTreeDecor, mapEndDecor } from "./map-trees.js";

// S16 526-554 (T39): the closing map's flight up. The camera starts low behind the 2027 gate and
// climbs in one smooth curve until the whole course is seen steeply from above; it ends exactly on
// the resting camera of S17 (no cut between the two). Nothing on the ground moves. The presents
// grow with ONE flight factor while the two gates carry their own size tracks; both gates are
// PLAIN on the map (main.js: no gold lines/studs/heaps, crimson emissive cloth, matt digits).
const flight = track([
  [526, 0.58], [527, 0.60], [528, 0.62], [530, 0.66], [532, 0.70], [534, 0.74],
  [537, 0.80], [540, 0.88], [543, 0.95], [546, 0.99], [550, 0.985], [554, 1],
]);

export default {
  id: "S16",
  cast: ["gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house", "banner2026", "banner2027"],
  fov: 40.85,
  // T04: lens radius in world units at the focused plane. The original's S16 climb starts crisp at
  // the 2027 gate and goes out of focus as the map comes up (T57, measured at f526-f554: the gate
  // stays sharp, the mid-map softens over ~1-2 px and the resting map reads a ~2 px disc): the
  // aperture and the focus distance ramp together so the disc radius stays ~0.6 px at 526 and ~2 px
  // at 554 (the sharp gate measures these frames at 8 samples and keeps x0.63 at R2)
  lens: track([[526, 0.004], [531, 0.005], [534, 0.008], [540, 0.011], [546, 0.017], [550, 0.023], [554, 0.028]]),
  // T15r2: the map keeps a lower bloom pair (the veil washed the detail the fine subcheck reads)
  bloom: [0.16, 0.12],
  // T39: the closing map's gates - plain cloth, emissive, matt digits, posts leaning with the
  // cloth (main.js reads mod.map); the house stands turned +0.6 rad, the gift -0.5
  map: true,
  yaw: { house: 0.6, gift: -0.5 },
  // T38: the closing map's light, ONE constant line in S16 and in S17 (no tracks, so nothing
  // jumps between them): the sun from the left and a little from the front, the shade rig of the
  // map, and both shadow strengths as shot values (the world shots keep 0.5 / 1)
  light: {
    sunPos: [-9.4, 6.4, 3.0], sunInt: 3.487, sunColor: "#ffdec9",
    fillPos: [1.5, 4, 9], fillInt: 1.10, fillColor: "#fff0e6",
    skyInt: 0.62, skyColor: "#70b1ff",
    hemiInt: 0.72, hemiColor: "#85bfff", hemiGround: "#77a5dc",
    ambInt: 0.20, ambColor: "#9ed2ff",
    sunShadow: 0.95, skyShadow: 0.28,
  },
  // T38: the wobble that makes the sun's shadows soft is wider on the map (T53 s292: 0.13, the
  // wedge edges read hard against the original's soft streaks)
  sunWobble: 0.13,
  // T39: the plain #5a6a7d sky for the WHOLE shot (after f536 the sky is out of frame - the
  // original's f537 is all snow - so one constant line, no track); top = horizon = no clouds
  sky: { top: "#5a6a7d", hor: "#5a6a7d", cloudAmt: 0 },
  // T39: the map snow tint - rgb(217 213 211) until f534, then over 16 frames to #cfc3c1 (T53:
  // the furrow's colour, so the 554/555 seam stays smooth)
  snowTint: tf => {
    const u = Math.min(1, Math.max(0, (tf - 534) / 16));
    const r = Math.round(217 + (207 - 217) * u);
    const g = Math.round(213 + (195 - 213) * u);
    const b = Math.round(211 + (193 - 211) * u);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  },
  snow: 1.02,
  // T15h1: the map diorama lean (see main.js): target (pitch - tilt) per thing, from the shape
  // gate's x at the resting camera; the cloths also stand taller on the map (clothY)
  lean: { banner2026: 28.1, banner2027: 28.8, wreath: 6.3, stocking: 13.8, snowman: 16.1, gift: 42, bauble: 36.5, bell: 31, beanie: 24.5, house: 22.5 },
  // T39: the presents stand at the same places in both shots (x z, and y for the bell); their
  // sizes are constant and ONE flight factor (mapScale) grows them from 0.58 to 1 during the
  // climb. The wreath's size lives in scaleRoot (its scale entry has no effect in main.js).
  place: {
    gift: () => [0.113, 0, 11.049],
    snowman: () => [-0.970, 0, 12.534],
    bauble: () => [0.616, 0, 13.999],
    // T58: stocking and house are NOT here any more - their climb offsets live in mapOff below
    // (the place tracks never reached the map models; see the mapOff comment)
    bell: () => [1.122, 0.05, 16.785],
    wreath: () => [-1.852, 0, 18.199],
    beanie: () => [1.617, 0, 19.356],
    banner2026: track([[526, [-0.317, 0, 9.786]], [534, [-0.317, 0, 9.786]], [541, [-0.317, -0.30, 9.936]], [554, [-0.317, -0.42, 10.086]]]),
    banner2027: track([
      [526, [-0.248, 0.224, 25.90]], [527, [-0.265, 0.136, 25.72]], [528, [-0.262, -0.093, 25.55]],
      [530, [-0.229, -0.228, 25.17]], [532, [-0.243, -0.190, 24.79]], [534, [-0.191, -0.271, 24.66]],
      [537, [-0.317, -0.196, 24.40]], [540, [-0.336, -0.208, 24.20]], [543, [-0.246, -0.246, 24.00]],
      [546, [-0.219, -0.587, 23.85]], [550, [-0.239, -0.603, 23.80]], [554, [-0.248, -0.420, 23.761]],
    ]),
  },
  // T58: the mid-leg foot offsets of the MAP models. placeMapThings rebuilds every map model
  // from its foot point th.P every frame (the group's place above never reaches it), so the climb
  // offsets are deltas added to th.P by main.js before placeMapThings: a decaying offset AWAY from
  // the camera raises the house/stocking on screen (the house foot read +64 px at 532, +45 at 534,
  // +8 at 537, decaying to 0 at 553) without leaving the snow; the x of each key solves exactly so
  // the foot's screen x stays put (the house is clipped at the left frame edge). The deltas die out
  // by 546, where th.P is back at the resting foot, so the S17 seam is untouched
  mapOff: {
    house: track([
      [526, [-0.2093, 0, -0.95]], [528, [-0.1531, 0, -0.85]], [530, [-0.2062, 0, -1.00]],
      [532, [-0.1515, 0, -0.85]], [534, [-0.0811, 0, -0.50]], [537, [-0.0104, 0, -0.09]],
      [540, [-0.0050, 0, -0.06]], [543, [-0.0020, 0, -0.03]], [546, [0, 0, 0]], [554, [0, 0, 0]],
    ]),
    stocking: track([
      [526, [-0.1469, 0, -1.73]], [528, [-0.1196, 0, -1.59]], [530, [-0.1396, 0, -1.67]],
      [532, [-0.0607, 0, -0.82]], [534, [-0.0430, 0, -0.60]], [537, [-0.0203, 0, -0.40]],
      [540, [-0.0097, 0, -0.26]], [543, [-0.0042, 0, -0.12]], [546, [0, 0, 0]], [554, [0, 0, 0]],
    ]),
  },
  scale: {
    gift: 0.829, snowman: 0.678, bauble: 0.847, stocking: 0.973,
    bell: 0.952, beanie: 1.009, house: 1.385,
  },
  mapScale: flight,
  // T39: the gates. scaleRoot is the size of the whole gate; clothY the cloth's height (x1 until
  // 550 / x1.36 at 554 for 2027, x1 until 543 / x1.105 at 554 for 2026). The wreath's 1.10 rides
  // scaleRoot and folds in the flight factor (the IF branch gets no mapScale). They sink into the
  // snow on purpose: on the map the original's posts are only as long as the cloth is high.
  scaleRoot: {
    wreath: tf => 1.10 * flight(tf),
    banner2026: track([[526, 0.591], [541, 0.591], [546, 0.702], [550, 0.695], [554, 0.739]]),
    banner2027: track([
      [526, 1.00], [527, 1.27], [528, 1.52], [530, 1.25], [532, 0.98], [534, 0.90],
      [537, 0.736], [540, 0.753], [543, 0.655], [546, 0.661], [550, 0.652], [554, 0.623],
    ]),
  },
  clothY: {
    banner2026: track([[526, 1], [543, 1], [554, 1.105]]),
    banner2027: track([[526, 1], [550, 1], [554, 1.36]]),
  },
  // T39: the plain gates keep a little crimson emissive so they do not turn brown in this light;
  // the digits are bigger, matt gold #ac9970 until f534 fading to today's gold by f554, and never
  // glow; the posts are x1.1 as thick at f526, x1.6 from f554
  clothEm: track([[526, 0.15], [530, 0.35], [534, 0.45], [541, 0.5], [554, 0.12]]),
  digitScale: track([[526, 1.29], [534, 1.33], [537, 1.33], [541, 1.2], [546, 1.05], [554, 0.86]]),
  postThick: track([[526, 1.1], [554, 1.6]]),
  // T16: the pull-back was a deep-focus map shot. T15h3: a rack focus down to the map centre.
  // T57: the original racks focus NEAR instead - the gate close to the climbing camera stays sharp
  // while the map behind it softens; 12 m at rest is the distance the whole resting map sits at
  // (22-28 m seen through a 12 m focus = the original's out-of-focus map), and 554 must equal
  // S17's constant (the join)
  focus: track([[526, 4], [531, 5], [534, 7], [540, 8.5], [546, 10], [550, 11], [554, 12]]),
  // T39: the camera of the climb; 554 = the resting camera of S17 (no cut between the two)
  cam: {
    pos: track([
      [526, [-0.26, 1.64, 28.47]], [527, [-0.25, 2.27, 28.99]], [528, [-0.24, 3.04, 29.63]],
      [530, [-0.21, 2.72, 28.61]], [532, [-0.25, 3.98, 28.63]], [534, [-0.19, 5.15, 28.80]],
      [537, [-0.33, 7.28, 28.81]], [540, [-0.34, 9.71, 28.61]], [543, [-0.16, 13.61, 28.24]],
      [546, [-0.08, 15.93, 27.74]], [550, [-0.05, 19.49, 27.02]], [554, [0, 22.15, 26.5]],
    ]),
    look: track([
      [526, [-0.02, -1.01, 18.83]], [527, [-0.07, -0.88, 19.50]], [528, [-0.13, -0.71, 20.36]],
      [530, [-0.12, -1.10, 19.36]], [532, [-0.16, -0.91, 19.91]], [534, [-0.15, -0.45, 20.52]],
      [537, [-0.24, 0.67, 21.31]], [540, [-0.24, 2.23, 21.97]], [543, [-0.14, 5.29, 22.70]],
      [546, [-0.09, 7.21, 22.85]], [550, [-0.05, 10.38, 22.90]], [554, [0, 12.83, 22.88]],
    ]),
  },
  // T38 + T39: the map's own trees (top row windows in from f537) plus the end-of-world hills and
  // slim firs behind the 2026 gate (only until f536)
  decor: [...mapTreeDecor(), ...mapEndDecor()],
};