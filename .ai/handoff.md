# Handoff

## Current state (session 184 end)

**T15o is [~] PARTIAL. Film is at the clean s183 baseline (src == commit 275f8b1, working tree clean).**
FOREST done (s182). S01 skyline PASSES (6.6). SKYLINE: 7 shots miss; **S03 14.4 is the one over the 11 cap
and is MANDATORY to bring <=11** (gate fails on any shot >11 regardless of the miss count). S04 10.8 must
stay <=11. The rest (S05 7.9 S06 8.1 S08 9.8 S09 7.8 S15 7.8) need 3 of them <=7 for the count.

What s184 did (S03 forensics ONLY, no film change, both experiments reverted):
- Tried (a) right spruce [2.0,-16.5] s3.1 sx0.72 + centre-right dome [3,-24] s6.5 sy1.8 + moved side trees:
  skyline f51-66 improved to ~9-11 but f72/f77 stayed 15.6/17.5 (mean 11.8) and **backdrop S03 2 -> 9**.
  (b) right spruce ONLY: mean 11.6, **backdrop 2 -> 6**. Both REVERTED.
- **S03 is a camera-drift-vs-static-decor conflict that decor alone cannot fix** (details + per-point list
  in decisions.md s184): the right calm points are sky-blue at f51 but WHITE at f72/f77 and the centre
  "sky low" are white (near-horizon snow) at f54-66; the left needs a tall wall at f51 but is LOW at
  f72/77 (tree left the frame). One static object cannot be sky/white/tall/low in the same screen region
  across the drifting camera, so every placement flips a calm point.
- **The backdrop real check is 70/359 (margin 1; replica reads 71).** A decor change adding more than ~1 miss
  = backdrop FAIL. So S03 cannot be improved by adding decor until the TOTAL is reduced by fixing the
  decor-caused misses below (each fixed miss = +1 budget).
- **The budget-reduction path (the real work order):** the high-miss shots' misses ARE decor-caused (dark fir
  over white calm points): S09 f249 (308,316)=(70,71,55), f272 (440,476)=(61,63,49); S12 f399 (116,240),
  f426 (548,152), f435 (656,152), f450 (248,228)=(42,49,42); S06 f138 (56,640), f150, f169; S10 sky-low/
  snow points. Removing/nudging those mispositioned dark decor gains budget (each also moves forest/
  trees/pines/skyline - measure all of them). THEN spend the budget on S03.

## What the next session does (T15o's last gate)

Order: (1) reduce total backdrop below 71 by fixing the decor-caused misses listed above (one shot at a
time, measure forest-loop + t28-darkshare + skyline + backdrop after each); (2) with budget in hand, bring
S03 from 14.4 to <=11 (right spruce + dome, placed using the gained budget; see the s184 numbers for what
helps f51-66); (3) bring 2-3 of S05/S09/S15 to <=7 for the count; (4) full check.
Cheap-win per-frame data (mine-orig deltas) are in scripts/t15o-delta.py output; the calm-point colours are
sampled in decisions s184. S15's miss is entirely f492 (8.9): positive cols 0-9 (missing left content) +
negative cols 10-27 (too tall). S09's is f272 (11.7): missing a dense top-reaching row. S05's is f120/f126.
S01 margin idea (optional, 6.6<7): f21/f31 cols 38-44 right slivers read too low; f21/f31 cols 21-29 lobe
shoulder too high. Do not break f0/f9 doing it.

## Gate semantics (carry forward)

- stay (s179): skips F.objects AND userData.thingPart meshes. LIMIT 2 frames. Currently 0. Do NOT re-add
  `f:` windows (stay counts them).
- forest (PASS 3/14 as of s182): 40px-cell fir agreement; floor 0.5, budget 3 misses. Replica
  scripts/forest-loop.py (renders `still --samples 2`); gate SKIPS S02/S16/S17. Misses S03 0.69 S05 0.67
  S10 0.69. The check-log "X at f1 f2 ..." lists ALL missed frames of a point.
- backdrop (real check = 70/359 PASS, log out/check-t15o-s184-base.log; cap 71 so REAL margin = 1. The
  replica scripts/t15o-backdrop.py on --samples-4 stills reads 71, ONE high - trust the CHECK, not the
  replica, for the margin): calm() medians of 48px regions at keys.json calm points, Lab dist <=10.
  Replica gives the per-shot table. Tree pixels on a calm spot flip it; white domes/snow hold it.
- skyline (T15o, 7 misses): 360x640 downscale, Lab smoothed twice, sky = flood fill from row 0; per 4px col
  first sky row in top 14 else 0; per 16px col the SUM of two 4px values. keys.json `sky` = original, -1
  skipped. Per col err min(25,|orig-mine|/12.8); >=8 valid cols; shot = mean over keys; FAIL if >4 shots over
  7% or any over 11%. Replica scripts/t15o-skyline.py. Small value = trees reach higher; 0 = crown above top.
- trees (PASS 1/13, S01): dark share, scripts/t28-darkshare.py. pines (PASS 3/15: S01 S02 S08): tone,
  scripts/t28-pines.py - the pines replica is UNFAITHFUL for S12; trust the gate.
- spruce (PASS): notch-probe scripts/notch-probe.js before any full check after touching tree.js.
- joined/hem/neck/build/legs/feet/calm/ground/touch/slope/side/boots/steady/seen/front/player: all passing.
  colour (FAIL, T15n2 LAST): mean <=10 AND worst <=17; s182 11.1/18.6 - do not worsen.
- Failing under the CURRENT tool that are OTHER tasks' (do not fix inside T15o): behind, extra, track (T15z),
  cloth, map (T29/T15t), alike (T15t), soft, spray, smooth (T29), colour (T15n2/T15z).

## Calibration / gotchas (carry forward + NEW from s184)

- NEW (s184): S03 right/centre/left calm points conflict across frames (sky f51, white f54-66/f72/77); a
  static decor always flips one. Do NOT re-try right-spruce or centre-dome on S03 without first reducing the
  total backdrop below 71. The flips land on snow-far x632/680/572 (S03) - check those.
- NEW (s184): scripts/t15o-backdrop.py <SHOT> prints the per-frame worst miss with mine/orig RGB - use it to
  tell decor-caused (dark fir over white) from inherent (lighting) misses before removing decor.
- NEW (s183): scripts/t15o-delta.py = the placement loop: per sky key prints mean err and the 45-column
  mine-orig delta plus both lines. Render -> delta -> edit -> render. ~30 s per iteration.
- (s183) t15o-cams.json / t15o-fit.py projections unreliable vs the render (matrixWorld != view; convention
  unrecoverable). scripts/cam-proj2.py parses the shot file's cam tracks and may be usable for rough boxes
  but verify against a render before trusting. Place by render + delta only.
- (s183) stills: `node tools/film.mjs still f0 f9 ... --samples 4` renders ~1 s/frame once Chrome is warm;
  render ALL of a shot's sky keys in one call. Renders are deterministic.
- (s182) scripts/t15o-proj-s12.py attributes fir-map extra cells to decor cones (S12 only).
- (s182) removing a pure-extra tree is cleaner than pushing it back for forest.
- (s181) the fitter's cone projection OVERestimates the render; right-side "sky low" calm points are white
  HILLS in the original - put hills there, not trees.
- (s178) trees are 2.0 high at s=1 (outline r(y)=0.47(1-y/2)^0.82+0.012, tree.js line 45); a decor tree's
  tip is at y=(d.y||0)+2s. Hills: top=0.7 s sy, half-width s; hill sphere centre y=-0.3 s sy (main.js:
  sy default 0.55, scale (s, s*sy, s*0.8)). Hill sizes for the original's domes: rows 300-380 at 40-60m
  depth = world top ~6-10m, sphere s 3-8 with sy 2-3, 200-500px wide.
- (s179) stills ~1s each at --samples 4 once Chrome is warm; render ALL of a shot's sky keys in one `still`.
- (s176) treeGeometry's rng stream is global: value-only edits keep it intact.
- (s174) s10.js `focusDist`+`focus` pin: ANY head-position change re-blurs every shot without a pin.
- (s169) the map's light is a package; decor `nosh:true` = castShadow OFF only; applyLight accepts track
  functions; mod.snowTint tints the ground; mod.bloom is [uB1,uB2].
- (s168) furrow windows f522-540 read tree-shadow contrast; S16/S17 lens 0.005; mod.blur separate.
  (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } (camera = WORLD matrix, not view).
- (s160) sky gradient smoothstep(0.0,uReach,d.y); default hor #c9c2c1. Sky dome = unlit ShaderMaterial.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6deg,197..202}; S08 232/234 ground
  misses baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler order YXZ.
  Crouch channel does NOT reach body transform. Grazing cameras: vertical world motion ~240px/m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46 (S15 settled at #386084).
- (s162) offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js,
  t15o-skyline.py / t15o-fit.py, forest-loop.py, t15o-backdrop.py, t15o-proj-s12.py, t15o-delta.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at start;
  start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked reference/.
  Page gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored. reference/frames named
  NNN.jpg; stills shots/still/NNNN.jpg.