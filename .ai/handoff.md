# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T05 (snow, sky and light) is `[~]` PARTIAL after session 19. The colour gate went 14.15 -> 13.7
(limit 10; worst frame f134 25.4, limit 17). Everything else passes: contract, cuts, repeat 0.00,
place 1.8/4.4 0 missing, size 96%, horizon, glow, texts, player 60 fps, own work, errors.
Per shot (session 19 end): S05 24.7, S02 20.1, S01 18.7, S13 16.1, S04 15.9, S03 14.4, S15 13.7,
S06 13.4, S08 13.4, S16 13.4, S09 13.0, S10 12.2, S12 12.2, S07 12.1, S17 11.5, S11 11.4, S14 10.0.
The done-when mean <= 12 is NOT reached and the six done-when sheets (S01 S02 S04 S09 S12 S14 with
the snow light/shade colours named) are NOT yet compared - see "Next step".

Session 19 changes (all committed):
- **src/sky.js**: gradient now `mix(uHor, uTop, smoothstep(0.0, 0.12, d.y))` (was 0.28): the old
  curve kept blending the pale horizon colour up to ~16 deg elevation so the frame top never reached
  the calibrated `sky.top` hex - that was the systematic top-zone L+11..14 of S03/S04/S07/S08/S12/
  S13/S14. Cloud puffs shrunk (blob radii 0.10/0.075/0.11, extra puffs 0.35/0.3), DEFAULTS cloudAmt
  0.25, hor #c9c2c1. Sun glow now `pow(s,40)*1.6 + pow(s,5)*0.5`.
- **src/main.js**: `shadeGroup` supports `s.box` (BoxGeometry(w, h, 0.6) wall, `s.w` = length,
  yaw rotates it) and `s.f` frame windows; new `shadeWindow(mod, tf0)` called from applyShot hides
  casters outside their window (hidden mesh casts no shadow - intended for windows). Defaults
  hemiInt 0.95 (was 0.85), ambInt 0.18 (was 0.15) to lift the shade bands a little.
- **src/shots/s01.js**: shade = two walls along x: `{p:[-9.9,-2.2], h:3.2, w:7, yaw:0, box:true}`
  and `{p:[-7,-0.5], h:3.2, w:10, yaw:0, box:true}`. Measured on original f9: the band is a
  near-horizontal strip rows ~870-1280 (world z -2..-7), trees behind lit.
- **src/shots/s02.js**: sky top #778bae, sunDir [0.24,0.09,-0.97], sunAmt 1.2; light sunColor
  #ffcbba 6.4, hemi #a49ac6/#7f7da6 0.8, sky #8a86c0 0.85, fill #a89cc4 0.5, amb #a6a2c0 0.22;
  snow 0.92; decor trees `c:"#b0a6b8"` (backlit, not dark fir).
- **src/shots/s12.js**: shade = two gated walls `{p:[-8,-17], h:12, w:30, yaw:-1.044, box:true,
  f:[420,454]}` and `{p:[-7,-12], h:6, w:30, yaw:-1.044, box:true, f:[420,454]}` (the dive's slope
  is shaded in the original, f426-454); dark shaded spruce row `c:"#414b52"/"#4a545c"` at
  [-5,-34] s4.5, [-7,-44] s5, [-3.5,-32] s4, [-5.5,-38] s4.5, f [420,454]; per-shot light
  (hemi #a8aab8/#9c9aa8, sky #98a4c0, fill #babcd4) because keys S12 snowShade is less blue.
  Effect: f444 20.4->17.4, f450 22.8->15.1, f454 22.5->15.9.

## Last session
Session 19 = T05 partial as above. Measured at end: check mean 13.7, worst f134 25.4; per shot list
above. No visual sheet review was done after the last edits except stills f9/f21/f40/f222/f444/f450
(pixel-row measurements, see "Measured numbers").

## Measured numbers
- check (end of session): all lines PASS except colour 13.7 (limit 10), worst f134 25.4 (limit 17).
- Pixel rows (remake minus original, per 140-row band) after session 19 edits, from stills:
  f9: rows 700-1280 band too dark/wide (-23..-69 R): the walls land but cover the full width and
  f21/f31 too (original band: f9 rows 870-1280 left+full, f21 rows 700-1000, f31 none).
  f444/450/454: rows 0-140 good, rows 140-420 the dark tree row overshoots (-60..-119: original is
  mid-bright lit snow-laden spruce there), rows 560-1280 now slightly too dark/blue (-14..-45, b-8).
- Target snow colours from keys.json (rendered sRGB): sunlit 216-231, shade #8f9bb7..#9aa2b7
  (143-160,155-185) in S01, but S12 shade #9298af (146,152,175) and S05 "snowShade" #221f4b is the
  dark board/boots region, NOT snow. My sunlit snow (222,213,214); my shade band (137,154,184).

## Rubric scores
Not reviewed (T05 is a pipeline/look task; the rubric is scored in T18-T21).

## Calibration (how the colours were chosen - reuse this)
`invpipe(t)` inverts the post pass (exposure 1.1 -> ACES -> contrast 1.02 -> sat 1.05 -> sRGB) and
gives the scene-linear colour that renders as target t; the scene hex is l2s(invpipe(t)). Verified
pairs: skyTop (134,172,194) -> linear (0.155,0.254,0.354); snowLit (222,214,214) -> (0.652,0.539,
0.539); snowShade (150,160,186) -> (0.189,0.215,0.311). The per-shot `sky.top` hexes in the shot
files are these values; keep them in sync if the post-pass knobs in film.js compMat change. NOTE
session 19: with the gradient now smoothstep(0,0.12,d.y) the frame-top rows are ~pure uTop, so the
hexes land where they were calibrated; the horizon band (#c9c2c1 default) now lives below ~7 deg.

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room). **Never run two
  film.mjs commands in parallel** (a second run hangs while the first runs).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box IS counted but its
  centre is biased inward; some place error is unavoidable, don't chase below ~2%.
- **A covered box is trimmed where the rider hides it: only the centre row is true - never its centre-x or height.**
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot` (yaw, lean, boardRoll, boardYaw, boardPitch,
  headTilt, boardOff, boardScale, riderScale, headScale). Add new ones there too or `repeat` will fail.
- **applyLight must reset every light position it touches (sun AND sky) each applyShot**: film.js lens()
  re-derives the wobble base from the positions, and a position left from placeLight() drifts between
  shots (this caused repeat 1.70 in session 18).
- Never start `Audio.play()` at page load; the page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- S16/S17 look steeply down (up to 68.8 deg): up vector (0,1,0) is still fine.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips toward -x; headTilt + tips head top toward -x.
- `compare` prints per-box dx/dy and size; By-shot place in `check` is the MEAN over the shot's boxes.
- **The size gate and the horizon gate sample ONLY the keys.json key frames**; horizon is computed
  geometrically from the camera (not pixels), so sky/snow colours never affect it.
- **Scaling a group about its own origin does not move its projected box centre.**
- **riderScale moves the boots whenever rk != 1** (fix boardOff y to 0.5275-0.495*rk); headScale does not.
- **A board with negative boardOff y sinks under the snow plane.** Keep boardOff y >= -0.02 on snow.
- **The fitter will use any free channel to fake sizes.** Lock pose channels you have set by eye in fitLock.
- The fitter's yaw is untrustworthy: S13/S14/S15 lock yaw with `fitLock`; S04 78-90, S10 345/351/357 too.
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- `keys.json` box names can be wrong (S09/S10 "bell" are wreath balls - never fixable by geometry).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights:
  beanie 0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36, tree 1.95 at s=1.
- **T03d: rider rig scaled 1.15 (capybara.js RIDER_SCALE), board has rocker tips.**
- **The original is NOT one consistent world**: use PER-SHOT scale (`scale` field) and per-shot
  `riderScale`; now also per-shot `snow` albedo and `sky`/`light`.
- DECOR: per-shot arrays `decor` drawn by `decorGroup`; `d.y` sinks, `d.sx` narrows the fir, `d.f` frame
  window, `t: "bank"` snow box, `t: "hill"` sphere, `d.c` overrides the fir colour. Decor is NOT measured
  by place/horizon gates, but the COLOUR gate sees every decor pixel - skyline changes are NOT gate-safe
  for colour any more.
- Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525; S15 488-492 is a PAN (banner out of picture).
- `node_modules/three` symlink exists for Node-side three imports; gitignored.
- `scripts/solve-t03f.mjs` needs a plain cloth box stand-in (props.js makeBanner needs a DOM canvas).
- **Compare sheets on disk can be STALE.** Regenerate compare/strip after visual changes; `still` is ground truth.
- **Original tree bases sit ON the horizon line in every sheet**; bases are NOT a distance cue.
- Rider stand-in facts: boots bottom body-local y 0.005, deck top board-local 0.0525, head group at
  body-local 0.74, body box 0.005..0.93 (head/body 0.40 vs original 0.49 - headScale is the stopgap).
- **T04/film.js**: scene renders LINEAR into a half-float target; post shader tone maps; stage() is
  unaffected. Light wobble re-renders shadow maps every drawing (48-sample seek ~0.3 s).
- **Reference frames are 3-digit padded**: reference/frames/060.jpg.
- GLSL: `half` is a reserved word (snow.js hit it); `mulberry32()` returns a FUNCTION - use `makeRng()`
  for `{next,...}`.
- **three.js: `visible=false` objects do NOT cast shadows** (projectObject returns early); shade
  casters are visible meshes placed off-screen, and shade `f` windows use hidden = no shadow on purpose.
- **Shade-band geometry**: sun base dir (-0.82,0.30,0.48), elevation ~17.6 deg: a wall of height h
  throws its shadow 3.15*h along n=(0.865,0,-0.5) from its base line; a wall along x at z0 shades
  z0..z0-1.57*h (plus wobble penumbra). A wall along L=(0.48,0,0.83) (yaw -1.044) shades a diagonal
  strip whose far end reaches the decor trees - avoid unless the trees may be shaded.
- **Shade casters with `f` are switched off outside the window by shadeWindow() in applyShot.**
- The colour gate compares 90x160 downsampled Lab means in 144 cells; zone strings top/mid/low are
  remake-minus-original per third of the picture height. Use them (and per-shot means) to steer.
- **The original S01 foreground band is frame-dependent** (present f0/f9, partial f21, gone f31):
  a static world shadow cannot match all of them; gate the walls or accept a residual at f21/f31.

## Known problems / blockers
- T05 left: colour 13.7 vs 12. Worst contributors and what is left:
  - S05 24.7 (3 frames): the original rider is CROUCHED, wide and low (head top ~1.08 world vs 1.30
    of the stand-in) so my mid zone is bright snow where the original is dark jacket. riderScale is
    the wrong lever (lifts the head, worsens place). This is T09 pose work - do not redo it in T05.
  - S02 20.1 (3 frames): same rider-too-big/too-high problem (place y-44..-95); mid L-2..-6 b-6.
    The glow is moderate now (sunAmt 1.2); try sunAmt 1.0 if the top L+3..9 persists. T09 again.
  - S01 18.7: band lands (rows ~750-1280) but too dark (137,154,184 vs original band mean
    (165,170,196); keys snowShade (145,156,185) says full shade IS darker - the original band is
    partly sunlit, so make the coverage partial or the walls shorter) and static over f0-f31 where
    the original's disappears: gate the walls f [0,15] or [0,24] and re-measure rows 850-1150 L/R.
  - S12 12.2: good now; the dark tree row overshoots rows 140-420 at 444-454 (L-60..-119): shrink
    it (s ~3-3.5, z -45..-60) or drop it and let the walls + a lit pale row do the top.
  - S13 16.1 / S03 14.4: prop colour (house/goggles, gift beige) = T11/T13.
  - S04 15.9 / S09 13.0 / S16 13.4: tree shape/density = T06 (my cones are too small/sparse where
    the original has snow-laden spruces filling the top).
  - S11 11.4 was 10.2 before session 19: check its zones after the gradient change (only regression
    besides S02).
- T06 skyline residuals: S09/S12/S17 rows are bare pale cones (colour ok now, shape not); S10 360
  window ends at 345; original trees are snow-laden spruces with baubles and lights.
- The 10 pose reads left by T03d3 (S05 126/134, S07 204/211, S10 309/333, S11 361) are T09/T10's.
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); rider stand-in poses (T08/T10); S16 526 object row vs groove (T16); S15 502-511 board
  detached under boots (T10/T15); S12 near-foreground beanie at 420 (placement).

## Next step
Finish T05, in this order:
1. S01: add `f: [0, 15]` (try [0,24]) to the two shade walls; render stills f0 f9 f21 and measure
   rows 850-1150 left vs right against the original (orig f9 left (154,161,189) right (180,179,200);
   orig f21 rows 1120-1280 sunlit (197,192,207)). If the band still reads too dark, shorten wall B
   (w 6) so the band covers only part of the strip.
2. S12: shrink the dark row (s 3-3.5, move to z -45..-60) or delete it; re-measure f444/450 rows
   140-420 (want (140,141,152)-(183,179,190), currently (36,43,65)-(83,93,114)).
3. S11: read its per-frame zones in out/check.json; if the gradient change caused the 10.2->11.4,
   nudge its sky.top or hor.
4. S02: try sunAmt 1.0; keep everything else (its mid error is T09's rider).
5. Re-run `check` until mean <= 12. If the residual is S05/S02 rider pose and T06 trees only, say so
   in the handoff and split T05b (the colour gate's prop/tree/rider remainder) instead of doing
   T06/T09/T11-T13 work inside T05.
6. Then the done-when sheets: `compare S01 S02 S04 S09 S12 S14`, look at them, and NAME the snow
   light/shade colours per shot in this handoff (e.g. "S01 sunlit (222,213,214) / shade (150,160,186)
   vs original (...)").
7. Tick T05, commit, task_complete.