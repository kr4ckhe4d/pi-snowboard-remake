# Handoff

## Current state (session 185 end)

**T15o is [~] PARTIAL. Film is at the clean baseline (src == commit 275f8b1 == ef42950, NO film
change this session; working tree clean apart from the new tool script).**

FOREST done (s182). S01 skyline PASSES (6.6). SKYLINE gate still FAILS with 7 misses; **S03 14.4 is
the one over the 11 cap and is MANDATORY to bring <=11** (the gate fails on any shot >11 regardless
of the miss count). S04 10.8 must stay <=11. The rest (S05 7.9 S06 8.1 S08 9.8 S09 7.8 S15 7.8)
need 3 of them <=7 for the count (<=4 shots over 7 total, none over 11).

What s185 did (measurement-harness repair + forensics, no film change):
- **The S03 stills on disk were STALE** (rendered during the s184 right-spruce experiment at
  13:43-13:47 and never re-rendered after the revert), so the offline backdrop replica read 75
  instead of 71. Re-rendered f51 f54 f57 f60 f66 f72 f77 (`node tools/film.mjs still ... --samples 4`);
  replica is back to **71 of 359 (S03 back to 2 miss)**, matching the real check's 70 (margin 1).
- NEW `scripts/t15o-attr.py`: for a shot's calm frames it lists the backdrop MISS points (Lab d>10,
  gate-verbatim) and projects every decor tree/hill through the shot's rendered camera (cam-proj2
  model, Hermite on the shot file's pos/look tracks) to report which decor covers each miss. Rough
  (handoff says place by render+delta only) but a good starting candidate list. `python3 scripts/t15o-attr.py S12 426 435`.
- Cropped the five S12 decor-caused miss regions (orig left / mine right) to shots/compare/
  `t15o-s12-f{399,405,426,435,450}-crop.png` and LOOKED at f426: **the original top-right
  (calm x548 y152) is OPEN SNOW with only a thin fir+bauble band at the very top edge; my render has
  a too-close/too-big dense tree canopy filling the whole region** (white pillows + dark fir from top
  to bottom). The candidate is the mid-right row `[8] p=[4,-30] s=4.2` (too close at the dive; projects
  x420-641 y-76-479 at f426) and/or the far top-right dark pair `[19] p=[3.5,-70] s6.0` /
  `[20] p=[6.5,-80] s6.5 look=dark`. The fix is to push the mid-right row BACK / shrink it so only
  crowns read at the top edge, leaving open snow below, as the original. The same too-close mass likely
  causes f435 x656 y152.
- The S12 decor array in src/shots/s12.js is dense and heavily commented; `out/t15o-s12-data.json`
  is STALE (still contains the [3.5,-16] tree s182 removed) - do NOT trust t15o-proj-s12.py's data;
  read decor from the shot file (t15o-attr.py does).

## What the next session does (T15o's last gate)

Order (unchanged from s184, now with a repaired harness and a concrete S12 lead):
1. **Reduce the total backdrop below 71** by fixing the decor-caused misses (dark fir over white calm
   points), one shot at a time, measuring forest-loop + t28-darkshare + skyline + backdrop after each.
   Per-point list (x,y in 720x1280; mine=RGB): S12 f399 (116,240)=(75,78,68) f405 (188,176)=(121,118,116)
   f426 (548,152)=(57,63,53) f435 (656,152)=(65,70,59) f450 (248,228)=(42,49,42);
   S09 f249 (308,316)=(70,71,55) f258 (584,464)=(119,116,113) f264 (284,264)=(120,121,121)
   f272 (440,476)=(61,63,49); S06 f138 (56,640)=(118,128,147) f150 (632,560)=(148,153,172)
   f169 (236,852)=(122,135,155). (S10's 16 misses are mostly sky-COLOUR, not decor - leave to T15n2.)
   Start with S12's top-right (f426/f435): push the mid-right row [8] back / shrink it (see lead above),
   re-render S12 keys 393 399 405 414 426 435 444 450 454, run t15o-backdrop.py S12 + forest-loop.py S12
   + t28-darkshare.py (S12's trees frame is 450) + t15o-skyline.py S12 (measured only at f393/f454).
2. With budget in hand, bring **S03 from 14.4 to <=11**. s184 numbers: right spruce [2.0,-16.5] s3.1
   sx0.72 + centre-right dome [3,-24] s6.5 sy1.8 helped f51-66 to ~9-11 but f72/77 stayed 15.6/17.5
   (mean 11.8) and backdrop S03 2->9. S03 is a camera-drift-vs-static-decor conflict (right calm points
   sky@f51 vs white@f72/77; centre sky-low white@f54-66; left tall@f51 vs low@f72/77) - decor alone
   cannot fix it; the budget from step 1 is what makes the added decor affordable. Consider white HILLS
   (they HOLD white calm points, unlike dark fir) for the centre-right dome.
3. Bring 2-3 of S05/S09/S15 to <=7 for the count. Per-frame: S15's whole miss is f492 (8.9): positive
   cols 0-9 (missing left content) + negative cols 10-27 (too tall). S09's is f272 (11.7): missing a
   dense top-reaching row (but S09 f272 x440 y476 is ALREADY a dark-fir-on-white backdrop miss - adding
   trees there spends backdrop). S05's is f120/f126.
4. Full check (`node tools/film.mjs check > out/check.log 2>&1; tail -1 out/check.log`, timeout 600).

## Gate semantics (carry forward)

- skyline (T15o, 7 misses): 360x640 downscale, Lab smoothed twice, sky = flood fill from row 0; per 4px
  col first sky row in top 14 else 0; per 16px col the SUM of two 4px values. keys.json `sky` = original,
  -1 skipped. Per col err min(25,|orig-mine|/12.8); >=8 valid cols; shot = mean over keys; FAIL if >4
  shots over 7% or any over 11%. Replica scripts/t15o-skyline.py (S12 measured only at f393/f454).
  Small value = trees reach higher; 0 = crown above top. Delta convention (t15o-delta.py): +N = my sky
  ends N px lower (my content SHORTER); -N = my content reaches HIGHER.
- backdrop (real check = 70/359 PASS, cap 71, REAL margin = 1; replica reads 71, trust the CHECK for the
  margin): calm() medians of 48px regions at keys.json calm points, Lab dist <=10. Replica
  scripts/t15o-backdrop.py gives the per-shot table + per-frame worst miss with mine/orig RGB (use it to
  tell decor-caused dark-fir-over-white from inherent lighting misses). Tree pixels on a calm spot flip
  it; white domes/snow hold it.
- forest (PASS 3/14): 40px-cell fir agreement; floor 0.5, budget 3 misses. Replica scripts/forest-loop.py
  (renders `still --samples 2`); gate SKIPS S02/S16/S17. Misses S03 0.69 S05 0.67 S10 0.69.
- trees (PASS 1/13, S01): dark share, scripts/t28-darkshare.py (frames [0,15,51,78,96,135,212,222,272,384,
  450,477]; S12's is 450). pines (PASS 3/15): tone, scripts/t28-pines.py - replica UNFAITHFUL for S12.
- stay (s179): skips F.objects AND userData.thingPart meshes. LIMIT 2 frames. Currently 0. Do NOT re-add
  `f:` windows.
- spruce (PASS): notch-probe scripts/notch-probe.js before any full check after touching tree.js.
- joined/hem/neck/build/legs/feet/calm/ground/touch/slope/side/boots/steady/seen/front/player: all passing.
  colour (FAIL, T15n2 LAST): mean <=10 AND worst <=17; s182 11.1/18.6 - do not worsen.
- Failing under the CURRENT tool that are OTHER tasks' (do not fix inside T15o): behind, extra, track
  (T15z), cloth, map (T29/T15t), alike (T15t), soft, spray, smooth (T29), colour (T15n2/T15z).

## Calibration / gotchas (carry forward + NEW from s185)

- NEW (s185): the S03 stills were stale (s184 experiment) and made the backdrop replica read 75. ALWAYS
  re-render a shot's stills after reverting an experiment before trusting the replica. S12 lead: the
  top-right misses are a too-close mid-right row [8] p=[4,-30] (and/or far dark [19]/[20]); the original
  has open snow + a thin top-edge band there - push back / shrink so only crowns read.
- NEW (s185): out/t15o-s12-data.json is STALE (has the tree s182 removed). t15o-proj-s12.py reads it;
  t15o-attr.py reads decor from the shot file (current). Prefer t15o-attr.py for attribution.
- NEW (s185): cam-proj2 projection is ROUGH (handoff: place by render+delta only). It is a candidate
  generator, not an oracle; confirm each fix by re-render.
- (s184) S03 right/centre/left calm points conflict across frames (sky f51, white f54-66/f72/77); a
  static decor always flips one. Do NOT re-try right-spruce or centre-dome on S03 without first reducing
  the total backdrop below 71. The flips land on snow-far x632/680/572 (S03) - check those.
- (s184) scripts/t15o-backdrop.py <SHOT> prints the per-frame worst miss with mine/orig RGB - use it to
  tell decor-caused (dark fir over white) from inherent (lighting) misses before removing decor.
- (s183) scripts/t15o-delta.py = the placement loop: per sky key prints mean err and the 45-column
  mine-orig delta plus both lines. Render -> delta -> edit -> render. ~30 s per iteration.
- (s183) t15o-cams.json / t15o-fit.py projections unreliable vs the render (matrixWorld != view; convention
  unrecoverable). scripts/cam-proj2.py parses the shot file's cam tracks (Hermite, same as renderer) and is
  usable for ROUGH boxes but verify against a render before trusting. Place by render + delta only.
- (s183) stills: `node tools/film.mjs still f0 f9 ... --samples 4` renders ~1 s/frame once Chrome is warm;
  render ALL of a shot's sky/calm keys in one call. Renders are deterministic.
- (s182) scripts/t15o-proj-s12.py attributes fir-map extra cells to decor cones (S12 only, STALE data).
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
  t15o-skyline.py / t15o-fit.py, forest-loop.py, t15o-backdrop.py, t15o-proj-s12.py, t15o-delta.py,
  t15o-attr.py (NEW s185).
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at start;
  start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked reference/.
  Page gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored. reference/frames named
  NNN.jpg; stills shots/still/NNNN.jpg.