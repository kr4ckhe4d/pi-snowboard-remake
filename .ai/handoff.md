# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10c (board lies along the snow, points the right way, shows the right side) is **PARTIAL - sheet
pass round 1 done, strip re-verification left**. Session 43: re-ran the full check after the S07
184/188 removal (ground improved to 2/242, log out/check-t10c-sheets.log); looked at all six
Done-when compare --zoom rider sheets (S05/S06/S07/S08/S12/S14) and all twelve strips; fixed the
board texture inversion (capybara.js boardTexture now `tex.flipY = false` - the snowflake band was
on the geometric BOTTOM, the plain face on the deck the boots stand on, opposite of the original's
snowflake top and of project.md's table; verified with `object board`: stripe groups now at both
ends of the deck); added flat pitch waypoints s06 [164, 0.03] and s15 [500, 0.1] (the last two
ground-gate failures were interpolation between fitted keys); re-signed the S05 345-deg yaw wrap
(120/126 by +2pi) and tried nose re-signs (+-pi) in s02/s03/s04/s09/s11 - **a +-pi boardYaw swap is
NOT render-preserving once roll/pitch tilt the board** (the horizontal part of the face normal
flips against the view): it moved the side gate at 66 S03 / 102 S04 / 264 S09 and the slope gate at
90 S04 / 66 S03, so those five values were REVERTED to the fit; the re-signs were kept only where
check stayed at 0/46 side and 0/68 slope: s03 77, s04 119, s11 384, s02 39/49 (+ holds 35/44),
s05 120/126. End check (out/check-t10c-sheets3.log): ground 0/242, slope 0/68, side 0/46, boots
259/259, place p50 1.1/p90 4.6, size 94% (95% at session start - the texture flip moved a box or
two, still PASS), horizon/glow/texts/player/own-work/errors PASS, colour the pre-existing FAIL
12.2/24.2 (T05c owns it). NOT DONE: the strips on disk for S02/S03/S04/S05/S09/S11 predate the last
reverts - re-run those six strips and look (confirm the stubs are gone and no new artifact); then
T10c can be ticked [x] unless the strips show a new problem.

## Last session
Session 43 = T10c sheet pass. Order: check (start state) -> compare --zoom rider on the six
Done-when shots (log out/compare-t10c-sheets.log) -> opened every sheet and named the differences
(board face inversion everywhere; black boot-sole pads on the deck; bright-pink board vs the
original's deep crimson; pose/upright reads = T19/T20/T21) -> `object board` settled the texture
inversion -> flipY=false -> flat waypoints -> per-shot strips of all twelve shots looked at ->
yaw-wrap scan over every shot's boardYaw track -> nose re-sign experiment -> check (side/slope
regressions found) -> reverts of the five gate-breaking values -> check all green -> decisions,
tasks note, this handoff. The strip scan method and the k~0.06 grazing-camera model for S02 are in
decisions.md (session 43 entry) - read it before touching boardYaw again.

## Measured numbers
- Check at session 43 end (out/check-t10c-sheets3.log): ground 0/242 (was 3 at session start),
  slope 0/68, side 0/46, boots 259/259, place p50 1.1/p90 4.6, size 94%, horizon 94/94, colour
  FAIL 12.2 worst f134 24.2 (pre-existing, T05c), glow/texts/player(60fps)/own-work/errors PASS.
- Mid-session check with the bad re-signs (out/check-t10c-sheets2.log): side 3/46, slope 2/68 -
  kept as the record of why those values were reverted.
- Baseline at session 41 start (what T10c had to beat): ground FAIL 55/242, side FAIL 18/46,
  slope FAIL 22/68, colour 12.3/24.9, place p50 1.8 p90 5.4, size 92%.
- The fit (out/fit-t10c-run2.txt, regenerates identically): per frame boardYaw/boardRoll/
  boardPitch/boardOff. Slope offsets of note: f212 +17, f455 +12 (inside the 20 deg gate); f198
  board x0.72 (points-at-camera box); boardOff hit its search range on f170/f192/f354/f507/f426.

## Rubric scores
Not reviewed (T10c is a geometry/pose task; rubric scored in T18-T22).

## Calibration (reuse this)
- `node scripts/fit-t10c.mjs [shots...]` re-fits (25 s for all 15, deterministic); `--dbg <frame>`
  prints per-term errors. `--tracks` is HALF-WIRED (do not use). The err totals are inflated by
  pre-existing head/body residuals - read the per-term --dbg breakdown, never the total.
- The fit determines boardYaw only mod pi (the board's ends are alike): consecutive fitted keys can
  carry opposite nose assignments. Pitch limit +/-0.125 rad on non-jump keys; tilt ROUNDED by the
  tool, fails at > 7; roll reduces tilt. Side physics: with the board in front of the camera the
  -cos(yaw)*sin(roll)*dz term dominates.
- The ground trick makes `low` irrelevant outside the jumps; in the jumps the posed low counts.
- Tool gate details (tools/film.mjs): onSnow = f < 501 && outside JUMPS [[167,184],[346,360],
  [503,516]] +-2; ground samples EVERY 2ND frame 0..516; slope/side sample only keys.json key
  frames; the ground gate allows 3% off. In S02's grazing camera (y 0.2) the board's screen line is
  compressed (k ~0.06): only yaw near +-90 deg (board pointing at the camera) reads as a stub.
- Older calibration (still valid): `python3 scripts/pipe.py inv/fwd` for colour; material
  correction recipe new_albedo = l2s(lin(albedo) * lin(inv(target)) / lin(inv(current)));
  Montserrat 800 text metrics; the check's 90x160 10x10-cell Lab diff is the only unbiased colour
  reader; `still` only overwrites the frames you list (stale stills lie); `strip` samples frames
  EVENLY SPACED across the shot and ONE SHOT PER RUN (a multi-shot run writes one combined sheet
  showing only the first shot's frames).

## Gotchas (carry forward every one that still applies)
- **T10c (sessions 41-43, do not regress): the board's rotation order is YXZ; ALL board channel
  values in s02-s15 are the session-41 fit typed in session 42, plus the session-43 waypoints and
  the kept re-signs (s03 77, s04 119, s11 384, s02 39/49+holds, s05 120/126). A +-pi boardYaw
  re-sign is NOT render-preserving when roll/pitch tilt the board - it moves the side/slope gates;
  any re-sign must be verified with a check run before keeping. The fitLocks of s02/s04/s15 hold
  the fit's values for the offline fitter only.**
- **The board canvas texture needs `tex.flipY = false` (capybara.js boardTexture): the pattern band
  is drawn at canvas rows 128-221 and with the default flipY lands on the geometric BOTTOM. The
  geometric TOP (where the boots stand) must carry the snowflakes/stripes like the original.**
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room). **Never run two
  film.mjs commands in parallel** (a second run hangs while the first runs).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box IS counted but its
  centre is biased inward; some place error is unavoidable, don't chase below ~2%.
- **A covered box is trimmed where the rider hides it: only the centre row is true - never its centre-x or height.**
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot`; add new ones there too or `repeat` will fail.
  (boardRoll/boardPitch/boardYaw are written every frame; a shot WITHOUT a channel draws 0.)
- **applyLight must reset every light position it touches (sun AND sky) each applyShot.**
- Never start `Audio.play()` at page load; the page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips toward -x; headTilt + tips head top toward -x; headTurn + turns the
  face toward picture-right; arm pitch negative swings the arm FORWARD; armL is body-local x -0.17.
- **Arm sides rotate with yaw**: project local +/-x through the yaw before assigning.
- **The rig has NO elbow/ankle/knee** (legs are stretched capsules, boots rigid on the board); a CROUCHED
  rider cannot be represented; riderScale pivots at the body centre. Straight T-pose arms read x1.4-1.7.
- **Changing lean at a key slides the fitted head/body ~0.74*Delta-lean world units**; re-centre root pos by hand.
- **boardOff is root-local**: re-rotate by -(new-old) yaw when yaw changes; boardOff.z stays ~0 under the boots.
- **The fitter's numbers compensate whatever orientation the pose had**: when a yaw/orientation is fixed by eye,
  re-centre the boxes by hand afterwards. **fitLock only constrains the offline fitter, never applyShot.**
- **The fitter will use any free channel to fake sizes.** Lock pose channels set by eye in fitLock.
  `--recenter` is the safe mode; in recenter mode the fitLock values STILL override the typed tracks.
- The fitter's yaw/lean are untrustworthy: read facing from the sheets (goggle/muzzle visibility decides).
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame.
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
- **BOARD (session 26 + 43, do not regress)**: span 0.88, width 0.22, rocker `4.0*(|x|-0.26)^2`;
  the canvas bands land INVERTED vs the code comment unless flipY=false - see the gotcha above; use the
  normals to decide which face shows, the texture now matches them.
- **T11 (session 33)**: snowman/bauble carry INNER groups at 0.72/0.83; measure a rendered box with eval
  (Box3().setFromObject + corner.project(camera)) before trusting file dimensions. Gift bow loops are solid
  flattened spheres. Bauble/snowman names are cylinder-section meshes at +z with textCanvas aspect = arc/height.
- **T12 (sessions 34-36)**: bell STANDS SUNK IN A SNOW HEAP (track y 0.30 on decor hills); wreath loose balls
  live in extras.wreath; stocking toe points picture-LEFT; bell gold engraved row at canvas y 0.62-0.71; ribbon
  ends are horizontal swallowtail ExtrudeGeometry at band height (no z tilt); gold crown stays.
- **The measured boxes, not the project.md size table, decide model scale.**
- **T10b gotchas (carry all)**: ground trick NOT idempotent (reset rider.root.scale to RIDER_BASE every applyShot);
  fitter measures body WITH boots, board WITHOUT; fit-t02.mjs needs its canvas shim; LIM y [-0.1,2.6] binds on
  S04/S05/S07/S08; S02 camera at y 0.2 so k ~1.6-1.9; leg-bridge anchor MUST stay at boot top (boot-local y 0.185)
  in main.js AND fit-t02.mjs; stretched legs cover part of the boot top (accepted).
- **T13 (session 39)**: props.js is mat/withLabel + re-exports only. The house roof must stay thin brown tiles
  with snow on the UPPER slope only. Banner digits are a gold MeshStandardMaterial with the text canvas as
  map+bump at plane 0.44. If you change a model's envelope, re-run `check` and the `places` list in out/check.json.
- **T05b (session 40, do not regress)**: **`withLabel(group, mesh, unlit)` sets `mesh.material.color` to its
  third argument**. Golds stay warm in shade because metalness is <= 0.4 everywhere (bell 0.7 -> 0.3): keep it.
  Tree fir must stay desaturated grey-green (#aab4ad tint over #56685c needles).
- **Stale stills lie**: `node tools/film.mjs still fX` overwrites only the frames listed.
- **`strip` samples frames EVENLY SPACED across the shot**, not the key frames; ONE SHOT PER RUN.
- **Depth order against props is part of the read**: check occlusion edges on sheets.
- `compare` prints per-box dx/dy and size; By-shot place in `check` is the MEAN over the shot's boxes.
  Compare sheet panels are HALF the sheet width: measure inside a panel, not across the sheet.
- **The size gate and the horizon gate sample ONLY the keys.json key frames**; horizon is geometric.
- **Scaling a group about its own origin does not move its projected box centre** (headScale).
- **riderScale moves the boots whenever rk != 1**; headScale does not.

## Known problems / blockers
- T10c residuals (for the next session's sheet/strip pass): S04 board tilt wobble at 83-88 and
  97-101 (the kept fit yaws sweep there; fixing needs a check-verified re-sign or added waypoints);
  S02 stub at 36-38 (shortened by the holds, the path still crosses +-90 deg fast); S06 165-166
  pop-onset foreshortening (accepted, inside the jump approach); boot SOLE PADS read as black
  rectangles on the deck wherever the deck is seen from above (S07 204/211, S08 all, S12 393-450,
  S14 all) - the sole box (0.132 x 0.20) is wider than the boot sphere at its waist: T19 (already
  owns "boots read as round balls close up"); board reads BRIGHT pink vs the original's deep crimson
  in sunlight (S07 204/211, S08, S12, S14) - colour, T05c; S08 stocking reads near-black at 219-229
  while the original's lit crimson is bright there (label light window / shade) - T14/T20; S15 497
  shows the banner at the top where the original has none and 516 puts the rider at the RIGHT edge
  where the original shows only the board tip at the LEFT - T21; S12 tree mass + hard shade band at
  424-454 - T19/T21; inter-key nose swaps in s06 144-150, s12 393-454, s10 ground keys are
  invisible at those shots' scale - accepted.
- Colour mean 12.2 vs limit 10, worst f134 24.2 vs 17 - T05c, reached by T15/T19/T20/T21.
- T05b residuals accepted: f258 fir #4e623a vs #494f40, S01 fir #606d47 vs #29392c; S02 glow look
  untouched (T19); pants kept #efe6d8.
- T13 residuals: f456 house sign text partly occluded (T21); beanie crown ribs a touch fine (T19).
- T10b residuals open: S03 f54 root y (T19); S11 361 board floats 0.133 (T21); S06 169 board
  edge-on (LOOK at it on the S06 sheet); stretched legs cover part of the boot top (accept).
- T12/T11/T10/T08/T06 residuals accepted: see the session-40 list (stocking dy, wreath dy,
  snowman/bauble boxes low, S11 boot/deck gap, S13 sole sliver, S14 483 lean, S15 hop board y,
  S10 333 lean + spin board dark middle, board tip curl banana, knee-pad ribs, S09 crowns,
  S04 pillow rolls, S03 row residual, close-range trees whiter).
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S12 near-foreground beanie at 420; S02 missing
  long rider shadow (T15).

## Next step
1. **T10c finish (the only work left)**:
   a. `node tools/film.mjs strip S02`, then S03, S04, S05, S09, S11 (one run each) - OPEN each and
      look: the board must turn smoothly with no edge-on stub sweep between keys and still lie on
      the snow; the S05 strip (the combined one on disk is stale) must show the board at the lower
      left at 120-134 like the original.
   b. If a stub sweep remains in a shot whose gates have slack, fix with ADDED WAYPOINTS at yaw
      values that keep the path away from +-90 deg (mod 2pi), or a +-pi re-sign - then run the full
      check and confirm side stays 0/46 and slope 0/68 before keeping it (session 43 lesson).
   c. Then tick T10c [x] in .ai/tasks.md, rewrite this handoff, commit, task_complete.
2. After T10c: **T14 labels that light up** (glow gate passes; left: halo + light on the
   surroundings at the lit moments, cyan goggles/headphones 450-463; Done when check passes glow
   and S03/S08/S10/S13 sheets show the same halo), then T15 (effects), T16 (closing map), T17
   (music), and the reviews T18-T22 which close T05c's colour frames. Do NOT re-pick T05b: its
   colour-only half is exhausted.