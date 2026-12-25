# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10 (Poses S09 to S15) is `[x]` DONE as of session 32. The last Done-when clause (the strips) is
finished: S09-S15 strips were regenerated and looked at ONE AT A TIME. S09, S11, S12, S13 move like
the original (paths, leans, board angles follow between keys, no snaps; their residuals are
prop/colour/tree owners). Two shots moved wrongly and were fixed and re-verified:
S10 (arms were a T-pose through the spin: 348 tucked to [0.35,-0.9,0] both arms because original
f348 tucks for the spin and the measured body box width EQUALS the head box width; 351 raised arm
mirrored from armL to armR because at yaw 3.14 back-to-camera the original's raised arm is
picture-LEFT = local +x = armR); S15 (hop/fly-past arms were horizontal where original f507/f510
raise BOTH arms in a V: armL/armR [2.0,-0.4,0] at 507/510, [1.5,-0.2,0] at 504; and root 510 z
23.19 -> 24.1 so the rider stands IN FRONT of the banner cloth at z 23.6 - before, the cloth
crossed the rider's chest). Both re-checked on `compare --zoom rider` sheets (S10-rider-3/4,
S15-2) and compare number sets; strips regenerated and looked at.
End-of-session `check`: EVERY line PASS except the pre-existing colour FAIL (mean 13.4, worst f134
25.2); place median 2.0 p90 5.4 (improved from 5.5); size 93%; horizon/glow/texts/player/errors/
repeat/cuts/contract PASS; by-shot place S09 2.4 S10 3.3 S11 1.5 S12 1.7 S13 1.1 S14 1.8 S15 2.0.
Part 1-3 is now complete except T05b (colour remainder, `[ ]`, its named owners T11-T13/T15 still
open - its done-when needs their work or colour-only fixes; start it after T11-T13 land).
NEXT TASK: T11 (gift, snowman, bauble models, texts exact).

## Last session
Session 32 = T10 strip pass. Order: start check (colour 13.4 FAIL pre-existing, rest PASS, matches
session-31 end) -> strip S09 (pass) -> strip S10 + reference frames 345/348/351/354 + keys boxes
(348 body width == head width => arms tucked; 351 back-view raised arm picture-left => armR) ->
strips S11/S12/S13/S14 (pass, residuals noted) -> strip S15 + reference frames 510/511 (V arms,
rider in front of banner) + s15 banner z 23.6 vs rider z -> edits to src/shots/s10.js and
src/shots/s15.js -> compare S10 + S10-rider-3/4 sheets (348 tuck and 351 mirror read like the
original) -> compare S15 + S15-2 sheet (V arms at 507/510, rider in front of cloth at 510/513) ->
strips S10/S15 regenerated and looked at (349 T-pose gone; 511 V arms in front of cloth) -> full
check (no regression, place p90 5.4) -> decisions.md + tasks.md (T10 [x] + notes on T20/T21) +
handoff. Considered and REJECTED: S10 333 lean fix (original leans ~40 deg forward, remake
upright; lean 0.45 drops the head ~20 px but slides it ~65 px further left - head place 7.9%
would get worse without a full re-centre cycle; handed to T20).

## Measured numbers
- check session-32 END: colour 13.4 FAIL (worst f134 25.2, pre-existing); place p50 within 2%,
  p90 5.4, 0 missing; size 93%; horizon 94/94; glow/texts/player 60/errors/own-work/repeat PASS.
- By-shot colour: S05 24.5 S02 18.8 S01 18.8 S04 15.8 S13 15.7 S03 14.7 S15 13.6 S16 13.2 ...
  (colour is T05b/T11-T16 territory, not pose).
- By-shot place: S09 2.4 S10 3.3 S11 1.5 S12 1.7 S13 1.1 S14 1.8 S15 2.0 (all <= 2.5).
- S15 after the V arms + z push: 504 body 1.4% head 0.6%; 507 body 1.7% head 0.5%; 510 body 3.6%
  head 5.1% (dx +53, size x1.33 at the gate edge - inside the p90 6% budget); 513 body 4.3%.
- S10 after the arm fixes: 348 body 4.3% head 4.6%; 351 body 2.8%; 354 body 1.6%; unchanged gates.
- Accepted per-key residuals (do not chase): S11 boot/deck gap under lean, head tuck -33..-41 px at
  372-392, board dy -26..-32 at 384/392; S12 first-beat board edge-on (T21), 450/454 head 6.0/6.1%;
  S13 dark sole sliver under the board; S14 483 near-horizontal lean (place over tilt); S15 hop
  board y-59..-65 at 504/507 (T15 spray masks), 498 head/body y-55/-62 (crouch), 513 board
  off-feet (session-31 compensation); S10 333 upright vs the original's forward lean (head place
  7.9%) and the spin board's dark middle at 345-351 (T20); S14 tree-row band at the top during
  the 476-481 rise where the original is pure snow (T21); S13 arms horizontal vs ~45 deg droop
  (T21 glance).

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
  armR picture-RIGHT-near; at yaw ~pi (BACK to camera) the original's raised arm at picture-LEFT is
  armR (local +x maps to picture-left at yaw pi) - session 32 got S10 351 right only after the swap
  (sessions 30/31 got S10 273-291 and S12 393/399 mirrored the same way). When the original shows an
  arm out on one side, project local +/-x through the yaw before assigning the channel.
- **The rig has NO elbow and NO ankle and NO knee**: bent arms are approximated by spread+pitch; boots
  do NOT tilt with a tilted board or a leaning body (boot/deck gap and sole poke-through are residuals
  of that); a CROUCHED rider (S12 450/454, S13, S15 498) cannot be represented at all - riderScale
  pivots at the body centre and drops the head only ~0.24*(1-rk) world. Straight T-pose arms read
  x1.4-1.7 and blow the size gate.
- **Arm angle reads (session 32 added)**: spread 0.8 = arms hanging ~45 deg below horizontal;
  spread 1.2-1.5 with pitch ~0 = horizontal balance arms; spread ~1.9-2.3 with pitch -0.3..-0.5 on ONE
  arm = that arm up (S10 351, S12 393); BOTH arms [~2.0, -0.4, 0] = the V raise of the S15 hop/fly-past
  (f507/f510). V arms project NARROWER than horizontal arms: the body box shrinks when arms go up, so
  re-check the size line after raising arms.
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
- **`strip` samples frames EVENLY SPACED across the shot, not the key frames** (S10 strip frame 349
  sits between keys 348/351): a pose that is right at every key can still read wrong mid-interpolation
  (the session-32 S10 T-pose at 349 came from 348->351 interpolation). Look at strips AND keys.
- **Depth order against props is part of the read**: the S15 banner cloth sits at z 23.6; a fly-past
  root with z < 23.6 puts the rider BEHIND the cloth (the band crosses the chest). Compare the sheet's
  occlusion edges, not just box centres.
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
  `t: "tree"` looks snowy/dark/glow (NO `d.c`). Instanced meshes per (look|nosh|variant),
  frustumCulled false; `d.f` windows work by zeroing instance matrices.
- **A decor tree between the camera and the rider hides the rider at far keys** (S01, fixed session 28).
- **Lifting a decor row with +y makes the cones show their SUNLIT sides and exposes the brown trunk
  cylinders floating above the snow at diving camera angles (S12 f450): keep rows at y <= ~0.9.**
- Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525; S15 488-492 is a PAN (banner out of picture).
- `node_modules/three` symlink exists for Node-side three imports; gitignored.
- `scripts/solve-t03f.mjs` needs a plain cloth box stand-in (props.js makeBanner needs a DOM canvas).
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
  right rim 3, top 8, left rim 3) - but see the INVERTED-bands gotcha below; repaint bands if the
  section order changes.
- **BOARD TEXTURE UV BANDS LAND INVERTED vs the code comment in capybara.js**: the snowflakes/gold
  pinstripes are on the geometric BOTTOM, the plain face is the geometric TOP. Do not "fix" the texture;
  use the normals.
- **Pose channels (sessions 27-32, do not regress)**: armL/armR/headTurn as above; spread is rotated by
  the body lean - with lean 0.5 even spread 0.3 reads as a tilted stick; front-of-chest mittens need
  spread <=0.25 with pitch -1.05..-1.3; folded arms need NEGATIVE spread (-0.2..-0.35); the session-28
  to 32 sheet reads (S04 78-119 yaws, S07 jump probe, S10 ground rebuild + spin tuck at 348 + armR up
  at 351, S11 lean 0.6, S12 face-to-camera yaws, S13/S15 crouch approx, S15 V arms at 507-510) are in
  the shot files with comments - keep them.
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
  - S13 15.7 / S03 14.7 / S15 13.6 / S16 13.2: prop and banner colours (T11-T13) - the NEXT work.
  - S12 10.5: 435-454 dive shade (T05b/T15).
- T10 residuals (accepted, sheet/strip-verified): S11 boot/deck gap + head tuck + board dy; S12
  first-beat board edge-on (T21) + 450/454 head 6%; S13 sole sliver + arms horizontal vs ~45 deg
  droop (T21 glance); S14 483 lean + tree-row band at top during the 476-481 rise (T21); S15 hop
  board y-59..-65 at 504/507 (T15 spray), 498 head/body y-55/-62, 513 board off-feet; S10 333
  upright vs forward lean + spin board dark middle at 345-351 (T20).
- T08 residuals (accepted): board tip curl banana-like front-on; knee-pad ribs ladder-like at close
  range (T19).
- T06 residuals (accepted): S09 crowns not the original's lush wall; S04 giant pillow rolls; S03 row
  residual; S16 framing = T16; close-range trees a touch whiter (T05b/T19).
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S12 near-foreground beanie at 420 (placement).

## Next step
1. **T11 (gift, snowman, bauble)**: build the three models with every detail of `.ai/project.md`'s
   table (gift beige-gold box, lid, white snowflakes, crimson ribbon + bow, cream tag "Qwen3.5" in
   crimson; snowman three-part, striped hat + pompom, carrot nose, coal eyes/smile/buttons, twig arms,
   crimson scarf with fringe, "Qwen3.6" in gold; bauble glass ball, crimson/green bands, gold lines +
   snowflakes, gold cap and ring, "Qwen3.7" in gold). Look first at `reference/objects/gift.jpg`,
   `snowman.jpg`, `bauble.jpg`; verify with `object gift` / `object snowman` / `object bauble` and
   `still f60 f105 f138 --samples 48` (texts readable). The stand-ins in `src/models/props.js` are
   what S03/S09/S10/S12 draw today - replace their looks without moving places/sizes (keep bounding
   envelopes; the place gate measures the drawn meshes).
2. Then T12 (stocking, bell, wreath) and T13 (beanie, house, banners); their colour reads (S03 14.7,
   S13 15.7, S15 13.6, S16 13.2) are the biggest chunks of the colour gate, after which T05b can
   close the remainder (<= 12 mean, no key above 17) with colour-only fixes (rows.py + pipe.py).
3. Do not start T05b before T11-T13 land: its done-when (mean <= 12, worst <= 17) is unreachable
   while S05/S02 framing and the prop colours stand.
4. Residual polish only where it meets a later task: S15 hop board (T15 spray), S12 first-beat board
   (T21), S14 483 + rise band (T21), S10 333 + spin board face (T20).