import { track } from "../timeline.js";
import { mapTreeDecor } from "./map-trees.js";

// S17 555-674 (T39): the camera at rest on the closing map. The presents stand at the same places
// and sizes as in S16; the two gates hold the 554 values of S16's tracks as constants, so the
// 554 -> 555 join (no cut between the two shots) is seamless. The worlds come from reference/
// map.json unprojected onto the snow by scripts/solve-t03c.mjs; the side tree rows are the tree
// boxes of map.json unprojected the same way (map-trees.js).
export default {
  id: "S17",
  cast: ["gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house", "banner2026", "banner2027"],
  // T03d2: the closing map reads the house at x0.52 and the wreath at x0.60 (the original map is
  // ~30 m across, our course 13.5 m): per-shot map scale. T39: the house is 1.385 (not 1.9) and
  // the wreath's 1.10 lives in scaleRoot (its scale entry has no effect in main.js)
  scale: {
    gift: 0.829, snowman: 0.678, bauble: 0.847, stocking: 0.973,
    bell: 0.952, beanie: 1.009, house: 1.385,
  },
  // T39: the resting gates and the wreath - the 554 constants of S16's tracks. scaleRoot is the
  // size of the whole banner / the wreath; clothY the cloth's height. They sink into the snow on
  // purpose: on the map the original's posts are only as long as the cloth is high.
  scaleRoot: { wreath: 1.10, banner2026: 0.739, banner2027: 0.623 },
  clothY: { banner2026: 1.105, banner2027: 1.36 },
  // T39: the plain gates (main.js): crimson emissive cloth, matt gold digits that do not glow,
  // posts x1.6 as thick; the house stands turned +0.6 rad, the gift -0.5
  map: true,
  yaw: { house: 0.6, gift: -0.5 },
  clothEm: 0.12,
  digitScale: 0.86,
  postThick: 1.6,
  // T15h1: the map diorama lean (see main.js) + the cloths standing taller, so every front face
  // is seen from ~30 deg above the original's slope as in the reference map
  lean: { banner2026: 28.1, banner2027: 28.8, wreath: 6.3, stocking: 13.8, snowman: 16.1, gift: 42, bauble: 36.5, bell: 31, beanie: 24.5, house: 22.5 },
  fov: 40.85,
  // T04: lens radius in world units at the focused plane. T65 (the resting map is SHARP): held at
  // .011 from the S16 seam to f634 (the original's steps inside the eight thing boxes read 52-73
  // at f560-f618, which .011 at 12 m focus gives), then handed over to the defocus disc (bokeh)
  // at 634-638 as it was, so the 660 blur stays the disc's alone
  lens: track([[555, 0.011], [634, 0.011], [636, 0.010], [638, 0.005]]),
  // T15r2: the map keeps a lower bloom pair (the veil washed the detail the fine subcheck reads)
  // T55: the defocus disc takes over the veil - the bloom drops to a pair of hints
  bloom: [0.07, 0.03],
  // T38: the closing map's light, ONE constant line in S16 and in S17 (no tracks, so nothing
  // jumps between them); both shadow strengths as shot values, and the wider sun wobble
  light: {
    // T71: the map light back to the task's line, identical to s16's (see the s324 gotcha)
    sunPos: [-9.4, 6.4, 3.0], sunInt: 3.487, sunColor: "#ffdec9",
    fillPos: [1.5, 4, 9], fillInt: 1.10, fillColor: "#fff0e6",
    // T67: the task's map light (ONE constant line in S16 and S17 - see s16.js); T69b2 keeps
    // this line identical to s16's
    skyInt: 0.479, skyColor: "#70b1ff",
    hemiInt: 0.504, hemiColor: "#85bfff", hemiGround: "#77a5dc",
    ambInt: 0.148, ambColor: "#9ed2ff",
    sunShadow: 0.95, skyShadow: 0.30,
  },
  // T94: the tree shadows are broad clean wedges in the original; the old wobble combed them
  // like hair, so it halves here (the light line itself stays)
  sunWobble: 0.07,
  // T15r2 s169: the original's map snow is rose (#d8cccc), the world's neutral #ded5d7 read
  // +5 b (yellow) on the map cells where the original's reads b -1..+3. S16 ramps to this by f550
  snowTint: "#cfc3c1",
  snow: 1.0,
  // T15h3: the resting map spans 22.1-27 m from the camera. T65: the map is SHARP - the focus
  // carries the map (S16's track lands on the same 12 at 554, the join), so the names on the
  // stocking, hat and bauble read at f560-f618 as in the original
  focus: 12,
  sky: { top: "#6f8b9c" },
  // T55: the true lens defocus of the closing map: the disc radius R in px per frame, 0
  // until 634, 7.5 from 642 on (the gates' cloths keep a third of it, film.js)
  // T94: the blur comes later and faster - 0 until f636, 4 at f637, 6 at f638 (the original's
  // f636 is still sharp), then as it was
  bokeh: track([[636, 0], [637, 4], [638, 6], [639, 6.6], [640, 7.2], [642, 7.5]]),
  // T39: the resting camera - the same one S16's 554 key lands on (no cut between the two)
  cam: {
    pos: track([[555, [0, 22.15, 26.5]], [674, [0, 22.15, 26.5]]]),
    look: track([[555, [0, 12.83, 22.88]], [674, [0, 12.83, 22.88]]]),
  },
  place: {
    gift: () => [0.113, 0, 11.049],
    snowman: () => [-0.970, 0, 12.534],
    bauble: () => [0.616, 0, 13.999],
    stocking: () => [-1.386, 0, 15.423],
    bell: () => [1.122, 0.05, 16.785],
    wreath: () => [-1.852, 0, 18.199],
    beanie: () => [1.617, 0, 19.356],
    house: () => [-2.085, 0, 20.449],
    banner2026: () => [-0.317, -0.42, 10.086],
    banner2027: () => [-0.248, -0.420, 23.761],
  },
  // T38: the old trees of S16 and S17 go; the map's own list (unprojected with S17's resting
  // camera, leaned the way the map leans it) stands for both shots. The end-of-world row is S16's
  // (it has left the picture by f536), so S17 carries only the map's trees.
  decor: mapTreeDecor(),
};