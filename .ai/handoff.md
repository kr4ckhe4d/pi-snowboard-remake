# Handoff

## Current state (session 180 end)

**T15o is [~] PARTIAL.** The de-window half is DONE and committed; the placement half (skyline + forest +
backdrop reconciliation) is OPEN. Commits this session: de-window s04/s05/s12/s15, S04 calm-spot nudges,
S05 revert-to-union, decisions+tasks+handoff.

What s180 did (all in src/shots/, one minimal tool-free change set):
- **De-windowed s04, s05, s12, s15**: removed EVERY `f: [a,b]` from their decor trees/hills (main.js zeroes an
  instance matrix outside d.f; with no d.f every tree/hill stands for the whole shot). `stay` went FAIL(18
  frames) -> **PASS (0)**. s10/s16 were already de-windowed in s179. NO decor `f:` windows remain in any shot
  (grep `t: "(tree|hill|bank)".*f: \[` src/shots = 0).
- **S04 calm-spot nudges**: giant `[-3.2,-24] s4.6` -> `[-4.2,-27] s4.4`, centre `[1.0,-30] s5.0` ->
  `[1.0,-34] s4.6`. This lifted them off the f108 sky-high and f78/84 sky-low calm spots: `backdrop`
  73 -> **70 (PASS)**. Cost: S04 skyline 9.5 -> 10.7 (still under 11).
- **S05**: a narrow middle cluster (dropping the far left/right edge trees) measured WORSE (forest 0.67->0.51,
  skyline 8.0->11.2) and was REVERTED to the 16-tree union (forest 0.67, skyline ~7.9). Do not narrow it again.

Final s180 check (out/check-t15o-s180-final.log), fail set 12 = start set minus `stay` plus `forest`:
`behind extra cloth map forest skyline alike track soft spray smooth colour`.
- PASS now that were failing/passing before: **stay (0)**, **backdrop 70/359**, seen, front, trees, pines,
  ground, slope, side, boots, place, size, horizon, player 60, errors none.
- REGRESSED vs start: **forest 2/14 -> 4/14** (S03 0.69, S05 0.67, S10 0.69, S12 0.69; budget 3, floor 0.5).
- NOT passing: **skyline** 8 misses, S03 14.4 and S01 11.2 over the 11 hard cap; S04 10.7, S08 9.7, S06 8.0,
  S05 7.9, S09 7.7, S15 7.7.

The forest regression is INHERENT to de-windowing: the per-frame windows that kept S05/S12 forest clean are
exactly the switches `stay` counts. forest and stay cannot both pass with windowed decor; the placement half
(one static set per shot fitted to the forest maps) must absorb it. So do NOT re-add windows.

## What the next session does

The remaining work is PLACEMENT: one static tree/hill set per shot that fits skyline AND forest AND the calm
points together. Worst first.

1. **Skyline hard fails (must get <=11, ideally <=7)**: S03 (14.4; 7 keys 51-77, original camera YAWS so a
   static set + our fixed yaw is a compromise - target <11), S01 (11.2; 4 keys 0/9/21/31). Then S04 (10.7),
   S08 (9.7), S06 (8.0), S05, S09, S15 until at most 4 shots over 7 and none over 11.
   - Tool: `python3 scripts/t15o-fit.py Sxx --trees N --hills M --restarts R --seed S` projects static cones/
     domes through the real cameras in out/t15o-cams.json and coordinate-descends against keys.json `sky`.
     Output = decor entries (nosh:true). Treat as a STARTING GUESS only (the render's DoF/bloom/real tree shape
     is the judge; hill basin problem -> ramps not domes; hand-init helped S03 to 10.6).
   - Measure: render the shot's sky keys `node tools/film.mjs still f.. --samples 4` then
     `python3 scripts/t15o-skyline.py Sxx [frames]` (delta mine-orig per 16px col). Orig-side replica noise
     worst at f9/f77/f78/f134/f169/f170 - do not chase.
2. **Forest (get back to <=3 misses)**: S05 (0.67) and S12 (0.69) are the two new misses; S03/S10 pre-existing.
   A static set must match the forest maps (out/check.json `forest`, 18x32 40px cells) at each key. Iterate with
   `python3 scripts/forest-loop.py Sxx <frames>` (renders stills at --samples 2). S12's f426 fills the frame
   (b=245 vs a=68) - the static union of every windowed row is too dense at mid-dive; slim the top band / push
   near rows back. S05's mass slides right->mid->left in the original; a static union is too wide at the edges.
3. **Coupled gates after each placement change** (use offline replicas before a full check): forest
   (scripts/forest-loop.py), trees darkshare (scripts/t28-darkshare.py), pines (scripts/t28-pines.py),
   backdrop (calm points, margin: PASS at 70, limit 71 - tree pixels near a calm spot flip it), skyline,
   colour (no worse), seen/front/player.
4. **Finish**: full check foreground timeout 600 (`node tools/film.mjs check > out/check-t15o-sNNN.log 2>&1;
   tail -3 ...`). Required: stay <=2 (0 now), skyline <=4 misses none over 11, forest <=3 misses, trees/pines/
   seen/front/player pass, things/backdrop/colour no worse. Then tick T15o, rewrite this file, commit, done.

Sky key frames per shot: S01 0 9 21 31; S03 51 54 57 60 66 72 77; S04 78 84 90 96 102 108 114 119; S05 120
126 134; S06 135 138 144 150 156 162 169; S08 212 222 231 239; S09 240 249 258 264 272; S12 393 454; S15 488
492.

## Gate semantics (carry forward + NEW)

- stay (s179): skips F.objects AND userData.thingPart meshes. An instance counts at frame f when its world bbox
  (height >0.8) appears/disappears/moves >1 m between f-1 and f AND is seen (|x|<0.92 NDC, NDC height >0.09, in
  front) by both cameras. LIMIT 2 frames in the whole film. Currently 0 (all decor static).
- skyline (T15o): 360x640 downscale, Lab smoothed twice, sky = flood fill from row 0 (L>38, Lab dist <2.6 4px
  apart); per 4px col first sky row in top 14 else 0, walk while any of next 16 rows sky; per 16px col the SUM
  of two 4px values. keys.json `sky` = original, -1 skipped. Per col err min(25,|orig-mine|/12.8); >=8 valid
  cols; shot = mean over keys; FAIL if >4 shots over 7% or any over 11%. Replica scripts/t15o-skyline.py
  (verify/all/Sxx). **Small value = trees reach higher; 0 = crown above frame top; large = more sky.**
- backdrop (FRAGILE, PASS at 70/359, limit 71): calm() medians of 48px regions at keys.json calm points, Lab
  dist <=10. Tree pixels on a calm spot flip it.
- forest (PASS->FAIL 4/14 now): 40px cell agreement; floor 0.5, budget 3 misses. Replica scripts/forest-loop.py;
  gate SKIPS S02/S16/S17.
- trees (PASS 1/13, S01): dark share, scripts/t28-darkshare.py. pines (PASS 3/15): tone, scripts/t28-pines.py.
- spruce (PASS): notch-probe scripts/notch-probe.js before any full check after touching tree.js.
- joined/hem/neck/build/legs/feet/calm/ground/touch/slope/side/boots/steady: all passing, as in s175-s177.
- colour (FAIL, T15n2 LAST): mean <=10 AND worst <=17; s180 ~11.1/18.6. Do not make worse.
- Failing under the CURRENT tool that are OTHER tasks' (do not fix inside T15o): behind, extra, cloth, map,
  alike, track, soft, spray, smooth, colour (T15z/T29/T15t/T15n2 owners).

## Calibration / gotchas (carry forward + NEW from s180)

- NEW (s180): de-windowing a shot changes skyline AND forest AND backdrop at once. Always re-measure all three
  (replicas) after editing a shot's decor, and never re-add `f:` windows (stay will count them).
- NEW (s180): S05's union is wider than ideal but a narrow middle cluster is WORSE (forest 0.51, skyline 11.2).
  The original's S05 mass slides right->mid->left (camera pans ~460px); our camera is fixed, so any static set
  is a compromise; S05 is an affordable skyline miss.
- NEW (s180): S12's static union is too dense at mid-dive (f426 fills the frame). Slim the top band / push near
  rows back to lift forest; S12 skyline has margin (passes) so some skyline cost is affordable there.
- NEW (s180): the fitter (t15o-fit.py) needs out/t15o-cams.json (75 sky-key cameras). Regenerate via
  `node tools/film.mjs eval` if cameras move. Hill basin problem: unconstrained fitter builds ramp walls;
  hill_ok (top row >=120, width 100-800) + hand init gave 10.6% on S03.
- (s178) trees in the model are 2.0 high at s=1 (outline r(y)=0.47(1-y/2)^0.82+0.012, tree.js line 45); a decor
  tree's tip is at y=(d.y||0)+2s. Hills: top=0.7 s sy, half-width s; hill sphere centre y=-0.3 s sy.
- (s178) hill sizes for the original's domes: rows 300-380 at 40-60m depth = world top ~6-10m, sphere s 3-8 with
  sy 2-3, 200-500px wide; old decor hills (sy 0.55) are too flat.
- (s179) stills ~1s each at --samples 4 once Chrome is warm; render ALL of a shot's sky keys in one `still` call.
- (s179) to find WHAT a stay failure is, reuse the /tmp/stay-probe.js pattern (seek each frame, traverseVisible,
  diff consecutive world bboxes, print mesh id + parent chain).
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
  t15o-fit.py, forest-loop.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at start;
  start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked reference/. Page
  gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored. reference/frames named
  NNN.jpg; stills shots/still/NNNN.jpg.