# Handoff

## Current state (session 186 end)

**T15o is [~] PARTIAL. Film change this session: ONE safe edit (src/shots/s12.js), committed 5b4a15b +
the handoff commit. Full check out/check-t15o-s186.log = the s184/s185 baseline fail set EXACTLY
(11 of 65: behind, extra, cloth, map, skyline, alike, track, soft, spray, smooth, colour) - NO new fail.**

THE ONE OPEN T15o GATE IS `skyline`. It FAILS with 7 misses and S03 14.4 is over the 11 cap. To pass:
S03 mean <= 11 AND <= 4 shots over 7 (currently 7 over 7: S03 14.4 S04 10.7 S05 7.9 S06 8.0 S08 9.7
S09 7.7 S15 7.7; S01 6.6 S07 6.6 S10 4.7 S11 5.6 S12 3.6 S13 5.8 S14 4.5 pass). Both conditions must hold.

What s186 did (committed):
- **S12 mid-right row pushed back**: decor [7] p=[4,-30] s4.2 -> p=[4,-58] s4.0 and [8] p=[8,-30] s4.0 ->
  p=[8,-64] s4.0. They were placed for the f405/414 camera (z +14..+21, so -30 = 44-51 m ahead) but at the
  f426/435 camera (z -2) that is only 28 m, so the row grew into a thick fir mass over forest fir-map rows
  3-19 cols 9-17 where the original has OPEN SNOW. Result (re-rendered f393-454 --samples 4, then full
  check): S12 forest k 0.72 -> **0.75** (u 0.99 -> 1.00, v 0.57 -> 0.60; f426 k 0.57 -> 0.64, f435 0.72 ->
  0.80), S12 skyline 4.55 -> **3.6** (f393 8.1 -> 6.3, f454 1.0 -> 0.9), backdrop S12 9 -> 9 UNCHANGED,
  darkshare f450 63.7% ~ orig 64.7% (trees gate fine). No regression anywhere.
- It did NOT clear the f426 x548 y152 / f435 x656 y152 backdrop calm misses: those are covered by the NEAR
  right-cluster ([10] p=[7,-26] [12] p=[13,-22] [5] p=[9,-24] at z -22..-26, EVEN closer than the mid row),
  which serves the original's f405/414 right-side fir band (forest f405 u=1.00 comes from it). So the
  f426/f435 misses are a camera-drift conflict, NOT free budget.

## What the next session does (read this first - it is the crux)

**The skyline gate is the only open T15o gate and it is HARD. Two facts now proven:**
1. **S03 (14.4, the only shot over the 11 cap) is a camera-drift-vs-static-decor conflict.** The S03 camera
   pulls back over the shot (pos z -1.94@f51 -> +1.46@f77, look z -11.94 -> -8.53). The original's left is
   a tall tree filling the top at f51 (sky value 0) but LOW at f72/77 (value ~320, tree left the frame);
   the centre-right is short at f77 (sky ends y487 vs the original's y192 - needs a TALL centre spruce +
   domes). One static decor cannot be tall-left at f51 and short-left at f77. s184's dark-fir recipe
   (right spruce [2.0,-16.5] s3.1 sx0.72 + centre-right dome [3,-24] s6.5 sy1.8) reached only **11.8**
   (f51-66 ~9-11, f72/77 stuck 15.6/17.5) and cost backdrop 2 -> 9. So even the best known recipe is >11.
2. **The backdrop budget to afford an S03 fix CANNOT be reduced by removing trees.** Backdrop is at 70/359
   (real, cap 71, margin 1). The decor-caused misses (dark fir over white calm points) are load-bearing:
   S09's row trees give the trees-gate dark share (removing 6 drops dark 16.0 -> 6.3, gate floor 0.5 -
   see the s162 comment in src/shots/s09.js); S12's right cluster serves f405/414 fir; S06's are blue-grey
   SHADE not fir. The only lever the S09 comment names is shifting trees SIDEWAYS out of the calm pixels
   while keeping full height (unproven, f-windows are banned by `stay`).

**So the budget-reduction path (old handoff step 1) is a dead end. The realistic paths, in order:**
- **(A) Beat 11.8 on S03 with a cheaper / better-placed recipe.** The gate message localises it: at f77
  "x 208 to 448 the sky ends at y 487 instead of 192" = the CENTRE-RIGHT needs taller content (a tall
  bauble-spruce + the white dome hills the original shows at f54-77 centre/right - read reference/shots/
  S03.jpg). Try WHITE HILLS for the domes (they HOLD white calm points, unlike dark fir) and ONE tall
  centre spruce sized for f72/77, then re-measure S03 skyline (t15o-skyline.py S03) + backdrop (t15o-
  backdrop.py S03) + forest. If S03 lands <=11 you STILL need 3 of S05/S09/S15 <=7 for the count.
- **(B) The count shots are the easier half and do NOT need S03 fixed to improve** (but the gate stays
  FAIL while S03 >11). S15 7.7 (f492 8.9 is the whole miss: x160-416 sky ends y310 vs y470 = my content
  too TALL there, shorten/lower it), S09 7.7 (f272 11.7: x272-720 sky ends y193 vs y14 = the right half
  needs a dense top-reaching row, but that spends backdrop on an existing dark-fir-on-white miss), S05 7.9
  (f126 10.0: x256-432 sky ends y312 vs y159 = too tall). Each is ~0.7 over; a small placement each flips
  it. Do these with t15o-delta.py per shot (render -> delta -> edit -> render, ~30 s/iter).
- **(C) If S03 truly cannot reach <=11, the skyline gate cannot pass and T15o stays [~] forever** - flag it
  to the user rather than burning more sessions on decor that cannot win. Do NOT loosen the gate.

Per-frame skyline err (t15o-skyline.py <SHOT>): S03 f51 10.1 f54 12.9 f57 14.0 f60 14.9 f66 14.9 f72 16.2
f77 17.6 (the drift; f72/77 are the wall). Use `node tools/film.mjs compare S03` / `still f51 f77` to look.

## Gate semantics (carry forward)

- skyline (T15o, the open gate): image downscaled 360x640, Lab smoothed twice, sky = flood fill from row 0
  through smooth bright pixels; per 4px col the first sky row in the top 14 (else 0 = content fills the top
  = TALLEST), then skip through the sky; per 16px col the SUM of two 4px values -> 45 cols. keys.json `sky`
  = original, -1 skipped. Per col err min(25,|orig-mine|/12.8); >=8 valid cols; shot = mean over its keys;
  FAIL if >4 shots over 7% OR any over 11%. VALUE 0 = content fills top (tall); LARGER = content shorter.
  Delta (t15o-delta.py): +N = my sky ends N px lower (my content SHORTER); -N = my content reaches HIGHER.
  Replica scripts/t15o-skyline.py (S12 measured only at f393/f454).
- backdrop (real check = 70/359 PASS, cap 71, REAL margin = 1; replica reads 71, trust the CHECK): calm()
  medians of 48px regions at keys.json calm points, Lab dist <=10. Replica scripts/t15o-backdrop.py gives
  the per-shot table + per-frame worst miss with mine/orig RGB. Tree pixels on a calm spot flip it; white
  domes/snow hold it.
- forest (PASS 3/14): 40px-cell fir agreement, k=2uv/(u+v); floor 0.5, budget 3 misses; misses S03 0.69
  S05 0.67 S10 0.69. Replica scripts/forest-loop.py (renders `still --samples 2`); gate SKIPS S02/S16/S17.
  u=recall (orig fir matched), v=precision (my fir matched); EXTRA fir (v low) is removed by pushing trees
  back, which RAISES k.
- trees (PASS 13/13): dark share, scripts/t28-darkshare.py (frames [0,15,51,78,96,135,212,222,272,384,450,
  477]; S12's is 450). pines (PASS 3/15): tone, scripts/t28-pines.py - replica UNFAITHFUL for S12.
- stay (s179): skips F.objects AND userData.thingPart meshes. LIMIT 2 frames. Currently 0. Do NOT re-add
  `f:` windows (they flicker -> stay fails; the windows that kept forest clean are what stay counts).
- spruce (PASS): notch-probe scripts/notch-probe.js before any full check after touching tree.js.
- joined/hem/neck/build/legs/feet/calm/ground/touch/slope/side/boots/steady/seen/front/player/things/
  shape/chest/there/touch/snow/sharp: all passing. colour (FAIL, T15n2 LAST): mean <=10 AND worst <=17.
- Failing under the CURRENT tool that are OTHER tasks' (do NOT fix inside T15o): behind, extra, track
  (T15z), cloth, map (T29/T15t), alike (T15t), soft, spray, smooth (T29), colour (T15n2/T15z).

## Calibration / gotchas (carry forward + NEW from s186)

- NEW (s186): the S12 mid-row push-back (z-30 -> -58/-64) is committed and check-verified (no regression).
  Do NOT re-try it. The f426/f435 top-right calm misses are the NEAR right-cluster and are a camera-drift
  conflict (the cluster serves f405/414), NOT free backdrop budget.
- NEW (s186): PROVEN the backdrop cannot be reduced by removing decor trees (they are load-bearing for the
  trees-gate dark share / other frames' fir). The old "reduce backdrop <71 to afford S03" plan is a dead
  end. See "What the next session does" paths A/B/C.
- NEW (s186): skyline value 0 = content fills the top (TALLEST); larger = shorter. Read the gate code at
  tools/film.mjs line ~199 (window.skyline) if the sign confuses you.
- (s185) the S03 stills were once stale (s184 experiment) and made the backdrop replica read 75. ALWAYS
  re-render a shot's stills after reverting an experiment before trusting the replica.
- (s185) out/t15o-s12-data.json is STALE (has the tree s182 removed). Prefer scripts/t15o-attr.py (reads
  decor from the shot file) for attribution; it is ROUGH (cam-proj2), a candidate generator not an oracle.
- (s185) cam-proj2 projection is ROUGH; place by render + delta only.
- (s184) S03 right/centre/left calm points conflict across frames (sky f51, white f54-66/f72/77); a static
  decor always flips one. Do NOT re-try right-spruce or centre-dome on S03 without first checking the
  backdrop cost (s184: it cost 2->9). The flips land on snow-far x632/680/572 (S03) - check those.
- (s184) scripts/t15o-backdrop.py <SHOT> prints the per-frame worst miss with mine/orig RGB - use it to
  tell decor-caused (dark fir over white) from inherent (lighting/shade) misses before removing decor.
- (s183) scripts/t15o-delta.py = the placement loop: per sky key prints mean err and the 45-column
  mine-orig delta plus both lines. Render -> delta -> edit -> render. ~30 s per iteration.
- (s183) t15o-cams.json / t15o-fit.py projections unreliable vs the render. scripts/cam-proj2.py parses
  the shot file's cam tracks (Hermite) and is usable for ROUGH boxes but verify against a render.
- (s183) stills: `node tools/film.mjs still f0 f9 ... --samples 4` renders ~1 s/frame once Chrome is warm
  (s186 saw ~13 s/frame on a cold start); render ALL of a shot's sky/calm keys in one call. Deterministic.
- (s182) removing a pure-extra tree is cleaner than pushing it back for forest.
- (s181) the fitter's cone projection OVERestimates the render; right-side "sky low" calm points are white
  HILLS in the original - put hills there, not trees.
- (s178) trees are 2.0 high at s=1 (outline r(y)=0.47(1-y/2)^0.82+0.012, tree.js line 45); a decor tree's
  tip is at y=(d.y||0)+2s. Hills: top=0.7 s sy, half-width s; hill sphere centre y=-0.3 s sy (main.js:
  sy default 0.55, scale (s, s*sy, s*0.8)). Hill sizes for the original's domes: rows 300-380 at 40-60m
  depth = world top ~6-10m, sphere s 3-8 with sy 2-3, 200-500px wide.
- (s179) stills ~1s each at --samples 4 once Chrome is warm.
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
  t15o-skyline.py / t15o-fit.py, forest-loop.py, t15o-backdrop.py, t15o-proj-s12.py, t15o-delta.py,
  t15o-attr.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at start;
  start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground timeout 600
  (`node tools/film.mjs check > out/check.log 2>&1; tail -1 out/check.log`).
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked reference/.
  Page gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored. reference/frames
  named NNN.jpg; stills shots/still/NNNN.jpg.