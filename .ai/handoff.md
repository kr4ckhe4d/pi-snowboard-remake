# Handoff

## Current state (session 200 end)

**T15t (the eight things and the lettering) is IN PROGRESS, ticked [~].** Five commits this session
after the s199 wrap (`4e9fa18`): wreath `28a25e6`, gift `e63c74f`, house `52c3b23`, stocking
`57b5230`, snowman revert `50ac218`. Full check `out/check-t15t-s200-run3.log`: **fail set 7 =
cloth, map, skyline, alike, soft, spray, colour (all other tasks'); nothing that passed at session
start fails; `shape` and `labels` now PASS (shape was failing at start, now passes; labels PASS
x0.51); `things` 9/12 PASS; `alike` 4 of 8 PASS.**

alike medians (gate run3): **PASS beanie, gift, house, stocking**; FAIL snowman 12.2 [10.5],
bauble 13.5 [12], bell 13.4 [10.5], wreath 11.1 [10]. The gate needs 6 of 8: **two more passes are
the whole remaining game** (candidates in that order of gap: wreath 1.1, bauble 1.5, snowman 1.7,
bell 2.9). Offline replica medians (this session's renders): wreath 11.14, gift 7.05, house 9.12,
stocking 7.59, snowman ~11.9-12.2, bauble 13.5, bell 13.4, beanie 5.95.

What each thing got this session (replica numbers, all measured with fresh --samples 4 stills):
- **WREATH v2** 13.09 -> 11.14: band re-cut to the MEASURED original (crimson-mask probe on
  f321/327: span ~1.0x box height, centred 43.6% from the top, ~16% tall; was 1.28x at 48.5%):
  cylinder thetaLength 0.62, h 0.15, y CY+0.06, rot.z +0.05, notched flags in to +-0.35 (outer
  +-0.47); bows top 0.8 / bottom 1.0 in #220009 rough 0.85; band #2e0010 rough 0.85; needles
  2200 thin cones (0.010 x 0.095) radiating all ways in olive #3a4632 over torus #2a3524; ring
  balls r 0.03 #a08040 0.45/0.15; loose snow balls halved (r 0.021-0.026) within +-0.46.
  things +3 lines for it (crimson LACK + warm-brown EXTRA) - total stayed <= 11.
- **GIFT v3** 7.59 -> 7.05 PASS: ribbon #3a001a, paper #725e54 / lid #7f6858, tag #b3a396 with
  #cfc4b4 border. things 0 lines.
- **HOUSE v3** 10.51 -> 9.12 PASS: tile canvas INVERTED to white snow #c6bfcc with pinkish-brown
  fish scales #8a6a62/#9a7a72 (the original's roof is snow-covered with scales showing through);
  raised upper-slope snow band removed; SNOW #9a92a6; WALL/GABLE #40282a/#3d2527; dark foundation
  apron (0.56 x 0.13 box at z 0.235) replaces the sunlit-ground tan stripe at the box bottom.
  things 0 lines. Residual: f444 x0-25 y25-50 still #dacfd2 vs #86717d (not SNOW, not the scallop
  canvas - never identified; two darkening attempts changed nothing).
- **STOCKING v3** 9.83 -> 7.59 PASS: the three flake decals were `toneMapped:false` near-white at
  alpha 0.95 - they flooded the foot cells with mauve (d 14-20 at f192/212). Now pale-rose
  rgba(226,160,180,0.55), toe patch cut to 44%/72% of the old sphere window; knit hi stitch
  #ff3c50 -> #8c0a2d; cuff hue #cdb5ac -> #c9b0b6 (SAME luminance - labels held at x0.51).
- **SNOWMAN partial**: twigs now diagonal up from y 0.36 with THREE fingers, buttons 3 at
  y 0.317/0.21/0.093, snow #aca0ae - kept. The head/scarf/tag rebuild (head 0.145@0.66, scarf
  tube 0.085@0.47, tag y 0.47) was REVERTED to session-start positions: the labels gate ties the
  snowman name to the OLD scarf/tag position (keys.json glyph boxes at 108/114); a lower thinner
  scarf moved the glyphs out of those boxes -> labels FAIL "dark lettering, does not glow" x0.34.
  A brighter knit base (#5c0a1e) ALSO failed labels (x0.34: glyph-vs-background contrast). Snowman
  alike gate 12.2. **Boxes were NOT re-dumped after the twig/button/snow geometry change: re-dump
  out/t15t-boxes.json before trusting snowman replica numbers next session.**

## The label constraint (do not re-prove)

The labels floor x0.5 measures glyph high-pass against the BACKGROUND behind each name. Three
load-bearing facts, learned the hard way: (1) any brighter background behind a name eats it -
stocking cuff fill lifts, pink cuff albedo and the raised S08 sun all broke 222/231 (s199); (2) the
snowman name sits in the OLD scarf/tag position: moving scarf or tag off y 0.6 / r 0.3 breaks
108/114; (3) brightening the snowman/stocking knit albedo behind the gold/crimson glyphs breaks
the same frames. If you ever want a snowman scarf rebuild, first find where the glyphs can live
AND keep the label boxes - not found in s200.

## Medians now (gate run3)

beanie PASS; gift 7.05 PASS; house 9.12 PASS; stocking 7.59 PASS; snowman 12.2 [10.5];
bauble 13.5 [12]; bell 13.4 [10.5]; wreath 11.1 [10]. alike needs 6 of 8: 4 pass.
things 9/12 PASS (snowman 2, bauble 4, stocking 1, wreath 3, house 0, gift 0, bell 0, beanie 0 -
wait: the run3 text lists snowman 2 lines and bauble 4; total 9). labels PASS x0.51. shape PASS.
soft 28 (start 32, improved), spray 14 (start), colour 10.9 (start 11.0).

## The measurement loop

- `python3 scripts/t15t-alike.py [things...]` and `scripts/t15t-things.py [things...]` - offline
  replicas (alike: LANCZOS 192x192; things: BOX downsample). Need `shots/still/NNNN.jpg` at
  --samples 4 and `out/t15t-boxes.json`; **re-dump the boxes after ANY geometry change**
  (`node scripts/t15t-dumpboxes.mjs` - it writes out/t15t-boxes-input.js itself, do NOT redirect
  its stdout - then `node tools/film.mjs eval "$(cat out/t15t-boxes-input.js)" --t f0 > out/t15t-boxes.json`).
- Per-thing frame lists: gift 51 54 57 60 66 72 77; snowman 96 102 108 114; bauble 135 138 144 150;
  stocking 186 192 198 212 222 231 239 240; bell 264 272 273 282 291 300 327 333 345 348 351 354
  357 360; wreath 315 321 327 426 435 444 450 454 455 459 463 464 471 477; beanie 366 372 384 392
  393 399 405 414; house 426 435 444 450 454 455 459. The alike replica only keeps frames where
  BOTH boxes are "whole": wreath = 321/327 ONLY, snowman = 4, bauble = 4.
- A crimson/band mask probe (numpy on the box crop) is the fastest way to place a band: see the
  s200 recipe - row/col profiles of (R>90, R-G>50, R-B>30).

## What the next session does

1. Re-dump boxes (snowman geometry changed), re-render snowman stills, re-measure.
2. alike: need TWO more of {wreath 1.1, bauble 1.5, snowman 1.7}. Bell (2.9) last.
   - Wreath remaining error: bottom lit warm where the original's sits in shadow (S10 sun - the
     default sun is low; raising it per-shot risks labels/bell: NOT tried), and the lit needles
     read warm brown #744b2f vs the original's olive #5b553b (things EXTRA line). Vivid green
     albedos score WORSE (13.5) - the gate cells average to olive. Do not retry vivid green.
   - Bauble: cap y0-25 reads #b6802f yellow-gold vs #a87d63 tan and #68421c dark vs #9b7269
     (metalness without envMap -> dark shade side: cut metal, tan-er base); ball body reads salmon
     #cd7772 vs crimson #7e0e2c-#a55356 (albedo ~2x too light: try ~#4e0618); bottom-right
     #2c1a0e vs #514137 (glass shade too dark: mauve fill floor); green band sits where the
     original's does NOT (orig x0 y25 = pale tan, not green) - check reference/objects/bauble.jpg
     against shots/object/bauble.jpg before moving bands.
   - Snowman: shade snow #908ea4 too blue vs the original's mauve #9b6a7e (things LACK): albedo
     cooler-mauve but warmer than #aca0ae, e.g. #b0a2a6 with a mauve fill; knit/hat crimson is
     LABEL-LOCKED dark (see above). Head/scarf proportions stay as-is unless a label-safe name
     position is found.
3. Levers that worked: per-material fillT/fillCol/noCut on shadefill; desaturating/BLUING a red
   albedo under the warm sun; G/R albedo ratio vs the warm sun's R/G (~1.39) decides whether a
   green albedo renders green or brown; toneMapped:false decals flood cells with their raw colour;
   band/prop POSITION in % of the box measured with a colour mask before tone; inverting a canvas
   (house roof) when the original's surface is snow-over-pattern.
4. Watch: `labels` x0.51 margin 0.01; `things` margin 3 (9/12); `shape` now PASSES (was failing at
   session start - keep it); soft 28 / spray 14 / colour 10.9 at or better than start values.
5. Full check at the end: `node tools/film.mjs check > out/check-t15t-sNNN.log 2>&1; tail -1 ...`
   (foreground, timeout 600). Compare the fail set with out/check-t15t-s200-run3.log (the seven).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) is the accepted permanent residual of `behind` (1/62): do NOT re-solve.
- T15o `skyline`: UNREACHABLE. T15n2 `colour` (mean <=10): BLOCKED behind T19/T29; mean 10.9.
- S03 skyline unreachable; S12 mid-row push-back committed; decor tree rows load-bearing;
  f452-454 S12 tail gap intentional; see decisions s194-s196.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair (0.015/#8a3a56) are
  load-bearing for `labels` and `things`; the cuff hue #c9b0b6 is label-safe at same luminance.
- Snowman scarf/tag y 0.6 / r 0.3 and the dark knit are load-bearing for `labels` (s200).
- The raised S08 sun and any raised S10 sun: do NOT retry without a label-safe fix first (s199/s200).
- Gift bow pink #8x3b4x vs #812541: light-derived; the gift passes alike now anyway.
- House f444 x0-25 y25-50 bright lavender cell: unidentified after two darkening attempts; house
  passes at 9.12 - leave it.

## Gate semantics (carry forward)

- alike: per thing MEDIAN over whole-frame cell-by-cell Lab distances with a 2-cell shift inside
  the thing's OUTLINE silhouette; cap per thing; at most 2 of 8 may miss.
- things: per thing over all its key frames (S16/S17 excluded), 20x20 BOX crops of the inner 80%,
  5-centroid k-means; lack = my share < 0.5 * original's, extra = original < 0.4 * mine; <= 12 lines.
- labels: 14 key frames, clarity = high-pass L ratio, floor x0.5; the metric is glyph-minus-
  background contrast - background brightness behind a name is the whole game.
- behind (CLOSED 1/62), extra (CLOSED 0), track/smooth (CLOSED): do not reopen.
- Failing under the CURRENT tool that are OTHER tasks': cloth (T15n2), map + soft + spray (T29),
  skyline (T15o), colour (T15n2/T19/T29).

## Calibration / gotchas (carry forward)

- (s200) the labels gate ties the snowman name to the OLD scarf/tag position; a structural scarf
  rebuild without a label-safe name position fails labels. Bright knit albedo behind any name also
  fails labels.
- (s200) toneMapped:false decal materials (flake patches, name cylinders) write their raw colour
  through post: at alpha ~1 they flood every cell they cover with their own hue.
- (s200) under the warm sun (R/G ~1.39) an albedo with G/R below ~1.4 renders red-brown, not green:
  pick greens with G/R >= ~2 if they must read green in-frame.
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
  t15t-things.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600.
- reference/ is UNTRACKED (68M); a worktree without the symlinked reference/ cannot run check.
  reference/frames named NNN.jpg (3 digits); stills shots/still/NNNN.jpg (4 digits). keys.json
  frames are 720x1280 PORTRAIT; `absent` list only [[banner2027,488,496]].