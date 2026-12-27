// T99s: types reference/bell.json (read only) into src/models/belldata.js - the measured shapes
// and colours of the near bell of scenes 9 and 10. Run: node scripts/make-belldata.mjs
import { readFileSync, writeFileSync } from "node:fs";

const d = JSON.parse(readFileSync(new URL("../reference/bell.json", import.meta.url)));

const j = v => JSON.stringify(v);
const rows = a => a.map(r => "      " + j(r)).join(",\n");

const out = `// T99s: the measured shapes and colours of the near bell (reference/bell.json, typed by
// scripts/make-belldata.mjs - the page never loads reference/). Units: those of the \`near\` group
// in src/models/bell.js (scale .874 stays), heights from the snow; x to the right, z towards the
// camera, everything turned to the camera, which stands 5.8 degrees to the right of the bell's
// front. brass: colours as seen in the picture (0-255), rows = heights, columns = angles in
// degrees round the bell, 0 = towards the camera, minus = left. All outlines are x (to the right),
// y (height); all colours are colours of the finished picture and go through invert.
export const BELLDATA = {
  profile: {
    columns: ${j(d.profile.columns)},
    rows: [
${rows(d.profile.rows)},
    ],
  },
  brass: {
    heights: ${j(d.brass.heights)},
    angles: ${j(d.brass.angles)},
    colours: [
${d.brass.colours.map(r => "      " + j(r)).join(",\n")},
    ],
  },
  rim: {
    height: ${j(d.rim.height)},
    radius: ${j(d.rim.radius)},
    thickness: ${j(d.rim.thickness)},
    colour: ${j(d.rim.colour)},
    rightFall: [5, 40, 0.72],
    underShade: 0.55,
  },
  raised_rings: {
    rows: [
${rows(d.raised_rings.rows)},
    ],
    topShade: 1.13,
    underShade: 0.56,
  },
  engraved: {
    small_bell_at: ${j(d.engraved.small_bell_at)},
    garland_at: ${j(d.engraved.garland_at)},
    leaf_on_the_crown_at: ${j(d.engraved.leaf_on_the_crown_at)},
    star_at: ${j(d.engraved.star_at)},
    star: { height: 0.147, outer: 0.023, inner: 0.010 },
    line: { halfWidth: 0.0026, dark: 0.76, light: 1.12, shiftAngle: 0.55, shiftY: 0.0036 },
    shapes: ${j(d.engraved.shapes)},
  },
  bow: {
    outlines: ${j(d.bow.outlines)},
    thick: ${j(d.bow.thick)},
    z: ${j(d.bow.z)},
    colours: ${j(d.bow.colours)},
    loop_middle_lines: ${j(d.bow.loop_middle_lines)},
    knot: { widerInX: ${j(d.bow.knot.wider_in_x)}, middle_line: ${j(d.bow.knot.middle_line)},
      shadeLow: 0.38, shadeLowAt: 0.585, shadeHigh: 0.68, shadeHighAt: 0.655 },
    tails_middle_lines: ${j(d.bow.tails_middle_lines)},
    thinAt: 0.45, thinFull: 0.12, thinAtX: 0.03,
    darkAt: 0.42, darkFull: 0.11, darkAtX: 0.03,
  },
  leaves: {
    outlines: ${j(d.leaves.outlines)},
    thick: ${j(d.leaves.thick)},
    z: { at_height_0_70: ${j(d.leaves.z.at_height_0_70)}, at_height_0_85: ${j(d.leaves.z.at_height_0_85)} },
    colours: ${j(d.leaves.colours)},
    middle_lines: ${j(d.leaves.middle_lines)},
  },
  berries: {
    rows: [
${rows(d.berries.rows)},
    ],
    colours: ${j(d.berries.colours)},
  },
  ribbon: {
    from_height: ${j(d.ribbon.from_height)},
    to_height: ${j(d.ribbon.to_height)},
    radius_bottom: ${j(d.ribbon.radius_bottom)},
    radius_top: ${j(d.ribbon.radius_top)},
    angle: ${j(d.ribbon.angle)},
    border_lines: { fromTop: [0.046, 0.090], fromTop2: [0.896, 0.950] },
    unlit: ${j(d.ribbon.unlit)},
    lit: ${j(d.ribbon.lit)},
    strip_below: ${j(d.ribbon.strip_below)},
    tail_outline: ${j(d.ribbon.tail_outline)},
    tail_z: ${j(d.ribbon.tail_z)},
    tail_unlit_left: ${j(d.ribbon.tail_unlit_left)},
    tail_unlit_right: ${j(d.ribbon.tail_unlit_right)},
    tail_lit: ${j(d.ribbon.tail_lit)},
    tail_lines: ${j(d.ribbon.tail_lines)},
  },
  name: ${j(d.name)},
  hollow: {
    inner_radius: ${j(d.hollow.inner_radius)},
    starts: ${j(d.hollow.starts)},
    outer_base: 0.355,
    outer_front: 0.45,
    outer_pow: 1.3,
    wave: [0.008, 0.068],
    factor_at_the_rim: ${j(d.hollow.factor_at_the_rim)},
    factor_at_seven_tenths: ${j(d.hollow.factor_at_seven_tenths)},
    clear_from: ${j(d.hollow.clear_from)},
    clear_at: ${j(d.hollow.clear_at)},
  },
  clapper: ${j(d.clapper)},
  snow_ring_in_scenes_9_and_10: ${j(d.snow_ring_in_scenes_9_and_10)},
  turn: 5.8,
};
`;
writeFileSync(new URL("../src/models/belldata.js", import.meta.url), out);
console.log("wrote src/models/belldata.js", out.length, "bytes");