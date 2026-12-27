import { track } from "../timeline.js";
import { mapTreeDecor, mapEndDecor } from "./map-trees.js";

// S16 526-554 (T39, T66a): the closing map's flight up. T66a: the camera ZOOMS IN while it
// climbs (the task's per-frame pos/look/fov table below) - with the zoom nothing on the ground
// has to be moved any more, so the house/stocking mapOff tables are gone and the two gates
// STAND STILL at their places until f542 (the small overhead gates take over from f543). Each
// present carries its own size track (mod.mapSize, 1 = at rest) instead of ONE flight factor.
// It ends exactly on the resting camera of S17 (no cut between the two).

// T66a: each thing's size at the task's frames, 1 = at rest (f554)
const FR = [526, 528, 530, 532, 534, 537, 540, 543, 546, 550, 554];
const sz = v => track(FR.map((f, i) => [f, v[i]]));
const mapSize = {
  gift: sz([0.88, 0.88, 0.90, 0.90, 0.91, 0.92, 0.95, 0.99, 1.02, 1.00, 1]),
  snowman: sz([0.66, 0.70, 0.74, 0.80, 0.84, 0.89, 0.94, 0.94, 0.95, 0.97, 1]),
  bauble: sz([0.72, 0.76, 0.78, 0.78, 0.80, 0.83, 0.90, 0.98, 1.02, 1.01, 1]),
  stocking: sz([0.64, 0.71, 0.74, 0.73, 0.74, 0.77, 0.84, 0.93, 0.98, 0.98, 1]),
  bell: sz([0.64, 0.67, 0.70, 0.71, 0.73, 0.78, 0.86, 0.96, 1.01, 0.98, 1]),
  wreath: sz([0.55, 0.57, 0.60, 0.64, 0.68, 0.76, 0.84, 0.93, 0.95, 0.97, 1]),
  beanie: sz([0.74, 0.74, 0.75, 0.76, 0.78, 0.83, 0.94, 1.02, 1.03, 1.05, 1]),
  house: sz([0.95, 0.95, 0.97, 1.00, 1.02, 1.03, 1.04, 1.04, 1.03, 1.02, 1]),
};

export default {
  id: "S16",
  cast: ["gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house", "banner2026", "banner2027"],
  // T66a: the shot's opening angle is a function of the frame (the climb's zoom); main.js reads
  // it in both places it reads fov. 554 = S17's constant (the seam)
  fov: track([[526, 58.8], [528, 58.0], [530, 56.6], [532, 55.3], [534, 54.8], [537, 52.8],
    [540, 50.1], [543, 48.1], [546, 45.9], [550, 43.4], [554, 40.85]]),
  mapSize,
  // T04: lens radius in world units at the focused plane. T65 (the resting map is SHARP): the
  // original's steps inside the eight thing boxes read 63 73 53 56 68 55 60 50 at f560 and the same
  // from f556 to f630 - what looked soft from f526 to f550 is the camera's movement, not the lens.
  // The aperture stays .005 until f540 and only rises to .011 at f554; the focus rack below carries
  // the climb (T57's .028 at rest went back)
  lens: track([[526, 0.005], [540, 0.005], [554, 0.011]]),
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
    // T71: the map light back to the task's line (T67/T69b2 had retuned it for the old trees)
    sunPos: [-9.4, 6.4, 3.0], sunInt: 3.487, sunColor: "#ffdec9",
    fillPos: [1.5, 4, 9], fillInt: 1.10, fillColor: "#fff0e6",
    // T67: the task's map light - with these the trees' shade on the snow reads (133,142,170)
    // against the original's (131,140,170) (the old line read 143,157,188, too light, too blue)
    // T69b2: the f594 windows read the stand-ins' cast shadows ~20% light and the lit snow ok;
    // hemi+amb cannot be shadowed, so they are cut and the lit side bought back with sun+sky,
    // and both shadow strengths raised so the wedges keep their blue instead of the 5% warm sun
    skyInt: 0.479, skyColor: "#70b1ff",
    hemiInt: 0.504, hemiColor: "#85bfff", hemiGround: "#77a5dc",
    ambInt: 0.148, ambColor: "#9ed2ff",
    sunShadow: 0.95, skyShadow: 0.30,
  },
  // T67: the task's wobble for the map light (0.13 combed the soft shadow edges with the old
  // Halton rows; T67's R2 rows spread the wobble evenly, so 0.09 stays soft)
  // T94: .07 - the map's tree shadows are broad clean wedges in the original, not combed hair
  sunWobble: 0.07,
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
    // T66a: the gates STAND STILL at their places (the zoom carries the climb); the small
    // overhead gates' foot sink from f543 lives in mapthings.js (gateSink)
    banner2026: () => [-0.333, 0, 10.115],
    banner2027: () => [-0.245, 0, 23.82],
  },
  scale: {
    gift: 0.829, snowman: 0.678, bauble: 0.847, stocking: 0.973,
    bell: 0.952, beanie: 1.009, house: 1.385,
  },
  // T66a: the gates stand at size .65 until f542 (the standing gate of the task); from f543 the
  // small overhead gate model takes over at its own absolute size (mapthings.js). The wreath's
  // 1.10 rides scaleRoot (its scale entry has no effect in main.js)
  scaleRoot: {
    wreath: tf => 1.10 * mapSize.wreath(tf),
    banner2026: 0.65,
    banner2027: 0.65,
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
  // T16: the pull-back was a deep-focus map shot. T65: the focus starts far (60 m at 526, where
  // everything is beyond it but the aperture is tiny) and racks NEAR to 12 m by the seam, so the
  // resting map sits ON the focused plane and reads sharp (the names on stocking, hat and bauble
  // are readable in the original there); 554 must equal S17's constant (the join)
  focus: track([[526, 60], [534, 45], [540, 26], [554, 12]]),
  // T66a: the camera of the climb, the task's per-frame table (position, look, opening angle);
  // 554 = the resting camera of S17 (no cut between the two)
  // T21 fix A (s382): the 530/532 keys dip 15 cm in y (look 3 cm) off the task table - the
  // ungated leg's banner2027 sat 80 px LOW at f531 (compare 6.3% y+80, colour 12.1). Solved
  // from a two-probe Jacobian at t 17.7 (pos-y moves the 2 m gate ~480 px per unit, look-y
  // moves everything ~120 px, the top things ~ -25); f531 now 0.3% (x-3 y+3), colour 6.4.
  // 526 and 534 untouched; the right post + gold ball still peek at the frame edge where the
  // original's sit just outside (accepted, ungated leg).
  // T99q item 6: the falling 2027 banner hesitated at f529 and then jumped - the look keys are
  // re-measured per frame (528/530/532 retyped, a new key 531 between them) so the banner
  // falls evenly over f527-532; this supersedes the fix-A look values, the pos track stays.
  cam: {
    pos: track([
      [526, [-0.21, 0.80, 25.05]], [528, [-0.21, 1.11, 25.07]], [530, [-0.21, 1.43, 25.33]],
      [532, [-0.21, 2.29, 25.53]], [534, [-0.23, 3.24, 25.74]], [537, [-0.21, 5.34, 26.25]],
      [540, [-0.17, 8.14, 26.37]], [543, [-0.12, 11.33, 26.51]], [546, [-0.06, 14.31, 26.46]],
      [550, [-0.03, 18.43, 26.48]], [554, [0, 22.15, 26.5]],
    ]),
    look: track([
      [526, [0.02, -2.18, 15.51]], [528, [-0.05, -2.80, 15.83]], [530, [-0.11, -2.46, 16.36]],
      [531, [-0.13, -2.91, 16.71]], [532, [-0.14, -3.05, 17.07]], [534, [-0.16, -2.72, 17.71]],
      [537, [-0.17, -1.62, 19.08]], [540, [-0.15, 0.27, 20.20]], [543, [-0.12, 2.88, 21.16]],
      [546, [-0.07, 5.48, 21.76]], [550, [-0.03, 9.31, 22.39]], [554, [0, 12.83, 22.88]],
    ]),
  },
  // T38 + T39: the map's own trees (top row windows in from f537) plus the end-of-world hills and
  // slim firs behind the 2026 gate (only until f536)
  decor: [...mapTreeDecor(), ...mapEndDecor()],
};