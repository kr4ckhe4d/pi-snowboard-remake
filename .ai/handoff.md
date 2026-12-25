# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10c (board lies along the snow, points the right way, shows the right side) is **NEARLY DONE -
only the Done-when sheets are left**. Session 42 typed the whole fit: all 83 board-box key frames
of `out/fit-t10c-run2.txt` (boardYaw/boardRoll/boardPitch/boardOff, radians 2dp) are now in
`src/shots/s02..s15.js`; the missing channels were added (boardRoll in s02-s06 + s09-s15,
boardPitch in s02-s04 + s09/s12/s13, boardYaw in s14); the stale fitLocks of s02/s04/s15 now hold
the fit's values; S07's old-order 184/188 waypoints were REMOVED (their pitch left the board 11 deg
steep at 188, outside the jump window - the 180->192 fit interpolation covers the landing-spin).
Verified two ways: (1) a Node import of every shot reproduces the fit exactly at all 83 frames;
(2) `node tools/film.mjs check` (log `out/check-t10c-typed.log`): **ground PASS 3/242, slope PASS
0/68, side PASS 0/46, boots PASS 259/259**, place p50 1.8->1.1 / p90 5.4->4.6, size 92->95%,
horizon/glow/texts/player/own-work/errors PASS, colour the pre-existing FAIL 12.2/24.2 (was
12.3/24.2 - improved slightly; T05c owns it). Every gate of T10c's Done-when now passes; what is
NOT done is the second half: look at the sheets (`compare S05 S06 S07 S08 S12 S14 --zoom rider` +
`strip` of the same, then a glance at S01-S04/S09-S11/S13/S15) and fix what they show. A smoke
`still f188 f164 f500 --samples 1` rendered fine after the S07 edit, but the FULL check has not
been re-run since that edit - re-run it once the sheet fixes are in.

## Last session
Session 42 = T10c typing. Order: read handoff/tasks/fit script/fit output/keys.json/tool gates ->
read every shot file -> typed the fit into s02-s15 with targeted edits (all 83 frames verified by
a Node import comparing track values to the fit table: "all fitted frames match") -> updated the
three fitLocks (s02 object -> function with per-frame boardYaw; s04 O-map boardYaw ->
3.73/2.61/2.72; s15 boardYaw map -> the run2 fit values + boardPitch 501: 0.4) -> ran the full
check (all four T10c gates PASS, place/size IMPROVED, colour pre-existing fail) -> removed S07's
184/188 waypoints (the f188 tilt-11 residual) -> decisions.md, tasks.md note, this handoff.
The 3 remaining ground-frame failures (S06 f164 8 deg, S15 f500 18 deg; S07 f188 should be gone
now but re-verify) are INTERPOLATED frames between fitted keys - inside the 3% gate, accepted;
optional flat-waypoint fixes are in decisions.md.

## Measured numbers
- Check at session 42 end (out/check-t10c-typed.log): ground PASS 3/242 (worst S06 164 8 deg,
  S07 188 11 deg [pre-edit number; re-check], S15 500 18 deg), side PASS 0/46, slope PASS 0/68,
  boots PASS 259/259, place p50 1.1 / p90 4.6 (2 not in picture), size 95%, horizon 94/94,
  colour FAIL 12.2 worst f134 24.2, glow/texts/player(60fps)/own-work/errors PASS.
  By-shot place: S01 2.2 S02 2.6 S03 2.2 S04 1.8 S05 3.6 S06 1.0 S07 2.1 S08 2.0 S09 1.6 S10 5.4
  S11 0.6 S12 1.4 S13 0.8 S14 1.2 S15 1.0 S16 1.7 S17 1.4 (all improved or flat vs baseline).
- Baseline at session 41 start (the numbers T10c had to beat): ground FAIL 55/242, side FAIL 18/46,
  slope FAIL 22/68, colour 12.3/24.9, place p50 1.8 p90 5.4, size 92%. Log:
  out/check-t10c-baseline.log.
- The fit (out/fit-t10c-run2.txt, regenerates identically): per frame boardYaw/boardRoll/boardPitch/
  boardOff + achieved slope/side/tilt/low/size/centre. Slope offsets of note: f212 +17, f455 +12
  (inside the 20 deg gate; the side constraint binds f212), f114/f459/f134/f90/f84/f78 +4..+5.
- Frames with NO board box keep old/interpolated values: S01 all (boardYaw-only track, a no-op
  under the order change), S03 54, S04 96, S06 135, S07 177/184/188 (184/188 now removed),
  S09 272, S11 366, S12 435, S15 495/497/525.

## Rubric scores
Not reviewed (T10c is a geometry/pose task; rubric scored in T18-T22).

## Calibration (T10c-specific, reuse this)
- `node scripts/fit-t10c.mjs [shots...]` re-fits (25 s for all 15, deterministic); `--dbg <frame>`
  prints per-term errors of the top poses for one frame. `--tracks` is HALF-WIRED (do not use).
  The err totals are inflated by pre-existing head/body residuals (S04 f108 head y-86, S10 f339
  head y-121, S02 body ~70 px, S07 f180 head) that are CONSTANT in the board pose - read the
  per-term --dbg breakdown, never the total.
- Pitch limit +/-0.125 rad on non-jump keys (jump windows [-2.6, 2.6]); tilt is ROUNDED by the tool
  and fails at > 7; roll reduces tilt. Side physics: with the board in front of the camera the
  -cos(yaw)*sin(roll)*dz term dominates, so top/underside is decided by the SIGN OF roll*yaw and
  the distance - a 40-60 deg carve with the deck tilted away shows the underside.
- The ground trick makes `low` irrelevant outside the jumps (scaling about the camera is
  projection-invariant); in the jumps (w=1, k=1) the posed low counts: inAir frames 171-181/350-
  357/507-513 need low >= 0.05 - the typed tracks interpolate them safely (all fitted in-air keys
  have low >= 0.15; the even interpolated frames land 0.2-1.3 - verified by the check's ground PASS).
- Tool gate details (tools/film.mjs): onSnow = f < 501 && outside JUMPS [[167,184],[346,360],
  [503,516]] +-2; ground samples EVERY 2ND frame 0..516; slope/side sample only keys.json key
  frames; the ground gate allows 3% off (242 frames -> 7).
- Older calibration (still valid): `python3 scripts/pipe.py inv/fwd` for colour; material
  correction recipe new_albedo = l2s(lin(albedo) * lin(inv(target)) / lin(inv(current)));
  Montserrat 800 text metrics; the check's 90x160 10x10-cell Lab diff is the only unbiased colour
  reader; `still` only overwrites the frames you list (stale stills lie).

## Gotchas (carry forward every one that still applies)
- **T10c (sessions 41-42, do not regress): the board's rotation order is YXZ; ALL board channel
  values in s02-s15 are the session-41 fit typed in session 42. Do not "restore" any old value -
  every number typed before session 41 meant something else. The fitLocks of s02/s04/s15 now hold
  the fit's values (s04's O-map holds world-equivalent values under its locked rider yaw - see
  decisions.md session 42); a later fit-t02 run will no longer override the typed tracks with
  old-order values.**
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room). **Never run two
  film.mjs commands in parallel** (a second run hangs while the first runs).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box IS counted but its
  centre is biased inward; some place error is unavoidable, don't chase below ~2%.
- **A covered box is trimmed where the rider hides it: only the centre row is true - never its centre-x or height.**
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot`; add new ones there too or `repeat` will fail.
  (boardRoll/boardPitch/boardYaw are written every frame; a shot WITHOUT a channel draws 0 - all
  shots that need them now DECLARE them.)
- **applyLight must reset every light position it touches (sun AND sky) each applyShot** (film.js lens()
  re-derives the wobble base from the positions).
- Never start `Audio.play()` at page load; the page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips toward -x; headTilt + tips head top toward -x; headTurn + turns the
  face toward picture-right; arm pitch negative swings the arm FORWARD; armL is body-local x -0.17.
- **Arm sides rotate with yaw**: at yaw ~-0.7 armL extends picture-LEFT-away; at yaw ~pi (BACK to camera) the
  original's raised arm at picture-LEFT is armR. Project local +/-x through the yaw before assigning.
- **The rig has NO elbow/ankle/knee** (legs are stretched capsules, boots rigid on the board); a CROUCHED
  rider cannot be represented; riderScale pivots at the body centre. Straight T-pose arms read x1.4-1.7.
- **Arm angle reads**: spread 0.8 ~45 deg below horizontal; 1.2-1.5 pitch ~0 = balance arms; ~1.9-2.3 with
  pitch -0.3..-0.5 on ONE arm = that arm up; BOTH [~2.0,-0.4,0] = the V raise of the S15 hop.
- **Changing lean at a key slides the fitted head/body ~0.74*Delta-lean world units**; re-centre root pos by hand.
- **boardOff is root-local**: re-rotate by -(new-old) yaw when yaw changes; boardOff.z stays ~0 under the boots.
- **The fitter's numbers compensate whatever orientation the pose had**: when a yaw/orientation is fixed by eye,
  re-centre the boxes by hand afterwards. **fitLock only constrains the offline fitter, never applyShot.**
- **The fitter will use any free channel to fake sizes.** Lock pose channels set by eye in fitLock.
  `--recenter` is the safe mode (only root pos + boardOff move) - and in recenter mode the fitLock
  values STILL override the typed tracks for the locked channels (cur[] is built from the locks).
- The fitter's yaw/lean are untrustworthy: read facing from the sheets (goggle/muzzle visibility decides).
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame; for the
  recenter type a shot's pos+boardOff at ALL its fitted keys or NONE.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- `keys.json` box names can be wrong (S09/S10 "bell" at 327/333 are wreath balls; 264/300/345 bell clipped).
  (S03 f54 "board" box actually contains the gift's bow - the board pair measured there is garbage.)
- Stand-in/real prop origins: bell bottom rides at track y 0.30 on a decor snow heap; wreath/beanie/house sit on
  y 0. Real heights: beanie ~0.78, house ~0.75, banner cloth 1.81x0.42 centred y 1.36, tree 2.0 at s=1.
- **T03d: rider rig scaled 1.15 (RIDER_SCALE); board long axis local +X, width +Z, top +Y.**
- **DECOR: per-shot arrays `decor` drawn by `decorGroup`; `d.y` sinks/lifts, `d.sx` narrows, `d.f` frame window,
  `d.nosh` stops shadow casting, `t: "bank"`/`"hill"`/`"tree"`. Instanced per (look|nosh|variant).**
- **A decor tree between the camera and the rider hides the rider at far keys** (S01).
- **Lifting a decor row with +y exposes brown trunk cylinders** (S12 f450): keep rows at y <= ~0.9.
- Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525; 488-492 is a PAN (banner out of picture).
- `node_modules/three` symlink exists for Node-side three imports; gitignored.
- **T04/film.js**: scene renders LINEAR into a half-float target; post shader tone maps; stage() unaffected.
- GLSL: `half` reserved; `makeRng()` not `mulberry32()`.
- **three.js: `visible=false` objects do NOT cast shadows.**
- **Shade casters with `f` are switched off outside the window by shadeWindow() in applyShot.**
- **Decor trees cast shadows by default**: set `nosh: true` where the original's trees stand lit.
- **The original's tree look changes with distance**: 45% cap + shoulder pillow is the compromise.
- **HEAD (session 25, do not regress)**: goggle lens a shallow visor in FRONT of the face, opacity ~0.16 +
  depthWrite false; hood rim hole wide; NO strap over the crown; carved T = two dark capsules; eyes thin dashes.
- **BOARD (session 26, do not regress)**: span 0.88, width 0.22, rocker `4.0*(|x|-0.26)^2`; UV bands LAND INVERTED
  vs the code comment (snowflakes/gold on geometric BOTTOM). Use the normals, do not repaint.
- **T11 (session 33, do not regress)**: snowman/bauble carry INNER groups at 0.72/0.83; measure a rendered box with
  eval (Box3().setFromObject + corner.project(camera)) before trusting file dimensions. Gift bow loops are solid
  flattened spheres. Bauble/snowman names are cylinder-section meshes at +z with textCanvas aspect = arc/height.
- **T12 (sessions 34-36, do not regress)**: bell STANDS SUNK IN A SNOW HEAP (track y 0.30 on decor hills); wreath
  loose balls live in extras.wreath; stocking toe points picture-LEFT; bell gold engraved row at canvas y
  0.62-0.71; ribbon ends are horizontal swallowtail ExtrudeGeometry at band height (no z tilt); gold crown stays.
- **The measured boxes, not the project.md size table, decide model scale.** A reshape that shortens a model's
  envelope moves every gated box's centre DOWN and its size down - re-derive track y / inner scale from compare.
- **T10b gotchas (carry all)**: ground trick NOT idempotent (reset rider.root.scale to RIDER_BASE every applyShot);
  fitter measures body WITH boots, board WITHOUT; fit-t02.mjs needs its canvas shim; LIM y [-0.1,2.6] binds on
  S04/S05/S07/S08; S02 camera at y 0.2 so k ~1.6-1.9; leg-bridge anchor MUST stay at boot top (boot-local y 0.185)
  in main.js AND fit-t02.mjs; stretched legs cover part of the boot top (accepted); test pre-existing outliers
  with a git worktree at a pre-commit before "fixing".
- **T13 (session 39)**: props.js is mat/withLabel + re-exports only. The house roof must stay thin brown tiles
  with snow on the UPPER slope only. Banner digits are a gold MeshStandardMaterial with the text canvas as
  map+bump at plane 0.44. If you change a model's envelope, re-run `check` and the `places` list in out/check.json.
- **T05b (session 40, do not regress)**: **`withLabel(group, mesh, unlit)` sets `mesh.material.color` to its
  third argument**. Golds stay warm in shade because metalness is <= 0.4 everywhere (bell 0.7 -> 0.3): keep it.
  Tree fir must stay desaturated grey-green (#aab4ad tint over #56685c needles).
- **Stale stills lie**: `node tools/film.mjs still fX` overwrites only the frames listed; always re-render the
  frames you measure after the last code edit.
- **`strip` samples frames EVENLY SPACED across the shot**, not the key frames.
- **Depth order against props is part of the read**: check occlusion edges on sheets.
- `compare` prints per-box dx/dy and size; By-shot place in `check` is the MEAN over the shot's boxes.
  Compare sheet panels are HALF the sheet width: measure inside a panel, not across the sheet.
- **The size gate and the horizon gate sample ONLY the keys.json key frames**; horizon is geometric.
- **Scaling a group about its own origin does not move its projected box centre** (headScale).
- **riderScale moves the boots whenever rk != 1**; headScale does not.

## Known problems / blockers
- T10c residuals (accept or fix in the sheet pass): 3 ground frames off within the gate (S06 f164
  8 deg, S15 f500 18 deg - interpolated lift through the 167-169 pop and the 501 hop tilt;
  optional flat waypoints [164, 0.08] / [500, 0.1] in decisions.md; S07 f188 should be fixed by
  the 184/188 removal - RE-RUN check to confirm 3/242 or better); f212 slope off +17 and f455
  +12 (inside the 20 deg gate, side constraint binds f212); f198 board x0.72 (points-at-camera
  box); f134 board centre d(0,15), f192 d(-11,3), f282 d(-9,-1), f348 d(-10,-1); boardOff hit its
  search range on f170/f192/f354/f507 (box/boz ~0.5) and f426 (boy 0.39) - centring still <= 4 px
  there, a recenter pass could do better.
- Colour mean 12.2 vs limit 10, worst f134 24.2 vs 17 - T05c, reached by T15/T19/T20/T21:
  S05 22.5 (pose, T19), S04 15.3 (missing background spruce wall f96/108, T19 decor), S01 17.8
  (shade band + sky top, T06/T15 - sky NOT to be touched), S02 16.9 (black rider + missing sun/long
  shadow, T19/T15), S03 13.9 (f54 framing, T21), S13 14.7, S16/S17 (map/groove effects, T16).
- T05b residuals accepted: f258 fir #4e623a vs #494f40, S01 fir #606d47 vs #29392c (crown shape +
  shade, T06/T19); S02 glow look untouched (T19); pants kept #efe6d8.
- T13 residuals: f456 house sign text partly occluded (T21); beanie crown ribs a touch fine (T19).
- T10b residuals open: S03 f54 root y (T19); S11 361 board floats 0.133 (T21); S06 169 board
  edge-on (the fit gives it slope +23 vs +22 underside - LOOK at it on the S06 sheet); stretched
  legs cover part of the boot top (accept).
- T12/T11/T10/T08/T06 residuals accepted: see the session-40 list (stocking dy, wreath dy,
  snowman/bauble boxes low, S11 boot/deck gap, S13 sole sliver, S14 483 lean, S15 hop board y,
  S10 333 lean + spin board dark middle, board tip curl banana, knee-pad ribs, S09 crowns, S04
  pillow rolls, S03 row residual, close-range trees whiter).
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S12 near-foreground beanie at 420; S08/S05 boots
  read as round balls close up (T19); S02 missing long rider shadow (T15).

## Next step
1. **T10c Done-when sheets (the only work left on T10c)**:
   a. Re-run `node tools/film.mjs check` once (the full check has not run since the S07 184/188
      waypoint removal; expect ground 2-3/242, everything else as in out/check-t10c-typed.log).
   b. `node tools/film.mjs compare S05 S06 S07 S08 S12 S14 --zoom rider` and `strip` of the same -
      OPEN THE SHEETS and look: the board must lie on the snow like the original's and turn
      smoothly (no half-twists between keys, no board standing on an end, boots strapped on the
      deck, shadow touching). Name the three biggest differences per sheet, fix the biggest.
   c. Glance S01-S04, S09-S11, S13, S15 the same way (the order change touches every shot with a
      pitch/roll channel; S15 especially: the 498-501 turn and the 504-513 hop).
   d. Fix what the sheets show (re-fit the offending frames with `scripts/fit-t10c.mjs --dbg` if a
      number moved); re-run check; then tick T10c [x], rewrite this handoff, commit, task_complete.
2. After T10c: **T14 labels that light up** (glow gate passes; left: halo + light on the
   surroundings at the lit moments, cyan goggles/headphones 450-463; Done when check passes glow and
   S03/S08/S10/S13 sheets show the same halo), then T15 (effects), T16 (closing map), T17 (music),
   and the reviews T18-T22 which close T05c's colour frames. Do NOT re-pick T05b: its colour-only
   half is exhausted.