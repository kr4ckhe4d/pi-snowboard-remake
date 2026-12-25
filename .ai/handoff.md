# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10 (Poses S09 to S15) is `[~]` PARTIAL (session 30). Added pose keys to all seven shots S09-S15:
armL/armR per sheet, S10 rebuilt (yaw sign flipped to picture-LEFT on the ground, boardPitch/lean/
boardOff fitter garbage replaced - the measured board boxes are wide flat slabs at every ground key,
root y reset to the snow contact), S09 per-key riderScale (the original rider is stubbier/farther),
S15 hop boardOff y -0.15 -> +0.02 (the board read detached under the boots). VERIFIED by looking at
compare --zoom rider sheets: S09 (240-272 arms out + board diagonal at 240 + riderScale) and S10
(273-360: deep lean + one arm out/down, 300-327 upright with mittens front-of-chest, spin arms out
with one up, board flat under the boots at every key). NOT yet verified on sheets: S11, S12, S13,
S14, S15 (arms added from the reference-sheet reads, no compare run yet). The full `check` has NOT
been re-run since the pose edits (start-of-session check: colour 13.4 FAIL pre-existing, everything
else PASS; place p90 5.4, size 93%, player 60). A `eval 1+1` at t=12 after the last edit confirms the
page still loads with no syntax error.

## Last session
Session 30 = T10 start (above). Work order: reference sheets S09-S15 read one by one -> S09/S10
pose + orientation rebuilt from the sheets and the compare numbers (four compare S10 runs, three
compare S09 runs) -> S11-S15 arms typed from the sheet reads -> context ran out before verifying
S11-S15 and before the end-of-session check.

## Measured numbers
- check session-30 start: colour 13.4 FAIL worst f134 25.2 (pre-existing); horizon/glow/texts/
  player 60/own-work/errors PASS; place p90 5.4, size 93%. By-shot place: S09 2.3 S10 3.0 S11 1.8
  S12 1.0 S13 3.1 S14 2.1 S15 1.3. Out-of-size boxes in S09-S15 at start: 240 body 1.34, 264 board
  0.73, 309 body 1.45, 315 body 1.34, 321 body 1.35, 361 body 0.74 + head 0.67, 405 board 0.73,
  492 board 0.72, 498 head 1.36, 504 board 0.71.
- After the S09 riderScale + arm trim: S09 body 1.34/1.22/1.15/1.03 (240 stays 1.34 = start value,
  accepted: the original 240 body box top sits 34 px BELOW its head box top, an unreliable box),
  head 0.77-0.88 all in range.
- S10 after the rebuild: board place <= 3% at every ground key, body 3-5% (was 4-8%), the head y
  deltas (-28..-104 px, remake head high) are PRE-EXISTING (345 head 8.1 was in the session-start
  worst-10) - camera/fit residual, not a pose channel.
- End-of-session numbers NOT measured: run `node tools/film.mjs check` first thing.

## Rubric scores
Not reviewed (T10 is a pose task; the rubric is scored in T18-T21).

## Calibration (how the colours were chosen - reuse this)
`python3 scripts/pipe.py inv <rendered hex>` gives the scene hex that renders as it (ignores bloom);
`fwd` goes the other way. Chain: exposure 1.1 -> per-channel ACES fit -> contrast 1.02 -> sat 1.05 ->
sRGB (src/film.js COMP_FRAG). Per-shot `sky.top` hexes in the shot files are scene hexes: keep in sync
if film.js post knobs change. Snow albedo is a WEAK lever alone; sunInt moves sunlit snow predictably.
`scripts/rows.py STILL.jpg ORIG.jpg y0 y1 ...` prints band means (left/right deltas only).
Row depth from a sheet: a tree base at r px BELOW the horizon means D = camHeight*1758/r px;
crown height px = 2*s*1758/D; crown width px = 0.62*sx*height.

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room). **Never run two
  film.mjs commands in parallel** (a second run hangs while the first runs).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box IS counted but its
  centre is biased inward; some place error is unavoidable, don't chase below ~2%.
- **A covered box is trimmed where the rider hides it: only the centre row is true - never its centre-x or height.**
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot` (yaw, lean, boardRoll, boardYaw, boardPitch,
  headTilt, headTurn, armL, armR, boardOff, boardScale, riderScale, headScale). Add new ones there too
  or `repeat` will fail.
- **applyLight must reset every light position it touches (sun AND sky) each applyShot**: film.js lens()
  re-derives the wobble base from the positions, and a position left from placeLight() drifts between
  shots (this caused repeat 1.70 in session 18).
- Never start `Audio.play()` at page load; the page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- S16/S17 look steeply down (up to 68.8 deg): up vector (0,1,0) is still fine.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips toward -x; headTilt + tips head top toward -x (picture-left);
  headTurn + turns the face toward picture-right; arm pitch negative swings the arm FORWARD;
  arm channel = [spread, pitch, twist] -> rotation.set(pitch, twist, s*spread); armL is body-local x
  -0.17 (picture-LEFT when the rider faces the camera).
- **Arm sides rotate with yaw**: at yaw ~-0.7 (facing picture-left) armL extends picture-LEFT-away and
  armR picture-RIGHT-near: when the original shows an arm out on one side, project local +/-x through
  the yaw before assigning the channel (session 30 got 273-291 mirrored on the first pass).
- **The rig has NO elbow and NO ankle**: bent arms are approximated by spread+pitch; boots do NOT tilt
  with a tilted board (S07 jump: accepted residual). Straight T-pose arms read x1.4-1.7 and blow the size
  gate.
- **Session-29/30 arm reads**: spread is rotated by the body lean - with lean 0.5 even spread 0.3 reads
  as a tilted stick; front-of-chest mittens need spread <=0.25 with pitch -1.05..-1.3; folded arms need
  NEGATIVE spread (-0.2..-0.35); spread ~1.0-1.3 reads as the balance arms of S09/S13/S14 and of the
  S10 spin; spread ~1.6-2.3 with pitch -0.3..-0.5 reads as one arm up.
- **BOARD TEXTURE UV BANDS LAND INVERTED vs the code comment in capybara.js**: the snowflakes/gold
  pinstripes are on the geometric BOTTOM, the plain face is the geometric TOP. Do not "fix" the texture;
  use the normals.
- **Board orientation is cheap to solve off-screen**: write a Node probe in the repo dir (the
  node_modules/three symlink resolves there), build root Group with rotation.y = yaw and board Group
  with rotation.set(roll, boardYaw, pitch), transformDirection((1,0,0)) and (0,1,0) through
  root.matrixWorld * board.matrix, project onto the camera basis, delete the script. boardOff so the
  boots sit on the deck = (0,0.02,0) - R*(0,0.049,0); with riderScale rk the relation is boardOff.y =
  0.521-0.508*rk.
- **Fitter pose values can be garbage from an orientation nobody looked at** (session 30, S10): the
  old boardPitch -1.23 stood the board vertical, lean 0.7 on upright keys slid the body box centre
  ~0.5 world off the board centre, and the ground yaw faced the wrong way. Before trusting pose
  numbers, read the ORIGINAL boxes: a wide flat board box (e.g. 268x94) means boardPitch ~ 0; an
  upright lean shows in the sheet, not in the boxes.
- **A flat board with a negative root y sinks under the snow plane** (only the rocker tips show, as a
  stray red sliver): ground keys want root y ~ -0.05..0 and boardOff.y ~ 0..0.02.
- **The fitter's numbers compensate whatever orientation the pose had**: when a yaw/board orientation is
  fixed by eye, re-centre the boxes by hand afterwards (riderPos x/y, boardOff x) from the compare
  deltas (done for S04 102-119 and S10 309-321).
- **Changing lean at a key slides the fitted head/body ~0.74*Δlean world units** (the body rotates about
  the root): compensate root pos by hand from the compare deltas.
- **boardOff is root-local**: re-rotate by -(new-old) yaw when yaw changes - BUT when the yaw change is
  a fix, keeping the board under the (rotated) boots matters more than the old world pivot; the boot
  offset and the board offset rotate together if boardOff stays put.
- **fitLock only constrains the offline fitter, never applyShot**: the rendered pose is the track.
- **Strip/compare sheets on disk can be STALE.** Regenerate compare/strip after visual changes; `still`
  is ground truth. Sheets land in `shots/compare/` and `shots/still/` (NOT out/).
- `compare` prints per-box dx/dy and size; By-shot place in `check` is the MEAN over the shot's boxes.
- **The size gate and the horizon gate sample ONLY the keys.json key frames**; horizon is computed
  geometrically from the camera (not pixels), so sky/snow/tree colours never affect it.
- **Scaling a group about its own origin does not move its projected box centre.**
- **riderScale moves the boots whenever rk != 1** (fix boardOff y to 0.521-0.508*rk); headScale does not.
- **A board with negative boardOff y sinks under the snow plane.** Keep boardOff y >= -0.02 on snow
  (S15 hop keys 501-513 were -0.15 = the "board detached under boots" residual, fixed session 30,
  NOT yet verified on a sheet).
- **The fitter will use any free channel to fake sizes.** Lock pose channels you have set by eye in fitLock.
- The fitter's yaw/lean are untrustworthy: read facing from the sheets - goggle/muzzle visibility decides
  front vs back.
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- `keys.json` box names can be wrong (S09/S10 "bell" are wreath balls - never fixable by geometry).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights:
  beanie 0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36, tree 2.0 at s=1.
- **T03d: rider rig scaled 1.15 (capybara.js RIDER_SCALE); board has rocker tips.**
- **The original is NOT one consistent world**: use PER-SHOT scale (`scale` field) and per-shot
  `riderScale`/`headScale`; now also per-shot `snow` albedo and `sky`/`light`.
- DECOR: per-shot arrays `decor` drawn by `decorGroup`; `d.y` sinks (or with +y lifts), `d.sx` narrows,
  `d.f` frame window, `d.nosh` stops shadow casting, `t: "bank"` snow box, `t: "hill"` sphere,
  `t: "tree"` looks snowy/dark/glow (NO `d.c`). Instanced meshes per (look|nosh|variant), frustumCulled
  false; `d.f` windows work by zeroing instance matrices.
- **A decor tree between the camera and the rider hides the rider at far keys** (S01, fixed session 28).
- **Lifting a decor row with +y makes the cones show their SUNLIT sides and exposes the brown trunk
  cylinders floating above the snow at diving camera angles (S12 f450): keep rows at y <= ~0.9.**
- Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525; S15 488-492 is a PAN (banner out of picture).
- `node_modules/three` symlink exists for Node-side three imports; gitignored.
- `scripts/solve-t03f.mjs` needs a plain cloth box stand-in (props.js makeBanner needs a DOM canvas).
- **Original tree bases sit ON the horizon line in every sheet** EXCEPT S09 f240-249 (~120 px BELOW).
- Rider stand-in facts (T08): boot sole bottom body-local y -0.008 (top of sole 0.018, blue boot mass
  centre 0.085), deck top root 0.049 (board mesh y 0.032), head group at body-local 0.74, jacket lathe
  hem 0.27 / neck 0.645, arm groups at +-0.17 y 0.54; arm segment length to the mitten ~0.33.
- **T04/film.js**: scene renders LINEAR into a half-float target; post shader tone maps; stage() is
  unaffected. Light wobble re-renders shadow maps every drawing (48-sample seek ~0.3 s).
- **Reference frames are 3-digit padded**: reference/frames/060.jpg; `still` outputs are 4-digit.
- GLSL: `half` is a reserved word; `mulberry32()` returns a FUNCTION - use `makeRng()`.
- **three.js: `visible=false` objects do NOT cast shadows**; shade casters are visible meshes off-screen.
- **Shade-band geometry**: sun base dir (-0.85,0.31,0.495), elevation ~18 deg: shadow edge of a straight
  wall runs at dx/dz = -1.72 in world; a wall can never shade "left shaded, right sunlit" in a near
  foreground band (S01 foreground, S12 450-454 near band: proven by construction - T05b/T15 own those).
- **Shade casters with `f` are switched off outside the window by shadeWindow() in applyShot.**
- **Decor trees cast shadows by default**: set `nosh: true` where the original's trees stand lit.
- **The colour gate compares 90x160 downsampled Lab means in 144 cells**; zone strings top/mid/low are
  remake-minus-original per third of the picture height. Lab: L+ brighter, a+ = MORE RED (a- green),
  b+ = MORE YELLOW (b- blue). Use rows.py on stills to steer per band.
- **eval after seek shows the light positions RESET by applyShot, not the ones the drawing used**.
- **S02's sun glow**: the sky shader's halo must stay tight (pow 80 disc + pow 4 flat wash). T05b.
- tools/film.mjs was changed OUTSIDE this loop at 20:22 on session 21 (commit 1aedfd9); the loop never
  edits the tool.
- **Tree model balance (session 24, do not regress)**: cap = 45% of the layer (i=0: 50%) at r*0.85;
  shoulder pillows 0.26-0.34 r; second ring only on i<=2 at yTop-0.55h; baubles 0.045-0.07; fir tint
  #c9dcd0 over the #5d8a62 needle canvas.
- **S03: do NOT enlarge or close the S03 tree row** - the sheet-matched bigger row cost colour
  14.6 -> 15.7 (f54 25.4). Session-23 values stand.
- **S14: one row of 8 trees at z -46..-51 s 4.3-4.5**; **S11 row x -12..6**; **S09 sx 0.7-0.9**.
- **The original's tree look changes with distance**: close green-dominant, far white spires; the 45%
  cap + shoulder pillow is the compromise; do not "fix" it toward either extreme again.
- **S15's 498-525 horizon row is partly hidden behind the banner cloth** - matches the original; do not
  "fix" it by raising the row.
- **HEAD (session 25, do not regress)**: goggle lens stays a shallow eye-band visor clearly in FRONT of
  the face, opacity ~0.16 + depthWrite false; hood rim hole wide (torus 0.12/0.026); NO strap over the
  crown; carved T = two dark capsules; eyes thin dark dashes.
- **BOARD (session 26, do not regress)**: span 0.88, width 0.22, rocker `4.0*(|x|-0.26)^2` (~0.145
  side-on height = the measured silhouette). Texture v-bands fixed by sectionPoints() order (bottom 8,
  right rim 3, top 8, left rim 3) - but see the INVERTED-bands gotcha above; repaint bands if the
  section order changes.
- **Pose channels (sessions 27-30, do not regress)**: armL/armR/headTurn as above; the session-28/29/30
  sheet reads (negative spread for folds/overlaps, spread <=0.25 under lean for front-of-chest, the
  probed S07 jump orientation, the S04 78-119 yaws, the S10 ground rebuild) are in the shot files with
  comments - keep them.

## Known problems / blockers
- Colour mean 13.4 vs T05b's <= 12; worst f134 25.2 vs 17. Named owners:
  - S05 24.5: close-up in the original, full body here = camera (a dolly-in would fix head y-72..-83
    and size x0.68-0.78 but was NOT done - headScale only partly covers it).
  - S02 18.8: rider reads x+84..92 px / size 1.2-1.25 = camera too close (framing); missing sun disc
    (T05b); missing long rider shadow (T15); top-right glow wash = bloom (T05b).
  - S01 18.8: foreground shade band rows ~750-1280 too dark/full-width (T15 spray / T05b).
  - S04 15.8: top L+9..12 white canopy vs original darker forest (colour-only T05b) + giant pillow
    rolls (T19).
  - S12 10.5: 435-454 dive shade (T05b/T15). S13 16.3: props/banner colours (T11-T13).
  - S03 14.7: f54 entering gift (T11); row size/position residual (camera-owning pass).
- T10 residuals (accepted or handed on): S10 head reads 28-104 px HIGH at 273-339 (pre-existing
  camera/fit residual, was in the session-start worst-10 at 345); S09 240 body size 1.34 (original
  body box unreliable there - top below its head box top); S03 57-64 remake head ~2x original
  (camera path, camera owner); S07 186 board fly-by (place track, T15); S07 boots do not tilt with
  the tilted board (no ankle joint); S04 108 head y-86 and 114 hunched; S04 119/108 body sizes
  x1.2-1.5; S10 board sizes at 333 (0.73) and 282 (1.31) near the gate edges.
- T08 residuals (accepted): board tip curl banana-like front-on; knee-pad ribs ladder-like at close
  range (T19).
- T06 residuals (accepted): S09 crowns not the original's lush wall; S04 giant pillow rolls; S03 row
  residual; S16 framing = T16; close-range trees a touch whiter (T05b/T19).
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S12 near-foreground beanie at 420 (placement).

## Next step
1. **Finish T10**: run `node tools/film.mjs compare S11 --zoom rider`, then S12, S13, S14, S15 (one
   at a time, NEVER parallel) and LOOK at the sheets in `shots/compare/`. The arms were typed from the
   reference-sheet reads but never verified: S11 (361 one arm out + one up, 372-392 raised arm beside
   the beanie), S12 (393/399 far arm up in the carve, rest at the sides), S13 (both arms out ~40 deg
   below horizontal), S14 (same), S15 (488-501 mittens front-of-chest, 504-507 one arm out, 510-516
   both up). Fix what the sheets show (arm sides rotate with yaw - see gotcha), re-run compare after
   each edit.
2. Verify the S15 hop fix on a sheet (board under the boots at 504-510 now) and the S10 spin boards
   (351/354/357/360) with `compare S15 --zoom rider` / `compare S10 --zoom rider` if you touch them.
3. Then the FULL `node tools/film.mjs check`: colour must stay <= 13.4 mean and <= 25.2 worst, place
   p90 <= 6, size >= 90%, player >= 50, no new failing line. If the share dropped below 90%, pull the
   worst new body/head boxes in with riderScale/headScale (boardOff y = 0.521-0.508*rk).
4. Fold in the remaining handed residuals where they meet: S07 186 board fly-by (place track, T15),
   board-off-feet f351 (fixed in S10 boardOff this session - verify on the sheet).
5. When done: tick T10 in .ai/tasks.md, rewrite this file, commit, task_complete.