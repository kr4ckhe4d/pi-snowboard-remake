# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T09 (Poses S01-S08) is `[x]` DONE (session 29). Session 29 regenerated and LOOKED AT the sheets session 28
left unverified, and fixed what they showed: S03 (arms front-of-chest with spread <=0.25 + pitch -1.05..-1.2
because lean 0.5 rotated spread 0.3 into tilted sticks; boardYaw sign flipped at 51 so the nose tip is the
NEAR end at picture-left; yaw/headTurn front-on at 51/54), S07 (jump board re-solved with a Node probe of
the three.js rotation order: span on screen (-0.72,+0.69) with the PLAIN face to the camera = boardYaw 4.1,
boardRoll 0.75, boardPitch 1.5 at 170-177; the 180 landing flips to the patterned face inside 177-180 with
roll -0.75 pitch -0.25; boardOff = boot soles minus the rotated deck offset, probed per key; headTilt
0.8 -> 0.15-0.3; arms bent at 180), S04 (78-119 yaws read front-on or BACK-on while the original shows the
face at every key: yaw -0.55..-0.65 at 78-96 with headTurn -0.35 and ~-0.2..0.25 at 102-119, boardYaw 1.07
/ 2.3-2.9; then the boxes re-centred by hand - riderPos x/y at 102-119, lean magnitudes -0.8/-0.5/-0.7/
-0.45, boardOff x -0.2/-0.2/0/0 - because the fitter's old numbers compensated the wrong orientation).
Verified with compare --zoom rider S03/S04/S07, full-frame compare S04, stills f170/174/177/180/119 and
strips S03/S04/S07 (regenerated after the edits). check at end of session 29: contract/cuts/repeat/place
(p90 5.4 <= 6, 0 missing)/size 93%/horizon/glow/texts/player 60/own-work/errors PASS; colour 13.4 FAIL
(pre-existing, unchanged; worst f134 25.2). No new failing line.

## Last session
Session 29 = T09 finish (above). One full check at start (matched the session-28 end state) and one at end.
The Node board-orientation probe scripts were written in the repo dir (node_modules/three symlink), run and
deleted; nothing of them is in the tree.

## Measured numbers
- check session-29 start = session-28 end: colour 13.4 FAIL worst f134 25.2; place p50 1.9 p90 4.9; size 94%.
- check session-29 end: colour 13.4 FAIL worst f134 25.2 (unchanged); place p50 ~1.9 p90 5.4 (limit 6)
  0 missing; size 93% (limit 90%); player 60.
- Per-shot colour at end: S01 18.8 S02 18.8 S03 14.7 S04 15.8 S05 24.5 S06 13.2 S07 12.4 S08 13.3
  (S09-S17 unchanged). Per-shot place at end: S03 2.7 S04 2.9 (was 5.2 mid-session) S07 3.4 (was 2.9 at
  session start: the new jump/landing board orientation moves the S07 board boxes a little; the place LINE
  passes and S07 has no gated board box at the jump keys).
- Worst frames at end: 264 S09 bell 19.7, 327 S10 bell 17.7, 51 S03 gift 11.5, 54 S03 head 10.9, 333 S10
  bell 9.7, 134 S05 board 9.2, 134 S05 body 8.2, 345 S10 head 8.1, 108 S04 head 7.9, 39 S02 head 7.6.

## Rubric scores
Not reviewed (T09 is a pose task; the rubric is scored in T18-T21).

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
  arm channel = [spread, pitch, twist] -> rotation.set(pitch, twist, s*spread).
- **The rig has NO elbow and NO ankle**: bent arms are approximated by spread+pitch; boots do NOT tilt
  with a tilted board (S07 jump: accepted residual). Straight T-pose arms read x1.4-1.7 and blow the size
  gate.
- **Session-29 arm reads**: spread is rotated by the body lean - with lean 0.5 even spread 0.3 reads as a
  tilted stick; front-of-chest mittens need spread <=0.25 with pitch -1.05..-1.3; folded arms need
  NEGATIVE spread (-0.2..-0.35). Spread >~0.9 on a body-facing-camera shot reads as a horizontal stick.
- **BOARD TEXTURE UV BANDS LAND INVERTED vs the code comment in capybara.js**: the snowflakes/gold
  pinstripes are on the geometric BOTTOM, the plain face is the geometric TOP. "Plain underside towards
  camera" therefore = geometric TOP normal towards camera. Do not "fix" the texture; use the normals.
- **Board orientation is cheap to solve off-screen**: write a Node probe in the repo dir (the
  node_modules/three symlink resolves there), build root Group with rotation.y = yaw and board Group
  with rotation.set(roll, boardYaw, pitch), transformDirection((1,0,0)) and (0,1,0) through
  root.matrixWorld * board.matrix, project onto the camera basis, delete the script. boardOff so the
  boots sit on the deck = (0,0.02,0) - R*(0,0.049,0).
- **The fitter's numbers compensate whatever orientation the pose had**: when a yaw/board orientation is
  fixed by eye, re-centre the boxes by hand afterwards (riderPos, lean magnitude, boardOff x) from the
  compare deltas (done for S04 102-119: 108 head 20.2 -> 7.9%, by-shot place 5.2 -> 2.9).
- **Changing lean at a key slides the fitted head/body ~0.74*Δlean world units** (the body rotates about
  the root): compensate root pos by hand from the compare deltas.
- **boardOff is root-local**: re-rotate by -(new-old) yaw when yaw changes - BUT when the yaw change is
  a fix, keeping the board under the (rotated) boots matters more than the old world pivot; the boot
  offset and the board offset rotate together if boardOff stays put.
- **fitLock only constrains the offline fitter, never applyShot**: the rendered pose is the track.
- **Strip/compare sheets on disk can be STALE.** Regenerate compare/strip after visual changes; `still`
  is ground truth.
- `compare` prints per-box dx/dy and size; By-shot place in `check` is the MEAN over the shot's boxes.
- **The size gate and the horizon gate sample ONLY the keys.json key frames**; horizon is computed
  geometrically from the camera (not pixels), so sky/snow/tree colours never affect it.
- **Scaling a group about its own origin does not move its projected box centre.**
- **riderScale moves the boots whenever rk != 1** (fix boardOff y to ~0.5275-0.495*rk); headScale does not.
- **A board with negative boardOff y sinks under the snow plane.** Keep boardOff y >= -0.02 on snow.
- **The fitter will use any free channel to fake sizes.** Lock pose channels you have set by eye in fitLock.
- The fitter's yaw/lean are untrustworthy: read facing from the sheets - goggle/muzzle visibility decides
  front vs back (session 29: S04 102-119 were BACK-on at yaw -1.54/1.2/1.4 while the original shows the
  face at every key).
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
- **S02's sun glow**: the sky shader's halo must stay tight (pow 80 disc + pow 4 flat wash). The S02
  strip shows NO sun disc at all in the remake while the original's is bright upper-right - T05b.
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
- **Pose channels (session 27/28/29, do not regress)**: armL/armR/headTurn as above; the session-28/29
  sheet reads (negative spread for folds/overlaps, spread <=0.25 under lean for front-of-chest, the
  probed S07 jump orientation, the S04 78-119 yaws) are in the shot files with comments - keep them.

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
- T09 residuals (accepted, logged in decisions.md): S03 57-64 the remake head reads ~2x the original
  (camera path closes on the rider 54-60 - camera owner); S07 186 the original's board sweeps past the
  lens as a big blur while the remake's stays at rider distance (board place track, T10/T15); S07 boots
  do not tilt with the tilted board (no ankle joint); S04 108 head still y-86 high and 114 headScale 1.4
  reads hunched; S04 119/108 body sizes x1.2-1.5 (front-on body vs the original's foreshortened carve).
- T08 residuals (accepted): board-off-feet f351/f510 = T10/T15; board tip curl banana-like front-on;
  knee-pad ribs ladder-like at close range (T19).
- T06 residuals (accepted): S09 crowns not the original's lush wall; S04 giant pillow rolls; S03 row
  residual; S16 framing = T16; close-range trees a touch whiter (T05b/T19).
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S15 502-511 board detached under boots (T10/T15);
  S12 near-foreground beanie at 420 (placement).

## Next step
1. **T10 (Poses S09 to S15)** is the next `[ ]` task: pose keys for S09-S15 (the S10 full spin, the carve
   round the beanie, the hop under the banner, the smiling eyes at the end) with `compare S09`..`S15`
   `--zoom rider` and `strip` looked at one by one; place and size must keep passing. Start with
   `compare S09 --zoom rider` and work through; the S09/S10 "bell" boxes are mislabelled wreath balls -
   ignore them for pose.
2. Fold in the pose residuals handed to T10/T15 where they meet: S07 186 board fly-by (place track),
   board-off-feet f351/f510, S15 502-511 board detached.
3. Whatever the task: run `node tools/film.mjs check` at start and end; colour must not exceed 13.4 mean
   and no NEW failing line; player >= 50; size >= 90%; place p90 <= 6.
4. If you touch the board, remember the session-26 dimension tie-in AND the inverted UV bands; the head
   (session 25), the session-28/29 arm-read rules, the probed S07 jump orientation and the pose-channel
   reset list above.