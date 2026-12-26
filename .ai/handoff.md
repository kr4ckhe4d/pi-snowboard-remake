# Handoff

## Current state (session 202 end)

**T15t (the eight things and the lettering) is IN PROGRESS, ticked [~]. The GATE SIDE OF THE
DONE-WHEN IS MET; only the eight-things sheet look + writing down the residuals is left.**

Three commits this session on top of s201 (`c465b7b`):
- `c4b69fc` bauble v3 - alike replica 12.17 -> 11.58 PASS (cap 12): halo shrunk to (0.62,0.4) of
  default, lower band lifted to v(0.65,0.745) + pinstripes (0.63,0.65)/(0.745,0.765), sprig rows
  [0.17, 0.875] at size h*0.055, motifs halved to h*0.024, tag y 0.32 with arc 2.6 rad (aspect
  (0.385*2.6)/0.3).
- snowman rebuild - alike replica 12.24 -> 10.12 PASS (cap 10.5): p.scale 0.72 -> 0.80, head
  r 0.21 @ y 0.70 (was 0.17 @ 0.76), crown @ 0.88 scale y 0.62, brim @ 0.845 r 0.20/0.208 h 0.10,
  pom @ 1.02 r 0.06, scarf torus (0.18, 0.10) @ 0.50 (was 0.16/0.12 @ 0.60), tag (0.29, 0.12)
  @ 0.50 aspect 3.21, tail (0.16, 0.27, 0.24), eyes (+-0.075, 0.74, 0.192) r 0.028, nose
  (0, 0.675, 0.20), smile arc y 0.594-0.632 z 0.148-0.169, twigs rotation.z +-0.85 @ y 0.40.
- labels fix (uncommitted-at-check-time but in run3): tag aspect 4.83 -> 3.21 (see label gotcha
  below) + tail y 0.30 -> 0.27.

FULL CHECK out/check-t15t-s202-run3.log (exit 1): **6 of 65 fail: cloth, map, skyline, soft,
spray, colour - all other tasks'; alike LEFT the fail set.** alike PASS "2 of 8" (bell 13.4 [10.5],
wreath 10.8 [10] - the allowed two misses); things PASS 11/12; labels PASS weakest x0.51; size 97%;
place PASS; run2 of the same session (before the labels fix) had the same set plus labels.
Start-of-session baseline (out/check-t15t-s202.log) failed 7: cloth, map, skyline, alike, soft,
spray, colour. So nothing regressed and alike went PASS.

alike replica medians now: beanie 5.95, gift 7.05, house 9.12, stocking 7.59, bauble 11.58,
snowman 10.12 (gate-agreed); wreath 10.80 [10] and bell 13.37 [10.5] are the two accepted misses
(wreath is silhouette-boundary bound per s201, bell's worst cells are the holly/ribbon rows).

## The last Done-when item

"One sheet with all eight things beside the original's has been looked at, and what still differs
is written down." The per-thing sheets shots/compare/moments-<thing>-1.jpg are STALE for bauble and
snowman (rebuilt this session) and old for the rest. Next session: regenerate them
(`node tools/film.mjs compare <key frames> --zoom <thing>` or the montage used before; key frames:
gift 60/66, snowman 96/108, bauble 144/150, stocking 222/231, bell 282/291, wreath 327/459, beanie
392/399, house 444/455), LOOK at all eight with the read tool, name the three biggest remaining
differences per thing in .ai/decisions.md + the task note, then tick T15t [x] if no other line
moved (run one full check first if anything was edited after run3).

Known residuals to write down (already measured, do not re-derive):
- bauble: the original's name tilts up on the right (rows 14-16 x75-90% warm) - a 6-deg roll the
  remake's flat bands do not have; my lower band still reads ~1 row yellow-olive vs the
  original's #577549 (the warm sun turns any G/R<1.6 albedo khaki; #3a6a2a-class greens and a red
  fill floor both measured worse - s201/s202).
- snowman: f114 reads 13.4 in the replica (the 4th frame; median unaffected): smile dots too
  faint at map distance, crown shorter than the original's striped tall crown, body lavender-grey
  in shade vs the original's warm white.
- wreath/bell: as s201 (wreath boundary-bound; bell holly/ribbon rows).

## The labels gate gotchas (re-read s202, do not re-prove)

- film.mjs `lettering()` crops MY frame at MY label mesh's projected box (LABELBOX) and the
  original's at the keys box; `dark = r.dark > max(15, 2*o.dark)` fails with "has dark lettering,
  it does not glow".
- (s202 NEW) The tag's canvas ASPECT controls what share of that box the glyphs cover: at aspect
  4.83 the height cap (height*fill=109px) binds and the glyphs covered 55% of the canvas width, so
  the dark scarf margins inside the projected box flooded the crop -> labels FAILED at snowman
  108/114. At aspect 3.21 the glyphs cover ~83% and it PASSES (x0.51). Keep glyph share ~0.8+:
  aspect <= ~(height*fill)*w96/(96*0.88*height) i.e. recompute before widening any tag.
- (s202 NEW) Any geometry that rises into the tag's projected box (the scarf tail's top edge) also
  floods the crop with dark knit: keep the tail top below tag bottom (tail y 0.27 vs tag bottom
  0.44 local).
- (s201) moving a name is safe on a THICK dark scarf/tag; thin scarves leave bright background in
  the box; `unlit` colour only affects unlit frames; stocking cuff #cdb5ac + S08 default sun +
  multiplier 1.4 + knit fill (0.015/#8a3a56) are load-bearing.

## The measurement loop (unchanged, plus one new tool)

- `python3 scripts/t15t-alike.py [things...]` / `scripts/t15t-things.py` - offline replicas. Need
  `shots/still/NNNN.jpg` at --samples 4 (`node tools/film.mjs still f135 f138 ... --samples 4`,
  frames are fNNN) and `out/t15t-boxes.json`; RE-DUMP boxes after ANY geometry change
  (`node scripts/t15t-dumpboxes.mjs` then `node tools/film.mjs eval "$(cat out/t15t-boxes-input.js)"
  --t f0 > out/t15t-boxes.json`; never `>` its stdout).
- NEW (s202): `python3 scripts/t15t-grid.py <thing> [frames...]` dumps the full 24x24 cell grid
  (original hex / mine / per-cell d, masked cells as dots) - the fastest way to place a band, a
  name row or a halo flood; `python3 -c` PIL crops beside reference/frames/NNN.jpg for the eye.
- Per-thing frame lists: gift 51 54 57 60 66 72 77; snowman 96 102 108 114; bauble 135 138 144
  150; stocking 186 192 198 212 222 231 239 240; bell 264 272 273 282 291 300 327 333 345 348
  351 354 357 360; wreath 315 321 327 426 435 444 450 454 455 459 463 464 471 477; beanie 366
  372 384 392 393 399 405 414; house 426 435 444 450 454 455 459. Replica keeps only frames where
  BOTH boxes are whole: wreath = 321/327, snowman 4, bauble 4.
- Replica median = ds[len//2] (upper median). One-change-at-a-time: s202's bauble v4 changed seven
  things at once and jumped 12.0 -> 16.1 (the red fill floor + darker GREEN were the poison);
  v5 = v4 minus those two reverted = 11.58.
- Gate vs replica: gate ~= replica + 0.0-0.03 (bauble 12.17 replica vs 12.2 gate; snowman and
  bauble both PASSed the gate at replica margins 0.4+).

## What the next session does

1. Regenerate + LOOK at the eight per-thing sheets (stale for bauble/snowman certainly), write the
   residuals into decisions.md + the task note, run one full check if any edit happened, tick T15t.
2. Only if time: snowman f114 polish (smile dot r 0.013 -> 0.016, crown taller: scale y 0.62 ->
   0.70 @ 0.88) - the median already passes, do NOT rebuild further; and the wreath (boundary
   bound, s201 said low yield) / bell (holly+ribbon rows) are the two allowed alike misses - leave.
3. Levers that worked across s198-s202: measure box-vs-content ratio FIRST; per-material fillT/
   fillCol on shadefill (but a fill floor whose hue differs from a band's albedo tints the band -
   red fill made the green bauble bands gold); halo shrunk to the glyph rows; motif/sprig sizes
   halved when they merge into rings at high latitude; scale about the snow root fixes size AND
   place centre bias (snowman was x0.84 tall and 25 px low before).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) is the accepted permanent residual of `behind` (1/62): do NOT re-solve.
- T15o `skyline`: UNREACHABLE. T15n2 `colour` (mean <=10): BLOCKED behind T19/T29; mean ~10.9-12.
- S03 skyline unreachable; S12 mid-row push-back committed; decor tree rows load-bearing;
  f452-454 S12 tail gap intentional; see decisions s194-s196.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair (0.015/#8a3a56) are
  load-bearing for `labels` and `things`; the cuff hue #c9b0b6 is label-safe at same luminance.
- The raised S08 sun and any raised S10 sun: do NOT retry without a label-safe fix first (s199/s200).
- Gift bow pink #8x3b4x vs #812541: light-derived; the gift passes alike anyway.
- House f444 x0-25 y25-50 bright lavender cell: unidentified after two attempts; house passes.
- Wreath vivid greens / brighter needle tints / darker bows / clamped-needle box fixes: measured
  worse or boundary-bound (s201 decisions).
- Bauble: GREEN #3a6a2a (12.61), red fill floor #7a2030 + fillT 0.02 (16.10 with the rest of v4),
  clearcoat >0.05 frosts the ball (s201).

## Gate semantics (carry forward)

- alike: per thing MEDIAN over whole-frame cell-by-cell Lab distances with a 2-cell shift inside
  the thing's OUTLINE silhouette; at most 2 of 8 may miss. Wreath outline = the full box square.
- things: per thing over all its key frames, 20x20 BOX crops of the inner 80%, 5-centroid k-means;
  <= 12 lines total (now 11).
- labels: 14 key frames; my frame cropped at MY glyph box, original's at the keys box; floor x0.5.
- behind (CLOSED 1/62), extra (CLOSED 0), track/smooth (CLOSED): do not reopen.
- Failing under the CURRENT tool that are OTHER tasks': cloth (T15n2), map + soft + spray (T29),
  skyline (T15o), colour (T15n2/T19/T29).

## Calibration / gotchas (carry forward)

- (s202) labels gate crops at the tag's PROJECTED box: keep glyphs ~83% of the canvas width
  (aspect cap) and keep other geometry out of the tag box (tail top below tag bottom).
- (s202) one-change-at-a-time in the alike loop; a seven-change commit mis-attributes the damage.
- (s202) a fill floor's HUE tints any albedo on the same material (red fill -> gold bands).
- (s201) measure the drawn box against the original box BEFORE touching colours; scale about the
  snow root fixes size and place centre bias together.
- (s201) tag `unlit` colour only affects unlit frames (applyGlow lerps to LIT *2.4).
- (s200) toneMapped:false decal materials write their raw colour through post: at alpha ~1 they
  flood every cell they cover with their own hue.
- (s200) under the warm sun (R/G ~1.39) an albedo with G/R below ~1.4 renders red-brown; G/R ~2
  albedos lose the lit-side value - mid G/R + darker value.
- (s200) t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout into it.
- (s199) /tmp/letters.py (offline label probe) disagrees with the gate - do not use it.
- (s199) under this rig's sun a tan/kraft albedo renders ~1.3-1.5x lighter than its sRGB bytes.
- (s198) things replica filter = BOX; alike replica filter = LANCZOS. Different gates, do not unify.
- (s197) alike replica needs my boxes per frame: re-dump out/t15t-boxes.json after geometry change;
  stills MUST be --samples 4.
- (s196) S12 banner2026 group on the y-from-0 deep track ON PURPOSE; f393 HIDDEN behind the decor
  wall is accepted.
- (s195) compare sheets can be STALE after track retypes; check mtimes.
- (s194) occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7; mix rule: retype a
  whole (shot,thing) group only when all far frames solve gate-OK front.
- (s193) place tracks use track(); scale windows use trackLinear.
- (s192) `stay` skips F.objects meshes; scale->0 removes a thing from `extra`.
- (s191) track band darkness limited by DEFOCUS; trackTex only for the abs pool.
- (s185) out/t15o-s12-data.json STALE; prefer scripts/t15o-attr.py.
- (s182) removing a pure-extra tree is cleaner than pushing it back.
- (s179) stills ~1 s each at --samples 4 once Chrome is warm.
- (s176) treeGeometry's rng stream is global: value-only edits keep it intact.
- (s174) s10.js `focusDist`+`focus` pin: ANY head-position change re-blurs every shot without it.
- (s169) mod.snowTint tints the ground; mod.bloom is [uB1,uB2]; decor `nosh:true` = castShadow OFF.
- (s168) furrow windows f522-540 read tree-shadow contrast; S16/S17 lens 0.005.
- (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing> gives
  the world group (getWorldPosition) - place tracks are CAMERA-relative, world != place.
- (s160) sky gradient smoothstep(0.0,uReach,d.y); sky dome = unlit ShaderMaterial.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change.
- S07 TURN budget minimal-turn chain; S07 dip {-6deg,197..202}; S08 232/234 ground misses baseline.
  Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler YXZ. Grazing cameras: vertical
  world motion ~240px/m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46.
- (s162) offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js,
  t15o-*.py, forest-loop.py, t15za-*.py, t15zb-*.py, t15t-alike.py + t15t-dumpboxes.mjs,
  t15t-things.py, t15t-grid.py (s202).
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600.
- reference/ is UNTRACKED (68M); a worktree without the symlinked reference/ cannot run check.
  reference/frames named NNN.jpg (3 digits); stills shots/still/NNNN.jpg (4 digits). keys.json
  frames are 720x1280 PORTRAIT; `absent` list only [[banner2027,488,496]].