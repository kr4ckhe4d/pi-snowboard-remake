# Handoff

## Current state (session 181 end)

**T15o is [~] PARTIAL.** The placement half is still OPEN. This session added INFRASTRUCTURE (a constrained
fitter + an offline backdrop replica) and produced a thorough diagnosis, but NO film change was committed
(S03 full-replace was measured and REVERTED; src/ is byte-identical to s180). Commits: s181 (fitter
constrained + backdrop replica + decisions/handoff/tasks).

What s181 did (no src/ change):
- **Constrained scripts/t15o-fit.py**: trees sx clamped [0.35,1.05] + height [1,13]; hills s [3,9], sy [1.2,3.2]
  (init hills s 3-9, sy 1.5-3.0). Before, the fit built ramp walls (sx to 1.99) and giant domes (s to 24.7).
  With the clamp, S03 projects **7.65%** (was 17.2 fresh / 14.5 current decor) as discrete trees + real domes.
- **NEW scripts/t15o-backdrop.py**: offline replica of the `backdrop` gate (window.calm: 48px box -> 16x16 ->
  per-channel median -> Lab, miss > 10). Reads shots/still vs reference/frames. `Sxx` / named frames / `all`
  (per-shot table + total; PASS at 70/359, limit 71). Use BEFORE any decor swap to check calm points.
- **S03 full-replace measured and REVERTED**: fitter set -> render skyline 14.5 -> 11.4 (better) BUT backdrop
  3 -> 8 misses and forest 0.69 -> 0.65, and 11.4 still over the 11 cap. Reverted.
- **S01 fitter set not typed**: centre tree [0,-11.7] sits at the rider's start (z -11.26) = seen risk; same
  projection overestimate as S03.
- **S12 forest diagnosed** (replica, 9 frames): u=0.99, v=0.53, k=0.69 (need >=0.7 -> only v must rise to
  ~0.54). f426 (k=0.47) extras = the CLOSE right trees (cols 10-17, rows 2-24); the original has fir only at
  the top edge (row 0-1, cols 14-17).

## The core finding (read this before placing anything)

The over-11 shots (S01 11.2, S03 14.4) have a GENUINE skyline-vs-backdrop conflict, not a tuning gap:
1. The fitter's cone projection OVERestimates the render (S03 7.65 projected vs 11.4 rendered) because real
   trees are spiky/thin. Treat fitter output as a STARTING GUESS; always render + measure with the replicas.
2. The right-side "sky low" calm points (S03 f72 680,388 / f77 656,488) sit where the ORIGINAL has white
   HILLS. Dark trees there flip backdrop; the skyline wants height there. So matching the silhouette needs
   trees/hills in the original's GAPS, which a different camera cannot place. Blind decor surgery cannot win
   both gates; it trades one for the other.
Therefore: do NOT full-replace a shot's decor from the fitter without checking backdrop (t15o-backdrop.py)
AND forest (forest-loop.py) AND skyline (t15o-skyline.py) on rendered stills, and expect a compromise.

## What the next session does

Goal unchanged: skyline <=4 misses none over 11 (now 8 misses: S01 11.2 S03 14.4 S04 10.7 S05 7.9 S06 8.0
S08 9.7 S09 7.7 S15 7.7); forest <=3 misses (now 4: S03 0.69 S05 0.67 S10 0.69 S12 0.69).

1. **Forest is the tractable gate** (clear, bounded fix). S12: raise v 0.53->0.54 by pushing/thinning the
   CLOSE right trees (the f426 extras) back so only crowns read at the top edge - but they are the f444-454
   right mass and feed S12's passing skyline (5.0), so verify skyline too. Try S05/S10/S03 similarly with
   forest-loop.py (renders at --samples 2). Fixing ANY one of the four flips forest to PASS (budget 3).
2. **Skyline**: for each over-7 shot, run the constrained fitter as a START, render its sky keys, measure
   skyline+forest+backdrop with the three replicas, and hand-nudge. Prefer HILLS (white) over trees where the
   original's calm points are hills. Keep S03/S01 under 11 if at all possible (hard cap); accept they may
   remain misses if backdrop forbids it.
3. **Coupled gates after each placement change**: forest (forest-loop.py), trees darkshare (t28-darkshare.py),
   pines (t28-pines.py), backdrop (t15o-backdrop.py, margin PASS 70 limit 71), skyline (t15o-skyline.py),
   colour no worse, seen/front/player.
4. **Finish**: full check foreground timeout 600 (`node tools/film.mjs check > out/check-t15o-sNNN.log 2>&1;
   tail -3`). Required for the tick: stay <=2 (0 now), skyline <=4 none over 11, forest <=3, trees/pines/seen/
   front/player pass, things/backdrop/colour no worse.

Sky key frames per shot: S01 0 9 21 31; S03 51 54 57 60 66 72 77; S04 78 84 90 96 102 108 114 119; S05 120
126 134; S06 135 138 144 150 156 162 169; S08 212 222 231 239; S09 240 249 258 264 272; S12 393 454; S15 488
492. Forest frames S12: 393 399 405 414 426 435 444 450 454.

## Gate semantics (carry forward)

- stay (s179): skips F.objects AND userData.thingPart meshes. An instance counts at frame f when its world bbox
  (height >0.8) appears/disappears/moves >1 m between f-1 and f AND is seen by both cameras. LIMIT 2 frames.
  Currently 0 (all decor static). Do NOT re-add `f:` windows (stay counts them).
- skyline (T15o): 360x640 downscale, Lab smoothed twice, sky = flood fill from row 0 (L>38, Lab dist <2.6 4px
  apart); per 4px col first sky row in top 14 else 0, walk while any of next 16 rows sky; per 16px col the SUM
  of two 4px values. keys.json `sky` = original, -1 skipped. Per col err min(25,|orig-mine|/12.8); >=8 valid
  cols; shot = mean over keys; FAIL if >4 shots over 7% or any over 11%. Replica scripts/t15o-skyline.py.
  **Small value = trees reach higher; 0 = crown above frame top; large = more sky.**
- backdrop (FRAGILE, PASS at 70/359, limit 71): calm() medians of 48px regions at keys.json calm points, Lab
  dist <=10. Tree pixels on a calm spot flip it. Replica scripts/t15o-backdrop.py.
- forest (FAIL 4/14): 40px cell agreement; floor 0.5, budget 3 misses. Replica scripts/forest-loop.py; gate
  SKIPS S02/S16/S17. u = recall (orig matched), v = precision (mine near orig); k = 2uv/(u+v) >= 0.7.
- trees (PASS 1/13, S01): dark share, scripts/t28-darkshare.py. pines (PASS 3/15): tone, scripts/t28-pines.py.
- spruce (PASS): notch-probe scripts/notch-probe.js before any full check after touching tree.js.
- joined/hem/neck/build/legs/feet/calm/ground/touch/slope/side/boots/steady: all passing, as in s175-s177.
- colour (FAIL, T15n2 LAST): mean <=10 AND worst <=17; s180 ~11.1/18.6. Do not make worse.
- Failing under the CURRENT tool that are OTHER tasks' (do not fix inside T15o): behind, extra, cloth, map,
  alike, track, soft, spray, smooth, colour (T15z/T29/T15t/T15n2 owners).

## Calibration / gotchas (carry forward + NEW from s181)

- NEW (s181): the fitter's cone projection OVERestimates the render (spiky real trees). Always render + measure
  with the replicas; never trust the fitter's % alone.
- NEW (s181): right-side "sky low" calm points are white HILLS in the original - put hills (white domes) there,
  not trees, or backdrop flips.
- NEW (s181): scripts/t15o-backdrop.py and the constrained scripts/t15o-fit.py are the placement tools; the
  fitter needs out/t15o-cams.json (75 sky-key cameras, current as of s180 - regenerate with `node tools/film.mjs
  eval` if cameras move).
- (s178) trees in the model are 2.0 high at s=1 (outline r(y)=0.47(1-y/2)^0.82+0.012, tree.js line 45); a decor
  tree's tip is at y=(d.y||0)+2s. Hills: top=0.7 s sy, half-width s; hill sphere centre y=-0.3 s sy.
- (s178) hill sizes for the original's domes: rows 300-380 at 40-60m depth = world top ~6-10m, sphere s 3-8 with
  sy 2-3, 200-500px wide; old decor hills (sy 0.55) are too flat.
- (s179) stills ~1s each at --samples 4 once Chrome is warm; render ALL of a shot's sky keys in one `still` call.
- (s176) treeGeometry's rng stream is global: value-only edits keep it intact; a loop with rng draws reshuffles
  every seeded choice.
- (s174) s10.js `focusDist`+`focus` pin: ANY head-position change re-blurs every shot without a pin.
- (s169) the map's light is a package; decor `nosh:true` = castShadow OFF only; applyLight accepts track
  functions; mod.snowTint tints the ground; mod.bloom is [uB1,uB2].
- (s168) furrow windows f522-540 read tree-shadow contrast; S16/S17 lens 0.005; mod.blur separate. (s165) sky
  reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE }.
- (s160) sky gradient smoothstep(0.0,uReach,d.y); default hor #c9c2c1. Sky dome = unlit ShaderMaterial.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6deg,197..202}; S08 232/234 ground misses
  baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler order YXZ. Crouch channel does
  NOT reach body transform. Grazing cameras: vertical world motion ~240px/m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46 (S15 settled at #386084).
- (s162) offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js, t15o-skyline.py /
  t15o-fit.py, forest-loop.py, t15o-backdrop.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at start;
  start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked reference/. Page
  gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored. reference/frames named
  NNN.jpg; stills shots/still/NNNN.jpg.