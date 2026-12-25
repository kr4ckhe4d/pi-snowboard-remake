# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T11 (gift, snowman, bauble models) is `[x]` DONE as of session 33. New model files
`src/models/gift.js`, `src/models/snowman.js`, `src/models/bauble.js` + shared `src/models/canvas.js`
(code-drawn patterns: snowflakes, fir sprigs, knit ribs/stripes, matched-aspect text canvases);
`src/models/props.js` keeps the other stand-ins plus the exported `mat`/`withLabel` helpers;
`src/main.js` imports the three from their own files. Verified: `object gift/snowman/bauble`
sheets beside the close-ups over three rounds (gift: beige-gold paper + white snowflakes + lid +
crimson ribbon with solid-loop bow + cream tag "Qwen3.5" crimson; snowman: stubby three-ball, striped
knit hat + pompom, carrot, coal eyes/smile/4 buttons, twig arms, knitted scarf + fringed tail,
"Qwen3.6" gold round the wrap; bauble: banded glass ball, gold motifs, faceted cap + ring,
"Qwen3.7" gold on a cylinder section at +z); texts read on `still f60 f105 f138 --samples 48`.
Envelope fix measured with eval (Box3 + project): the stand-in envelope rendered x1.34 (snowman f96)
and x1.23 (bauble f138) against keys.json, so both models got inner groups at 0.72 / 0.83;
now f96 x1.04/1.01, f138 x1.0/0.97, gift f60 x1.02/1.03. End check: EVERY line PASS except the
pre-existing colour (13.3 vs start 13.4; worst f134 25.3 vs 25.2, S05 rider = T05b); place p50 within
2%, p90 5.4, size 93% (same as start), horizon 94/94, glow/texts/player/own-work/repeat/cuts/
contract/errors PASS.
NEXT TASK: T12 (stocking, bell, wreath models, texts exact) - same method as T11.

## Last session
Session 33 = T11. Order: start check (colour 13.4 FAIL pre-existing, rest PASS) -> read the three
object close-ups -> wrote the three models + canvas.js, wired main.js -> stage sheets x3 rounds with
fixes (bow loops torus->solid spheres; hat stripe position; snowman stubbier + base r 0.32 + buttons
on the base surface + tail clear of it; bauble motifs/crimson/ring/text size) -> stills f60/f105/
f138 (texts read) -> check: size dipped 92% and compare showed snowman x1.34 -> eval-measured the
rendered boxes -> inner-group scales 0.72/0.83 -> re-check all PASS, size back to 93% -> compare
S04/S06 sheets looked at (f96 snowman and f138 bauble read like the original; the S04 gift at f78 is
much smaller than the original's close gift but that track is ungated and was so before) ->
decisions.md, tasks.md tick, handoff.

## Measured numbers
- check session-33 END: colour 13.3 FAIL (worst f134 25.3, pre-existing S05 rider); place half within
  2%, nine of ten within 5.4%, 0 missing; size 93%; horizon 94/94; glow/texts/player 60/errors/
  own-work/repeat/cuts/contract PASS.
- By-shot place/colour: S03 2.7/14.7, S04 2.9/15.5, S06 2.5/12.7 (was 13.2), S05 6.3/24.6,
  S02 5.8/18.8, S01 2.4/18.8 (the colour owners are T05b/T15/T19, not pose).
- Model boxes after the inner scales: snowman f96 size 1.04/1.01 centre (-7,+24); f102-114 size
  0.89/0.84/0.89, place +21..+28 px (the remake sits ~25 px low: the box bottom includes the base
  sphere sinking below the snow plane; within the 32 px half-gate); bauble f135-150 size 0.87-0.91,
  place +17..+28; gift f60 1.02/1.03 centre (-10,+19), f51 8.6% (was 11.5%).
- S17 map boxes for the three are ratio-tight (keys 41x63 / 43x54 vs model 0.86 / 0.79 w/h): if a
  later check flags them, the arms/band proportions are the trade, not a scale error.

## Rubric scores
Not reviewed (T11 is a model task; the rubric is scored in T18-T21).

## Calibration (how the colours were chosen - reuse this)
`python3 scripts/pipe.py inv <rendered hex>` gives the scene hex that renders as it (ignores bloom);
`fwd` goes the other way. Chain: exposure 1.1 -> per-channel ACES fit -> contrast 1.02 -> sat 1.05 ->
sRGB (src/film.js COMP_FRAG). Per-shot `sky.top` hexes in the shot files are scene hexes: keep in sync
if film.js post knobs change. Snow albedo is a WEAK lever alone; sunInt moves sunlit snow predictably.
`scripts/rows.py STILL.jpg ORIG.jpg y0 y1 ...` prints band means (left/right deltas only).
Row depth from a sheet: a tree base at r px BELOW the horizon means D = camHeight*1758/r px;
crown height px = 2*s*1758/D; crown width px = 0.62*sx*height.
Montserrat 800 text metrics: "Qwen3.x" w/cap = 5.03 (PIL getbbox at 96 px); textTexture canvas is
152 px tall with cap 80 px, so plane height = text width / 3.01 for a flat plane, and curved text
needs textCanvas(text, {aspect: arc/height}) which sizes the font to fill 88% of the width.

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
- `keys.json` box names can be wrong (S09/S10 "bell" are wreath balls - never fixable by geometry).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights:
  beanie 0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36, tree 2.0 at s=1.
- **T03d: rider rig scaled 1.15 (capybara.js RIDER_SCALE); board has rocker tips; board long axis is
  local +X, width local +Z, top face +Y (makeBoard/sectionPoints).**
- **The original is NOT one consistent world**: use PER-SHOT scale (`scale` field) and per-shot
  `riderScale`/`headScale`; per-shot `snow` albedo and `sky`/`light`.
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
- **eval can import three in the page**: `(async()=>{ const THREE = await import('three'); ... })()`
  works in `film.mjs eval` for measuring boxes (used for the T11 envelope fix).

## Known problems / blockers
- Colour mean 13.3 vs T05b's <= 12; worst f134 25.3 vs 17. Named owners:
  - S05 24.5: close-up in the original, full body here = camera (a dolly-in would fix head y-72..-83
    and size x0.68-0.78 but was NOT done - headScale only partly covers it).
  - S02 18.8: rider reads x+84..92 px / size 1.2-1.25 = camera too close (framing); missing sun disc
    (T05b); missing long rider shadow (T15); top-right glow wash = bloom (T05b).
  - S01 18.8: foreground shade band rows ~750-1280 too dark/full-width (T15 spray / T05b).
  - S04 15.8: top L+9..12 white canopy vs original darker forest (colour-only T05b) + giant pillow
    rolls (T19).
  - S03 14.7 / S13 15.7 / S15 13.6 / S16 13.2: prop and banner colours - T12/T13 own stocking/bell/
    wreath and beanie/house/banners; S03's gift is now modelled, its residual is mostly lid/box tone.
  - S12 10.5: 435-454 dive shade (T05b/T15).
- T11 residuals (accepted): snowman/bauble boxes sit ~17-28 px low (box bottom includes the sink below
  the snow); S17 map boxes for the three are ratio-tight; the S04 gift track at f78 is much smaller
  than the original's close gift (ungated, pre-existing) -> T19; gift box tone slightly paler than the
  original's warm beige (stage light is neutral; check in film light before touching).
- T10 residuals (accepted): S11 boot/deck gap + head tuck + board dy; S12 first-beat board edge-on
  (T21) + 450/454 head 6%; S13 sole sliver + arms horizontal vs ~45 deg droop (T21); S14 483 lean +
  tree-row band at top during the 476-481 rise (T21); S15 hop board y-59..-65 at 504/507 (T15 spray),
  498 head/body y-55/-62, 513 board off-feet; S10 333 upright vs forward lean + spin board dark middle
  at 345-351 (T20).
- T08 residuals (accepted): board tip curl banana-like front-on; knee-pad ribs ladder-like at close
  range (T19).
- T06 residuals (accepted): S09 crowns not the original's lush wall; S04 giant pillow rolls; S03 row
  residual; S16 framing = T16; close-range trees a touch whiter (T05b/T19).
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S12 near-foreground beanie at 420 (placement).

## Next step
1. **T12 (stocking, bell, wreath)**: same method as T11 - look first at `reference/objects/stocking.jpg`,
   `bell.jpg`, `wreath.jpg`; build `src/models/stocking.js`, `bell.js`, `wreath.js` with every detail of
   project.md's table (stocking: crimson cable-knit standing in snow, thick white cuff, three white
   snowflakes, "Qwen3.8-Max" in crimson on the cuff; bell: gold bell with engraved ornament, dark-red
   bow and holly on top, crimson ribbon with folded ends, "Qwen3.8-27B"; wreath: bushy upright fir ring,
   gold balls, two dark-red bows top+bottom, crimson ribbon across the middle, loose gold balls on the
   snow - loose balls are NOT in the measured box, bell includes bow and holly, wreath includes ribbon);
   verify with `object stocking/bell/wreath` and `still f189 f276 f324 --samples 48`; measure the
   rendered box with eval before trusting the stand-in envelope (the snowman/bauble lesson); keep
   `makeBell`'s contract: `bell` group includes bow+holly, `wreath` group excludes the loose balls.
   The stand-ins in props.js are what S07-S10/S12 draw today - replace looks without moving places.
2. Then T13 (beanie, house, banners; bevelled digits, posts + snow heaps) and then T05b can close the
   colour remainder (<= 12 mean, no key above 17) with colour-only fixes (rows.py + pipe.py).
3. Do not start T05b before T11-T13 land: its done-when is unreachable while S05/S02 framing and the
   prop colours stand.
4. Residual polish only where it meets a later task: S15 hop board (T15 spray), S12 first-beat board
   (T21), S14 483 + rise band (T21), S10 333 + spin board face (T20), S04 gift f78 track (T19).