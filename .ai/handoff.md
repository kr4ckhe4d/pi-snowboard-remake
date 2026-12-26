# Handoff

## Current state (session 199 end)

**T15t (the eight things and the lettering) is IN PROGRESS, ticked [~].** Three commits this session
(`30e17ed` stocking v2, the gift v2 commit, and the s199 wrap-up commit):

1. **STOCKING v2**: knit albedo #40001c -> #42002a (the warm sun lit the old one orange; the
   original's lit knit is a BLUE crimson #7f0731), cables removed from the knit (the "8" smudges on
   the foot), ribs 0.5, flakes 1.3x bigger and spread ([0.15,0.52] r0.098 / [0.13,0.30] r0.088, foot
   patch widened to phi 0.6 / theta 1.0), knit fill back to the v1 pair (fillT 0.015, fillCol
   #8a3a56 - the 0.012/#7a2040 pair cost the things mauve cluster). **CUFF STAYS #cdb5ac +
   fillT 0.012 + noCut, glyph multiplier STAYS 1.4** - see the label constraint below. S07 sun
   [-7,2.4,1.8] (side-on: the original shows a terminator down the right of the leg). S08 sun
   DEFAULT (the raised [-6,5,3.5] fixed the f239 rider-shadow miss but broke labels - reverted).
   Gate alike: 9.9 -> 8.3 with the pink cuff; with the reverted cuff expect ~9.0-9.8 (re-measure;
   the cuff albedo was the main alike lever, the label gate outranks it).
2. **GIFT v2**: paper #916862 mauve -> kraft #776052 body / #856a52 lid (iterated 4 rounds against
   the replica: #c2a077 and #9c7f58 both rendered two steps light under this sun), lid a shallow
   slab 0.70x0.085x0.64 at y0.522 with the ribbon bands moved to match, ribbon #3e0624 -> #46001c
   at roughness 0.7, bow loops now OPEN tori (0.082/0.026, scale 1/0.62/0.55, rot -0.2/s*0.25/s*0.5)
   instead of solid ellipsoids, tag cream #c9b69e with a pale border #e2d4bf leaning 5 deg
   (rotation.z 0.087), 22 flakes r22-44 scattered. Gate alike: 9.3 -> 7.6 (cap 7.5, a hair over);
   replica 7.54. things 0 lines.
3. Full check out/check-t15t-s199-run5.log: fail set = the s196 seven + labels; after the cuff
   revert labels returns to PASS x0.51 (the #cdb5ac+1.4+default-S08 combo is exactly the
   session-start one for every label frame). soft 32, spray 14, touch 10/31, things 10-11: all at
   their start values. **The stills on disk are STALE for the stocking (rendered with #cfc3c9):
   re-render f186 f192 f198 f212 f222 f231 f239 f240 --samples 4 before trusting the replicas.**

## THE LABEL CONSTRAINT (learned the hard way, do not re-prove)

The stocking's lit name (window 217-234) sits on the cuff; labels floor x0.5 on the high-pass of
the glyphs. Measured: cuff fill lift 0.06 -> 222 x0.46 / 231 x0.40; 0.03 -> 231 x0.45; pink albedo
#cfc3c9 (no fill lift) -> 231 x0.45. Only the session-start cuff (#cdb5ac, fillT 0.012, multiplier
1.4) passes (x0.51). The raised S08 sun broke it the same way. The glyph multiplier 2.4 changed
nothing (glyphs clip; the metric is glyph-minus-cuff contrast). If you ever want the stocking cuff
pinker/brighter for alike, you must first find a label-safe way (e.g. darker cuff where the name
is - not found in this session).

## Medians now (gate, run5 with pink cuff / expected after revert)

beanie 6.31 PASS [6.5]; gift 7.6 [7.5] hair over; stocking 8.3 [8] (with pink cuff; ~9+ reverted);
snowman 12.9 [10.5]; bauble 13.5 [12]; bell 13.4 [10.5]; wreath 13.1 [10]; house 10.5 [9.5].
alike needs 6 of 8 to pass: 1 of 8 passes. That is the whole remaining game (plus keeping `things`
<= 12: gate said 10 at run5; the replica totals 8: snowman 2, bauble 4, stocking 1, house 1).

## The measurement loop

- `python3 scripts/t15t-alike.py [things...]` and `scripts/t15t-things.py [things...]` - offline
  replicas (alike: LANCZOS 192x192; things: BOX downsample, calibrated to the s198 check). Need
  `shots/still/NNNN.jpg` at --samples 4 and `out/t15t-boxes.json`; **re-dump the boxes after ANY
  geometry change** (`node scripts/t15t-dumpboxes.mjs` then
  `node tools/film.mjs eval "$(cat out/t15t-boxes-input.js)" --t f0 > out/t15t-boxes.json`).
- Frame lists per thing: gift 51 54 57 60 66 72 77; snowman 96 102 108 114; bauble 135 138 144 150;
  stocking 186 192 198 212 222 231 239 240; bell 264 272 273 282 291 300 327 333 345 348 351 354
  357 360; wreath 315 321 327 426 435 444 450 454 455 459 463 464 471 477; beanie 366 372 384 392
  393 399 405 414; house 426 435 444 450 454 455 459.
- Per-thing recipes are the bullets under T15t in .ai/tasks.md. Work thing by thing, one commit
  each; `reference/objects/<thing>.jpg` and `shots/object/<thing>.jpg` open together.

## What the next session does

1. Re-render the stocking stills, re-run both replicas to get the true post-revert numbers, commit
   the wrap state if not already clean.
2. alike work, cheapest structure first: wreath 13.1->10 (ribbon 1.16x not 1.48x of the wreath's
   height and hangs through a little; long fresh needles all directions; balls half size shiny gold
   with a dark reflection lying on the snow within a tenth of the wreath's height), bell 13.4->10.5
   (two big jagged holly leaves x33-78 y2-20 with red berries; velvet bow x27-88 y15-50 two full
   loops + two tails in front; body x30-80 y33-75; ribbon x9-100 y53-75 hanging like a smile with
   folded ends; mouth x10-100 y75-97 with an engraved band; no clapper; tones: gold body
   #75573c/#b09979/#f0e1bc polished, bows dark crimson #49000f/#620018/#7b122e), snowman 12.9->10.5
   (head bigger, scarf half as thick, buttons y68/78/89, twigs y64->47 three fingers, lower ball
   white in shade #aba3b2), then gift's last 0.1-0.6 and stocking/house/bauble.
3. Levers that worked: per-material `fillT`/`fillCol`/`noCut` on shadefill for shade-side tone;
   desaturating/BLUING a red albedo under the warm sun (red albedos render orange-lit); keeping
   white out of a box centre when the original has no bright-white cluster; band/prop POSITION in
   % of the box before tone; raising the paper fillT DOWN darkens a shaded side without moving the
   lit side (but on the gift it net-worsened alike - test per thing).
4. Watch: `labels` x0.51 margin 0.01 (any brighter background behind a name eats it); `things`
   margin 2; spray 14/14 and soft 32 are at their start values - do not let them move.
5. Full check at the end: `node tools/film.mjs check > out/check-t15t-sNNN.log 2>&1; tail -1 ...`
   (foreground, timeout 600). Compare the fail set with out/check-t15t-s199-run5.log (the s196
   seven + labels; labels must be back to PASS).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) is the accepted permanent residual of `behind` (1/62): do NOT re-solve.
- T15o `skyline`: UNREACHABLE. T15n2 `colour` (mean <=10): BLOCKED behind T19/T29; mean 11.0.
- S03 skyline unreachable; S12 mid-row push-back committed; decor tree rows load-bearing;
  f452-454 S12 tail gap intentional; see decisions s194-s196.
- Stocking cuff #cdb5ac + S08 default sun + multiplier 1.4 are load-bearing for `labels` (above).
- The raised S08 sun: do NOT retry without a label-safe cuff fix first (decisions s199).
- Gift bow pink #8x3b4x vs #812541: not albedo, not specular intensity, not roughness - light-
  derived; the gift sits 0.1 over cap on it; leave it unless a new idea arrives.

## Gate semantics (carry forward)

- alike: per thing MEDIAN over whole-frame cell-by-cell Lab distances with a 2-cell shift inside
  the thing's OUTLINE silhouette; cap per thing; at most 2 of 8 may miss.
- things: per thing over all its key frames (S16/S17 excluded), 20x20 BOX crops of the inner 80%,
  5-centroid k-means; lack = my share < 0.5 * original's, extra = original < 0.4 * mine; <= 12 lines.
- labels: 14 key frames, clarity = high-pass L ratio (92nd pct of L minus 2R+1 box mean, per half),
  floor x0.5; the metric is glyph-minus-cuff contrast - background brightness behind a name is the
  whole game.
- behind (CLOSED 1/62), extra (CLOSED 0), track/smooth (CLOSED): do not reopen.
- Failing under the CURRENT tool that are OTHER tasks': cloth (T15n2), map + soft + spray (T29),
  skyline (T15o), colour (T15n2/T19/T29).

## Calibration / gotchas (carry forward)

- (s199) the label metric compares glyph high-pass to the ORIGINAL's; a glowing name over a BRIGHT
  cuff loses contrast - judge any background change behind a name by the gate, not by looks.
- (s199) /tmp/letters.py (offline label probe) used the original box for both pictures and
  disagreed with the gate (0.98 vs 0.47) - do not use it.
- (s199) under this rig's sun a tan/kraft albedo renders ~1.3-1.5x lighter than its sRGB bytes:
  pick paper albedos near #776052, not #c2a077, for a #c3a47d read.
- (s198) things replica filter = BOX; alike replica filter = LANCZOS. Different gates, do not unify.
- (s198) warm sun renders red albedo orange-lit / red-black-shaded: add blue to the albedo AND a
  blue fillCol for the shade.
- (s198) a thing's box with no bright-white cluster in the original must not carry big bright-white
  parts (house snow #b0a9be, not brighter).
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