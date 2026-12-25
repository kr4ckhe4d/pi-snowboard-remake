# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10c (board lies along the snow, points the right way, shows the right side) is **HALF DONE**.
Done: (1) the board's Euler order is now **YXZ** in `src/models/capybara.js` (`board.rotation.order =
"YXZ"`, matrix = Ry*Rx*Rz) so `boardYaw` = yaw about the vertical (long axis horizontal while pitch 0),
`boardRoll` = carve about the board's own length, `boardPitch` = nose up/down. With the old default XYZ
no yaw+roll could lie flat AND carve, which is why the underside frames at slope 22-44 deg were
unreachable. **Every boardYaw/boardRoll/boardPitch value typed before session 41 now means something
else - do not trust or revert them; they were re-fitted, not translated.** (2) `scripts/fit-t10c.mjs`
fits all 83 board-box key frames against keys.json slope/side + the tool's own box/contact formulas;
it is deterministic and takes 25 s for all 15 shots. (3) The full fit is saved in
**`out/fit-t10c-run2.txt`** (out/ is gitignored; re-running the fitter regenerates it identically):
ALL 68 slope frames within the 20 deg gate (worst f212 off +17, then f455 off +12), ALL 46 side frames
match, no non-jump tilt > 7, board boxes centred within 15 px and sizes x0.72-1.19 (only f198 x0.72,
a points-at-camera box - one box of 370, the size gate needs 90%).
NOT DONE (the whole typing step): the fitted values are **not in the shot files yet**, so the page
currently draws the OLD channel values under the NEW order and the boards will look wrong on every
sheet - that is expected, do not "fix" it by reverting the order. Next session: type the values (exact
recipe in Next step), update the three stale fitLock maps, re-run check, look at the sheets.

## Last session
Session 41 = T10c. Order: baseline check (ground 55/242, side 18/46, slope 22/68, colour 12.3/24.9,
rest PASS - matches the session-40 handoff exactly) -> read the tool's CONTACT/slope/side/ground code
and proved the slope formula equals the TRUE pixel angle of the long axis (x*720 and -y*1280 scale
with the same 16:9 ratio; verified against PCA of the board's crimson pixels in 6 original frames)
-> proved the XYZ order cannot express flat+carve and that three.js order strings map to
matrices ('XYZ' = Rx*Ry*Rz, 'YXZ' = Ry*Rx*Rz, verified numerically with the vendored three)
-> changed the order in capybara.js -> wrote
scripts/fit-t10c.mjs (canvas shim, pixelBox clipped exactly like the tool's MEASURE, contact() with
the tool's own tilt/slope/side formulas, leg bridge + riderScale/headScale/boardScale reproduced from
applyShot, coordinate descent over yaw/roll/pitch/boardOff with 8 seeds, per-term --dbg output) ->
run 1 showed pitch pinning at the +/-0.12 limit with tilt 6-7 -> raised the limit to +/-0.125 rad
(7.17 deg rounds to 7 = passes the "> 7 rounded" gate; 0.13 = 7.45 is the last safe) and the tilt
penalty threshold to 5.5 -> full run 2: every gate target met -> --dbg on the four worst frames showed
the big err numbers are PRE-EXISTING head/body box residuals (constant in the board pose, they cannot
bias the search) -> saved the fit, decisions, tasks note, this handoff, commit.

## Measured numbers
- Baseline check at session 41 start (OLD state, the numbers T10c must beat): ground FAIL 55/242
  (worst S08 222 45 deg, S06 150 36, S14 478 20, S07 198 17, S15 500 11, S11 372 10), side FAIL
  18/46, slope FAIL 22/68 (454 -51 vs +42, 169 -56 vs +22, 231 -34 vs +40, 120 -26 vs +42, ...),
  colour FAIL 12.3/24.9; place p50 1.8 p90 5.4, size 92%, boots 259/259, horizon/glow/texts/player/
  own-work/errors PASS. Log: out/check-t10c-baseline.log.
- The fit (out/fit-t10c-run2.txt): per frame boardYaw/boardRoll/boardPitch/boardOff + achieved slope
  vs target + side + tilt + low + size x + centre d(). Slope offsets of note: f212 +17 (top side
  constrains the roll), f455 +12, f114/f459/f134/f90/f84/f78 +4..+5, everything else <= +4 or 0.
  f120 needed pitch 0.12 + roll 0.63 to reach slope +42 (Claude's trial said 6 deg - confirmed).
- Frames the fitter did NOT fit (no board box): S01 all (boardYaw-only channel, order change is a
  no-op there), 54/57-style unfitted keys of other shots keep their old values for interpolation.

## Rubric scores
Not reviewed (T10c is a geometry/pose task; rubric scored in T18-T22).

## Calibration (T10c-specific, reuse this)
- `node scripts/fit-t10c.mjs [shots...]` fits; `--dbg <frame>` prints per-term errors of the top
  poses for one frame; `--tracks` is HALF-WIRED (the print block exists in the file but the per-frame
  push into `outTracks` was the edit that failed - either finish it or type the values by hand from
  out/fit-t10c-run2.txt). Deterministic: same file state -> same numbers.
- The err numbers are inflated by pre-existing head/body residuals (S04 f108 head y-86, S10 f339
  head y-121, S02 body ~70 px, S07 f180 head): they are CONSTANT in the board pose, so read the
  per-term --dbg breakdown, never the total, when judging a frame.
- Pitch limit: +/-0.125 rad on non-jump keys (see Current state); jump-window keys [-2.6, 2.6].
  tilt is ROUNDED by the tool and fails at > 7; roll reduces tilt (tilt ~ asin(cos(roll)*sin(pitch))).
- Side physics at a flat board: side = dot(board local +Y, cam - origin) > 0; with the board in front
  of the camera the -cos(yaw)*sin(roll)*dz term dominates the +cos(roll)*dy term, so top/underside is
  decided by the SIGN OF roll*yaw and the distance - a 40-60 deg carve with the deck tilted away from
  the camera shows the underside. The underside frames (78, 114, 156, 211, 231, 239, 240, 249, 291,
  333, 455, 459, 464, 488 + jump frames) are deep carves or air - the fits reach them with roll
  +/-0.3..0.8.
- The ground trick makes `low` irrelevant outside the jumps (scaling about the camera is
  projection-invariant), so boardOff-y drift is err-neutral there; in the jumps (w=1, k=1) the posed
  low is what counts: inAir frames 171-181/350-357/507-513 need low >= 0.05, and the INTERPOLATED
  even frames 172/176/178/350/352/356/508/512 are not fitted - verify them after typing.
- Older calibration (still valid): `python3 scripts/pipe.py inv/fwd` for colour; material correction
  recipe new_albedo = l2s(lin(albedo) * lin(inv(target)) / lin(inv(current))); Montserrat 800 text
  metrics; the check's 90x160 10x10-cell Lab diff is the only unbiased colour reader; `still` only
  overwrites the frames you list (stale stills lie).

## Gotchas (carry forward every one that still applies)
- **T10c (session 41, do not regress): the board's rotation order is YXZ. All board channels are
  re-fitted under it. The fitLock maps in s02.js (`boardYaw: 0`), s04.js (O-map boardYaw at 78/84/90)
  and s15.js (boardYaw map + boardPitch 501: 0.37) STILL HOLD OLD-SEMANTICS VALUES - update them to
  the fitted numbers when typing, or a later fit-t02 run will override the typed tracks with values
  that mean something else now.**
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room). **Never run two
  film.mjs commands in parallel** (a second run hangs while the first runs).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box IS counted but its
  centre is biased inward; some place error is unavoidable, don't chase below ~2%.
- **A covered box is trimmed where the rider hides it: only the centre row is true - never its centre-x or height.**
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot`; add new ones there too or `repeat` will fail.
  (boardRoll/boardPitch/boardYaw already are; the shot files must DECLARE a channel for applyShot to
  write it - shots without a boardRoll track draw roll 0.)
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
- **Strip/compare sheets on disk can be STALE.** Regenerate after visual changes; `still` is ground truth.
- **`strip` samples frames EVENLY SPACED across the shot**, not the key frames.
- **Depth order against props is part of the read**: check occlusion edges on sheets.
- `compare` prints per-box dx/dy and size; By-shot place in `check` is the MEAN over the shot's boxes.
  Compare sheet panels are HALF the sheet width: measure inside a panel, not across the sheet.
- **The size gate and the horizon gate sample ONLY the keys.json key frames**; horizon is geometric.
- **Scaling a group about its own origin does not move its projected box centre** (headScale).
- **riderScale moves the boots whenever rk != 1**; headScale does not.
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
  (T10c says the strong rocker is "not needed any more" for the slope fit - but the rocker also gives the
  side-on silhouette height the size gate used; keep it unless a sheet shows it wrong.)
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
- **Stale stills lie**: `node tools/film.mjs still fX` overwrites only the frames listed; always re-render
  the frames you measure after the last code edit.
- **The tool changed at external commit 61d196b**: `check` has `slope` and `side` lines and `ground`
  forbids >7 deg tilt; until T10c's typing is done they FAIL on the pre-existing pose - a FAIL on those
  three before the typing is expected, not a regression.

## Known problems / blockers
- T10c residuals after the fit (accept or fix next session): f212 slope off +17 and f455 off +12
  (inside the 20 deg gate; the side constraint binds f212), f198 board x0.72 (points-at-camera box),
  f134 board centre d(0,15) (pre-existing S05 framing), f192 d(-11,3), f282 d(-9,-1), f348 d(-10,-1);
  boardOff hit its search range on f170/f192/f354/f507 (box/boz ~0.5) and f426 (boy 0.39) - centring
  still <= 4 px there, but a recenter pass could do better.
- Colour mean 12.3 vs limit 10, worst f134 24.9 vs 17 - T05c, reached by T15/T19/T20/T21 (see the
  session-40 handoff notes carried in tasks.md): S05 24.1 (pose, T19), S04 15.3 (missing background
  spruce wall f96/108, T19 decor), S01 17.8 (shade band + sky top, T06/T15 - sky NOT to be touched),
  S02 16.8 (black rider + missing sun/long shadow, T19/T15), S03 14.0 (f54 framing, T21), S13 14.6,
  S16/S17 (map/groove effects, T16). Board retyping may move a few of these slightly - re-measure.
- T05b residuals accepted: f258 fir #4e623a vs #494f40, S01 fir #606d47 vs #29392c (crown shape +
  shade, T06/T19); S02 glow look untouched (T19); pants kept #efe6d8.
- T13 residuals: f456 house sign text partly occluded (T21); beanie crown ribs a touch fine (T19).
- T10b residuals open: S03 f54 root y (T19); S11 361 board floats 0.133 (T21); S06 169 board edge-on
  (T19/T21 - T10c's fit gives it slope +23 vs +22 underside, re-check on the sheet); stretched legs
  cover part of the boot top (accept).
- T12/T11/T10/T08/T06 residuals accepted: see the session-40 handoff list (stocking dy, wreath dy,
  snowman/bauble boxes low, S11 boot/deck gap, S13 sole sliver, S14 483 lean, S15 hop board y, S10 333
  lean + spin board dark middle, board tip curl banana, knee-pad ribs, S09 crowns, S04 pillow rolls,
  S03 row residual, close-range trees whiter).
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S12 near-foreground beanie at 420; S08/S05 boots
  read as round balls close up (T19); S02 missing long rider shadow (T15).

## Next step
1. **Type the T10c fit** (the only work left on T10c):
   a. `node scripts/fit-t10c.mjs` (or read out/fit-t10c-run2.txt) - per frame it prints
      boardYaw/boardRoll/boardPitch/boardOff.
   b. For every shot s02..s15 that has fitted frames: replace the boardYaw track values AT the fitted
      frames (keep the track's other keys, e.g. S06 f135, for interpolation); ADD a `boardRoll: track(...)`
      and `boardPitch: track(...)` to the shots that lack them (boardRoll missing in s01-s06, s09-s15;
      boardPitch missing in s01-s04, s09, s12, s13; boardYaw itself missing in s14 - applyShot already
      writes all four every frame, a missing channel just draws 0); replace boardOff at the fitted frames
      (boardOff tracks exist in all of s01-s15). Values in radians, 2 decimals. S01 needs nothing
      (no board boxes; its boardYaw-only track is a no-op under the order change).
   c. Update the stale fitLocks: s02.js `{ yaw: 0, boardYaw: 0 }` -> boardYaw per frame {32: -0.85,
      39: 3.16, 49: 0.03}; s04.js O-map boardYaw 78/84/90 -> 3.73/2.61/2.72; s15.js boardYaw map ->
      the fitted {488: 5.14, 492: 4.55, 498: -0.61, 501: -0.34, 504: 2.96, 507: 2.93, 510: 2.09,
      513: 2.67, 516: -1.22} (525: keep -0.2 or extend from 516) and boardPitch 501 -> 0.40. Keep the
      rider-yaw/lean locks as they are.
   d. `node tools/film.mjs check`: expect ground/slope/side/boots PASS and place/size NOT regressed
      (place p50 1.8 / p90 5.4, size 92% at baseline). If place regresses on a shot: run
      `node scripts/fit-t02.mjs --recenter <shot>` and type its pos+boardOff at ALL that shot's fitted
      keys (the locks from (c) are then already the typed values).
   e. Verify the interpolated in-air frames (172/176/178/350/352/356/508/512, low >= 0.05) - the ground
      line of check samples them; if one sinks, nudge the pos-y or pitch of the surrounding keys.
2. Then the T10c Done-when sheets: `compare S05 S06 S07 S08 S12 S14 --zoom rider` and `strip` of the
   same - the board must lie on the snow like the original's and turn smoothly; also glance S01-S04,
   S09-S11, S13, S15 (the order change touches every shot with pitch/roll). Fix what the sheets show
   (re-fit the offending frames with --dbg if a number moved), re-run check, then tick T10c, rewrite
   this handoff, commit, task_complete.
3. After T10c: **T14 labels that light up** (glow gate passes; left: halo + light on the surroundings
   at the lit moments, cyan goggles/headphones 450-463; Done when check passes glow and S03/S08/S10/S13
   sheets show the same halo), then T15 (effects), T16 (closing map), T17 (music), and the reviews
   T18-T22 which close T05c's colour frames. Do NOT re-pick T05b: its colour-only half is exhausted.