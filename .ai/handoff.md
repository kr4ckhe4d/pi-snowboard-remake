# Handoff

## Current state (session 182 end)

**T15o is [~] PARTIAL. The FOREST half is FIXED and committed; the SKYLINE half is the only open T15o gate.**
Commits: s182 (forest fix in src/shots/s12.js + NEW scripts/t15o-proj-s12.py + decisions/handoff/tasks).

What s182 did (one film change: `forest` FAIL(4)->PASS):
- **Removed ONE S12 decor tree** `{ t:"tree", p:[3.5,-16], s:3.2, nosh:true }` from src/shots/s12.js. It was the
  single biggest source of fir-map EXTRA cells (the f426-435 close-right mass). S12 forest k 0.69 -> **0.72**
  (limit 0.7), u held 0.99. Full check out/check-t15o-s182-forest.log: **forest PASS 3/14** (S03 0.69 S05 0.67
  S10 0.69 — S12 flipped out), backdrop 70/359 unchanged (S12 9->9), skyline S12 5.05->4.55, trees/pines/stay/
  seen/front/player all pass, colour 11.1/18.6 unchanged (pre-existing), **fail set 12->11 (only `forest`
  removed, no new fails)**.
- **NEW scripts/t15o-proj-s12.py**: the method that found it. Projects every S12 decor cone (tree.js outline,
  tip y=dy+2s) through each forest frame's solved camera (reads out/t15o-s12-data.json, dumped from s12.js by a
  node import — regenerate with the one-liner in the script's header comment if s12.js cameras/decor move),
  recomputes the `more` (extra) cells from shots/still + the check.json original map, and attributes each extra
  cell to the trees covering it. Run `python3 scripts/t15o-proj-s12.py` for the per-tree more/fir/ratio table.
  A tree is worth removing for forest when its more/fir ratio > 0.47 (= 1 - v).

## The forest fix, so it is not re-litigated

- The whole S12 fir-map problem is that my fir extends too LOW/CENTER while the ORIGINAL has fir only at the TOP
  edge (a thin band; the slope below is open snow). The mid-depth trees (z -16..-46) read as a mid-frame mass at
  the diving cameras (426-454) even where some of them match the original's top-right band at 405/414. Static
  decor + diving camera = the same trees cannot both match 405/414 and clear 426-454; removal of the biggest
  PURE-extra contributor was the minimal lever. Do NOT try to push the right trees back to "fix" other frames —
  it trades one frame's extras for another's (s181 + s182 both confirm).
- forest is now PASS at exactly 3 misses (the budget, `<=` inclusive). S03 0.69 / S05 0.67 / S10 0.69 are the
  three misses; all >= forestLow 0.5. If you fix another forest shot you only add margin — not required.
- S05 forest is the HARD one (the original's camera moves around him so the trees slide 460 px f120->f134 while
  he stays; static decor cannot; the s180 narrow-cluster trim measured WORSE and was reverted). S03 needs both u
  and v (u=0.66: the original's top-left fir is missing in mine). S10's jump frames 348-360 have b=0 (no fir at
  all in mine where the original has a dense row) — the s178+ stills for S10 are STALE; re-render before trusting
  any S10 forest number.

## What the next session does (SKYLINE — the only open T15o gate)

Goal: `skyline` PASS = <=4 shots over 7% AND none over 11%. Currently FAIL 8: **S01 11.2, S03 14.4 (both over
the 11 cap — automatic fail until they are <=11)**, S04 10.7, S05 7.9, S06 8.0, S08 9.7, S09 7.7, S15 7.7.
So you must bring S01+S03 under 11 AND cut the miss count to <=4 (fix S01, S03 and 2 of the six just-over-7).
- The s181 finding stands: S01/S03 have a GENUINE skyline-vs-backdrop conflict (their right-side "sky low" calm
  points sit where the ORIGINAL has white HILLS; dark trees there flip backdrop while the skyline wants height).
  PREFER white HILLS (`{t:"hill"}`) over trees where the original's calm points are hills. Measure backdrop
  (scripts/t15o-backdrop.py) after EVERY placement change — it is the fragile gate (PASS 70/359, limit 71).
- The fitter (scripts/t15o-fit.py, constrained s181) OVERestimates the render (spiky real trees): treat its % as
  a STARTING GUESS only; always render the sky keys and measure with scripts/t15o-skyline.py. It needs
  out/t15o-cams.json (75 sky-key cameras; regenerate with `node tools/film.mjs eval` if cameras move).
- Coupled gates after each placement change: skyline (t15o-skyline.py), forest (forest-loop.py), backdrop
  (t15o-backdrop.py, margin PASS 70 limit 71), trees darkshare (t28-darkshare.py), pines (t28-pines.py),
  colour no worse, seen/front/player. Then the full check (foreground, timeout 600).
- Sky key frames per shot: S01 0 9 21 31; S03 51 54 57 60 66 72 77; S04 78 84 90 96 102 108 114 119; S05 120
  126 134; S06 135 138 144 150 156 162 169; S08 212 222 231 239; S09 240 249 258 264 272; S12 393 454; S15 488
  492. Forest frames S12: 393 399 405 414 426 435 444 450 454 (S12's calm frames are the same 9).
- If skyline proves as stubborn as s178-s181 suggest, do NOT leave a half-finished decor swap: revert to the
  last committed state and hand off with the diagnosis. A committed forest PASS is worth more than a broken
  skyline attempt.

## Gate semantics (carry forward)

- stay (s179): skips F.objects AND userData.thingPart meshes. LIMIT 2 frames. Currently 0 (all decor static).
  Do NOT re-add `f:` windows (stay counts them).
- forest (PASS 3/14 as of s182): 40px-cell fir agreement; floor 0.5, budget 3 misses. Replica
  scripts/forest-loop.py (renders `still --samples 2`); gate SKIPS S02/S16/S17. u = recall, v = precision,
  k = 2uv/(u+v) >= 0.7. **The check-log "X at f1 f2 ..." lists ALL missed frames of a point, "in fN" is just the
  median-distance representative — do not misread it as one miss.**
- backdrop (FRAGILE, PASS 70/359, limit 71): calm() medians of 48px regions at keys.json calm points, Lab dist
  <=10. Replica scripts/t15o-backdrop.py (VERIFIED faithful s182). Tree pixels on a calm spot flip it.
- skyline (T15o, FAIL 8): 360x640 downscale, Lab smoothed twice, sky = flood fill from row 0; per 4px col first
  sky row in top 14 else 0; per 16px col the SUM of two 4px values. keys.json `sky` = original, -1 skipped.
  Per col err min(25,|orig-mine|/12.8); >=8 valid cols; shot = mean over keys; FAIL if >4 shots over 7% or any
  over 11%. Replica scripts/t15o-skyline.py. **Small value = trees reach higher; 0 = crown above frame top.**
- trees (PASS 1/13, S01): dark share, scripts/t28-darkshare.py. pines (PASS 3/15: S01 S02 S08): tone,
  scripts/t28-pines.py — NOTE the pines replica is UNFAITHFUL for S12 (says BAD at baseline too); trust the gate.
- spruce (PASS): notch-probe scripts/notch-probe.js before any full check after touching tree.js.
- joined/hem/neck/build/legs/feet/calm/ground/touch/slope/side/boots/steady/seen/front/player: all passing.
- colour (FAIL, T15n2 LAST): mean <=10 AND worst <=17; s182 11.1/18.6. Do not make worse.
- Failing under the CURRENT tool that are OTHER tasks' (do not fix inside T15o): behind, extra, track (T15z),
  cloth, map (T29/T15t), alike (T15t), soft, spray, smooth (T29), colour (T15n2/T15z).

## Calibration / gotchas (carry forward + NEW from s182)

- NEW (s182): scripts/t15o-proj-s12.py attributes fir-map extra cells to decor cones — the fastest way to find
  which tree to remove/move for a forest shot. Regenerate out/t15o-s12-data.json after editing s12.js cameras/
  decor (node one-liner in the script header).
- NEW (s182): removing a pure-extra tree is cleaner than pushing it back for forest (push-back trades frames).
  Check the coupled gates with the replicas (backdrop/skyline/trees/pines) BEFORE the full check; a S12-only
  decor change cannot affect other shots (decor is per-shot).
- NEW (s182): `still` renders ~0.8 s/frame at --samples 2 (Chrome warm); 9 frames ~7.5 s. Renders are
  deterministic (same code -> same bytes).
- (s181) the fitter's cone projection OVERestimates the render; right-side "sky low" calm points are white HILLS
  in the original - put hills there, not trees.
- (s178) trees are 2.0 high at s=1 (outline r(y)=0.47(1-y/2)^0.82+0.012, tree.js line 45); a decor tree's tip is
  at y=(d.y||0)+2s. Hills: top=0.7 s sy, half-width s; hill sphere centre y=-0.3 s sy. Hill sizes for the
  original's domes: rows 300-380 at 40-60m depth = world top ~6-10m, sphere s 3-8 with sy 2-3, 200-500px wide.
- (s179) stills ~1s each at --samples 4 once Chrome is warm; render ALL of a shot's sky keys in one `still` call.
- (s176) treeGeometry's rng stream is global: value-only edits keep it intact; a loop with rng draws reshuffles.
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
  t15o-fit.py, forest-loop.py, t15o-backdrop.py, t15o-proj-s12.py (new).
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at start;
  start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked reference/. Page
  gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored. reference/frames named
  NNN.jpg; stills shots/still/NNNN.jpg.