# Handoff

## Current state (session 193 end)

**T15z-b2 `behind` is CURED (gate PASS, 1/62 bad, cap 15) but the task stays [~]: the only
Done-when item left is the `compare S09 S12 S14` sheet look.** Full check
out/check-t15zb2-s193.log: fail set 8 -> 7 (behind cured; cloth, map, skyline, alike, soft,
spray, colour remain, all other tasks'), 58 PASS, no line that passed at session start fails.
The 1 bad: S12 banner2026 at 399, 9% off (the far box centre sits high in the frame; neither
the typed nor the patched solve reaches it - accepted, cap 15).

MECHANISM (option (a) of the s192 plan, now in src): each shot S09-S14 casts the passed things
and gives each a per-frame `place` track (track() with array keys, one solved key per far frame)
plus a windowed `scale` trackLinear (0 outside the far-frame window, 1-2 frame ramps at the
edges, and running to the shot ends because trackLinear reads 1 outside its key range). The
thing follows its MOVING far boxes (my camera does not pan like the original's). Snowman typed
scale = solved/1.3 (BASE_SCALE). Solver: scripts/t15zb-place.py (per-box solves with clamped
projection like MEASURE, grid x[-30,30] z[-80,8], prints the typed place/scale track lines).
Inputs out/t15zb-cams.json (camera dump, still valid), out/t15zb-objbox.json (scale-1 local
bboxes; the six far names re-dumped at f258 this session because the banner2026 entry was in
WORLD coords). out/t15zb-place2.txt = the source of the TYPED tracks (banner modelled y-from-0);
out/t15zb-place3.txt = same solver AFTER the banner fix (cloth scales about its centre y 1.36,
CY map in the script) - banner solutions differ there (e.g. S09 banner z=-36 s=2.5), NOT typed.
Page-verified BEFORE the check with an eval walk equivalent to MEASURE (out/t15zb-verify2.json,
script kept at scripts/t15zb-verify.js: seek each far frame at samples 1,
walk the object's drawn meshes with the gate's sampling step, clamp, compare to the far box):
61/62. Watch after s193: `things` sits exactly at its cap (12/12 PASS) - zero margin.

## What the next session does

1. `node tools/film.mjs check` once (baseline = out/check-t15zb2-s193.log, fail set 7).
2. T15z-b2's last Done-when item: `compare S09 S12 S14` (and `compare S10 S11 S13` if the row
   reads wrong) - LOOK at the sheets: the far row should stand on open snow like the original's;
   flag any thing hidden behind a decor tree at z ~-80 or floating. Fix by moving that thing's
   place nearer (within the 8%/x0.5-2 gate) or accept with a note. Then tick T15z-b2 (and T15z-b,
   whose Done-when is then met too: extra PASS since s192, behind PASS s193).
3. T15z-b3 (new, polish): retype the banner place/scale tracks from out/t15zb-place3.txt (the
   centre-scaled cloth model) and try to clear the S12 f399 bad; re-verify with the eval walk;
   keep `things` and `extra` passing.

## Blocked / not to re-prove (carry forward)

- T15o `skyline`: UNREACHABLE (s186/187 Path C). Do NOT spend a session re-proving.
- T15n2 `colour` (mean <=10 AND worst <=17): BLOCKED behind T19 (S05 pose, f126) and T29 (S16 map,
  f526); mean 11.0. Its other lines pass.
- The backdrop cannot be reduced by removing decor trees (load-bearing for trees/dark share).
- S03 skyline unreachable; do NOT re-try static decor on S03 without close-left-tree parallax. (s187)
  S12 mid-row push-back committed; do NOT re-try.

## Gate semantics (carry forward)

- behind (T15z-b2, PASS 1/62 bad): 62 `far` boxes S09-S14, cap <=15 bad (>=75% within 8% of
  picture height AND size x0.5-x2). MEASURE has NO occlusion: the gate's box is the projection
  of the thing's geometry even when a tree stands in front - faithfulness is only on the sheets.
- extra (T15z-b, PASS 0): cap 2. A thing counts when its box is >=1% of the screen at a KEY frame
  with no boxes/covered/far entry for it; far boxes are <1% except the S09 258 banner (1.26%,
  exempt at 258). stay skips F.objects AND userData.thingPart AND flat meshes; scale->0 windows
  are the clean way to hide a thing.
- track (T15z-a, PASS 4/22 misses): dips() = tools/film.mjs line 193; replica scripts/t15za-dips.py.
- smooth (PASS); skyline (T15o, open FAIL); backdrop (PASS 70/359, cap 71, REAL margin 1,
  scripts/t15o-backdrop.py); forest (PASS 3/14); trees (PASS 13/13); pines (PASS 3/15, replica
  UNFAITHFUL for S12); things (PASS 12/12 - ZERO MARGIN); front (PASS 1/259 = at cap frontMiss 1);
  seen (PASS 7/259); stay (PASS 0); spruce (PASS): notch-probe scripts/notch-probe.js before any
  full check after touching tree.js.
- Failing under the CURRENT tool that are OTHER tasks' (do NOT fix inside T15z-b2/b3 unless they
  own them): cloth, soft, spray, map (T29); alike (T15t); colour (T15n2/T19/T29); skyline (T15o).

## Calibration / gotchas (carry forward)

- (s193) the banner cloth scales about its OWN centre: clothParts group at y 1.36, main.js sets
  clothParts scale (s, s*fy, s) and g.scale = scaleRoot (1 outside S16). A solver/model that
  scales the banner bbox y from 0 is wrong by (s-1)*1.36 vertically - it cost the S12 f399 bad.
  CY = {"banner2026": 1.36, "banner2027": 1.36} in scripts/t15zb-place.py.
- (s193) place tracks use track() (array keys, clamps outside); scale windows use trackLinear
  (returns 1 OUTSIDE its key range - the track must run to the shot ends or the value snaps to 1).
- (s193) verify eval walk must use the GATE's sampling: step = max(1, floor(n*inst/4000)),
  i += min(step, max(1, floor(n/24))) - a coarser step misses cloth extremes (it read 17 px vs
  the true 29 px on the S12 f399 banner and looked like a scene bug).
- (s192) `stay` skips every F.objects mesh; scale->0 is the clean way to remove a thing from
  `extra`. The `behind` far boxes of one thing MOVE within a shot (original camera pans) - a
  static thing cannot match them (24/62 best); per-frame place tracks are the answer.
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
  t15o-attr.py, t15za-dips.py, t15za-fit.py, t15zb-place.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground
  timeout 600 (`node tools/film.mjs check > out/check.log 2>&1; tail -1 out/check.log`).
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked
  reference/. Page gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored.
  reference/frames named NNN.jpg (3 digits); stills shots/still/NNNN.jpg (4 digits).