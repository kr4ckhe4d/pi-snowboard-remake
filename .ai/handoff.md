# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T10b is **DONE** as of session 38 (commit 5972208). The whole rig: boots hang on the board (`bootL`/`bootR`
groups at board-local x +/-0.12, y 0.044, soles sunk 0.005 into the deck whose top is y 0.049), legs are bridge
groups (hip anchor body-local y 0.30, rest length 0.226) stretched hip-to-boot every `applyShot`, the ground
trick scales the whole rider about the CAMERA by k = (H - a)/(H - h) (H camera height, h board-mesh lowest point,
a = 0 on snow / the track's own height inside the three jump windows, guard k outside (0.3,3) -> 1). Session 38
added: (1) the recenter typed for **S06, S09, S11** (pos+boardOff at every fitted key; place 2.5->1.1, 2.5->1.6,
1.7->0.4); (2) proof that **S03 f54 is pre-existing**, not a T10b regression (git worktree at 5e96c27 measures the
same head 10.9% y-135 / body 7.5% x1.38 there); (3) the **leg-bridge anchor moved to boot top** (boot-local y
0.185 in main.js AND fit-t02.mjs setPose) because the cap at y 0.1 swallowed the whole boot body (sole plates
with a blue sliver on the S02 zoom); (4) all five Done-when sheets (S01, S02, S05, S08, S12) re-looked with the
final geometry: board on the snow with its shadow touching, both boots strapped on, legs bridged without gaps,
no new occlusion surprises. End `check`: ground PASS 242/242, boots PASS 259/259, place p50 1.8 / p90 5.4,
size 93%, horizon/glow/texts/player/errors/repeat PASS; colour still the pre-existing FAIL (mean 13.2, worst 26.0
at f134 - improved from 26.2; T05b/T19 own it).

## Last session
Session 38 = finish T10b. Order: baseline check (matches session-37 handoff exactly) -> `fit-t02.mjs --recenter
s06 s09 s11` (same err columns as session 37) -> read the shot files + keys.json covered status (board boxes
measured at every fitted key of the three shots) -> typed pos+boardOff (S11's covered midpoint 366 kept as the
midpoint of the new endpoints; S06 135 / S09 272 covered keys untouched) -> compare S06/S09/S11 + sheets (all
rider boxes <=2.2%, boards on snow, boots on, legs bridged) -> S03 f54 suspicion -> git worktree at 5e96c27 +
compare S03 there: head 10.9% identical pre-T10b => pre-existing, no hand-fix, logged for T19 -> S02 zoom sheet
showed the swallowed boots -> bridge anchor 0.1 -> 0.185 in main.js + fitter -> S02 zoom re-looked (boots with
straps read, hem rests on boot top) -> Done-when sheets S05, S08, S12, S01 re-looked -> full check -> decisions +
tasks tick + this handoff + commit.

## Measured numbers
- check at session 38 end: ground PASS 242/242, boots PASS 259/259, place p50 1.8 p90 5.4 (2 not in picture =
  the mislabeled wreath-ball "bell" boxes at 327/333), size 93%, colour 13.2 worst 26.0 (pre-existing fail).
  By-shot place: S01 2.2, S02 2.7, S03 2.7, S04 3.0, S05 5.8, S06 1.1, S07 3.7, S08 2.6, S09 1.6, S10 6.2,
  S11 0.4, S12 1.8, S13 1.1, S14 1.8, S15 1.9, S16 1.7, S17 1.4.
- Recenter typed: S06 pos/boardOff at 144/150/156/162/169 (err 4.0/4.9/2.8/2.1/3.9); S09 at 240/249/258/264
  (err 0.4/1.4/0.3/0.3); S11 at 361/372/384/392 + midpoint 366 (err 2.7/1.7/0.6/1.5). Compare after: S06 rider
  boxes <=2.2% (body x1.05-1.12 sizes), S09 <=0.7%, S11 <=1.2% + beanie <=0.2%.
- S02 after its session-37 type (unchanged by session 38): f32 body 5.7% x1.18 head 0.9% board 0.4%; f39 body
  6.1% x1.15 head 1.3%; f49 body 7.2% x1.18 head 1.4% board 0.9% (the body x-offset is the known S02 residual).
- S03 f54 pre-existing proof: worktree 5e96c27 gives head 10.9% (x+32 y-135) x1 and body 7.5% (x+57 y-76) x1.38;
  current gives head 10.9% (x+32 y-135) x1 and body 8.4% (x+63 y-88) x1.35.
- Ground-trick k on checked frames: 0.76..2.01 (S02 ~1.6-1.9 because the camera sits at y 0.2); jump frames keep
  their track heights (174 0.421, 351 1.154, 510 0.569); S15 500/502 lifted from -0.178.
- Recenter err columns for the shots NOT typed (mixed/stuck, from session 37, unchanged): S04 2.4-30.7 stuck
  (head -24..-53 px); S05 9.1-52.1 stuck; S07 0.9-15.6; S08 6.1-26.8; S10 mixed (273 1.8, 348 3.3, 354 2.4, 357
  6.4, 360 6.0 good; 282 21.8, 291 13.8, 315 17.2, 321 16.0, 333 60.9, 339 97.7, 345 112 bad); S12 mixed (399
  2.9, 405 0.2, 414 0.3, 426 1.0 good; 393 20.7, 454 6.7 bad); S13 8.3-61.3 bad; S14 mixed (464 3.3, 477 4.9,
  483 3.2 good; 471 16.3, 487 5.7); S15 mixed (492 1.3, 501 0.6, 504 0.1, 507 0.4, 516 0.0 good; 488 3.2, 498
  19.8, 510 3.4, 513 7.2).

## Rubric scores
Not reviewed (T10b is a rig task; rubric scored in T18-T22).

## Calibration (how the colours were chosen - reuse this)
`python3 scripts/pipe.py inv <rendered hex>` gives the scene hex that renders as it (ignores
bloom); `fwd` goes the other way. Chain: exposure 1.1 -> per-channel ACES fit -> contrast 1.02 ->
sat 1.05 -> sRGB (src/film.js COMP_FRAG). Per-shot `sky.top` hexes in the shot files are scene
hexes: keep in sync if film.js post knobs change. Snow albedo is a WEAK lever alone; sunInt moves
sunlit snow predictably. Montserrat 800 text metrics: "Qwen3.x" w/cap = 5.03 (PIL getbbox at
96 px); textTexture canvas is 152 px tall with cap 80 px, so plane height = text width / 3.01 for
a flat plane, and curved text needs textCanvas(text, {aspect: arc/height}).
`check`'s per-box `size` = sqrt(remake area / original area) (tools/film.mjs line ~189).

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room). **Never run two
  film.mjs commands in parallel** (a second run hangs while the first runs).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box IS counted but its
  centre is biased inward; some place error is unavoidable, don't chase below ~2%.
- **A covered box is trimmed where the rider hides it: only the centre row is true - never its centre-x or height.**
  (T10b adds: a covered BOARD box leaves boardOff unconstrained - the recenter fitter will park the board
  0.45 behind the boots there; boxes match, the eye does not. Lock boardOff x/z or skip such shots.)
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot` (yaw, lean, boardRoll, boardYaw, boardPitch,
  headTilt, headTurn, armL, armR, boardOff, boardScale, riderScale, headScale, and since T10b
  rider.root.scale = RIDER_BASE). Add new ones there too or `repeat` will fail.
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
- **The rig has NO elbow and NO ankle and NO knee** (legs are one stretched capsule each - the
  bridge - and boots are rigid on the board): bent arms are approximated by spread+pitch; a CROUCHED
  rider cannot be represented at all - riderScale pivots at the body centre. Straight T-pose arms read
  x1.4-1.7 and blow the size gate.
- **Arm angle reads**: spread 0.8 = arms hanging ~45 deg below horizontal; spread 1.2-1.5 with pitch
  ~0 = horizontal balance arms; spread ~1.9-2.3 with pitch -0.3..-0.5 on ONE arm = that arm up;
  BOTH arms [~2.0, -0.4, 0] = the V raise of the S15 hop/fly-past. V arms project NARROWER than
  horizontal arms: re-check the size line after raising arms.
- **Changing lean at a key slides the fitted head/body ~0.74*Delta-lean world units** (the body rotates
  about the root): if you change lean, re-centre root pos by hand from the compare deltas.
- **boardOff is root-local**: re-rotate by -(new-old) yaw when yaw changes - BUT when the yaw change is
  a fix, keeping the board under the (rotated) boots matters more than the old world pivot.
- **T10b: boardOff.y no longer carries the boots** - the soles sit on the deck by construction (boot group
  y 0.044, sole bottom 0). boardOff.y now only places the board vertically; the ground trick fixes snow
  contact by scaling about the camera (projection untouched). **boardOff.z must stay ~0 under the boots**
  is OBSOLETE since the boots ride the board - boardOff now moves board+boots together and the leg bridge
  follows (but a board parked far from the body still reads wrong - see the covered-board gotcha above).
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
  centres (S15 banner cloth at z 23.6 vs the fly-past root). The ground trick changes the rider's DISTANCE
  (k up to 2 in S02) without moving its picture - check occlusion order and shadow contact on sheets.
- `compare` prints per-box dx/dy and size; By-shot place in `check` is the MEAN over the shot's boxes.
  dx/dy sign: negative = remake HIGHER/LEFT of the original. Compare sheet panels are HALF the sheet width:
  measure positions inside a panel, not across the sheet (session 38 misread the S09 bell twice this way).
- **The size gate and the horizon gate sample ONLY the keys.json key frames**; horizon is geometric.
- **Scaling a group about its own origin does not move its projected box centre** (headScale).
- **riderScale moves the boots whenever rk != 1** (the boots ride the board and the leg bridge follows
  the hips); headScale does not.
- **The fitter will use any free channel to fake sizes.** Lock pose channels you have set by eye in fitLock.
  `--recenter` is the safe mode: only root pos + boardOff move, every pose channel stays.
- The fitter's yaw/lean are untrustworthy: read facing from the sheets - goggle/muzzle visibility decides.
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame.
  For the recenter: type a shot's pos+boardOff at ALL its fitted keys or NONE - the track interpolates, so
  typing some keys of a shot drags the un-typed ones. Covered midpoint keys (S11 366) may be re-typed as the
  midpoint of the new endpoints; covered keys that are track endpoints (S06 135, S09 272) stay as they are.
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
  (frame 273): the bell model starts at y 0 and the SHOT tracks lift it to y 0.30 (S09/S10 near,
  S16/S17 map) where a decor `hill` (s 1.0, sy 0.47 -> crest 0.33) swallows the rim; far S10 keys
  351-357 ride at y 0.32 on windowed hills (sy 0.5, f [349,360]); 345/348/360 stay on flat snow y 0.
  The wreath's loose balls are NOT in the measured box: they live in extras.wreath (makeWreathLoose),
  which follows the place track and the per-shot scale but never the object box. The stocking toe points
  picture-LEFT (-x) with the label on the cuff front (+z); knitCanvas takes `cables: [u,...]` and
  `ribs: <alpha mult>`. Bell gold texture: engraved row at canvas y 0.62-0.71 (lathe v 0.29-0.38, just
  above the rim flare); ribbon ends are ExtrudeGeometry swallowtails at band height y 0.37, rotation.y
  0.55 / PI-0.55 - do NOT add a z tilt to them; the gold crown between band and bow is in the ORIGINAL
  too (frame 276) - do NOT "close" it.
- **The measured boxes, not the project.md size table, decide model scale** (T11 snowman/bauble and
  T12 bell/wreath all landed smaller than the table's numbers). A reshape that shortens a model's
  envelope moves every gated box's centre DOWN (dy) and its size down with it - re-derive track y and
  inner scale from the compare deltas, don't trust the file dimensions.
- **T10b gotchas (carry all)**: (1) the ground trick is NOT idempotent - seek() calls applyShot several times per
  frame, so rider.root.scale must be reset to RIDER_BASE with the other channel resets or it accumulates;
  (2) the fitter measures the body WITH the boots and the board WITHOUT them (bodyBox()/pixelBox skipBoots)
  and applies riderScale/headScale/boardScale + the leg bridge in setPose - keep it that way or its fits stop
  matching the tool; (3) fit-t02.mjs needs its no-op canvas shim to run on Node (the board texture draws on
  a canvas); (4) LIM y is [-0.1, 2.6] and binds on S04/S05/S07/S08 recenter (raise it if you ever need lower
  roots - the ground trick makes low roots safe); (5) S02's camera sits at y 0.2 so its k is ~1.6-1.9: the
  rider stands ~2x further away than the track says while keeping the same picture; (6) SESSION 38: the leg
  bridge's end cap is as wide as the trouser - the anchor MUST stay at boot top (boot-local y 0.185) in BOTH
  main.js and fit-t02.mjs or the cap swallows the boot body (sole plates with a blue sliver); a stretched leg
  (boardOff far from the body, sy up to ~2) still covers part of the boot top - accepted, check the sheets;
  (7) before "fixing" an outlier, test whether it is pre-existing: `git worktree add /tmp/x <pre-commit>`,
  symlink reference/ and node_modules/ into it, run compare there (worktree has no reference/ by design).

## Known problems / blockers
- Colour mean 13.2 vs limit 10 (tool), worst f134 26.0 vs 17 (limit; start of session 26.2) - T05b/T19 own the
  band: named owners S05 25.4 (close-up in the original, full body here = camera framing), S02 16.7 (framing +
  missing sun disc + rider shadow), S01 19.0 (foreground shade band), S04 15.4 (top canopy), S03/S13/S15/S16
  prop and banner colours (T13), S12 10.5 dive shade. T05b note from outside: the remainder is MATERIALS
  (face #b47969->#c38247 too orange, banner reds #7c0027/#580011->#ce042e too bright, trees 25-45 too bright)
  - change materials and the tree model, not lights/shade/sky.
- T10b residuals open (handed to later tasks): S03 f54 root y 0.32 puts the rider ~0.3 m too high in frame
  (head 10.9% y-135, body 8.4% x1.35; PRE-EXISTING, gift hides most of the body there) -> T19 with a root-y
  nudge from the compare dy; S11 361 board floats 0.133 above the snow (excluded from the ground gate as a
  jump-boundary frame; lowering the root would worsen the head/body which already read low) -> accept or T21;
  S06 169 board reads edge-on/vertical where the original shows a tilted plank (orientation channels locked
  since T09) -> T19/T21 glance; stretched legs cover part of the boot top at big boardOff (S06 144/150) ->
  accept; S07/S12 by-shot place drifted +0.2-0.4 in session 37 (all inside the passing gates).
- T12 residuals accepted (DONE task, these stay): stocking sizes 0.87-0.92 with dy +6..+19; wreath S10
  315-327 dy +13..+23 and S12 dy +1..+32, S17 560 size 0.73 dy+23; bell far keys 345-360 dy +6..+43;
  264/300/345 clipped-box misses and 327/333 mislabeled balls pre-existing.
- T11 residuals (accepted): snowman/bauble boxes ~17-28 px low (box bottom includes the sink below
  the snow); S04 gift track at f78 much smaller than the original's close gift (ungated) -> T19.
- T10 residuals (accepted): S11 boot/deck gap + head tuck + board dy; S12 first-beat board edge-on
  (T21) + 450/454 head 6%; S13 sole sliver + arms horizontal vs ~45 deg droop (T21); S14 483 lean +
  tree-row band at top during the 476-481 rise (T21); S15 hop board y-59..-65 at 504/507 (T15 spray),
  498 head/body y-55/-62, 513 board off-feet; S10 333 upright vs forward lean + spin board dark middle
  at 345-351 (T20).
- T08 residuals (accepted): board tip curl banana-like front-on; knee-pad ribs ladder-like at close range.
- T06 residuals (accepted): S09 crowns not the original's lush wall (and the remake's prop row is visible at
  240-272 where the original frames only the bell - camera/prop framing, T20); S04 giant pillow rolls;
  S03 row residual; S16 framing = T16; close-range trees a touch whiter.
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S12 near-foreground beanie at 420 (placement); S12 grey
  band with a hard straight edge at 444-454 (T21); S08/S05 boots read as round balls with one buckle band at
  close range (T08 style, T19 glance); S02 missing long rider shadow (T15).

## Next step
1. **T13 - beanie, house, banners** (the only [ ] task left before T05b): real models for beanie (rib-knit
   red hat, white pompom + brim, dark-brown text), gingerbread house (brown walls, icing scallops, snowy
   tiled roof, brick chimney, lit windows, door wreath, crimson sign), and both banners (crimson cloth on
   two wooden posts with gold balls, thin gold line + studs, BEVELLED gold digits, snow heaps at the posts).
   Done when: `object beanie/house/banner2026/banner2027` hold up beside reference/objects/*.jpg and the texts
   read on stills f369, f456, f24, f504. Remember the measured boxes decide scale (handoff gotcha), the S16/17
   banners use `scale` tracks + clothParts, and T14 owns the lighting of the digits (not T13).
2. Then T05b (colour-only material fixes, per the outside note: materials and tree model, not lights).
3. Residual polish only where it meets a later task: S15 hop board (T15), S12 first-beat board + grey band
   (T21), S14 483 + rise band (T21), S10 333 + spin board face (T20), S04 gift f78 (T19), S12 wreath dy
   (T21 glance), S03 f54 root-y nudge (T19).