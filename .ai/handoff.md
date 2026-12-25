# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T05 (snow, sky and light) is `[x]` DONE under the session-20 split rule: the split into T05b is in
tasks.md and the six done-when sheets (S01 S02 S04 S09 S12 S14) were compared with `compare`, opened
with read, and their snow light/shade colours named below. Session 21 moved the colour mean 13.5 ->
13.3 (limit 10): S02 19.8 -> 18.2, S09 13.0 -> 11.8, S14 10.0 -> 9.1; S12 10.5 and S01 19.3
unchanged; worst frame still f134 25.4 (S05 rider pose = T09). Every other check line passes
(repeat 0.00, place median 1.8 / p90 4.4, size 96%, horizon, glow, texts, player 60 fps, no errors).
The mean is NOT <= 12: the remainder is owned by T05b with T09 (rider), T06 (trees), T11-T13 (props)
and T15 (spray/shadow) - see "Known problems". The next todo task is **T06 Trees** (first `[ ]` with
dependencies met; T05b waits on those owners).

Session 21 changes (all committed):
- **src/sky.js**: the sun-glow halo reshaped for S02: was `pow(s,40)*1.6 + pow(s,5)*0.5`, now
  `pow(s,80)*1.6 + pow(s,4)*0.12`. The old wide lobe washed the whole top of S02 to white (top-left
  corner (215,209,215) vs the original's (112,133,170)); the original's halo adds only ~+30 sRGB at
  25-45 deg from the sun. After the change top-left reads (137,135,161) vs (135,147,180).
- **src/shots/s02.js**: sky top #778bae -> #7f92b4 (top-left was -18 G -19 B with the old top and
  the narrow halo); shade lights tried weaker (hemiInt 0.62, ambInt 0.14) and REVERTED to session 20
  (0.8 / 0.22): the remake has no shadow in the sample band at all (botL == botR), so weaker shade
  light only darkened the rider (mid -17 -> -26). The missing long rider shadow is T15.
- **src/shots/s09.js**: sunlit foreground was +22 L over the original at f258: now `snow: 0.88` and
  `light: { sunInt: 5.1 }` (was albedo 0.96, sun 6.7): bottom +10, S09 13.0 -> 11.8.
- **src/shots/s14.js**: sunlit +11 / mid +13: now `snow: 0.91`, `light: { sunInt: 5.9 }`: bottom
  +5/+10, S14 10.0 -> 9.1.
- **src/shots/s12.js**: the dark top-left spruce row recoloured #595a5d/#606164 -> #3f434a/#464a50,
  bank KEPT at y 2.1 (the planned y 3.0 lift was tried and reverted: lifted, the cones show their
  SUNLIT sides, f444 top-left went (116,106,107) -> (161,148,143), and at 450-454 the diving camera
  sees past them, top-left +76..+124). Row now (100,92,94) vs original (72,80,86) at f444.

## Last session
Session 21 = T05 finish as above. check at end: colour 13.3, worst f134 25.4; all other lines pass.
Sheets opened: S01-1, S02-1 (twice, before/after), S04-1, S09-1, S12-3, S14-1, plus a crop of the
S12 f450 top-left (remake vs original) that showed the floating trunks.

## Measured numbers
- check (end of session 21): colour mean 13.3 (limit 10), worst f134 25.4 (limit 17). Per shot:
  S01 19.3, S02 18.2, S03 14.4, S04 15.9, S05 24.7, S06 13.4, S07 12.1, S08 13.4, S09 11.8, S10
  12.2, S11 10.5, S12 10.5, S13 16.1, S14 9.1, S15 13.7, S16 13.4, S17 11.5.
- **The six done-when sheets, snow light/shade colours (remake vs original, sRGB, session 21):**
  - S01 f9: shade band LEFT (143,159,188) vs (152,161,188) - matches keys snowShade #919cb9; the
    original's RIGHT foreground sunlit (170,173,198) is MISSING in the remake (my wall shades the
    full width; geometry proven impossible with straight walls = T06/T15). Mid behind the banner:
    L (185,170,179)/(203,196,200) vs (197,186,195)/(189,182,197) - banner zone = T13.
  - S02 f39: sunlit (196,165,180) vs (201,180,197); the original's SHADE (its long rider shadow
    (179,163,187)) is missing entirely (botL == botR = T15); sky top-left (137,135,161) vs
    (135,147,180); top-right glow wash (206,205,215) vs (173,165,190) = bloom around the disc.
  - S04 f96: sunlit (223,216,217) vs (222,215,214) - matches keys snowLit #e0d7d9; the original's
    mid/top are snow-laden spruce (T06), my pale cones: top-right strip +29+35+42 is tree coverage,
    not sky.
  - S09 f258: sunlit (209,201,205) vs (199,194,203) (+10 after two sun steps from +22); the shade
    band exists but reads warmer/darker than keys snowShade #a1a6b9; mid -12-20-22 = bell/bauble
    gold (T12) + the band.
  - S12 f444: mid-depth shade (158,153,169) vs (154,154,173) - matches; the NEAR band sunlit
    (217,211,214) vs the original's dive-darkening (189,184,195) at 444 -> (169,168,186) at 454 is
    MISSING (+39/+55/+54 = T06/T15); dark top-left row (100,92,94) vs (72,80,86) with floating
    brown trunks at 450 (T06).
  - S14 f471: sunlit (215,207,209) vs (210,203,207) - matches keys snowLit #d3cdd1; mid (187,178,
    191) vs (179,169,181) +8 = pale cones (T06).
- Band deltas used (rows.py thirds, remake minus original, f258/f471/f444): see "Current state".

## Rubric scores
Not reviewed (T05 is a pipeline/look task; the rubric is scored in T18-T21).

## Calibration (how the colours were chosen - reuse this)
`python3 scripts/pipe.py inv <rendered hex>` gives the scene hex that renders as it (ignores bloom);
`fwd` goes the other way. Chain: exposure 1.1 -> per-channel ACES fit -> contrast 1.02 -> sat 1.05 ->
sRGB (src/film.js COMP_FRAG). Verified: inv(86acc2)=#6e8aa1; inv(67696e)=#595a5d; inv(485056)=
#474b4f. Per-shot `sky.top` hexes in the shot files are scene hexes: keep in sync if film.js post
knobs change. Snow albedo is a WEAK lever alone; sunInt moves sunlit snow predictably (S09 6.7->5.1
took +22 -> +10). `scripts/rows.py STILL.jpg ORIG.jpg y0 y1 ...` prints band means but only the
left/right DELTAS: for per-half means use inline PIL crops (see session 21 measurements above).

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
- **Lifting a decor row with +y makes the cones show their SUNLIT sides and exposes the brown trunk
  cylinders floating above the snow at diving camera angles (S12 f450): keep dark rows at low y or
  replace with real snow-laden spruces (T06).**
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
- **Reference frames are 3-digit padded**: reference/frames/060.jpg, reference/frames/444.jpg;
  `still` outputs are 4-digit (shots/still/0444.jpg).
- GLSL: `half` is a reserved word (snow.js hit it); `mulberry32()` returns a FUNCTION - use `makeRng()`
  for `{next,...}`.
- **three.js: `visible=false` objects do NOT cast shadows** (projectObject returns early); shade
  casters are visible meshes placed off-screen, and shade `f` windows use hidden = no shadow on purpose.
- **Shade-band geometry**: sun base dir (-0.85,0.31,0.495), elevation ~18 deg: a wall of height h
  throws its shadow 3.15*h along n=(0.864,0,-0.503) from its base line. **The shadow edge of any
  straight wall runs at dx/dz = -1.72 in world**, while the picture frame widens only ~0.2-0.4 m per
  metre of depth near the camera: a wall can never shade "left shaded, right sunlit" in a near
  foreground band, and its shadow walks right out of a narrow near frame (S01 foreground, S12 f444-
  454 near band: both proven by construction). A shade wall must END left of the frame's left edge
  at its depth, or it stands in frame as a slab.
- **Shade casters with `f` are switched off outside the window by shadeWindow() in applyShot.**
- **Decor trees cast shadows by default** (they darkened lit ground): set `nosh: true` where the
  original's trees stand lit.
- **The colour gate compares 90x160 downsampled Lab means in 144 cells**; zone strings top/mid/low are
  remake-minus-original per third of the picture height. Use rows.py on stills to steer per band.
- **eval after seek shows the light positions RESET by applyShot, not the ones the drawing used**
  (film.js placeLight moves them during drawings); don't debug light direction from eval.
- **S02's sun glow**: the sky shader's halo must stay tight (pow 80 disc + pow 4 flat wash); any
  wider lobe washes the whole top of the frame (see sky.js comment).
- tools/film.mjs was changed OUTSIDE this loop at 20:22 on session 21 (commit 1aedfd9, "ends when
  its output is cut off by head"): the loop never edits the tool; if a check/compare behaves oddly
  with piped output, that commit is the reason.

## Known problems / blockers
- Colour mean 13.3 vs T05b's <= 12; worst f134 25.4 vs 17. Named owners:
  - S05 24.7 / S02 18.2: rider too big/too high vs the original's crouch (mid zone L+15..+20 in S05):
    T09 pose work. S02's mid is the rider; its top-right glow wash (+33 over the original) is bloom
    around the disc - a colour-only fix candidate in T05b (tighter bloom or dimmer disc).
  - S01 19.3: foreground shade band rows ~750-1280 too dark and full-width where the original is
    left-only (left shade matches at (143,159,188) vs (152,161,188); the right sunlit is missing):
    T06 spruces or T15 spray. Top zone = my dark cones vs snow-laden spruces = T06. f21 20.1.
  - S12 10.5: 450/454 near band (rows 860-1280) +55/+54: the original's near band darkens with the
    dive while mine stays sunlit - straight-wall geometry cannot do it (above); dark top-left row
    +28 at 444 with floating trunks and a black canopy at 450: real snow-laden spruces = T06.
  - S04 15.9 / S09 11.8 tops and S14 mid +8: tree shape/density/colour = T06; S09 mid -12-20-22 =
    bell/bauble gold = T12.
  - S03 14.4 / S13 16.1 / S15 13.7 (498-513 a+19..+28) / S16 13.4 (526/531 a+15..+17): prop and
    banner colours (house walls read near-black maroon in shade at S12/S13; 2027 banner reads green)
    = T11-T13.
- T06 skyline residuals: S09/S12/S17 rows are bare pale cones; S10 360 window ends at 345; original
  trees are snow-laden spruces with baubles and lights; S11/S12 dark rows are stand-in cones with
  floating trunks; S04's big tree and S01's dark spruces.
- The 10 pose reads left by T03d3 (S05 126/134, S07 204/211, S10 309/333, S11 361) are T09/T10's.
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); rider stand-in poses (T08/T10); S16 526 object row vs groove (T16); S15 502-511 board
  detached under boots (T10/T15); S12 near-foreground beanie at 420 (placement); S02 missing long
  rider shadow (T15).

## Next step
1. **T06 Trees** (first `[ ]` with dependencies met): spruce models (layers of drooping branches,
   pillow snow clumps, baubles, warm lights), instanced; the right trees at the right places and
   sizes behind every shot; the big one of S04, the dark ones of S01, the rows of S17, the S09/S12
   skyline rows (which also fix the S12 floating trunks and the pale-cone reads), S11's dark row.
   Compare every sheet's background against reference/shots/Sxx.jpg as you go; re-run `check` after.
2. T05b stays `[ ]` until its owners land: after T06/T09/T11-T13, re-run `check` and close the
   colour-only residuals listed there (S02 glow wash, S09 band warmth, S01 band if T06 cannot).
3. Tick tasks, rewrite handoff, commit, task_complete.