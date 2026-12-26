# Handoff

## Current state (session 183 end)

**T15o is [~] PARTIAL. FOREST done (s182). SKYLINE: S01 now PASSES (6.6%); 7 shots still miss.**
Commits this session: a38de73 (S01 decor v4.1 + NEW scripts/t15o-delta.py + hill_ok relaxed in
scripts/t15o-fit.py + decisions + tasks). No full check run this session (nothing else changed in
src/ than S01 decor; the last full check is out/check-t15o-s182-forest.log).

What s183 did (S01 only, verified by render + replicas, not by a full check):
- **S01 skyline 11.4 -> 6.6** (f0 5.0, f9 4.1, f21 8.5, f31 8.8) and **backdrop back to the
  baseline 4 misses** (f0 snow-far + f0 sky-high + f9 sky-high + f31 sky-low, all pre-existing).
  The new S01 decor (src/shots/s01.js): trees [-2.7,-12.5] s3.2 sx0.8 (left wall, cols 0-5 tips at
  frame top), [-0.6,-16.0] s3.0 sx0.71 (centre behind banner, cols 14-20), [0.9,-17.5] s2.2 sx0.6
  (pillow, cols 21-22), [2.4,-13.5] s2.0 sx0.5 + [3.4,-17.0] s2.2 sx0.5 (baseline right slivers);
  hills [-2.5,-32] s5.5 sy1.9 (the lobe in the gap, top y~150-180), [0,-40] s7, [6,-24] s5.5,
  [-7,-28] s4.5 (the three baseline low domes). All trees nosh:true, all behind banner -9.4 /
  rider -11.3..-3.9. Method: hand-placed against `python3 scripts/t15o-delta.py S01` (NEW:
  per-frame per-column mine-orig delta, +N = my sky ends N px lower = my trees SHORTER there).
- **Rejected the fitter for placement** (twice): 6-tree set = skyline 10.7 but backdrop 7; 10-tree
  and warm-start fits build a 0-wall over the gap columns and put trees at z -8.4..-10.8 (IN FRONT
  of the rider/banner -> seen/things risk). scripts/t15o-fit.py hill_ok top threshold relaxed
  120 -> 60 (original domes reach y~90-125) but the fitter is not trusted any more.
- **GOTCHA (big): out/t15o-cams.json and the t15o-fit.py projection helpers do not reproduce the
  render.** A fresh dump of `window.__dbg.camera.matrixWorld` is NOT the view matrix (view = its
  inverse); neither dump convention reproduced the rendered outline for objects visible in it
  (tested twice, see /tmp/dump-cams*.js). Do NOT place objects by projecting through cams; place by
  render + t15o-delta.py / t15o-skyline.py. (The fitter's historical numbers are therefore suspect.)
- Fresh stills rendered this session (samples 4, current code): all 48 sky keys of S01 S03 S04 S05
  S06 S07 S08 S09 S15 + the 52 calm-only frames (S02 S10-S15 extras). S10's older stills were
  stale; these are fresh. `python3 scripts/t15o-backdrop.py all` = **74 -> with S01 v4.1 = 71 of
  359** (67 non-S01 + 4 S01): AT the 71 cap, ZERO margin. Any decor change that flips one more
  calm point anywhere = backdrop FAIL. Every shot change must keep its own calm misses no worse.
- `python3 scripts/t15o-skyline.py all` with these stills: S01 6.6 (pass) S03 14.4 S04 10.8 S05
  7.9 S06 8.1 S07 6.6 S08 9.8 S09 7.8 S10 4.6 S11 6.2 S12 4.5 S13 5.6 S14 4.8 S15 7.8.
  Misses (>7) = S03 S04 S05 S06 S08 S09 S15 = 7; gate needs <=4 AND none >11.

## What the next session does (SKYLINE, T15o's last gate)

Need: 3 of the 7 misses to <=7 (S03 must end <=11 regardless; S04 10.8 must stay <=11), none >11,
backdrop total <=71 (hold every shot's calm misses), and the coupled gates below no worse.
Cheapest first: **S03** (7 sky keys f51 54 57 60 66 72 77, currently 14.4) then **S15** (2 keys
f488 492, 7.8) or **S05** (3 keys f120 126 134, 7.9).
Recipe per shot (the only loop that works):
1. `python3 scripts/t15o-delta.py S03` -> read where mine is +N (too short) / -N (too tall) per
   column window; look at reference/frames/0NN.jpg and shots/still/NNNN.jpg side by side.
2. Edit that shot's decor (trees/hills as in s01.js v4.1; hills {t:"hill",p:[x,z],s,sy}, top =
   0.7*s*sy; trees {t:"tree",p:[x,z],s,sx,nosh:true}, tip y ~ 2*s). Keep trees behind the shot's
   rider/banner planes and off the calm points (white HILLS where the original's calm point is a
   white dome, dark trees only where the original shows needles).
3. `node tools/film.mjs still f51 f54 f57 f60 f66 f72 f77 --samples 4` (~8 s), then
   `python3 scripts/t15o-skyline.py S03` and `python3 scripts/t15o-backdrop.py S03`.
4. Coupled gates before committing: `python3 scripts/forest-loop.py S03` (S03 forest k 0.69 is one
   of the 3 allowed misses, floor 0.5 - do not push below), `python3 scripts/t28-darkshare.py`
   (S03 is a trees miss already; do not worsen), t28-pines.py if S08/S01 touched, colour not
   measured per shot here (full check owns it).
5. Full check only after 2-3 shots are moved: `node tools/film.mjs check > out/check-....log 2>&1`
   foreground timeout 600.
S01 margin idea (NOT required, 6.6 < 7): f21 cols 38-44 (+318..+238) and f31 cols 38-44
(+212..+85) = the right sliver trees read too low/absent there (original right spruce tips at
y~52-180 at f21, y~12-234 at f31); f21 cols 21-29 and f31 cols 19-28 (-53..-266) = the lobe's
right shoulder too high where the original has the low main dome/tree line. A taller/more left
right sliver + a lower right dome would add margin; do not break f0/f9 (5.0/4.1) doing it.

## Gate semantics (carry forward)

- stay (s179): skips F.objects AND userData.thingPart meshes. LIMIT 2 frames. Currently 0.
  Do NOT re-add `f:` windows (stay counts them).
- forest (PASS 3/14 as of s182): 40px-cell fir agreement; floor 0.5, budget 3 misses. Replica
  scripts/forest-loop.py (renders `still --samples 2`); gate SKIPS S02/S16/S17. Misses S03 0.69
  S05 0.67 S10 0.69. The check-log "X at f1 f2 ..." lists ALL missed frames of a point.
- backdrop (AT THE CAP, 71/359 fresh stills, limit 71): calm() medians of 48px regions at
  keys.json calm points, Lab dist <=10. Replica scripts/t15o-backdrop.py (per-shot table).
  Tree pixels on a calm spot flip it; white domes/snow hold it.
- skyline (T15o, now 7 misses): 360x640 downscale, Lab smoothed twice, sky = flood fill from row 0;
  per 4px col first sky row in top 14 else 0; per 16px col the SUM of two 4px values. keys.json
  `sky` = original, -1 skipped. Per col err min(25,|orig-mine|/12.8); >=8 valid cols; shot = mean
  over keys; FAIL if >4 shots over 7% or any over 11%. Replica scripts/t15o-skyline.py.
  Small value = trees reach higher; 0 = crown above frame top.
- trees (PASS 1/13, S01): dark share, scripts/t28-darkshare.py. pines (PASS 3/15: S01 S02 S08):
  tone, scripts/t28-pines.py - the pines replica is UNFAITHFUL for S12; trust the gate.
- spruce (PASS): notch-probe scripts/notch-probe.js before any full check after touching tree.js.
- joined/hem/neck/build/legs/feet/calm/ground/touch/slope/side/boots/steady/seen/front/player: all
  passing. colour (FAIL, T15n2 LAST): mean <=10 AND worst <=17; s182 11.1/18.6 - do not worsen.
- Failing under the CURRENT tool that are OTHER tasks' (do not fix inside T15o): behind, extra,
  track (T15z), cloth, map (T29/T15t), alike (T15t), soft, spray, smooth (T29), colour (T15n2/T15z).

## Calibration / gotchas (carry forward + NEW from s183)

- NEW (s183): scripts/t15o-delta.py = the placement loop: per sky key prints mean err and the
  45-column mine-orig delta plus both lines. Render -> delta -> edit -> render. ~30 s per iteration.
- NEW (s183): t15o-cams.json / t15o-fit.py projections unreliable vs the render (see Current state).
  scripts/cam-proj2.py parses the shot file's cam tracks itself and may still be usable for
  rough boxes, but verify against a render before trusting.
- NEW (s183): stills: `node tools/film.mjs still f0 f9 ... --samples 4` renders ~1 s/frame once
  Chrome is warm; render ALL of a shot's sky keys in one call. Renders are deterministic.
- (s182) scripts/t15o-proj-s12.py attributes fir-map extra cells to decor cones (S12 only).
- (s182) removing a pure-extra tree is cleaner than pushing it back for forest.
- (s181) the fitter's cone projection OVERestimates the render; right-side "sky low" calm points
  are white HILLS in the original - put hills there, not trees.
- (s178) trees are 2.0 high at s=1 (outline r(y)=0.47(1-y/2)^0.82+0.012, tree.js line 45); a decor
  tree's tip is at y=(d.y||0)+2s. Hills: top=0.7 s sy, half-width s; hill sphere centre y=-0.3 s sy
  (main.js: sy default 0.55, scale (s, s*sy, s*0.8)). Hill sizes for the original's domes: rows
  300-380 at 40-60m depth = world top ~6-10m, sphere s 3-8 with sy 2-3, 200-500px wide.
- (s179) stills ~1s each at --samples 4 once Chrome is warm; render ALL of a shot's sky keys in one
  `still` call.
- (s176) treeGeometry's rng stream is global: value-only edits keep it intact.
- (s174) s10.js `focusDist`+`focus` pin: ANY head-position change re-blurs every shot without a pin.
- (s169) the map's light is a package; decor `nosh:true` = castShadow OFF only; applyLight accepts
  track functions; mod.snowTint tints the ground; mod.bloom is [uB1,uB2].
- (s168) furrow windows f522-540 read tree-shadow contrast; S16/S17 lens 0.005; mod.blur separate.
  (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } (camera = WORLD matrix, not view).
- (s160) sky gradient smoothstep(0.0,uReach,d.y); default hor #c9c2c1. Sky dome = unlit ShaderMaterial.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6deg,197..202}; S08 232/234
  ground misses baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler
  order YXZ. Crouch channel does NOT reach body transform. Grazing cameras: vertical world motion
  ~240px/m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46 (S15 settled at
  #386084).
- (s162) offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js,
  t15o-skyline.py / t15o-fit.py, forest-loop.py, t15o-backdrop.py, t15o-proj-s12.py,
  t15o-delta.py (new).
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked
  reference/. Page gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored.
  reference/frames named NNN.jpg; stills shots/still/NNNN.jpg.