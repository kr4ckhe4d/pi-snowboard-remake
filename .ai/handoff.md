# Handoff

## Current state (session 195 end)

**T15z-b2 and T15z-b are DONE and ticked [x].** The sheet look they waited for is finished:
S12-1..3 + S14-1..2 looked at post-edit, and S10/S11/S13 regenerated (`compare S10 S11 S13`,
sheets now 14:55) and looked at because the s194 retypes touched s10-s14. Verdict (decisions s195):
nothing floating; the hidden set on the sheets equals the accepted 16-box sky-band group
one-for-one (out/t15zb-occl4-s194.json self=0.00 rows: S12 banner2026 393/399/414/426, bauble
399/405/414, gift 405/414, snowman 414/426/450; S14 snowman+stocking 471/477); the 46 visible
boxes read self 0.33-1.00, standing IN FRONT of the decor wall at its base (S12/S14) or on open
snow (S09/S10/S11/S13-early). No src change this session, so out/check-t15zb2-s194.log
(fail set 7: cloth, map, skyline, alike, soft, spray, colour - all other tasks'; behind 1/62,
extra 0, front 1/259, seen 7/259, things 12/12, backdrop 70/359) stands as the verification.

T15z-b3's item (b) look is likewise done and accepted with a note (see its NOTE in tasks.md);
what is LEFT of T15z-b3 is (a) and (c) only:
(a) the S12 banner2026 group still runs its OLD y-from-0 deep track (f399 is the 1 behind bad,
9% off, cap 15 so it passes either way); retype it from a CY centre-scale solve (out/
t15zb-place3.txt model, scripts/t15zb-place2.py + -mix.py) or accept the 1 bad with a note.
(c) `things` was exactly at its cap 12/12 after s193 - any material/colour change re-tests it.

MECHANISM (all kept): scripts/t15zb-occl.js (raycast audit over each thing's OWN drawn box,
`node tools/film.mjs eval "$(cat scripts/t15zb-occl.js)"`), scripts/t15zb-place2.py (occlusion-
constrained solve: DLIM = min tree-hit distance - 3 m, plus unclamped-box guard), scripts/
t15zb-mix.py (whole-(shot,thing)-group retype rule), scripts/t15za-dips.py, scripts/t15o-*.py
replicas. Typed place/scale tracks live in src/shots/s09..s14.js (`place` + `scale` per thing).

## What the next session does

1. T15z-b3 (first `[ ]` task): decide (a) - retype the S12 banner2026 place/scale group from the
   CY centre-scale solve (banner cloth scales about its own centre y 1.36; CY map in
   scripts/t15zb-place2.py) so f399 stops being the 1 bad, or accept the 1 bad with a note (cap
   15, it passes). If retyping: run the occl audit after, re-mix, re-type the whole group, run a
   FULL check (fail set must stay 7). Then (c): confirm `things` still 12/12 in that check.
2. Do NOT reopen: the S12/S14 wall-base reading and the 16 hidden boxes (accepted, decisions
   s195); the f452-454 S12 tail gap (intentional extra-defence scale->0 windows; keys.json boxes
   no thing but wreath/house/rider at 454).
3. Other open tasks per .ai/tasks.md (T15t alike, T15o skyline unreachable, T15n2 colour blocked
   behind T19/T29, ...). Pick by the loop rule.

## Blocked / not to re-prove (carry forward)

- T15o `skyline`: UNREACHABLE (s186/187 Path C). Do NOT spend a session re-proving.
- T15n2 `colour` (mean <=10 AND worst <=17): BLOCKED behind T19 (S05 pose, f126) and T29 (S16 map,
  f526); mean 11.0. Its other lines pass.
- The backdrop cannot be reduced by removing decor trees (load-bearing for trees/dark share).
- S03 skyline unreachable; do NOT re-try static decor on S03 without close-left-tree parallax. (s187)
  S12 mid-row push-back committed; do NOT re-try.
- The decor tree rows (S09-S14) are load-bearing (trees/dark/backdrop) - do NOT move them to make
  the far row visible; move the THINGS in front (the s194 mechanism). The open-snow read of the
  S12/S14 far row is NOT reachable while the wall stays (decisions s195).

## Gate semantics (carry forward)

- behind (T15z-b2, PASS 1/62 bad): 62 `far` boxes S09-S14, cap <=15 bad (>=75% within 8% of
  picture height AND size x0.5-x2). MEASURE has NO occlusion: faithfulness is only on the sheets.
- extra (T15z-b, PASS 0): cap 2. A thing counts when its box is >=1% of the screen AREA at a KEY
  frame with no boxes/covered/far entry for it; far boxes are <1% except the S09 258 banner
  (1.26%, exempt at 258). stay skips F.objects AND userData.thingPart AND flat meshes; scale->0
  windows are the clean way to hide a thing (trackLinear must span the shot end).
- track (T15z-a, PASS 4/22 misses): dips() = tools/film.mjs line 193; replica scripts/t15za-dips.py.
- smooth (PASS); skyline (T15o, open FAIL); backdrop (PASS 70/359, cap 71, REAL margin 1,
  scripts/t15o-backdrop.py); forest (PASS 3/14); trees (PASS 13/13); pines (PASS 3/15, replica
  UNFAITHFUL for S12); things (PASS 12/12 - ZERO MARGIN); front (PASS 1/259 = at cap frontMiss 1);
  seen (PASS 7/259); stay (PASS 0); spruce (PASS): notch-probe scripts/notch-probe.js before any
  full check after touching tree.js.
- Failing under the CURRENT tool that are OTHER tasks' (do NOT fix inside T15z work unless they
  own them): cloth, soft, spray, map (T29); alike (T15t); colour (T15n2/T19/T29); skyline (T15o).

## Calibration / gotchas (carry forward)

- (s195) the compare sheets for a shot can be STALE after a track retypes in another session's
  commit - compare prints "-> shots/compare/Sxx-N.jpg"; check mtimes against the last commit that
  touched src/shots/ before trusting a sheet. S10/S11/S13 were stale at s194 end; regenerated in
  s195 and looked at (all read fine).
- (s195) the s194 scale windows zero passed things after their last far frame (banner 428,
  bell/bauble/gift 416, snowman/stocking 452 in s12.js) - that is why the S12 far row is absent
  at f452-454 even though visible at 450. Intentional (extra defence); do not "fix" it.
- (s194) the occlusion audit must sample each thing's OWN DRAWN box: the on-snow solve drifts the
  centre ~4-8% of picture height BELOW the far box; sampling the far box measured the drift.
- (s194) clamp-deception: the gate/score clamp boxes to the frame, so a giant object clipped to a
  sliver at the top edge reads as a perfect size match. The solver rejects unclamped boxes >10%
  outside the frame or k_unc outside x0.5-2.
- (s194) S14's cameras sit at z ~ -7 and S12/S13's at z ~ -13..-7, so "z = +6" solves are NOT
  near-camera giants there; always check dist from campos(f), not the raw z.
- (s194) mix rule: retype a whole (shot,thing) group only when all its far frames solve gate-OK in
  front; a group with one sky-band BAD frame keeps deep tracks (a front/deep mix slides the thing
  through foliage between keys).
- (s193) the banner cloth scales about its OWN centre: clothParts group at y 1.36, main.js sets
  clothParts scale (s, s*fy, s) and g.scale = scaleRoot (1 outside S16). CY = {"banner2026": 1.36,
  "banner2027": 1.36} in scripts/t15zb-place.py / -place2.py.
- (s193) place tracks use track() (array keys, clamps outside); scale windows use trackLinear
  (returns 1 OUTSIDE its key range - the track must run to the shot ends or the value snaps to 1).
- (s193) verify eval walk must use the GATE's sampling: step = max(1, floor(n*inst/4000)),
  i += min(step, max(1, floor(n/24))) - a coarser step misses cloth extremes.
- (s192) `stay` skips every F.objects mesh; scale->0 is the clean way to remove a thing from
  `extra`. The `behind` far boxes of one thing MOVE within a shot (original camera pans) - per-frame
  place tracks are the answer.
- (s191) track band darkness is limited by DEFOCUS (rider focus 7 m vs band 18 m, ~6 px CoC);
  trackTex is ONLY for the abs pool; grooveTex is the shared carve.
- (s190/189) dips() screen-horizontal requirement + camera-scatter forensics in decisions s189/s190.
- (s185) out/t15o-s12-data.json STALE; prefer scripts/t15o-attr.py.
- (s182) removing a pure-extra tree is cleaner than pushing it back for forest.
- (s179) stills ~1 s each at --samples 4 once Chrome is warm; render a shot's keys in one call.
- (s176) treeGeometry's rng stream is global: value-only edits keep it intact.
- (s174) s10.js `focusDist`+`focus` pin: ANY head-position change re-blurs every shot without it.
- (s169) the map's light is a package; decor `nosh:true` = castShadow OFF only; applyLight accepts
  track functions; mod.snowTint tints the ground; mod.bloom is [uB1,uB2].
- (s168) furrow windows f522-540 read tree-shadow contrast; S16/S17 lens 0.005; mod.blur separate.
- (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } (camera = WORLD matrix).
- (s160) sky gradient smoothstep(0.0,uReach,d.y); default hor #c9c2c1. Sky dome = unlit ShaderMaterial.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6deg,197..202}; S08 232/234
  ground misses baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler
  order YXZ. Crouch channel does NOT reach body transform. Grazing cameras: vertical world motion
  ~240px/m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46 (S15 settled at
  #386084).
- (s162) offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js,
  t15o-skyline.py / t15o-fit.py, forest-loop.py, t15o-backdrop.py, t15o-proj-s12.py, t15o-delta.py,
  t15o-attr.py, t15za-dips.py, t15za-fit.py, t15zb-place.py, t15zb-place2.py, t15zb-mix.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground
  timeout 600 (`node tools/film.mjs check > out/check.log 2>&1; tail -1 out/check.log`).
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked
  reference/. Page gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored.
  reference/frames named NNN.jpg (3 digits); stills shots/still/NNNN.jpg (4 digits). keys.json
  frames are 720x1280 PORTRAIT; its `absent` list is only [[banner2027,488,496]].