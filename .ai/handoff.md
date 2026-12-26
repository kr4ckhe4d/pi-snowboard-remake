# Handoff

## Current state (session 201 end)

**T15t (the eight things and the lettering) is IN PROGRESS, ticked [~].** Two commits this session
after the s200 wrap (`0b885b8`): wreath v4 `89d98c4`, bauble v2 `ca0416e`. No full check was run
this session (the fail set at start was the s200 seven: cloth, map, skyline, alike, soft, spray,
colour - all other tasks'); the model edits are replica-measured only, so RUN A FULL CHECK FIRST
NEXT SESSION (`node tools/film.mjs check > out/check-t15t-s202.log 2>&1; tail -1 ...`, timeout 600)
and compare with out/check-t15t-s200-run3.log before trusting anything.

alike replica medians now: **PASS beanie 5.95, gift 7.05, house 9.12, stocking 7.59; FAIL
wreath 10.80 [10], bauble 12.17 [12], snowman 12.24 [10.5], bell 13.37 [10.5]**. The gate needs
6 of 8: **two more passes are the whole remaining game.** Nearest first: bauble 0.17 over,
wreath 0.8 over, snowman 1.74 over, bell 2.87 over (last).

What changed this session (all replica numbers, stills at --samples 4, boxes re-dumped after the
wreath and bauble geometry changes; the LAST bauble tag/band move did NOT need a re-dump - the tag
cylinder r 0.385 stays inside the ball's silhouette vertically, so the measured box is unchanged):

- **WREATH v4** 11.11 -> 10.80: needle tilt clamped to (-1.15, 1.25) so no straight-down needle
  buries under the snow and stretches the measured box ~20 px (that empty margin was flooding the
  bottom alike cells); N 2200->3200 longer cones (0.011 x 0.11) in darker olive #2f4228 with
  per-instance tint multipliers 0.55-1.5 (lit tips over dark gaps); needles/ring on matShaded
  fillT 0.012; top bow 0.8->0.95 raised 0.02, bottom bow tails 0.15->0.07 (they dragged the box
  bottom 21 px low); gold balls rough 0.28 metal 0.3. FAILED experiments (do not retry): vivid
  green albedos (#2e5a1e 14.01, #3a6a2a-style bright tints 11.33 - the lifted shade side floods
  the mid rows), bows #0d0004 + ribbon #26000c (11.06 vs 10.80). The residual is sub-cell
  silhouette boundary error (ring edge/hole/bow placement within ~1 cell) - low-yield to chase.
- **BAUBLE v2** 13.53 -> 12.17: inner group p.scale 0.83 -> **0.92** (my f144 box measured
  x0.875 the original's - the margins flooded every cell; scale about the snow root lifts the top
  toward the original and moves my centre UP onto it, place should improve); CRIMSON #6a0a30 ->
  #40060f; motifs GOLD #b99873 -> #a8845c; clearcoat 0.12 -> 0.05 (it frosted the ball to salmon);
  cap/collar/ring shrunk (0.072/0.084/0.062, tube 0.009-0.010) and tan #9b7a5c metal 0.2; ball
  fillT 0.03 + fillCol #8a5a66 (mauve shade floor); halo shrunk x0.7/y0.55; NAME dropped: tag
  y 0.38 -> 0.27, h 0.22 -> 0.15 (original name rows y60-75, glyph box at 150 is y56-71; mine
  measured y45-60 before the drop); bands: upper v(0.31,0.45), lower v(0.68,0.82), sprig rows
  0.23/0.90. FAILED: GREEN #3a6a2a (12.61 - darker albedo lost the lit-side value; keep #4f7644).
  **Next 0.17**: worst cells are the bottom row y75-100 (mine #b99c6b pale gold vs original
  #896957): try lower sprig v 0.90 -> 0.87 or GOLD #a8845c -> ~#97744e; re-measure text rows
  after the tag drop (unverified: the name should now sit near y60-75).
- **SNOWMAN** untouched this session (12.24). New understanding (see label constraint): moving the
  scarf+name down IS label-safe if the scarf stays THICK (tube 0.12) so the glyph box never shows
  bright background; the s200 failure thinned the tube to 0.085. A coherent rebuild: scarf y
  0.6->0.46, tag y 0.6->0.44 (same sizes), tail 0.38->0.28, head r 0.17->0.14 @ 0.76->0.66,
  crown 0.9->0.79, brim 0.875->0.77, pom 0.985->0.87, eyes 0.8->0.70, nose 0.75->0.65, smile
  y -=0.08; the box will SHRINK at the top (hat shorter) - my box is already x0.84 the original's,
  so raise p.scale 0.72 -> ~0.82 in the same step or the size gate (>=0.75) goes at risk. Verify
  with `compare S04` place/size and the labels line after.

## The label constraint (re-read this session, do not re-prove)

film.mjs line 358: `lettering()` crops MY frame at MY glyph box (`LABELBOX(n)` = my label mesh's
projected position) and the original's at the keys box; clear = bright ratio, dark check =
r.dark > max(15, 2*o.dark). Consequences: (1) moving a name is SAFE as long as the glyphs stay on
a dark scarf/tag and the glyph box is filled by glyphs (the s200 snowman fail was the THINNED
scarf leaving bright background inside the box, not the move); (2) any brighter background behind
a name eats it - stocking cuff fill, pink cuff albedo and the raised S08 sun broke 222/231 (s199);
(3) brightening knit albedo behind any name breaks the same frames; (4) `unlit` colour of a tag
only affects UNLIT frames (applyGlow: color = unlit.lerp(LIT, g) * (1+1.4g)) - darkening unlit
reduces the unlit cream flood without touching the lit look. Weakest label overall is x0.51
(margin 0.01) - unknown which thing; do not darken LIT or change shared withLabel geometry.

## Medians now (replica; gate run3 agreed with the replica to 0.01 on the wreath)

beanie 5.95 PASS; gift 7.05 PASS; house 9.12 PASS; stocking 7.59 PASS; snowman 12.24 [10.5];
bauble 12.17 [12]; wreath 10.80 [10]; bell 13.37 [10.5]. alike needs 6 of 8: 4 pass.
things 9/12 PASS, labels PASS x0.51, shape PASS (s200 run3). soft 28 / spray 14 / colour 10.9.

## The measurement loop

- `python3 scripts/t15t-alike.py [things...]` and `scripts/t15t-things.py` - offline replicas.
  Need `shots/still/NNNN.jpg` at --samples 4 and `out/t15t-boxes.json`; **re-dump the boxes after
  ANY geometry change** (`node scripts/t15t-dumpboxes.mjs` writes out/t15t-boxes-input.js itself,
  do NOT redirect its stdout - then `node tools/film.mjs eval "$(cat out/t15t-boxes-input.js)"
  --t f0 > out/t15t-boxes.json`). Material-only edits need no re-dump.
- Per-thing frame lists: gift 51 54 57 60 66 72 77; snowman 96 102 108 114; bauble 135 138 144
  150; stocking 186 192 198 212 222 231 239 240; bell 264 272 273 282 291 300 327 333 345 348
  351 354 357 360; wreath 315 321 327 426 435 444 450 454 455 459 463 464 471 477; beanie 366
  372 384 392 393 399 405 414; house 426 435 444 450 454 455 459. The alike replica keeps only
  frames where BOTH boxes are whole: wreath = 321/327/459, snowman 4, bauble 4.
- The replica median is ds[len//2] (UPPER median of the sorted per-frame values): for bauble that
  is the 3rd of 4 - the two worst frames must come down together.
- A crimson/green/bright-text mask probe on the box crop (numpy row/col profiles) is the fastest
  way to place a band or a name: this session it found the bauble name 15% high and the wreath
  box stretched by buried needles. Cell-grid hex dumps of both crops side by side were decisive.

## What the next session does

1. FULL CHECK first; confirm the fail set is still the s200 seven (the wreath/bauble edits are
   replica-only so far; place/size/labels/things could have moved - the wreath bow/needle and
   bauble scale changes touch every shot those things appear in).
2. alike: need TWO more of {bauble 0.17, wreath 0.8, snowman 1.74}. Bauble is one tweak away
   (bottom-row pale gold: sprig v0.90->0.87 or GOLD darker); wreath is boundary-bound; the
   snowman rebuild recipe above is the structural win (scarf+name 15% high in its box) if the
   size gate survives p.scale 0.82.
3. Levers that worked this session: measure the box-vs-content ratio FIRST (both wreath and
   bauble had the measured box stretched/shrunk against the content - margins flood every alike
   cell); per-material fillT/fillCol on shadefill; toneMapped:false materials flood cells;
   mask probes for band/name rows; scale about the snow root fixes size AND place centre bias.
4. Watch: `labels` x0.51 margin 0.01; `things` margin 3 (9/12); `size` lower bound 0.75 (the
   bauble is at ~0.98 after the scale, the snowman at 0.84 before its rebuild); place p90 6.
5. If two more passes land: tick T15t only when `check` passes alike+things+labels together and
   the eight-thing sheet has been looked at (Done-when), else keep [~] and hand on.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) is the accepted permanent residual of `behind` (1/62): do NOT re-solve.
- T15o `skyline`: UNREACHABLE. T15n2 `colour` (mean <=10): BLOCKED behind T19/T29; mean 10.9.
- S03 skyline unreachable; S12 mid-row push-back committed; decor tree rows load-bearing;
  f452-454 S12 tail gap intentional; see decisions s194-s196.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair (0.015/#8a3a56) are
  load-bearing for `labels` and `things`; the cuff hue #c9b0b6 is label-safe at same luminance.
- The raised S08 sun and any raised S10 sun: do NOT retry without a label-safe fix first (s199/s200).
- Gift bow pink #8x3b4x vs #812541: light-derived; the gift passes alike now anyway.
- House f444 x0-25 y25-50 bright lavender cell: unidentified after two darkening attempts; house
  passes at 9.12 - leave it.
- Wreath vivid greens / brighter needle tints / darker bows: measured worse (see s201 decisions).

## Gate semantics (carry forward)

- alike: per thing MEDIAN (upper-middle of sorted frame values) over whole-frame cell-by-cell Lab
  distances with a 2-cell shift inside the thing's OUTLINE silhouette; at most 2 of 8 may miss.
  Wreath outline = the full box square, so its snow corners count.
- things: per thing over all its key frames, 20x20 BOX crops of the inner 80%, 5-centroid k-means;
  <= 12 lines total (currently 9).
- labels: 14 key frames; my frame cropped at MY glyph box, original's at the keys box; floor x0.5.
- behind (CLOSED 1/62), extra (CLOSED 0), track/smooth (CLOSED): do not reopen.
- Failing under the CURRENT tool that are OTHER tasks': cloth (T15n2), map + soft + spray (T29),
  skyline (T15o), colour (T15n2/T19/T29).

## Calibration / gotchas (carry forward)

- (s201) measure the drawn box against the original box BEFORE touching colours: a box stretched
  by buried geometry (wreath needles) or undersized (bauble 0.875x) floods every alike cell with
  margins; scale about the snow root fixes size and the place centre bias together.
- (s201) the labels gate crops MY glyph box (film.mjs L358): name moves are safe on a THICK dark
  scarf; thin scarves leave bright background inside the box and fail.
- (s201) tag `unlit` colour only affects unlit frames (applyGlow lerps to LIT *2.4): darkening it
  cuts the unlit cream flood safely.
- (s200) the labels gate ties the snowman name to the OLD scarf/tag position ONLY via the bright-
  background mechanism above; a thick-scarf rebuild is untried.
- (s200) toneMapped:false decal materials write their raw colour through post: at alpha ~1 they
  flood every cell they cover with their own hue.
- (s200) under the warm sun (R/G ~1.39) an albedo with G/R below ~1.4 renders red-brown, not
  green; but G/R ~2 albedos lost the lit-side value on the bauble bands - mid G/R + darker value.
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