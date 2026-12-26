# Handoff

## Current state (session 191 end)

**T15z-a is DONE: `track` PASSES (5 of 22 places miss, cap 8) and `smooth` passes
(s12 `off: [414,425]`). Full check out/check-t15za-s191.log: fail set 10 -> 9
(behind, extra, cloth, map, skyline, alike, soft, spray, colour), 56 PASS, no line that passed
at session start fails.** compare S09 S12 S14 looked at (S09-1, S09-2, S12-2, S14-1): the
tracks read as soft dark lines with a light lip like the original's; S12's pale warm trail is
unchanged (trackTex is a separate texture, grooveTex untouched).

The 5 accepted track misses, recorded with reasons (none movable safely):
- f258 x600 y572 (b 35 vs a 11): my bell body occludes the gate - the bell at 240-258 is
  T15z-b's `extra` cluster; when the S09 cluster is hidden/moved this place may change.
- f264 x60 y555 (b 0 vs a 11): IDENTIFIED - my own S09 decor spruce foliage (dark look, base
  at y 505-547, x 30-95 at f264) sits above the band where the original has open snow (its
  left tree base is at y~380). Moving it risks trees/dark share and backdrop (margin 1 miss);
  the cap absorbs it. If a future session moves S09 decor anyway, re-run t28-darkshare.py and
  t15o-backdrop.py first.
- f342 x620 y515 (b 4 vs a 10): the far gate of the S10 segment - camera-rider focus is ~8 m,
  the band ~15 m, so the ~5 px defocus disc keeps its dip under the floor; s10 op 0.86 was the
  compromise that also keeps 300 x200 under its cap (the two gates pull opposite ways on one
  segment).
- f459 x660 y430 (b 21 vs a 6) and f463 x640 y450 (b 16 vs a 5): my S13 decor tree edge where
  the original has open snow (T15o/T06 decor, backdrop margin 1 - do NOT move decor).

What session 191 changed (commit after this handoff):
- `src/effects.js`: new `trackTex()` - the abs track pool's own texture: dark core alpha 0.95
  over v 0.22-0.78 with fast ramps, a CONTIGUOUS bright lip at v 0.86-0.94 (the original's
  light edge; an earlier version had a bright gap between core and lip), transparent skirt
  outside so dips()' side windows stay bright, crumbs on the core borders, u-fade from 0.85.
  grooveTex() (the shared carve) is UNTOUCHED.
- `src/shots/s10.js`: abs w 0.8 -> 1.25, op 0.9 -> 0.86. `src/shots/s14.js`: B w 0.95, C w 1.2.
- Diagnosis worth keeping: the band was faint because of DEFOCUS, not the fit - at f477 focus
  is the rider at 7 m and the band is at 18 m; lens 0.04 gives a ~6 px circle of confusion
  which halved the old 6.5 px core (profile: snow L 81, core L 77 = effective alpha 0.20 vs
  nominal 0.41). Hence a darker AND wider core than any sane flat-ribbon alpha.

## What the next session does (T15z-b: the passed things - `behind` + `extra`)

Owns the `behind` and `extra` lines (tasks.md T15z-b). Current numbers from
out/check-t15za-s191.log:
- `behind` FAIL: 60 of 62 `far` boxes (S09-S14) bad; cap <=15 bad (>=75% within 8% of picture
  height AND size x0.5-x2). The passed-things mechanism does NOT exist yet - build it: each
  shot must render the things he has passed UP the slope at their `far` boxes (keys.json):
  placed on the ground, right size, same model, front to us, name NOT lit. The `far` boxes are
  in keys.json (`far` per key); build a script that prints each thing's place+size beside the
  wanted `far` box (tasks.md asks for exactly this script).
- `extra` FAIL: 17, cap 2. S04 gift 90/96/102/114/119; S09 snowman 240/249, bell 240/249/258,
  stocking 258/264/272, banner2026 264/272, bauble 272; S15 banner2027 496. The S09 cluster is
  the same passed things shown AROUND the rider where the original has none - hide/move them
  (they belong behind, per `behind`, so hiding the around-rider copies and standing them at
  their `far` boxes fixes both lines together). S15 banner2027 must stay absent through 496
  (keys.json absent [488,496]); it is visible at 496 now.
- The f258 x600 track miss may change when the S09 bell moves - re-run scripts/t15za-dips.py
  (stills `node tools/film.mjs still f258 f264 f300 f342 f345 f471 f477 f483 f487 f504
  --samples 4`, ~25 s warm) after any decor/prop move; cap is 8 and 5 are recorded misses, so
  at most 3 more may miss.
- Do NOT regress: ground, touch, furrow, map, smooth, track, trees, backdrop, forest (all
  passing now).

## Blocked / not to re-prove (carry forward)

- T15o `skyline`: UNREACHABLE (s186/187 Path C). S03 moving-camera-vs-static-decor; backdrop
  margin 1. Flagged to user. Do NOT spend a session re-proving.
- T15n2 `colour` (mean <=10 AND worst <=17): BLOCKED behind T19 (S05 pose, f126 18.6) and T29
  (S16 map, f526 18.0); mean 11.0 needs the top ~25 frames down. Its other lines pass.
- The backdrop cannot be reduced by removing decor trees (load-bearing for trees/dark share and
  other frames' fir). The "reduce backdrop <71 to afford S03" plan is a dead end (s184/186).
- S03 skyline unreachable; do NOT re-try static decor on S03 without close-left-tree parallax.
  (s187) S12 mid-row push-back committed; do NOT re-try.

## Gate semantics (carry forward)

- track (T15z-a, DONE): 22 places, a line ~10 px wide in L 6-14 darker than the snow above/
  below, soft, light edge; b in [0.4a, 2.5a]; cap 8 misses. dips() = tools/film.mjs line 193;
  replica scripts/t15za-dips.py (matches the check exactly). SCREEN-HORIZONTAL is the hidden
  requirement AND the band must be ~5-10 px TALL and DARK on screen at the gates. The abs
  mechanism: `G.abs` segments (world Catmull-Rom, `p`, window `f0/f1`, `xf` cross-fade, `w`
  world width, `op`) drawn by a 2-mesh pool in effects.js with trackTex; `absActive` makes the
  carve groove yield only while one is on screen. Per-gate world points and the fitter:
  scripts/t15za-fit.py + out/t15za-cams.json (camera dump; projection exact to ~2 px).
- smooth (T15z-a, DONE): PASS (s12 off [414,425]); cap 1 frame over 240 px; frames 414-429.
- behind (T15z-b): 62 `far` boxes S09-S14, cap <=15 bad (>=75% within 8% of picture height AND
  size x0.5-x2); mechanism to build (above).
- extra (T15z-b): cap 2, now 17 (list above).
- skyline (T15o, open): image 360x640, Lab smoothed twice, sky flood fill from row 0; per 4px
  col first sky row in top 14; per 16px col sum of two 4px values -> 45 cols; per shot mean;
  FAIL if >4 shots over 7% OR any over 11%. Replica scripts/t15o-skyline.py; delta
  scripts/t15o-delta.py.
- backdrop (real check 70/359 PASS, cap 71, REAL margin 1): calm() medians of 48px regions, Lab
  dist <=10. scripts/t15o-backdrop.py. Tree pixels on a calm spot flip it.
- forest (PASS 3/14): 40px-cell fir agreement; floor 0.5, budget 3 misses; skips S02/S16/S17.
  scripts/forest-loop.py. trees (PASS 13/13): dark share, scripts/t28-darkshare.py. pines (PASS
  3/15): scripts/t28-pines.py - replica UNFAITHFUL for S12.
- stay (s179): skips F.objects AND userData.thingPart meshes AND flat meshes (stay only counts
  mesh bounding-box height > 0.8 - the groove ribbons are flat and safe). LIMIT 2 frames, now 0.
  Do NOT re-add `f:` windows.
- spruce (PASS): notch-probe scripts/notch-probe.js before any full check after touching tree.js.
- joined/hem/neck/build/legs/feet/calm/ground/touch/slope/side/boots/steady/seen/front/player/
  things/shape/chest/there/touch/snow/sharp/horizon/place/size/furrow/labels/glow/lean/lens/
  stance/shape: all passing at s191.
- Failing under the CURRENT tool that are OTHER tasks' (do NOT fix inside T15z-b unless it owns
  them): cloth, soft, spray, map (T29); alike (T15t); colour (T15n2/T19/T29); skyline (T15o).

## Calibration / gotchas (carry forward)

- (s191) The track band's darkness is limited by DEFOCUS: focus stays on the rider, the band is
  further away; lens 0.04 -> ~6 px CoC at 18 m. trackTex's core (alpha 0.95, v 0.22-0.78) is
  sized for that blur; do not lighten it without re-running scripts/t15za-dips.py.
- (s191) trackTex is ONLY for the abs pool; grooveTex (shared carve, S12 warm trail, S15
  carve) is a different texture - changing one does not change the other.
- (s191) Two gates of one segment can pull opposite ways (S10 300 x200 vs 342 x620): tune op/w
  per segment only after checking ALL gates of that segment on the replica.
- (s190) the fitter's projection is exact; dips failures are band height/darkness, never fit.
- (s189) dips() screen-horizontal requirement and the camera-scatter forensics are in
  decisions.md s189/s190 - read them before re-authoring curves. The steep-leg failure mode: a
  control point pair whose 3D separation projects to a mostly-vertical screen segment gives dip
  ~0-3 no matter the opacity.
- (s189) T15z split: T15z-a (track+smooth, DONE s191) / T15z-b (behind+extra).
- (s188) T15n2 `colour` and T15o `skyline` BLOCKED (see above). Do not re-prove.
- (s185) after reverting an experiment, re-render stills before trusting the backdrop replica;
  out/t15o-s12-data.json STALE; prefer scripts/t15o-attr.py.
- (s184) S03 right/centre/left calm points conflict; flips land on snow-far x632/680/572.
- (s183) scripts/t15o-delta.py = placement loop (~30 s/iter); scripts/cam-proj2.py ROUGH boxes.
- (s182) removing a pure-extra tree is cleaner than pushing it back for forest.
- (s181) the fitter's cone projection OVERestimates the render; right-side "sky low" calm points
  are white HILLS in the original - put hills there, not trees.
- (s178) trees 2.0 high at s=1; tip at y=(d.y||0)+2s. Hills: top=0.7 s sy, half-width s; hill
  sphere centre y=-0.3 s sy (main.js: sy default 0.55, scale (s, s*sy, s*0.8)).
- (s179) stills ~1 s each at --samples 4 once Chrome is warm; render a shot's keys in one call.
- (s176) treeGeometry's rng stream is global: value-only edits keep it intact.
- (s174) s10.js `focusDist`+`focus` pin: ANY head-position change re-blurs every shot without it
  (and the backdrop point S10 342 x56 y252 flipped once from a DoF change - aperture edits in
  s10 are risky for backdrop margin 1).
- (s169) the map's light is a package; decor `nosh:true` = castShadow OFF only; applyLight accepts
  track functions; mod.snowTint tints the ground; mod.bloom is [uB1,uB2].
- (s168) furrow windows f522-540 read tree-shadow contrast; S16/S17 lens 0.005; mod.blur separate.
- (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } (camera = WORLD matrix).
  window.__fx = the effects handle (find abs meshes by `__fx.group.traverse` on
  `isMesh && renderOrder === 2 && visible`).
- (s160) sky gradient smoothstep(0.0,uReach,d.y); default hor #c9c2c1. Sky dome = unlit
  ShaderMaterial.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6deg,197..202}; S08 232/234
  ground misses baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler
  order YXZ. Crouch channel does NOT reach body transform. Grazing cameras: vertical world motion
  ~240px/m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46 (S15 settled at
  #386084).
- (s162) offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js,
  t15o-skyline.py / t15o-fit.py, forest-loop.py, t15o-backdrop.py, t15o-proj-s12.py,
  t15o-delta.py, t15o-attr.py, t15za-dips.py, t15za-fit.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log
  at start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600 (`node tools/film.mjs check > out/check.log 2>&1; tail -1 out/check.log`).
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked
  reference/. Page gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored.
  reference/frames named NNN.jpg (3 digits); stills shots/still/NNNN.jpg (4 digits).