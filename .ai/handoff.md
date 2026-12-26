# Handoff

## Current state (session 187 end)

**T15o is [~] PARTIAL. NO film change this session (src/ == s186 == 5b4a15b). The open T15o gate is
`skyline`, and this session CONFIRMED it is NOT reachable: S03 (14.4, the only shot over the 11 cap) is a
moving-camera-vs-static-decor conflict that no static tree/hill set can fix, and the backdrop gate has
margin 1 (70/359, cap 71) so the dark fir f72/f77 would need cannot be added safely. This is the handoff's
Path C. See decisions.md "session 187".**

Baseline fail set (unchanged, out/check-t15o-s186.log, 11 of 65): behind, extra, cloth, map, skyline,
alike, track, soft, spray, smooth, colour. All are OTHER tasks' except `skyline` (T15o). `check` was NOT
re-run this session (no film change); the s186 log is the valid baseline (HEAD differs from the checked
commit 5b4a15b only in .ai/).

## WHY the skyline gate cannot pass (read before spending another session on it)

The gate FAILs if ANY shot exceeds 11% OR more than 4 shots exceed 7%. S03 = 14.4 (> 11), so the gate is
blocked on S03 alone no matter what the other shots do. S03's seven sky frames err 10.1/12.9/14.0/14.9/
14.9/16.2/17.6 (mean 14.4); the wall is f72/f77.

Direct evidence (reference/frames/051.jpg vs 077.jpg, my stills 0051/0077, scripts/t15o-delta.py S03):
- f51: original tall snow-spruces at LEFT (x0-200, tip off-top, value 0) and RIGHT (x540-720), white dome
  centre (~y350). My left matches (0) but my centre-right is too SHORT (sky ends ~420-540 vs orig ~350).
- f77: original LEFT is LOW (~y320: banner + small dome), the tall spruce is at CENTRE (x200-400, tip ~y80,
  values 75-145), white domes right. My LEFT is still TALL (values 0-85, wrong) and my CENTRE is too SHORT
  (~450-560, wrong).
- The SAME world region changes height between the ends (centre = low dome at f51 but tall spruce at f77;
  left = tall at f51 but low at f77). The camera only drifts ~3.4 m back (pos z -1.94 -> +1.46) with ~0.67 m
  sideways and no real pan, so a static tall-left tree stays tall-left at f77 (wrong) and a static
  centre-right that fits f51 is too short at f77. The per-frame error is SPREAD over many columns at both
  ends, not one fixable region. s184's best dark-fir recipe reached only 11.8 (> 11) and cost backdrop 2->9.

Why the obvious levers are closed:
- Backdrop margin is 1. The dark fir the f72/f77 centre needs flips calm points (s184: 2->9). White domes
  hold calm points but cannot reach the f77 centre tip (~y80-145) at a sane size and are too tall at f51/f66
  centre (which needs ~y350). Every region conflicts across the shot.
- Windows (`f:`) are banned by the `stay` gate (max 2 frames whole film), so per-frame decor is not allowed.
- Changing the S03 camera path would break place/size/horizon (owned by T02/T03), which currently pass.

=> T15o's `skyline` cannot be closed without either a camera change (forbidden by other gates) or relaxing
the gate (forbidden). FLAG TO THE USER: this gate is not closable as specified; consider whether the S03
camera path or the gate threshold should change, or accept T15o [~].

## What a future session could still try (only if it wants to spend the budget)

- (parallax idea, UNTESTED) put the f51 tall-left tree CLOSE (z ~-4..-6, not the current far z-14/-17.5) so
  the +0.67 m camera translation parallax-slides it out of frame by f77, and a FAR low white dome stays at
  left at f77. This is the only mechanism that could satisfy tall-left@f51 AND low-left@f77. High risk
  (close tree is huge at f51; backdrop margin 1), unproven. Do it with render+delta (t15o-delta.py S03) and
  watch backdrop (t15o-backdrop.py S03) + forest (forest-loop.py) every iteration.
- Path B (count shots) does NOT pass the gate while S03 > 11, so it is pointless until S03 <= 11. If S03
  ever cracks, the count needs 3 of {S05 7.9, S09 7.7, S15 7.7} <= 7 (S04 10.7 / S06 8.0 / S08 9.7 may stay
  over 7 as 3 of the 4 allowed). S09's fix (dense top-reaching right row) spends backdrop on an existing
  dark-fir-on-white miss - do it last and only with backdrop headroom.

## Gate semantics (carry forward)

- skyline (T15o, open): image downscaled 360x640, Lab smoothed twice, sky = flood fill from row 0 through
  smooth bright pixels; per 4px col the first sky row in the top 14 (else 0 = content fills top = TALLEST),
  then skip through the sky; per 16px col the SUM of two 4px values -> 45 cols. keys.json `sky` = original,
  -1 skipped. Per col err min(25,|orig-mine|/12.8); >=8 valid cols; shot = mean over its keys; FAIL if >4
  shots over 7% OR any over 11%. VALUE 0 = content fills top (tall); LARGER = content shorter. Delta
  (t15o-delta.py): +N = my sky ends N px lower (my content SHORTER); -N = my content reaches HIGHER.
  Replica scripts/t15o-skyline.py.
- backdrop (real check = 70/359 PASS, cap 71, REAL margin = 1; replica reads 71, trust the CHECK): calm()
  medians of 48px regions at keys.json calm points, Lab dist <=10. scripts/t15o-backdrop.py gives the
  per-shot table + per-frame worst miss with mine/orig RGB. Tree pixels on a calm spot flip it; white
  domes/snow hold it.
- forest (PASS 3/14): 40px-cell fir agreement, k=2uv/(u+v); floor 0.5, budget 3 misses. Replica
  scripts/forest-loop.py (renders `still --samples 2`); gate SKIPS S02/S16/S17. EXTRA fir (v low) is removed
  by pushing trees back, which RAISES k.
- trees (PASS 13/13): dark share, scripts/t28-darkshare.py. pines (PASS 3/15): tone, scripts/t28-pines.py -
  replica UNFAITHFUL for S12.
- stay (s179): skips F.objects AND userData.thingPart meshes. LIMIT 2 frames. Currently 0. Do NOT re-add
  `f:` windows.
- spruce (PASS): notch-probe scripts/notch-probe.js before any full check after touching tree.js.
- joined/hem/neck/build/legs/feet/calm/ground/touch/slope/side/boots/steady/seen/front/player/things/
  shape/chest/there/touch/snow/sharp: all passing. colour (FAIL, T15n2 LAST): mean <=10 AND worst <=17.
- Failing under the CURRENT tool that are OTHER tasks' (do NOT fix inside T15o): behind, extra, track
  (T15z), cloth, map (T29/T15t), alike (T15t), soft, spray, smooth (T29), colour (T15n2/T15z).

## Calibration / gotchas (carry forward)

- (s187) S03 skyline is a moving-camera-vs-static-decor conflict; confirmed unreachable. Do NOT re-try
  static decor on S03 without the close-left-tree parallax idea above; it will not converge.
- (s187) Fresh consistent stills for S03 (51-77), S05 (120-134), S09 (240-272), S15 (488-525) are on disk
  in shots/still/ (rendered this session at --samples 4). They match current src.
- (s186) the S12 mid-row push-back (z-30 -> -58/-64) is committed and check-verified. Do NOT re-try it.
- (s186) PROVEN the backdrop cannot be reduced by removing decor trees (load-bearing for trees-gate dark
  share / other frames' fir). The "reduce backdrop <71 to afford S03" plan is a dead end.
- (s185) after reverting an experiment, ALWAYS re-render a shot's stills before trusting the backdrop
  replica. out/t15o-s12-data.json is STALE; prefer scripts/t15o-attr.py (rough candidate generator).
- (s184) S03 right/centre/left calm points conflict across frames; a static decor always flips one. The
  flips land on snow-far x632/680/572 (S03) - check those. scripts/t15o-backdrop.py <SHOT> prints the
  per-frame worst miss with mine/orig RGB.
- (s183) scripts/t15o-delta.py = the placement loop (render -> delta -> edit -> render, ~30 s/iter).
  scripts/cam-proj2.py parses cam tracks for ROUGH boxes; verify against a render.
- (s183) stills: `node tools/film.mjs still f0 f9 ... --samples 4` ~1 s/frame once Chrome is warm; render
  ALL of a shot's sky/calm keys in one call. Deterministic.
- (s182) removing a pure-extra tree is cleaner than pushing it back for forest.
- (s181) the fitter's cone projection OVERestimates the render; right-side "sky low" calm points are white
  HILLS in the original - put hills there, not trees.
- (s178) trees are 2.0 high at s=1; a decor tree's tip is at y=(d.y||0)+2s. Hills: top=0.7 s sy, half-width
  s; hill sphere centre y=-0.3 s sy (main.js: sy default 0.55, scale (s, s*sy, s*0.8)).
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