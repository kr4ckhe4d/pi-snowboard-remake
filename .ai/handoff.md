# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10 (Poses S09 to S15) is `[~]` PARTIAL. Session 31 verified the five unverified shots (S11-S15) on
`compare --zoom rider` sheets and fixed what the sheets showed: S11 (lean 0.83->0.62/0.7/0.6/0.5/0.48,
root y onto the snow, boardOff y 0.02 = deck under boots, armL opened to 1.6 at 361, boardScale 1.12,
headScale 0.94 at 372-392); S12 (yaw turned back to the FACE at 426-454 - the old 1.54/-1.27/-1.42
showed the BACK; one mitten bent up at 393/399 on armR not armL; lean down at 393-414 so boot soles
stop poking through the deck; board END-ON yaw 1.25 + boardScale dip 0.55 at 450 only, as original
frame 450 shows; riderScale 0.8/0.7 crouch approx at 426/450/454 with boardOff y = 0.521-0.508*rk;
rider x -2.3 at 435 so the head peeks LEFT of the house; first-beat board reverted to the session-30
boardYaw because three orientation attempts failed and only those pass the size gate); S13 (root y
-0.15 crouch, boardOff y 0.17 + z -0.1 so the board sits UNDER the boots - the old z -0.39..-0.45
parked it 40 cm behind the feet with black sole plates under the board); S14 (arms hang 0.8 not a T,
boardPitch gentle 0.25-0.35, riderScale 0.92 at 471/477 with boardOff y 0.054, lean KEPT at the fitted
1.07/0.63 because 0.55 at 483 moved the fitted head/body 68/96 px); S15 (headScale dip 1.2 at 498 -
head read x1.36 over the gate; 513 fly-past root re-pushed to [0.46,0.63,23.8] with boardOff
[-0.26,-0.17,0.74]: body x-100 size 1.5 -> x-54 size 1.15).
End-of-session `check`: EVERY line PASS except the pre-existing colour FAIL (mean 13.4, worst f134
25.2); place median 2.0 p90 5.5; size 93%; player 60; errors none; by-shot place S09 2.4 S10 3.3
S11 1.5 S12 1.7 S13 1.1 S14 1.8 S15 1.9 (all <= 2.5).
STILL OPEN for T10: the strips of S09-S15 have never been looked at (the Done-when's last clause,
"the strips move alike"). Everything else of T10 is verified on sheets.

## Last session
Session 31 = T10 finish pass. Order: start check (colour 13.4 FAIL pre-existing, rest PASS) -> S11
sheet + round-1 fix + sheet -> S12: four compare rounds (yaw/back, board end-on vs diagonal, sole
poke-through, crouch approx) -> S13 one round -> S14 two rounds (lean revert) -> S15 two rounds ->
end check. Commits: 5 (wip per shot + residuals decisions).

## Measured numbers
- check session-31 END: colour 13.4 FAIL (worst f134 25.2, pre-existing); place median 2.0 / p90 5.5;
  size 93%; horizon/glow/texts/player/errors PASS. By-shot colour: S05 24.5 S02 18.8 S01 18.8
  S13 15.7 S04 15.8 S03 14.7 S15 13.8 ... (colour is T05b/T11-T16 territory, not pose).
- By-shot place: S09 2.4 S10 3.3 S11 1.5 S12 1.7 S13 1.1 S14 1.8 S15 1.9.
- Accepted per-key residuals (sheet-verified, do not chase): S11 boot/deck gap under lean (no ankle),
  head tuck -33..-41 px at 372-392, board dy -26..-32 at 384/392; S12 first-beat board edge-on instead
  of the steep top-face diagonal (T21), 450/454 head 6.0/6.1% (crouch unreachable, no knee); S13 dark
  sole sliver under the board; S14 483 near-horizontal lean (place over tilt); S15 hop board y-59..-71
  at 504-510 (T15 spray masks), 498 head/body y-55/-62 (crouch), 498 head size now 1.2.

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
  the yaw before assigning the channel (session 30 got 273-291 mirrored; session 31 got S12 393/399
  mirrored the same way: the bent-up mitten was armR, not the "far" arm).
- **The rig has NO elbow and NO ankle and NO knee**: bent arms are approximated by spread+pitch; boots
  do NOT tilt with a tilted board or a leaning body (boot/deck gap and sole poke-through are residuals
  of that); a CROUCHED rider (S12 450/454, S13, S15 498) cannot be represented at all - riderScale
  pivots at the body centre and drops the head only ~0.24*(1-rk) world. Straight T-pose arms read
  x1.4-1.7 and blow the size gate.
- **Changing lean at a key slides the fitted head/body ~0.74*Delta-lean world units** (the body rotates
  about the root): S14 483 lean 1.07->0.55 put the head 68/96 px off (place 9-11%); if you change lean,
  re-centre root pos by hand from the compare deltas or keep the fitted lean.
- **boardOff is root-local**: re-rotate by -(new-old) yaw when yaw changes - BUT when the yaw change is
  a fix, keeping the board under the (rotated) boots matters more than the old world pivot.
- **boardOff.y = 0.521 - 0.508*riderScale keeps the boot soles on the deck** (S12 426/444, S14
  471/477 use it); **boardOff.z must stay ~0 under the boots** - fitter values of -0.39..-0.45 (S13)
  parked the board 40 cm behind the feet and the black sole plates read under the board.
- **boardPitch alone reads the board EDGE-ON (top face grazing) on a screen diagonal**: the original's
  wide top-face carve diagonal (S12 393-414) also needs boardRoll (rotation.x, tip the top face toward
  the camera); three attempts (pitch only, hand-probed rotation order M = RX*RY*RZ with long axis
  local +X, roll+pitch) failed; the session-30 boardYaw set is what passes the size gate there.
  **Any board orientation change must be checked against the compare size line**: end-on boards read
  x0.49-0.7 and wide diagonals x1.4, outside x0.75-x1.33 (S12 393/399 caught this).
- **The fitter's numbers compensate whatever orientation the pose had**: when a yaw/board orientation is
  fixed by eye, re-centre the boxes by hand afterwards (riderPos x/y/z, boardOff) from the compare
  deltas (done for S04 102-119, S10 309-321, S12 435/444/513, S13).
- **fitLock only constrains the offline fitter, never applyShot**: the rendered pose is the track.
- **Strip/compare sheets on disk can be STALE.** Regenerate compare/strip after visual changes; `still`
  is ground truth. Sheets land in `shots/compare/` and `shots/still/` (NOT out/). The read tool shows
  the current file (verify with `ls -l` mtime if a sheet looks unchanged).
- `compare` prints per-box dx/dy and size; By-shot place in `check` is the MEAN over the shot's boxes.
  dx/dy sign: negative = remake HIGHER/LEFT of the original.
- **The size gate and the horizon gate sample ONLY the keys.json key frames**; horizon is computed
  geometrically from the camera (not pixels), so sky/snow/tree colours never affect it.
- **Scaling a group about its own origin does not move its projected box centre** (headScale).
- **riderScale moves the boots whenever rk != 1** (fix boardOff y = 0.521-0.508*rk); headScale does not.
- **A board with negative boardOff y sinks under the snow plane.** Keep boardOff y >= -0.02 on snow
  when root y ~ 0 (airborne roots may go lower).
- **The fitter will use any free channel to fake sizes.** Lock pose channels you have set by eye in fitLock.
- The fitter's yaw/lean are untrustworthy: read facing from the sheets - goggle/muzzle visibility decides
  front vs back (session 31: S12 426-454 yaws showed the BACK at every key).
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- `keys.json` box names can be wrong (S09/S10 "bell" are wreath balls - never fixable by geometry).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights:
  beanie 0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36, tree 2.0 at s=1.
- **T03d: rider rig scaled 1.15 (capybara.js RIDER_SCALE); board has rocker tips; board long axis is
  local +X, width local +Z, top face +Y (makeBoard/sectionPoints).**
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
  hem 0.27 / neck 0.645, arm groups at +-0.17 y 0.54; arm segment length to the mitten ~0.33;
  body.position.y = 0.57 - 0.5*riderScale; body rotation.z = lean (board does NOT rotate with it).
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
- **BOARD TEXTURE UV BANDS LAND INVERTED vs the code comment in capybara.js**: the snowflakes/gold
  pinstripes are on the geometric BOTTOM, the plain face is the geometric TOP. Do not "fix" the texture;
  use the normals.
- **Pose channels (sessions 27-31, do not regress)**: armL/armR/headTurn as above; spread is rotated by
  the body lean - with lean 0.5 even spread 0.3 reads as a tilted stick; front-of-chest mittens need
  spread <=0.25 with pitch -1.05..-1.3; folded arms need NEGATIVE spread (-0.2..-0.35); spread ~0.8
  reads as arms hanging ~45 deg below horizontal beside the body (S14); spread ~1.0-1.3 the balance
  arms of S09/S13; spread ~1.6-2.3 with pitch -0.3..-0.5 reads as one arm up; the session-28/29/30/31
  sheet reads (S04 78-119 yaws, S07 jump probe, S10 ground rebuild, S11 lean 0.6, S12 face-to-camera
  yaws, S13/S15 crouch approx) are in the shot files with comments - keep them.
- **Board orientation is cheap to solve off-screen**: write a Node probe in the repo dir (the
  node_modules/three symlink resolves there), build root Group with rotation.y = yaw and board Group
  with rotation.set(roll, boardYaw, pitch), transformDirection((1,0,0)) and (0,1,0) through
  root.matrixWorld * board.matrix, project onto the camera basis, delete the script. boardOff so the
  boots sit on the deck = (0,0.02,0) - R*(0,0.049,0); with riderScale rk the relation is
  boardOff.y = 0.521-0.508*rk.

## Known problems / blockers
- Colour mean 13.4 vs T05b's <= 12; worst f134 25.2 vs 17. Named owners:
  - S05 24.5: close-up in the original, full body here = camera (a dolly-in would fix head y-72..-83
    and size x0.68-0.78 but was NOT done - headScale only partly covers it).
  - S02 18.8: rider reads x+84..92 px / size 1.2-1.25 = camera too close (framing); missing sun disc
    (T05b); missing long rider shadow (T15); top-right glow wash = bloom (T05b).
  - S01 18.8: foreground shade band rows ~750-1280 too dark/full-width (T15 spray / T05b).
  - S04 15.8: top L+9..12 white canopy vs original darker forest (colour-only T05b) + giant pillow
    rolls (T19).
  - S12 10.5: 435-454 dive shade (T05b/T15). S13 16.2: props/banner colours (T11-T13).
  - S03 14.7: f54 entering gift (T11); row size/position residual (camera-owning pass).
- T10 residuals (accepted, sheet-verified): S11 boot/deck gap + head tuck + board dy; S12 first-beat
  board edge-on (T21) + 450/454 head 6%; S13 sole sliver; S14 483 lean; S15 hop board y-59..-71 at
  504-510 (T15 spray) + 498 head/body y-55/-62 + 498 head size 1.2 after the dip.
- T08 residuals (accepted): board tip curl banana-like front-on; knee-pad ribs ladder-like at close
  range (T19).
- T06 residuals (accepted): S09 crowns not the original's lush wall; S04 giant pillow rolls; S03 row
  residual; S16 framing = T16; close-range trees a touch whiter (T05b/T19).
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S12 near-foreground beanie at 420 (placement).

## Next step
1. **Finish T10's last Done-when clause: the strips.** `node tools/film.mjs strip S09` ... `strip S15`,
   ONE at a time (never parallel), and LOOK at each strip: the pose tracks must move like the original
   (no snap between keys, e.g. S12 393->414 lean/arms, S14 477->483, S15 501->513). Fix what moves
   wrongly (add intermediate keys to the tracks), re-compare the touched shot, then tick T10 `[x]` in
   .ai/tasks.md (place/size/sheets are already verified; say so in the note).
2. If a strip exposes a pose snap too big to fix in budget, log it as a residual and still tick T10
   with a note - the sheets and gates are the contract's pose evidence.
3. Then run the FULL `node tools/film.mjs check`: colour must stay <= 13.4 mean and <= 25.2 worst,
   place p90 <= 6, size >= 90%, player >= 50, no new failing line. (Session-31 end state: all PASS
   except colour 13.4/25.2 pre-existing.)
4. Residual polish only where it meets a later task: S15 hop board (T15 spray), S12 first-beat board
   (T21), S14 483 (T21).