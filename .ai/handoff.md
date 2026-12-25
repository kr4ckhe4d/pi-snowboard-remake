# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T12 (stocking, bell, wreath) is **[x] DONE** as of session 36. The last unverified piece of session 35
(bell inner 0.75 -> 0.88, holly to y 0.72, track y 0.30 in S09/S10/S16/S17, S10 x-nudge 273-291, far
bell 351-357 on windowed hills) verified clean on check: bell 272 0.78 dy+2, 273 1.03 dy+8, 282 1.21
dy+18, 291 1.14 dy+7, 300 0.90 (clipped box, biased - pre-existing), far 345-360 sizes 0.76-1.01 with
dy +6..+43 (accepted: the original's far bell sits on a rise the remake only hints with hills), 560
1.0 dy+9. Session 36 then re-sheetsed `object bell` and fixed the last two mismatches with the
original: (1) the engraved bell row moved DOWN the lathe from v 0.42-0.52 to v 0.29-0.38 (goldTexture
canvas y 0.62-0.71) so it sits just above the rim flare like frame 276; (2) the ribbon ends were
rebuilt as horizontal swallowtail ExtrudeGeometry flags at band height (rotation.y 0.55 for +x,
PI-0.55 for -x, NO z tilt) replacing boxes that read as tabs standing above the band. Sheet re-looked
at 0/45/90/180 and holds. f276 text re-read on a 48-sample still ("Qwen3.8-27B", soft from the
rider-focused DoF - accepted lens behaviour, f189/f324 were verified crisp in session 35).
check state at session-36 start AND end: every line PASS except the pre-existing ground / boots /
colour (13.2, worst f134 25.3 - T10b and T05b own them); place p50 2.1 p90 5.4, size 92%, errors
none. By-shot place: S09 2.4, S10 6.2 (clipped/mislabeled boxes inside), S16 1.7, S17 1.4.

## Last session
Session 36 = finish T12. Order: check (bell lines vs the session-35 prediction - matched) -> object
bell sheet (disk copy was one scale behind; re-sheetsed) -> looked at the sheet, named the three
mismatches (engraved row too high, ribbon ends as vertical tabs, gold gap bow-to-band) -> decided the
gold gap MATCHES the original (frame 276 shows gold crown between band and bow) and fixed the other
two in src/models/bell.js -> re-sheetsed and re-looked (holds) -> still f276 --samples 48 (text
readable) -> full check (identical to start) -> ticked T12. No other file changed except tasks.md.

## Measured numbers
- check36 end (identical to start): place p50 2.1 / p90 5.4 PASS; size 92% PASS; horizon, glow,
  texts, player 60, own work, errors PASS; ground 144/242 frames FAIL, boots missing FAIL, colour
  13.2 FAIL (all pre-existing owners: T10b, T05b).
- Bell boxes (gated): 272 0.78 dy+2 dx+3; 273 1.03 dy+8 dx+2; 282 1.21 dy+18 dx+1; 291 1.14 dy+7
  dx+5; 300 0.90 dy+8 dx+16 (CLIPPED at x2=720, biased - do not chase); 345 0.76 dy+10; 348 0.90
  dy+6; 351 0.88 dy+34; 354 0.91 dy+29; 357 0.84 dy+43; 360 1.01 dy+28; 560 1.00 dy+9. 264 (19.5%
  off, size 2.05) and 327/333 ("not in the picture") are the clipped/mislabeled wreath-ball boxes -
  unfixable by geometry, pre-existing.
- Stocking 186-240 sizes 0.87-0.92 dy +6..+19 dx ~0; wreath S10 315-327 1.15-1.25 dy +13..+23, S12
  426-477 0.88-1.03 dy +1..+32, S17 560 0.73 dy+23 (all accepted residuals, see Known problems).
- Original bell boxes (keys.json): 272 158x202 asp 0.78, 273 285x367 asp 0.78, 282 240x302,
  291 216x279; 348-360 asp 0.73-0.99.

## Rubric scores
Not reviewed (T12 is a model task; rubric scored in T18-T22).

## Calibration (how the colours were chosen - reuse this)
`python3 scripts/pipe.py inv <rendered hex>` gives the scene hex that renders as it (ignores
bloom); `fwd` goes the other way. Chain: exposure 1.1 -> per-channel ACES fit -> contrast 1.02 ->
sat 1.05 -> sRGB (src/film.js COMP_FRAG). Per-shot `sky.top` hexes in the shot files are scene
hexes: keep in sync if film.js post knobs change. Snow albedo is a WEAK lever alone; sunInt moves
sunlit snow predictably. Montserrat 800 text metrics: "Qwen3.x" w/cap = 5.03 (PIL getbbox at
96 px); textTexture canvas is 152 px tall with cap 80 px, so plane height = text width / 3.01 for
a flat plane, and curved text needs textCanvas(text, {aspect: arc/height}).
`check`'s per-box `size` = sqrt(remake area / original area) (tools/film.mjs line ~189): a model
whose envelope shrinks loses size AND drags dy (box centre drops) - measure both before keeping a
reshape. LatheGeometry v is per profile POINT, not arc length: for the bell's 13-point profile,
v = i/12 and the rim flare eats v 0-0.25 (y 0-0.16); canvas y = 512*(1-v) (texture flipY).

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
  armR (local +x maps to picture-left at yaw pi). When the original shows an arm out on one side,
  project local +/-x through the yaw before assigning the channel.
- **The rig has NO elbow and NO ankle and NO knee**: bent arms are approximated by spread+pitch; boots
  do NOT tilt with a tilted board or a leaning body; a CROUCHED rider cannot be represented at all -
  riderScale pivots at the body centre. Straight T-pose arms read x1.4-1.7 and blow the size gate.
- **Arm angle reads**: spread 0.8 = arms hanging ~45 deg below horizontal; spread 1.2-1.5 with pitch
  ~0 = horizontal balance arms; spread ~1.9-2.3 with pitch -0.3..-0.5 on ONE arm = that arm up;
  BOTH arms [~2.0, -0.4, 0] = the V raise of the S15 hop/fly-past. V arms project NARROWER than
  horizontal arms: re-check the size line after raising arms.
- **Changing lean at a key slides the fitted head/body ~0.74*Delta-lean world units** (the body rotates
  about the root): if you change lean, re-centre root pos by hand from the compare deltas.
- **boardOff is root-local**: re-rotate by -(new-old) yaw when yaw changes - BUT when the yaw change is
  a fix, keeping the board under the (rotated) boots matters more than the old world pivot.
- **boardOff.y = 0.521 - 0.508*riderScale keeps the boot soles on the deck**; **boardOff.z must stay
  ~0 under the boots**; a board with negative boardOff y sinks under the snow plane (keep >= -0.02 on
  snow when root y ~ 0).
- **boardPitch alone reads the board EDGE-ON on a screen diagonal**; wide top-face carves also need
  boardRoll; any board orientation change must be checked against the compare size line (end-on reads
  x0.49-0.7, wide diagonals x1.4, gate x0.75-x1.33).
- **The fitter's numbers compensate whatever orientation the pose had**: when a yaw/board orientation is
  fixed by eye, re-centre the boxes by hand afterwards (riderPos x/y/z, boardOff) from the compare deltas.
- **fitLock only constrains the offline fitter, never applyShot**: the rendered pose is the track.
- **Strip/compare sheets on disk can be STALE.** Regenerate compare/strip after visual changes; `still`
  is ground truth. Sheets land in `shots/compare/` and `shots/still/` (NOT out/).
- **`strip` samples frames EVENLY SPACED across the shot, not the key frames**: a pose right at every
  key can still read wrong mid-interpolation. Look at strips AND keys.
- **Depth order against props is part of the read**: compare the sheet's occlusion edges, not just box
  centres (S15 banner cloth at z 23.6 vs the fly-past root).
- `compare` prints per-box dx/dy and size; By-shot place in `check` is the MEAN over the shot's boxes.
  dx/dy sign: negative = remake HIGHER/LEFT of the original.
- **The size gate and the horizon gate sample ONLY the keys.json key frames**; horizon is geometric.
- **Scaling a group about its own origin does not move its projected box centre** (headScale).
- **riderScale moves the boots whenever rk != 1** (fix boardOff y = 0.521-0.508*rk); headScale does not.
- **The fitter will use any free channel to fake sizes.** Lock pose channels you have set by eye in fitLock.
- The fitter's yaw/lean are untrustworthy: read facing from the sheets - goggle/muzzle visibility decides.
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- `keys.json` box names can be wrong (S09/S10 "bell" at 327/333 are wreath balls - never fixable by
  geometry; the 264/300/345 bell boxes are clipped at x2=720 and biased).
- Stand-in prop origins: bell bottom y 0.26 (now: the real bell rides at track y 0.30 on a decor
  snow heap); wreath/beanie/house sit on y 0. Real stand-in heights: beanie 0.79, house 0.78,
  wreath 0.86, banner cloth 1.81x0.42 centred y 1.36, tree 2.0 at s=1.
- **T03d: rider rig scaled 1.15 (capybara.js RIDER_SCALE); board has rocker tips; board long axis is
  local +X, width local +Z, top face +Y (makeBoard/sectionPoints).**
- **DECOR: per-shot arrays `decor` drawn by `decorGroup`; `d.y` sinks (or with +y lifts), `d.sx` narrows,
  `d.f` frame window, `d.nosh` stops shadow casting, `t: "bank"` snow box, `t: "hill"` sphere
  (crest = 0.7*s*sy), `t: "tree"` looks snowy/dark/glow (NO `d.c`). Instanced meshes per
  (look|nosh|variant), frustumCulled false; `d.f` windows work by zeroing instance matrices.**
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
- tools/film.mjs was changed OUTSIDE this loop at 20:22 on session 21 (commit 1aedfd9) and at
  21:38 session 34 (16da2f2, ground/boots lines); the loop never edits the tool.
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
  side-on height); texture v-bands fixed by sectionPoints() order (bottom 8, right rim 3, top 8, left
  rim 3) - but the UV bands LAND INVERTED vs the code comment: snowflakes/gold pinstripes are on the
  geometric BOTTOM, the plain face the geometric TOP. Use the normals, do not repaint.
- **Pose channels (sessions 27-32, do not regress)**: armL/armR/headTurn as above; spread is rotated by
  the body lean; front-of-chest mittens need spread <=0.25 with pitch -1.05..-1.3; folded arms need
  NEGATIVE spread (-0.2..-0.35); the session-28 to 32 sheet reads are in the shot files with comments.
- **Board orientation is cheap to solve off-screen**: Node probe with the node_modules/three symlink,
  transformDirection through root.matrixWorld * board.matrix, project onto the camera basis.
- **T11 (session 33, do not regress)**: snowman and bauble carry INNER groups at 0.72 / 0.83 (the part
  dimensions in the files are local to that inner scale; main.js BASE_SCALE snowman 1.3 still applies
  on top) - measure a rendered box with eval (Box3().setFromObject + corner.project(camera)) before
  trusting file dimensions or changing a model's size. Label texts are WHITE textures tinted by the
  label colour; withLabel seeds the unlit colour so stage() shows it. Gift bow loops are solid
  flattened spheres (torus loops read as a hollow handle). Bauble/snowman names are cylinder-section
  meshes at +z with textCanvas aspect = arc/height.
- **T12 (sessions 34-36, do not regress)**: the original's bell STANDS SUNK IN A SNOW HEAP at its depth
  (frame 273: the foreground drift crest crosses the bell at the measured box bottom): the bell model
  starts at y 0 and the SHOT tracks lift it to y 0.30 (S09/S10 near, S16/S17 map) where a decor
  `hill` (s 1.0, sy 0.47 -> crest 0.33) swallows the rim; far S10 keys 351-357 ride at y 0.32 on
  windowed hills (sy 0.5, f [349,360]); 345/348/360 stay on flat snow y 0. The wreath's loose balls
  are NOT in the measured box: they live in extras.wreath (makeWreathLoose), which follows the place
  track and the per-shot scale but never the object box. The stocking toe points picture-LEFT (-x)
  with the label on the cuff front (+z); knitCanvas takes `cables: [u,...]` and `ribs: <alpha mult>`.
  Bell gold texture: engraved row at canvas y 0.62-0.71 (lathe v 0.29-0.38, just above the rim
  flare); ribbon ends are ExtrudeGeometry swallowtails at band height y 0.37, rotation.y 0.55 /
  PI-0.55 - do NOT add a z tilt to them (Euler order mirrors the tilt and the two flags go opposite
  ways); the gold crown between band and bow is in the ORIGINAL too (frame 276) - do not "close" it.
- **The measured boxes, not the project.md size table, decide model scale** (T11 snowman/bauble and
  T12 bell/wreath all landed smaller than the table's numbers). A reshape that shortens a model's
  envelope moves every gated box's centre DOWN (dy) and its size down with it - re-derive track y and
  inner scale from the compare deltas, don't trust the file dimensions.
- **The tool grew ground/boots lines at commit 16da2f2 (outside the loop)**: `compare` prints
  "board: lowest point ..." and "boots: ..." per frame; a plain `check` FAILS `ground` and `boots`
  (the board floats; `__film.objects` has no bootL/bootR). Those lines are T10b's; they never passed
  before, so they do not break "nothing that passed fails" - but every later task's check will show
  them until T10b lands. The page must expose bootL/bootR (each boot with its sole) for the boots
  line to measure at all.

## Known problems / blockers
- Colour mean 13.2 vs limit 10 (tool), worst f134 25.3 vs 17: T05b's. Named owners: S05 24.5
  (close-up in the original, full body here = camera framing), S02 18.8 (framing + missing sun disc +
  rider shadow), S01 18.8 (foreground shade band), S04 15.4 (top canopy), S03/S13/S15/S16 prop and
  banner colours (T13), S12 10.5 dive shade. T05b note from outside: the remainder is MATERIALS
  (face #b47969->#c38247 too orange, banner reds #7c0027/#580011->#ce042e too bright, trees 25-45
  too bright) - change materials and the tree model, not lights/shade/sky.
- T12 residuals accepted (DONE task, these stay): stocking sizes 0.87-0.92 with dy +6..+19 (stands on
  flat snow in both); wreath S10 315-327 dy +13..+23 and S12 dy +1..+32, S17 560 size 0.73 dy+23 - at
  those depths the original sits higher (rise/parallax), scaling cannot fix dy at 45 m; bell far keys
  345-360 dy +6..+43 after the lift - the original's far bell sits on a rise the remake only hints
  with windowed hills; 264/300/345 clipped-box misses and 327/333 mislabeled balls pre-existing.
- T11 residuals (accepted): snowman/bauble boxes ~17-28 px low (box bottom includes the sink below
  the snow); S04 gift track at f78 much smaller than the original's close gift (ungated) -> T19.
- T10 residuals (accepted): S11 boot/deck gap + head tuck + board dy; S12 first-beat board edge-on
  (T21) + 450/454 head 6%; S13 sole sliver + arms horizontal vs ~45 deg droop (T21); S14 483 lean +
  tree-row band at top during the 476-481 rise (T21); S15 hop board y-59..-65 at 504/507 (T15 spray),
  498 head/body y-55/-62, 513 board off-feet; S10 333 upright vs forward lean + spin board dark middle
  at 345-351 (T20).
- T08 residuals (accepted): board tip curl banana-like front-on; knee-pad ribs ladder-like at close range.
- T06 residuals (accepted): S09 crowns not the original's lush wall; S04 giant pillow rolls; S03 row
  residual; S16 framing = T16; close-range trees a touch whiter.
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S12 near-foreground beanie at 420 (placement).

## Next step
0. **Order after this handoff**: **T10b** first (ground/boots are real acceptance checks and every
   later check shows them FAIL until it lands), then T13 (beanie, house, banners), then T05b with the
   material note.
1. **T10b** (tasks.md has the two trial hints that passed both lines): ground - scale the whole rider+
   board about the CAMERA by k = (H - a) / (H - h) per moment in applyShot (H camera height, h board
   lowest point as keyed, a the height it should have: 0 on snow, own track in jumps); this leaves
   every projected box untouched but changes distance (k 0.8-1.2, up to 2 in S02/f54) so look at the
   sheets for occlusion order and shadow contact. Boots - hang both boots on the board's group (one
   each side of its middle), legs reach from hips to boots, hips/chest lean above; export
   `__film.objects.bootL` / `bootR` (each boot with its sole). Done when: check passes ground+boots,
   nothing else worse; sheets of S01, S02, S05, S08, S12 show board on snow, shadow touching, boots on
   board, legs gap-free.
2. Then T13 (beanie, house, banners; bevelled digits, posts + snow heaps), then T05b (colour-only
   material fixes).
3. Residual polish only where it meets a later task: S15 hop board (T15), S12 first-beat board (T21),
   S14 483 + rise band (T21), S10 333 + spin board face (T20), S04 gift f78 track (T19), S12 wreath
   dy (T21 glance).