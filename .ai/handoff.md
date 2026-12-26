# Handoff

## Current state (session 198 end)

**T15t (the eight things and the lettering) is IN PROGRESS, ticked [~].** Three commits this session:

1. `482fa25` HOUSE v2: palette + geometry retune against the two gates. `things` house lines 3 -> 0,
   alike 14.58 -> 11.15 (still a miss, cap 9.5). The palette: WALL #452721, GABLE #41231d,
   WALLD #281511 (a dark base band box y0-0.16 - the original's bottom band y75-100% is dark
   brown wall/door), SNOW #b0a9be (shadow lavender, NOT bright white - the original's house box
   has no bright-white cluster), CRIMSON #3c1a16 (desaturated: #38060c rendered EXTRA #902820),
   LITW #b07850 with emissive #a05820 @0.3, TRIM #cfc4cc, tile canvas #51403c/#5d4a44 with three
   small dust patches. Geometry: barge icing strips 0.40x0.06 at (+-0.135, 0.55) rot +-0.84 (they
   lie ON the slope now - the old 0.36 strips at 0.72 rad stuck out like antennae), ridge cap
   0.05x0.035, roof snow band 0.08 at (+-0.06, 0.65), eave lip 0.035, chimney 0.18 tall at y0.61
   with cap 0.715, four corner mounds r 0.06/0.05 scale-y 0.20 at y -0.014, window caps 0.11,
   sills 0.12, wreath #274a28, door #38201a.
2. `c53e7d4` BAUBLE v1: green bands moved to hug the equator (v 0.27-0.41 / 0.59-0.73, pinstripes
   just outside, sprig rows at v 0.19/0.81, 20 motifs of s*0.042), name cylinder 0.22 tall,
   CRIMSON #6a0a30, GREEN #45684a, cap #7d5c28 shorter (0.09 at y0.79), roughness 0.5 /
   clearcoat 0.12. alike 15.10 -> 13.50, things 4 lines (unchanged count, different hexes).
   STUCK: the original's green/crimson are single uniform clusters; my ball under the film sun
   splits into lit + shaded extremes. fillT 0.045 + clearcoat 0.3 washed it out (reverted).
3. `20a482e` BEANIE v1: **alike 8.34 -> 6.31 PASS (cap 6.5), things 0 lines** - the first thing
   to pass alike in this task. The pot rims (torus top/bottom of the brim) are gone; the cuff is
   one knitted band, base #c2b2a8 with fillT 0.17 + fillCol #d8c8bc (the original's cuff stays
   pale cream in shade); name cylinder 0.20 tall; crown RED #480016 with hi "220,40,70" ribs 1.6
   and crownMat fillCol #401828 (the original's shaded crown is a blue-red #570018; a warm fill
   left mine red-black and LACKed it).

Full check `out/check-t15t-s198-run2.log`: **fail set back to the s196 seven** (cloth, map,
skyline, alike, soft, spray, colour) - `things` PASSES at 10 lines (was 13 at session start;
snowman 3 + bauble 4 + stocking 1 + bell/… the rest, beanie and house 0), `labels` PASS with
weakest x0.51 (was x0.55 - the margin over the 0.5 floor is now 0.01, WATCH it: any brighter
background behind a name eats the margin), 58 PASS, errors none.

## Medians now (alike replica, cap in brackets)

gift 9.30 [7.5], snowman 12.85 [10.5], bauble 13.50 [12], stocking 9.90 [8], bell 13.37 [10.5],
wreath 13.07 [10], **beanie 6.31 [6.5] PASS**, house 11.15 [9.5]. alike needs 6 of 8 to pass:
currently 1 of 8. That is the whole remaining game (plus keeping `things` <= 12: margin 2).

## The measurement loop (s197's, plus the things replica)

- `scripts/t15t-things.py [thing ...]` - NEW offline replica of the `things` gate (mixSay):
  per thing over its whole frames, 20x20 BOX-downsampled inner-80% crops, Lab (L/2), the gate's
  5-centroid k-means, lack = my share < 0.5 * original's, extra = original share < 0.4 * mine,
  tol 13. **BOX is the calibrated filter** (LANCZOS moves cluster centres off the gate's).
  Needs `shots/still/NNNN.jpg` at --samples 4 and `out/t15t-boxes.json`.
- `scripts/t15t-alike.py [things...]` - the alike replica (LANCZOS at 192x192, s197).
- Stills: `node tools/film.mjs still f426 f435 ... --samples 4`; boxes: `node scripts/t15t-dumpboxes.mjs`
  then `node tools/film.mjs eval "$(cat out/t15t-boxes-input.js)" --t f0 > out/t15t-boxes.json`.
  **Re-dump the boxes after ANY geometry change** (the frame set and the crops follow my box).
  Frame lists per thing (the gate's set, S16/S17 excluded): gift 51 54 57 60 66 72 77; snowman
  96 102 108 114; bauble 135 138 144 150; stocking 186 192 198 212 222 231 239 240; bell 264 272
  273 282 291 300 327 333 345 348 351 354 357 360; wreath 315 321 327 426 435 444 450 454 455 459
  463 464 471 477; beanie 366 372 384 392 393 399 405 414; house 426 435 444 450 454 455 459.
- Per-thing recipes (structure + tones, part boxes in % of the thing's box) are the bullets under
  T15t in .ai/tasks.md - work thing by thing, one commit each, `reference/objects/<thing>.jpg`
  and `shots/object/<thing>.jpg` open together.

## What the next session does

1. alike work thing by thing, cheapest gap first: stocking 9.90->8 (recipe: cuff x15-100 y0-33
   white fleece with a seam, leg x33-82 narrow, foot x0-81 y57-100, three pale-rose snowflakes
   17 wide at x56 y48 / x55 y73 / x33 y84, no lighter heel patches; tone #420012/#4f0016/#620023
   knitted), gift 9.30->7.5 (lid y22-45, bow two open loops x22-80 y2-22, tag x18-89 y39-77
   leaning 5 deg with a pale border, name x23-85, big thin pale six-armed snowflakes 12-15 wide),
   then snowman 12.85->10.5 (head too small, scarf half as thick, buttons y68/78/89, twigs y64->47
   three fingers, lower ball white in shade #aba3b2), bell 13.37->10.5, wreath 13.07->10 (ribbon
   1.16x not 1.48x, balls half size shiny gold lying on the snow within a tenth of the wreath's
   height), bauble 13.5->12, house 11.15->9.5.
2. Levers that worked (reuse): per-material `fillT`/`fillCol`/`noCut` on shadefill for shade-side
   tone (cuff pale-in-shade, crown blue-red shade); desaturating a red albedo under the warm sun
   (the film light renders red albedos orange-lit and red-black shaded); keeping white OUT of a
   thing's box centre when the original's box has no bright-white cluster; band/prop POSITION in
   % of the box before tone (structure first).
3. Watch: `labels` weakest x0.51 (floor 0.5); `things` margin 2 (snowman 3 + bauble 4 lines are
   the bulk; a 5th bauble line or a snowman 4th eats the margin - re-run `t15t-things.py` on all
   eight after each change: `python3 scripts/t15t-things.py` prints the total).
4. Full check at the end: `node tools/film.mjs check > out/check-t15t-sNNN.log 2>&1; tail -1 ...`
   (foreground, timeout 600). Compare the fail set with out/check-t15t-s198-run2.log (7 fails).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) is the accepted permanent residual of `behind` (1/62): do NOT re-solve
  and do NOT retype the group. decisions s196.
- T15o `skyline`: UNREACHABLE (s186/187 Path C). Do NOT spend a session re-proving.
- T15n2 `colour` (mean <=10 AND worst <=17): BLOCKED behind T19 (S05 pose, f126) and T29 (S16 map,
  f526); mean 11.0. Its other lines pass.
- The backdrop cannot be reduced by removing decor trees (load-bearing for trees/dark share).
- S03 skyline unreachable; do NOT re-try static decor on S03 without close-left-tree parallax. (s187)
  S12 mid-row push-back committed; do NOT re-try.
- The decor tree rows (S09-S14) are load-bearing - do NOT move them to make the far row visible;
  move the THINGS in front (the s194 mechanism). The open-snow read of the S12/S14 far row is NOT
  reachable while the wall stays (decisions s195).
- The f452-454 S12 tail gap (row absent at f454 though visible at 450) is intentional extra-defence
  scale->0 windows. Do NOT "fix" it.
- House: do NOT darken the house snow below #b0a9be for alike - it added `things` EXTRA #803b2b
  (s198). Do NOT raise the ball's fillT/clearcoat again (bauble washed out).
- Beanie: do NOT raise RED past #480016 (the dark crown cluster #570018 LACKs at brighter reds
  unless fillCol stays #401828).

## Gate semantics (carry forward)

- alike (T15t, the open line): per thing the MEDIAN over whole-frame distances, cap per thing in
  ALIKE (tools/film.mjs line ~299), at most 2 of 8 may miss. Cell-by-cell Lab with a 2-cell shift
  allowance inside the thing's OUTLINE silhouette; 16 quadrants of 6x6 cells name the worst places
  (mine `w.b`, original `w.a`).
- things: per thing over all its key frames (S16/S17 excluded), 20x20 crops of the inner 80% of
  each box, 5-centroid k-means; lack = my share < half the original's, extra = original share
  < 0.4 * mine; at most 12 lines over all eight things. Cap has ZERO slack beyond the current 2.
- labels: 14 key frames with a lit name; clarity = high-pass L ratio, floor x0.5; currently
  weakest x0.51. texts: info().texts strings only. glow: timing only.
- behind (CLOSED 1/62), extra (CLOSED 0), track/smooth (CLOSED): see s196 handoff; do not reopen.
- Failing under the CURRENT tool that are OTHER tasks' (do NOT fix inside T15t work): cloth (T15n2),
  map + soft + spray (T29), skyline (T15o), colour (T15n2/T19/T29).

## Calibration / gotchas (carry forward)

- (s198) things replica filter = BOX; alike replica filter = LANCZOS. Different gates, different
  downscales - do not "unify" them.
- (s198) the warm film light renders a red albedo as orange-lit / red-black-shaded: add blue to
  the albedo AND a blue fillCol for the shade, or the gate sees no dark-crimson cluster.
- (s198) a thing's box with no bright-white cluster in the original (house) must not carry big
  bright-white parts: white share > ~2.5x the original's near-share = an EXTRA line.
- (s197) the alike replica needs my boxes per frame: re-dump out/t15t-boxes.json after ANY geometry
  change. Stills MUST be --samples 4.
- (s197) house bottom band: the original's box bottom is brown wall/door, white snow only at the
  extreme edges; white base parts in the band centre read as the whole band's miss.
- (s196) the S12 banner2026 group is on the y-from-0 deep track ON PURPOSE (accepted); its f393 is
  HIDDEN behind the decor wall (s195 sheet-accepted). Do not "correct" it to the CY front solve.
- (s195) compare sheets can be STALE after track retypes in another commit - check mtimes.
- (s195) the s194 scale windows zero passed things after their last far frame - intentional.
- (s194) occlusion audit must sample each thing's OWN DRAWN box; clamp-deception guard in the solver.
- (s194) S14 cameras z ~ -7, S12/S13 z ~ -13..-7: "z = +6" solves are NOT near-camera giants there.
- (s194) mix rule: retype a whole (shot,thing) group only when all its far frames solve gate-OK front.
- (s193) place tracks use track(); scale windows use trackLinear (must span the shot end).
- (s192) `stay` skips F.objects meshes; scale->0 is the clean way to remove a thing from `extra`.
- (s191) track band darkness limited by DEFOCUS; trackTex only for the abs pool.
- (s185) out/t15o-s12-data.json STALE; prefer scripts/t15o-attr.py.
- (s182) removing a pure-extra tree is cleaner than pushing it back for forest.
- (s179) stills ~1 s each at --samples 4 once Chrome is warm; render a shot's keys in one call.
- (s176) treeGeometry's rng stream is global: value-only edits keep it intact.
- (s174) s10.js `focusDist`+`focus` pin: ANY head-position change re-blurs every shot without it.
- (s169) mod.snowTint tints the ground; mod.bloom is [uB1,uB2]; decor `nosh:true` = castShadow OFF.
- (s168) furrow windows f522-540 read tree-shadow contrast; S16/S17 lens 0.005.
- (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE }.
- (s160) sky gradient smoothstep(0.0,uReach,d.y). Sky dome = unlit ShaderMaterial.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6deg,197..202}; S08 232/234
  ground misses baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler
  order YXZ. Crouch channel does NOT reach body transform. Grazing cameras: vertical world motion
  ~240px/m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46 (S15 #386084).
- (s162) offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js,
  t15o-*.py, forest-loop.py, t15za-*.py, t15zb-*.py, t15t-alike.py + t15t-dumpboxes.mjs, and NOW
  t15t-things.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground
  timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked
  reference/. Page gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored.
  reference/frames named NNN.jpg (3 digits); stills shots/still/NNNN.jpg (4 digits). keys.json
  frames are 720x1280 PORTRAIT; its `absent` list is only [[banner2027,488,496]].