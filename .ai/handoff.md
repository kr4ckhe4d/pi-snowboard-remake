# Handoff

## Current state (session 188 end)

**T15z is SPLIT and NOT started in src (no film change this session; src/ == s187 == c295673). The session was
diagnosis + split only, to protect the passing gates. T15o and T15n2 (both [~]) are BLOCKED and were not
progressed; see "Why T15o and T15n2 are blocked" below. The next task is T15z-a (the trail), then T15z-b (the
passed things).**

Baseline fail set (unchanged, out/check-t15o-s186.log, 11 of 65): behind, extra, cloth, map, skyline, alike,
track, soft, spray, smooth, colour. `check` was NOT re-run this session (no film change); the s186 log is the
valid baseline (HEAD c295673 differs from the checked commit 5b4a15b only in .ai/).

Task ownership of the fail set: behind/extra/track/smooth = T15z (now split T15z-a/T15z-b); cloth/soft/spray/map
= T29; skyline = T15o (blocked); alike = T15t; colour = T15n2 (blocked, needs T19/T29 first).

## Why T15o and T15n2 are blocked (do NOT spend a session re-proving)

- T15o `skyline`: confirmed UNREACHABLE (sessions 186/187, Path C). S03 (14.4, the only shot over the 11 cap)
  is a moving-camera-vs-static-decor conflict; backdrop margin is 1. Only untested lever: close-left-tree
  parallax (high risk, unproven). Full forensics in decisions.md s186/s187 and the T15o task note. FLAGGED TO
  USER: not closable without an S03 camera change (forbidden) or relaxing the gate (forbidden).
- T15n2 `colour` (mean <=10 AND worst <=17): BLOCKED, not close. The worst clause needs the single worst frame
  <=17; f126 (S05) is 18.6 and is a POSE/FRAMING residual (remake rider much larger/closer with dark ground+sweep
  where original shows white snow; S05 upright-arms-out is an explicit T19 review shot), f526 (S16, 18.0) is the
  map frame (T29/T15r), f49 (S02) is S02 light. Mean 11.04 also needs the top ~25 frames down. So colour cannot
  pass until T19 (S05 pose) and T29 (S16 map) land. T15n2's other done-when lines (backdrop/skin/cloth/things/
  black) all PASS.

## What the next session does: T15z-a (the trail: track + smooth), then T15z-b (behind + extra)

Both sub-tasks are in tasks.md with Done-when lines. Measured data (from out/check-t15o-s186.log) so you need
not re-derive:

- `track` (16 of 22 misses, cap 8; a line ~10 px wide, L so much darker than snow above/below; b must be in
  [0.4a, 2.5a]): empty at f258 x600 y572; f264 x60 y555; f342 x450 y545; f342 x620 y515; f345 x400 y555;
  f345 x600 y528; f459 x660 y430; f463 x640 y450; f471 x560 y560; f471 x680 y564; f477 x120 y342; f477 x300
  y350; f477 x600 y366; f483 x60 y360; f483 x200 y355; f504 x660 y708. The track is "the thin track he has
  left": a furrow in wide curves from thing to thing down to him. The groove ribbon (effects.js ~line 405-500,
  points = samplePath(board's past places)) is the current trail; it is too thin/faint or missing at most of
  these places. TRACK constant is in tools/film.mjs line 310.
- `smooth` (3 frames over 240 px, cap 1): S12 417 (303 px), 420 (309), 423 (639). Cause: the groove ribbon folds
  in FRONT of the rider (samplePath jumps to and fro). S12 already has a hand-authored curve (G.curve, blends in
  over the dive, effects.js ~line 426-450; cw = smooth01((tf - cv.f0)/8), cv.f0 default 420) so the fold at
  417-423 is the samplePath ribbon BEFORE the curve blends. The original shows NO trail below the rider at
  414-430 (smooth snow), so either bring the authored curve forward (cv.f0 <= 414) or window the groove off
  414-430. Do NOT regress ground/touch/furrow/map. SMOOTH constant film.mjs line 309.
- `behind` (60 of 62 bad, cap <=15 bad = >=75% within 8% of picture height AND size x0.5-x2): the 62 `far` boxes
  are in reference/keys.json (keys[f].far), frames 258-487 in S09-S14 (23 frames). Each shot must render the
  passed thing (snowman/gift/bauble/stocking/bell/banner2026) at its far box: on the ground, right size, same
  model, front to us, name NOT lit. Currently most are MISSING (not rendered) or off.
- `extra` (17, cap 2): S04 gift 90/96/102/114/119; S09 snowman 240/249, bell 240/249/258, stocking 258/264/272,
  banner2026 264/272, bauble 272; S15 banner2027 496. The S09 cluster = passed things shown around the rider
  where the original has none (hide/move them; they belong behind per `behind`). S15 banner2027 absent through
  496 (keys.json absent [488,496]).

Gate measurement code: film.mjs `behind` line 525, `extra` 528-529 (+KEYS.absent), `track` 596-597, `smooth`
598-599. Things are placed per shot in src/shots/sNN.js (thing tracks); the passed-things mechanism does NOT
exist yet - it must be built (render each thing at its far box in S09-S14).

## Gate semantics (carry forward)

- skyline (T15o, open): image downscaled 360x640, Lab smoothed twice, sky = flood fill from row 0 through
  smooth bright pixels; per 4px col the first sky row in the top 14 (else 0 = content fills top = TALLEST),
  then skip through the sky; per 16px col the SUM of two 4px values -> 45 cols. keys.json `sky` = original,
  -1 skipped. Per col err min(25,|orig-mine|/12.8); >=8 valid cols; shot = mean over its keys; FAIL if >4
  shots over 7% OR any over 11%. VALUE 0 = content fills top (tall); LARGER = content shorter. Delta
  (t15o-delta.py): +N = my sky ends N px lower (my content SHORTER); -N = my content reaches HIGHER.
  Replica scripts/t15o-skyline.py.
- backdrop (real check = 70/359 PASS, cap 71, REAL margin = 1; replica reads 71, trust the CHECK): calm()
  medians of 48px regions at keys.json calm points, Lab dist <=10. scripts/t15o-backdrop.py gives the per-shot
  table + per-frame worst miss with mine/orig RGB. Tree pixels on a calm spot flip it; white domes/snow hold it.
- forest (PASS 3/14): 40px-cell fir agreement, k=2uv/(u+v); floor 0.5, budget 3 misses. Replica
  scripts/forest-loop.py (renders `still --samples 2`); gate SKIPS S02/S16/S17. EXTRA fir (v low) is removed
  by pushing trees back, which RAISES k.
- trees (PASS 13/13): dark share, scripts/t28-darkshare.py. pines (PASS 3/15): tone, scripts/t28-pines.py -
  replica UNFAITHFUL for S12.
- stay (s179): skips F.objects AND userData.thingPart meshes. LIMIT 2 frames. Currently 0. Do NOT re-add
  `f:` windows.
- spruce (PASS): notch-probe scripts/notch-probe.js before any full check after touching tree.js.
- joined/hem/neck/build/legs/feet/calm/ground/touch/slope/side/boots/steady/seen/front/player/things/
  shape/chest/there/touch/snow/sharp: all passing. colour (FAIL, T15n2 blocked): mean <=10 AND worst <=17.
- Failing under the CURRENT tool that are OTHER tasks' (do NOT fix inside T15z/T15o): cloth, map, soft, spray,
  smooth (T29 owns cloth/soft/spray/map; T15z-a owns smooth), alike (T15t), colour (T15n2/T19/T29).

## Calibration / gotchas (carry forward)

- (s188) T15z is SPLIT into T15z-a (track+smooth) and T15z-b (behind+extra). No film change s188 (analysis +
  split only). The passed-things (`behind`) mechanism does not exist; build it (render each thing at its far box
  in S09-S14, name not lit). The groove ribbon folds in front in S12 414-430 (smooth) - see T15z-a.
- (s188) T15n2 `colour` and T15o `skyline` are BLOCKED (see above). Do not spend a session re-proving them.
- (s187) S03 skyline is a moving-camera-vs-static-decor conflict; confirmed unreachable. Do NOT re-try
  static decor on S03 without the close-left-tree parallax idea; it will not converge.
- (s186) the S12 mid-row push-back (z-30 -> -58/-64) is committed and check-verified. Do NOT re-try it.
- (s186) PROVEN the backdrop cannot be reduced by removing decor trees (load-bearing for trees-gate dark share /
  other frames' fir). The "reduce backdrop <71 to afford S03" plan is a dead end.
- (s185) after reverting an experiment, ALWAYS re-render a shot's stills before trusting the backdrop replica.
  out/t15o-s12-data.json is STALE; prefer scripts/t15o-attr.py (rough candidate generator).
- (s184) S03 right/centre/left calm points conflict across frames; a static decor always flips one. The flips
  land on snow-far x632/680/572 (S03) - check those. scripts/t15o-backdrop.py <SHOT> prints the per-frame worst
  miss with mine/orig RGB.
- (s183) scripts/t15o-delta.py = the placement loop (render -> delta -> edit -> render, ~30 s/iter).
  scripts/cam-proj2.py parses cam tracks for ROUGH boxes; verify against a render.
- (s183) stills: `node tools/film.mjs still f0 f9 ... --samples 4` ~1 s/frame once Chrome is warm; render ALL
  of a shot's sky/calm keys in one call. Deterministic.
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
  named NNN.jpg (3 digits); stills shots/still/NNNN.jpg (4 digits).