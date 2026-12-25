# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T05 (snow, sky and light) is `[~]` PARTIAL after session 20. `check`: every line passes except colour —
average 13.5 (limit 10), worst f134 25.4 (limit 17). Per shot (session 20 end): S05 24.7, S02 19.8,
S01 19.2, S13 16.1, S04 15.8, S03 14.4, S15 13.7, S06 13.4, S08 13.4, S16 13.4, S09 13.0, S10 12.2,
S07 12.1, S17 11.5, S12 10.5 (was 12.2), S11 10.5 (was 11.4), S14 10.0. The done-when mean <= 12 is NOT
reached and the six done-when sheets (S01 S02 S04 S09 S12 S14 with snow light/shade colours named) are
NOT yet compared — the remainder is rider pose (S05/S02 = T09), tree shape/colour (S04/S09/S01 tops =
T06), prop/banner colours (S13/S03/S15/S16 = T11-T13) and the S01 foreground band (T06/T15, see
"Known problems"): session 20's plan was to split T05b for that remainder; do the sheets first, then split.

Session 20 changes (all committed):
- **scripts/pipe.py** (new): the post pass forward and backward. `pipe.py fwd RRGGBB` = scene hex ->
  rendered sRGB; `pipe.py inv RRGGBB` = rendered target -> the scene hex that renders as it. Verified
  against the handoff pairs: inv(86acc2) = #6e8aa1 = linear (0.155,0.254,0.354); fwd(7a94a8) =
  (152,182,199). Use it for every colour calibration (sky tops, tree colours, snow).
- **scripts/rows.py** (new): `rows.py STILL.jpg ORIG.jpg [y0 y1 ...]` prints mean RGB remake vs original
  per row band, with left/right split. This is how every band decision below was measured.
- **src/main.js**: decor trees honour `d.nosh` (`o.castShadow = !d.nosh`) — the original's backdrop
  trees stand lit with lit ground behind them (S01 rows 700-870, S12 rows 420-860).
- **src/shots/s01.js**: the two shade walls keep session 19 geometry (h 3.2) but gated `f: [0, 24]`
  (original band gone by f31); all five decor trees `nosh: true`.
- **src/shots/s02.js**: sky sunAmt 1.2 -> 1.0 (top zone was L+3..+6 from the wide glow term).
- **src/shots/s11.js**: sky top #5e708d -> #677891 (renders ~#7c96b4, the mean of keys skyTop
  #6e8cb1..#839bb6 over f361-392); snow 1.02 -> 0.97 (rows 840-1260 were L+9..+11).
- **src/shots/s12.js**: shade = ONE wall `{p: [-18.25, -18], h: 12, w: 29.5, yaw: 0, box: true,
  f: [441, 454]}` — casts the mid-depth band z -18..-37 (rows ~420-870 at f444) which is what the
  original shades there; the near band (rows 860-1280) stays sunlit as at f426/444. The wall ends at
  x -3.5 because at f444 the frame's left edge is x -2.69 at z -18 (a wall ending at -2 stood in
  frame as a green slab, rows 0-900). light: sunColor #f6ebe2 sunInt 6.2, skyColor #a8aec4 skyInt 1.0,
  fillColor #b6bacf (shade was L-20..-30 and too blue); snow 0.93. Dark top-left spruce row moved to
  a bank `y: 2.1` (bases land rows ~150-380 instead of 0-412), colours #595a5d/#606164 (= invpipe of
  the original's (103,105,110) top-left mass), `nosh: true`, f [420, 454], at x -5/-3.5/-2/-0.5.

## Last session
Session 20 = T05 partial as above. check at end: colour 13.5, worst f134 25.4; all other lines pass.
S12 per frame now: 393:7.5 399:7.2 405:5.7 414:5.1 426:9.9 435:13.6 444:13.0 450:15.5 454:16.7
(450/454 regressed 13.1/13.8 -> 15.5/16.7: the near band is sunlit but the original's darkens with
the dive; see Known problems). S01 f0:20.0 9:18.1 21:20.0 31:18.9 (gate helped f31, band still the
dominant error).

## Measured numbers
- check (end of session 20): all lines PASS except colour 13.5 (limit 10), worst f134 25.4 (limit 17).
- S12 band deltas (remake minus original, rows.py on 8-sample stills, shots/still/04xx.jpg):
  f444: 0-140 +3 (good), 140-420 +34 (L +70: dark tree bases end ~row 250-380, original's dark mass
  reaches ~row 300 and its shade streaks below), 420-560 +6/-5/-6 (good), 560-860 +6/+2/-1 (good),
  860-1280 +28 (near band too bright). f450: 860-1280 +44, 0-140 +30, 140-420 +25 (L+62), 420-860 good.
  f454: 0-140 -33 (tree row covers full width now, original's ends at ~60%), 860-1280 +45.
  f426: 0-140 +38 (L+40: dark row too narrow/pale at 426), 420-860 +23..+27 (L+43..+56: original's
  left shade streaks, T15), 860-1280 +7 (good).
- S11 f372: 0-280 L -38..-57 (my left cones dark vs original pale sky/trees = T06), 420-560 +30..+46
  (horizon tree line, T06), 560-840 beanie/rider (T13/T07), 840-1260 +6..+11 before the snow 0.97 fix.
- S01 f9: band rows 870-1150 remake (222,215,215) with walls OFF-frame experiment; with the kept
  session-19 walls the band is rows ~750-1280 too dark (137,154,184 vs original left (154,161,189)
  right (180,179,200) sunlit) — see Known problems. f31 band now gated off ✓.
- S02 f39: 0-420 L -32..-36 / R +35..+43 (glow split), 420-860 -17 (rider, T09), 860-1280 L +24
  (original's long shadow to lower left missing, T15).
- Target snow colours from keys.json (rendered sRGB): sunlit 216-231; shade #8f9bb7..#9aa2b7 in S01;
  S12 shade #9298af; S05 "snowShade" #221f4b is the dark board/boots region, NOT snow.

## Rubric scores
Not reviewed (T05 is a pipeline/look task; the rubric is scored in T18-T21).

## Calibration (how the colours were chosen - reuse this)
`python3 scripts/pipe.py inv <rendered hex>` gives the scene hex that renders as it (ignores bloom,
as the old invpipe did); `fwd` goes the other way. Chain: exposure 1.1 -> per-channel ACES fit ->
contrast 1.02 -> sat 1.05 -> sRGB (src/film.js COMP_FRAG). Verified: inv(86acc2)=#6e8aa1;
inv(67696e)=#595a5d (S12 dark spruce); inv(6e8cb1)=#5e708d; inv(7c96b4)=#677891 (S11 top).
Per-shot `sky.top` hexes in the shot files are scene hexes: keep in sync if film.js post knobs change.
Snow albedo (`snow`) is a WEAK lever for sunlit snow: ACES shoulder compresses 0.99->0.93 to <1/255;
use light intensities/colours instead when sunlit snow reads too bright.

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
- DECOR: per-shot arrays `decor` drawn by `decorGroup`; `d.y` sinks (or with +y lifts: used as a bank
  for the S12 dark row), `d.sx` narrows the fir, `d.f` frame window, `d.nosh` stops shadow casting,
  `t: "bank"` snow box, `t: "hill"` sphere, `d.c` overrides the fir colour. Decor is NOT measured by
  place/horizon gates, but the COLOUR gate sees every decor pixel.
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
- **Reference frames are 3-digit padded**: reference/frames/060.jpg, reference/frames/444.jpg.
- GLSL: `half` is a reserved word (snow.js hit it); `mulberry32()` returns a FUNCTION - use `makeRng()`
  for `{next,...}`.
- **three.js: `visible=false` objects do NOT cast shadows** (projectObject returns early); shade
  casters are visible meshes placed off-screen, and shade `f` windows use hidden = no shadow on purpose.
- **Shade-band geometry**: sun base dir (-0.85,0.31,0.495) (= normalize of the default sunPos
  [-6,2.2,3.5]), elevation ~18 deg: a wall of height h throws its shadow 3.15*h along
  n=(0.864,0,-0.503) from its base line; a wall along x at z0 shades z0..z0-1.57*h. **The shadow
  edge of any straight wall runs at dx/dz = -1.72 in world** - far steeper than the original's
  S01 foreground band edge, so no wall placement can make "left shaded, right sunlit" there (session
  20 proved it by construction). A shade wall must END left of the frame's left edge at its depth
  (frame half-width at f444 z -18 is 1.45 m: wall edge -3.5), or it stands in frame as a slab.
- **Shade casters with `f` are switched off outside the window by shadeWindow() in applyShot.**
- **Decor trees cast shadows by default** (they darkened lit ground: S01 rows 700-870, S12 rows
  420-860): set `nosh: true` where the original's trees stand lit.
- **The colour gate compares 90x160 downsampled Lab means in 144 cells**; zone strings top/mid/low are
  remake-minus-original per third of the picture height. Use rows.py on stills to steer per band.
- **eval after seek shows the light positions RESET by applyShot, not the ones the drawing used**
  (film.js placeLight moves them during drawings); don't debug light direction from eval.

## Known problems / blockers
- T05 left (mean 13.5 vs 12; split T05b for the remainder as planned):
  - S05 24.7 / S02 19.8: rider too big/too high vs the original's crouch (mid zone L+15..+20 in S05,
    -17 in S02): T09 pose work, do NOT redo in T05. S02 top L/R split +-35 = glow spread (sunAmt 1.0
    now); its mid is the rider.
  - S01 19.2: the foreground shade band (rows ~750-1280, too dark and full-width where the original
    is left-only) cannot be built from mod.shade walls (edge-slope proof above): T06 should place the
    left spruces that cast it, or T15 spray. Top zone a-7 b-6 = my dark cones vs original's
    snow-laden spruces = T06. f21 20.0: original band rows 700-1000 partial.
  - S12 10.5: 450/454 near band (rows 860-1280) +44/+45: the original's near band darkens with the
    dive ((189,184,195) at 444 -> (169,168,186) at 454) while mine stays sunlit - try a second shade
    wall gated f [448,454] at z ~-15 with a brighter shade light, or accept for T15. 140-420 L +54..+70
    at 444-454: raise the dark row bank (y 2.1 -> ~3.0) or grow s so the dark mass reaches row ~380.
    0-140 at 426 +38 and 454 -33: the row's coverage/colour per frame = T06 skyline. 426 420-860 L
    +43..+56: original's left shade streaks = T15.
  - S13 16.1 / S03 14.4 / S15 13.7 (498-513 a+19..+28) / S16 13.4 (526/531 a+15..+17): prop and
    banner colours (house walls read near-black maroon in shade at S12/S13; 2027 banner reads green)
    = T11-T13, not T05.
  - S04 15.8 / S09 13.0 / S11 top+horizon bands: tree shape/density/colour = T06.
- T06 skyline residuals: S09/S12/S17 rows are bare pale cones; S10 360 window ends at 345; original
  trees are snow-laden spruces with baubles and lights; S11/S12 dark rows are stand-in cones.
- The 10 pose reads left by T03d3 (S05 126/134, S07 204/211, S10 309/333, S11 361) are T09/T10's.
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); rider stand-in poses (T08/T10); S16 526 object row vs groove (T16); S15 502-511 board
  detached under boots (T10/T15); S12 near-foreground beanie at 420 (placement).

## Next step
1. Done-when sheets (the half of T05 still missing): `compare S01 S02 S04 S09 S12 S14`, open every
   sheet, and NAME the snow light/shade colours per shot in this handoff, e.g. "S01 sunlit (222,213,214)
   / shade (150,160,186) vs original (...)". Fix only sky/snow/light mismatches the sheets reveal.
2. S12 quick wins if time: second shade wall f [448,454] for the near band; bank y 2.1 -> 3.0.
3. Then SPLIT T05: mark T05 done for what it owns (sky gradient, per-shot light/snow rig, shade-band
   machinery, flakes/glints, S02 sunset, S12 dive shade) and create **T05b** "colour-gate remainder:
   prop/banner/tree/rider colour reads that block the colour gate" with Done when = check colour
   mean <= 12 and worst <= 17, listing S05/S02 (T09), S04/S09/S11 tops (T06), S03/S13/S15/S16 props
   (T11-T13), S01 band (T06/T15) as the named owners. Tick T05 [x] only when mean <= 12 OR the split
   is done and the sheets are named; otherwise keep [~].
4. Tick tasks, rewrite handoff, commit, task_complete.