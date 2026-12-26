# Handoff

## Current state (session 273 end)

**T49 is [~] - RECON ONLY, NO CODE ON DISK.** The working tree is clean (nothing changed except this
handoff, tasks.md and decisions.md). The baseline `check` was re-run and confirmed:
**out/check-t49-s273-base.log = 67 PASS + pose FAIL 76/98** (same line as the s272 handoff), feet
7/95 PASS, pose is the only red line (T49's, red by design).

T49 (tasks.md line ~3128) replaces the rider's place/crouch/lean/board channels with ONE measured
table from reference/keys.json (`pose` rows), so the board lies where the original has it in every
key frame. Everything below was measured/read this session so the next session can write the code
without re-deriving it. **Start with scripts/make-t49-data.mjs -> src/pose.js**, then the board
shape, then the applyShot placement, then the data-table patches, then the effects, then check.

## Next step (exact) - T49 implementation plan

### 0. The data (reference/keys.json)

- `pose`: per shot S01-S15, rows `[frame, headX, headY, headScale, boardX, boardY, boardScale,
  turn, pitch, roll]` (px of 720x1280, y down; scale = px per rider-model unit; angles degrees;
  head point = middle cHead, board point = middle of the deck). Row counts: S01 4, S02 3, S03 6,
  S04 7, S05 3, S06 5, S07 10, S08 4, S09 4, S10 24, S11 4, S12 8, S13 3, S14 5, S15 10. S16/S17
  have none (stay as they are). The turn column is CONTINUOUS (no jump > 90 between neighbours;
  S10's spin accumulates 315->688). S10's rows cover every jump frame: 346,347,348,350,351,352,
  353,354,356,357,358,360 (NO 349/355/359 - they are not key frames). Shot ranges: S01 0-31, S02
  32-49, S03 50-77, S04 78-119, S05 120-134, S06 135-169, S07 170-211, S08 212-239, S09 240-272,
  S10 273-360, S11 361-392, S12 393-454, S13 455-463, S14 464-487, S15 488-525. S06's first row
  is 144 (> shot start 135) and S09's last is 264 (< 272): hold the end rows there.
- `jump`: 12 rows f346-360: `face` [turn, nod, tilt] deg, `chest` deg, `hem` [dx, dy] (head
  widths, +right +down from head middle), `hands` [[L],[R]] px (null = hidden).
- `heads`: 11 frames {169,170,174,192,194,196,198,201,203,204,211} -> [turn, nod, tilt] deg.
- keys.json `keys` frame lists: S07 [170,174,180,186,192,198,204,211], S10 [273,...,345,348,351,
  354,357,360], S12 [...,435,...], S15 [...,516,522,525]. Frames 346/347/350/352/353/356/358 are
  pose rows but NOT keys.json keys, and keys.json f346 has NO hem/hands/chest (they come from
  `jump` only).

### 1. src/pose.js (NEW) + generator script

- Write `scripts/make-t49-data.mjs` (offline, reads reference/keys.json, like make-t15m-data.mjs;
  the PAGE must never read reference/) that emits `src/pose.js`: the POSE table (typed rows) plus
  `poseAt(id, f)` -> `[hx, hy, hs, bx, by, bs, turn, pitch, roll]` or null (S16/S17).
- Interpolation (task text): between two rows every value runs smoothly and never beyond its two
  neighbours: cubic Hermite whose slope AT a row is the harmonic mean of the two adjacent piece
  slopes (2/(1/s1+1/s2)), 0 when one rises and the other falls; at a shot's FIRST/LAST row the
  slope of that piece. Before the first row / after the last: that row (hold). Unwrap the turn
  column first (it is already continuous, but be safe) - poseAt may return the unwrapped value;
  every consumer uses cos/sin or a quaternion, so it is wrap-invariant.

### 2. The pose gate mechanics (tools/film.mjs - read, do not edit)

- `FIVE = [[0,0],[.4,0],[-.4,0],[0,.12],[0,-.12]]` board-local (x along LENGTH +-0.44, z across
  WIDTH). DECKNOW measures the points (x, 0.03, z) through board.matrixWorld (board must be
  visible up the whole parent chain); `deckWas` predicts the original's five points: rotation
  R = MY(turn)*MZ(pitch)*MX(roll) applied to (x, 0, z), board centre at camera-space distance
  d = fp/boardScale, fp = projectionMatrix.elements[5]*640. Deviation / (0.88*boardScale px) <=
  0.09, at most 6 of 98 frames. Measured frames = pose rows with f <= 516 (98 rows; S15's 519/525
  excluded). VERIFIED this session: R equals exactly Euler(x=roll, y=turn, z=pitch, order 'YZX'),
  i.e. board.quaternion = camera.quaternion * that Euler.
- KEY FACT: the root scale S cancels in the projection (D = S*FP/scale, screen offset = table
  scale * rotation component), and the gate measures only the five canonical points, NOT geometry.
  The 0.03 y-offset between deckWas (y=0) and DECKNOW (y=0.03) is the designed residual (~3.4% of
  board length, inside the 9% budget).

### 3. The placement (main.js applyShot)

Insert AFTER all the rider channel writes (the last ones are boardOff + head.position reset, just
before `bridgeLegs(rider, false, mgLong)` at ~line 1165) and BEFORE that first bridgeLegs.
Everything after it runs as now: bridgeLegs(false), unifyRider, bridgeLegs(true), aimHands, the
ground trick.

- `const ps = poseAt(mod.id, tf)` (tf = t*FPS, fractional). Only when `rider.root.visible` and ps.
- S = RIDER_BASE * bd (bd = the build channel, KEEP it); FP = camera.projectionMatrix.elements[5]
  * (H/2) (= 640/tan(half vfov)).
- A table point (x, y, scale) lies at D = S*FP/scale in front of the camera: camera-space
  ((x-360)*D/FP, (640-y)*D/FP, -D) -> world via camera.localToWorld.
- BOARD: `rider.board.quaternion.copy(camera.quaternion).multiply(qFromEuler(roll*DEG, turn*DEG,
  pitch*DEG, 'YZX'))`; board.position.set(0,0,0); board.scale.setScalar(1). (board.rotation.order
  is YXZ and the channels write rotation.x/y/z before this - the quaternion write supersedes them;
  leave the channel writes in place, they are simply overwritten every frame.)
- ROOT: boardUp = (0,1,0) through board.quaternion; boardPoint = the table's board point in world;
  `rider.root.position = boardPoint - 0.03*S*boardUp` (so board.matrixWorld*(0,0.03,0) lands
  EXACTLY on the table's board point); root.rotation.set(0,0,0); root.scale.setScalar(S).
- BODY: position (0,0,0), rotation (0,0,0), scale 1 (unifyRider then derives it from head+board:
  "lean, crouch and twist now come out of where head and board are").
- HEAD: rotation (0,0,0) ("no rotation for now"); position so the head's MIDDLE (ud.cHead) falls
  on the table's head point: head.position = body.worldToLocal(headPointWorld) - cHead (head
  rotation 0, scale 1). unifyRider turns it as before (it moves the head middle to P = the point
  of its line of sight nearest the boots' middle M; because the head was placed ON its own camera
  ray, the head's screen position stays the table's (hx, hy); the final head DISTANCE is set by
  the board/boots geometry - the original is self-consistent, so P ~ the table's head point).
- ud.cHead/cBL/cBR are lazily initialised INSIDE unifyRider - the placement needs cHead BEFORE the
  first unifyRider ever runs. FIX: extract that block from unifyRider into an exported
  `riderCentres(rider)` in capybara.js (sets ud.cHead/cBL/cBR/torso if !ud.cHead), call it from
  both unifyRider and the placement (or once at rider build in main.js).
- DEAD channels after this (overwritten every frame; leave the writes, they are harmless): pos,
  yaw, bodyTurn, boardRoll/boardYaw/boardPitch, boardScale, boardOff, crouch, lean, headTilt/
  headNod/headTurn, riderScale (body.scale -> 1). ALIVE: build (bd), armL/armR. The fitLock maps
  in s02/s04/s15 and the typed board channels in s01-s15 become dead weight - leave them (or note
  them; do not delete in a panic).
- unifyRider may half-turn the board this frame (chest > 80 deg from the toes): `ud.flip = true`
  and board.quaternion *= A_FLIP. The boot rule below reads ud.flip.

### 4. BOOTS (two changes)

- STATIC: "Boots splayed by 0.16 to both sides" - capybara.js makeCapybara: `bgOuter.position.set(
  s * 0.16, 0.044, 0)` (was s * 0.12). The boots gate measures `along` = boot x centre / 0.44 =
  0.36 < 0.75 OK; `across` is the Z axis, unaffected.
- PER-FRAME toe rule, AFTER unifyRider and BEFORE the second bridgeLegs (main.js ~line 1180):
  normally the toes point to the board's toe side (+z local). Let turnDeg = ps[7] + (ud.flip ?
  180 : 0); c = cos(turnDeg). Where c < -0.2 (toe side faces away), in full from -0.8, smooth
  (smoothstep) in between: both boots turn ON THE SPOT (about the board's local y) towards where
  the chest points (body's +z world direction transformed into board space; angle = atan2(x, z)
  of that direction in board space), at most 100 degrees, times the smoothstep factor.

### 5. HIPS: 0.11 -> 0.072

"The legs' upper ends sit 0.072 to each side of the middle (0.11 now), at every place that uses
that number": capybara.js line ~371 `lg.position.set(s * 0.11, HIP_Y, 0)` AND the three `hx =
name === "legL" ? -0.11 : 0.11` in bridgeLegs (~lines 1335, 1344, 1354). All to 0.072.

### 6. BOARD SHAPE (capybara.js makeBoard + boardTexture)

- Length 0.88 (x +-0.44) as now, WIDTH 0.27 (z +-0.135, was 0.22), THICKNESS 0.030 (half 0.015,
  was 0.017), BENT UP from 0.325 off the middle (rocker starts there, was 0.24).
- Plan ends round and full: halfWidth * (1 - u^2.7)^0.45, u from 0 at 0.325 to 1 at the tip 0.44
  (replaces the current sqrt(1-u^2) taper from x1 = 0.32). 72 RINGS that lie closer together near
  the tips (was N = 40 even) - sample the rings so spacing tightens toward the tips.
- Keep the slab centre at y 0.032 (deck top 0.047; boot sole bottom 0.044 -> 0.003 sunk, boots
  gate <= 0.03 OK; the ground trick then sinks the lowest point 0.04 and keeps the picture).
- DECK GATE RISK: the gate wants bend <= 38 deg and tip rise 0.06-0.135 of the length, measured
  between vertex bands |x| in [0.78,0.88] and [0.93,1.0] of the half length vs the middle band.
  The OLD rock (start 0.24, slope 0.53, rise 0.092) gives 28 deg / 0.10. With the bend starting at
  0.325 there are only 0.115 of run: slope 0.53 gives rise ~0.045-0.05 = 0.051-0.057 of length ->
  FAILS (< 0.06). Analysis this session: a short blend (w ~ 0.03-0.05) into a straight slope
  A ~ 0.68-0.75 gives bend ~34-36 deg and rise ~0.061-0.065 - PASSES but with thin margin; try
  A ~ 0.72, w ~ 0.04 first and MEASURE with the deck gate (`node tools/film.mjs check` or a still
  probe); adjust A within 0.65-0.78 until both numbers sit inside.
- PRINTS on the deck, small and white (boardTexture): two flakes r 0.036 near each end at (x
  -0.352, z -0.050) and (x -0.338, z +0.052); (x +0.340, z +0.048) and (x +0.352, z -0.054) with
  r 0.032; a tiny one r 0.015 at x 0.392; three thin stripes straight across at each boot's outer
  side (0.0075 wide, 0.017 apart, from x -0.272 and from x +0.238, z -0.095 to +0.095); two small
  flakes between the boots (r 0.028 at x 0.004 z 0.030, r 0.018 at x -0.024 z -0.052). "They must
  look round on the deck, not stretched": the canvas is 512 px per 0.88 of length (581.8 px/unit)
  and the top v-band maps to 0.27 of width - draw every print with an explicit x/z -> px
  transform and pre-compensate (the old code squashed flakes by 0.727 for the 0.22 width; recompute
  for 0.27 and for whatever cross-section/ring layout you use; the top band's v extent depends on
  your sectionPoints).
- The contact line's five underside points in main.js (0,0.015,0), (+-0.24,0.015,0), (0,0.015,
  +-0.11) are NOT mentioned by T49 - leave them (touch gate); they sit inside the new width.

### 7. Data-table patches (jump + heads into the existing tables)

- headcalm.js CALM: jump `face` and `heads` -> camera-relative quaternions = THREE.Euler(nod*DEG,
  turn*DEG, tilt*DEG, 'YXZ') (order YXZ, x=nod y=turn z=tilt). REPLACE the rows between f346 and
  f360 ("The rows you have between f346 and f360 go"): existing 348,351,354,357,360 -> jump face
  at 346,347,348,350,351,352,353,354,356,357,358,360 (adds 346,347,350,352,353,356,358). heads
  frames 169,170,174,192,194,196,198,201,203,204,211: replaces existing 169,170,174,192,198,204,
  211 and ADDS 194,196,201,203. Compute the quaternions once in a node script (three is in
  node_modules) and type them in. The calm gate only checks smoothness between keys.json keys; the
  dense new anchors in S06/S07 make the drawn path piecewise - if calm fails, look before acting.
- headcalm.js BUG (task text, required): `calmAt(31.000000000000004)` finds no shot (f <= s.to
  fails) and returns undefined -> the head snaps in S01's last frame. Give every shot HALF A FRAME
  of room at both ends (the SHOTS.find in calmAt AND the LISTS build: f >= s.from - 0.5 && f <=
  s.to + 0.5).
- riderdata.js (script-generated header - regenerate via script or patch carefully): CHEST_S10
  rows 346-360 -> jump `chest`: 346:33, 347:40, 348:78, 350:140, 351:187, 352:210, 353:228,
  354:258, 356:283, 357:305, 358:312, 360:325 (replaces 348:80, 351:170, 354:260, 357:305,
  360:325; keep 345:0). HANDS_S10 rows -> jump `hands` pixels, with the head middle = the POSE
  row's head x y and the head width = 0.404 * the pose row's head scale (e.g. 346: hands
  [[84,608],null], head (205,445), width 0.404*535 = 216.1). Replaces 348,351,354,357,360.
- hemtrack.js HEM (S10 block): replace 348,351,354,357,360 and add 346,347,350,352,353,356,358
  with jump `hem` [dx,dy]: 346 [0.12,1.14] | 347 [0.07,1.09] | 348 [-0.05,0.95] | 350 [-0.245,
  1.0] | 351 [-0.42,0.94] | 352 [-0.476,0.8] | 353 [-0.25,0.72] | 354 [0.05,0.74] | 356 [0.23,
  0.79] | 357 [0.72,1.07] | 358 [0.69,1.1] | 360 [0.66,0.94]. (348/351/360 are identical to what
  is there; 354 and 357 change slightly.)

### 8. Effects: snow that flies and the furrow start where the board cuts

(main.js ~1315-1377, effects.js, s01/s06/s10.js)

- The spray/furrow anchor moves from the board's MIDDLE to the LOWER one of its two long edges
  (board-local z -0.13 or +0.13; "lower" = the one lower in the world/picture). EXCEPTION: the
  white blobs in front of the board's underside at f102 (S04) and f333 (S10) come from the middle.
- For ANY OTHER frame of the shot (vel needs tf-1.5 and tf+1.5; samplePath/pathAt need past
  frames): "put a spare camera where the shot's camera is at that frame, place the board with the
  row of that frame, take its lowest edge point and follow the ray from the camera through it down
  to the snow." -> a helper poseBoardEdge(fk): a spare THREE.PerspectiveCamera set from
  mod.cam.pos/look/fov/roll at fk (same code path as applyShot's camera setup), the board matrix
  from poseAt(mod.id, fk), the lowest long-edge midpoint, then the ray camera->point intersected
  with the snow plane y = 0. Use it for `vel` (from 1.5 frames before to 1.5 after), for the
  furrow (`samplePath`; keep the existing "nothing from 2 frames before to 2 frames after a jump"
  - JUMP_FRAMES +-2) and for `pathAt`.
- "A burst takes the speed of the 3 frames before a take-off, or of the 3 frames after a landing,
  not the speed of the frame that is drawn." JUMP_FRAMES = [[167,184],[346,360],[503,516]]; the
  bursts sit at f167 (S06, take-off of jump 1), f342 (S10, 4 frames before jump 2), and the S07/
  S15 bursts (check s07.js/s15.js fx).
- New burst capability: "A burst may be thrown towards a side of the picture and have a second,
  softer pass." Specs:
  - S06 f167: a flat soft plume to the LEFT, 1 unit a second, starting 0.34 to the RIGHT of the
    board's middle: n 150, ng 200, life 12, size 0.24, push 0.2, lift 0.7, grav 3.2, op 0.4, edge
    1, lat 0.35, turb 0.5; soft pass n 260, size 0.13, op 0.13, edge 1.15, lift 0.8, life 14.
  - S10 f342: to the LEFT, 2.2 a second, starting 0.2 to the LEFT: n 220, ng 420, life 5, size
    0.2, edge 0.34, push 0.5, lift 1.6, grav 4.5, lat 0.4, turb 0.9, op 0.28; soft pass n 90,
    size 0.12, op 0.2, edge 0.4.
  - S06's `spray` window lives 9 frames instead of 18 (s06.js spray life 18 -> 9). S01's `mist`
    opacity 0.035 (s01.js mist op 0.05 -> 0.035).
  - The current burst code (effects.js ~453-471) runs three passes with T29 caps (soft size <=
    0.09/op <= 0.16; grains 0.032/0.55; wide gb pass). The new specs give explicit per-pass
    numbers - implement window-driven passes (fields for the side/speed/offset and the soft pass)
    for windows that carry them. WARNING: the `spray` gate is AT its cap now (3 misses: f24, f28
    - S01/S02 mist; f169 - S06 burst) - these changes can push spray/seen/soft over; verify and
    look at f167/f342 after.

### 9. Gates to watch after the placement change (they all read the rider)

pose (the target), ground (lowest point -0.015..-0.1, tilt <= 7), boots (sole <= 0.03 from deck,
along <= 0.75, across <= 0.8, not both on one side), legs (hem-to-boots; hips now 0.072), stance
(hips vs boots), steady (board <= 20 deg/frame - the table is smooth but the S10 spin accumulates
360+; the interpolation must not overshoot - monotone cubic does not), side + slope + lean (board
orientation now purely from the table - the table was measured from the original so they should
match; side gate compares keys.json slope/side at 46 keys), place/size/between (head and board
boxes), posture, face/calm (head orientation from the new CALM anchors), hands (new HANDS_S10
rows), hem (new HEM rows), chest (new CHEST_S10 rows), joined/neck/build/rider (proportions),
deck (bend/rise - section 6), touch (contact points unchanged), feet (may go red up to 12/95 -
the ONLY line allowed to regress).

### 10. Done-when checklist

- `check` passes everything it passed before (baseline out/check-t49-s273-base.log) AND pose AND
  ground; only `feet` may be red, at most 12 of 95.
- Looked at LARGE beside the original (reference/frames/NNN.jpg, 3-digit zero-pad below 100):
  f21 f66 f84 f102 f114 f156 f180 f192 f194 f196 f198 f201 f204 f231 f300 f333 f393 and EVERY
  frame f341-f360: the board stands, turns and tips as there, the boots point as there, his head
  looks where it looks there.
- Then S07 and S10 frame by frame (`strip f170 f211 --n 42`-style, neighbouring frames): nothing
  jumps from one frame to the next.

## Verification state

- out/check-t49-s273-base.log = CURRENT baseline: 67 PASS, pose FAIL 76/98, feet 7/95.
- out/check-t44-s272b.log = the s272 baseline (same line).
- Stills on disk: shots/still/0082-0495 (T44 done-when), 0198/0525, 0522-0525.

## Carry-forward gotchas (still apply)

- **T49 system (when written): props are NOT in window.__film.objects - no gate sees them except
  the stay scan, from which they are skipped via thingPart (do not remove that mark or stay fails
  with 4). scenProps Map built at init from SHOT_MODULES (key `Sxx|name`); every prop group gets
  thingPart at build. The scenery block of applyShot hides ALL props at the start of every frame
  (keep that line), then per entry: NAMED branch sets position/extras/scenS; PROP branch sets
  visible = at.on and scale = (BASE_SCALE[name] || 1) * at.s. BASE_SCALE = { snowman: 1.3 };
  SCENERY_W values ARE the rendered natural widths INCLUDING BASE_SCALE. The bell dress line
  (objects.bell.userData.dress) hides the dress only when mod.id === "S11". sceneryAt(spec, f,
  camera, naturalW): spec may be { w, table, hold }; hold = window end; past the last entry the
  place HOLDS at the last entry. S15's seven props carry hold: 525.**
- **The `stay` gate: any visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m
  mid-shot while in frame is a miss (cap 2). Skips meshes under F.objects and userData.thingPart.
  S16@537 is the one accepted miss. Do NOT put static tall decor back into a BG shot.**
- **The `pose` rule is red until T49 is done; do not chase it outside T49.**
- **S12 late left forest wall: CLOSED BY DECISION (s269). The s262 shade calibration (edge -1.6,
  multiplier (0.32 0.42 0.58)) is what took S12 from 6.0 to 4.2 - re-widening or re-darkening is
  the 6.0 lesson again.**
- **T42 band: the tail collapse targets the HIGHEST visible row; rows 0..529 gate-side chain is
  the TRUE track - do NOT cull it, do NOT "fix" the homography. Groove darkening fades with camera
  distance (fadeDark, full <= 25 m, 0 >= 60 m); crumbs stay. Crumb fa/fc RELATIVE to the centreline
  (aCen). GLSL `hill` is vec2. r187 vColor is vec4. The band mesh is found in-page by
  material.polygonOffset === true && side === 2. eval's seek is window.__film.seek; FPS = 30.
  TRACK_END (main.js) = task table minus 0.05; curve L = 25.002. Raycast face.a/b/c ARE vertex
  ids.**
- **T41: shade edge = table edge - 1.6 with multiplier (0.32 0.42 0.58); ray-missing presents
  clamp at 160 m, off-picture ones wait; crouch 454 = 0.78; behind x0.4/x0.3 at 414/426 accepted.
  Do not "fix" the homography (exact), the /.z normalisation, or the Matrix3 row-major set().
  s = hz + 0.24*(hx+2); domes ignore the rule's p.y and stand on y 0; hill trees cast no shadow;
  trees cull u < -500 or u > 1220; FULL_TREES = the four keys "258,26" "325,22" "413,20" "582,6".
  Hill-tree looks: left column "dark", right "sun".**
- **T47: the ring (`lips`) is shared by every shot; its geometry bakes the foot centre;
  lp.scale = thing scale * min(1,10/d); vertex colour ringBright 0.12 inner -> 1 outer; normals
  keep 30% horizontal. The HOUSE override (cx 0, cz 0.005, rx 0.28, rz 0.24) is s265's. The lips
  follow EVERY named visible thing - in S11 that includes the background bell (lips.bell) and in
  S04 the background gift; those collars were LOOKED AT in s272 and read clean - change nothing
  there without the sits/touch/alike gates.**
- **T40: the banner cloth's position.y is written EVERY frame by the scale loop; the end-of-
  applyShot reset loop skips scen AND hill names - keep it. The S06 gate's foot pixel is at or
  above the horizon in the original; the fy0 deviation in scenery.js is the fix - do not revert.
  The same cap applies in S07/S11 (feet at/above the horizon stand at the cap height).**
- **T39: place values must be functions/tracks; map block ORDER: extras copy position AFTER the
  lean shift, digit colour AFTER applyGlow(t). f530 right gate post just outside the frame edge:
  ACCEPTED.**
- **T38: per-shot state lives on the wrapper `e`, never on the entry object `d`.**
- **T37: the fragment's drawn pixel comes from vClip/w; only the glint's world point goes through
  uLensPV. bandSlope's difference quotient is in NOISE CELLS (divide by 0.24).**
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry
  out. One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be
  GREEN.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change (T49
  changes the head's PLACE - run it after the placement is in, and re-compare two or three other
  shots; s10.js focusDist+focus pin re-blurs without it).
- Board Euler YXZ in the channels (capybara.js); the T49 placement writes board.QUATERNION
  directly (camera * Euler YZX) - the channels' rotation writes are superseded but still run.
  Boot toes along board LOCAL Z; the contact line's five underside points use local (0,0.015,0),
  (+-0.24,0.015,0), (0,0.015,+-0.11).
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` =
  [[banner2027, 488,496]]; frames 141/378 have no keys boxes; 526 only banner2027; sheets
  reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg;
  reference/frames/NNN.jpg (3-digit zero-pad below 100 only: 084.jpg, 522.jpg NOT 0522.jpg);
  keys.json f399 horizon 0.15. keys.json far boxes (the `behind` gate) live under each key
  frame's `far`. T49's numbers are the pose rows of keys.json (frame, head x, head y, head scale,
  board x, board y, board scale, turn, pitch, roll).
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302,
  wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick
  UNLIT frames.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; fir albedo #8d918a and rims 2.9
  are CLOSE-look gate loads. The map look is used ONLY by the map trees; S01-S15 never read it.
  GEO_CACHE in tree.js is keyed variant|lightsOut (and map|b) - geometry edits need a reload.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM
  saturated pair.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner
  radius from the thing's outline AT LOAD; uv = world xz/800. Rings carry a CLONE of the ground
  material + a vertex-colour dark line - keep the clone's onBeforeCompile. uShadeCol is a SHARED
  handle written by setShade(id,col). MOUNDs (T37) work the same way. THE ALIKE GATE IS THE
  CONTRACT for thing albedos; change ONE thing albedo at a time.
- Vertex colours multiply into EVERY look's albedo - compensate per look. ExtrudeGeometry UVs are
  world x/y. The `touch` gate has TWO clauses; do not "fix" touch by touching tree or rider code.
- T18g specifics (all verified, do not reopen): JOINED probe inks head RED / body BLUE; `furn`
  stays in the torso-reparent list; strip() z = surf(q)+off; the lathe is 24-segment faceted -
  keep ribbon offsets >= 0.003; the neck tube rows order is load-bearing.
- Cord material: source C.strap "#b6bcc2" RENDERS as hex #b5bbc0; boot straps share C.strap at
  roughness 0.55, cords at 0.7. Any color filter on jacket furniture must use the RENDERED hex.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions. In S02 the hood renders
  the jacket's tone by design (T33).
- Banner extras (posts/balls/mounds) are NOT measured (cloth only); shared by every shot and the
  map - a change there moves S01/S02/S15/S16/S17 at once. They carry thingPart (stay skips them).
- shadefill.js: every standard material under a root gets an emissive fill (fillEm saved in
  userData) and an albedo cut; `fillT: 0` kills the fill. Materials with userData.nofill are
  skipped (line 69). shadeFill is IDEMPOTENT. MeshBasicMaterial is NOT filled.
- T43 stay drift: `stay` reads 1 miss (S16 at 537, cap 2).
- T19-T22 review tasks and T45/T46/T47/T50/T51 are open; T50/T51 were added from outside on
  27 Dec. T51 says "do it after T49 and T50".
- Outside commits can land mid-session (they touch tasks.md and sometimes tools/film.mjs): if the
  tool changed while you worked, re-run check against the current tool before declaring parity.

## The solver - scripts/solve-snow.mjs (runs ~55 s, CORRECT)

Re-run it ONLY if a light in S01-S15 changes. The field is AT its solution for S12 (s268). Do not
run it again for S12's colour. The solver reads src/snow-field.js in memory, renders S01-S15 field
frames itself through tools/film.mjs eval, and REWRITES src/snow-field.js - do not edit the file
while it runs.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t49-s273-base.log (CURRENT baseline: 67 PASS + pose FAIL 76/98),
  out/check-t44-s272b.log (same), out/check-t44-s270-base.log, out/check-t48-s269-base.log (67/67,
  S12 4.1), out/solver-s268.log, out/snow-field-backup-s268.js, out/zero-s12.mjs.
- out/t44-*.jpg = the T44 forensics (done-when composites, S15 window).
- out/t48-*.js / out/t48-place.mjs = the reverted S12 wall recipe (closed by decision).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, timeout 300-400, write out/check-*.log;
  `still fN --samples N` -> shots/still/NNNN.jpg; `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object gift`; `eval "<js>" --t 2.0` (ONE expression, async IIFE, end with JSON.stringify;
  seek = window.__film.seek; t = frame/30).
- In-page: `window.__film.objects`, `window.__film.rings`, `window.__film.info()`,
  `window.__dbg = { decorCache, bgCache, scene, camera, THREE }`. The RIDER's root group is a
  top-level scene child NOT in __film.objects; extras and the lips groups are top-level
  non-objects groups; scenProps groups are top-level too (named only, mark them by position/
  child count or by userData.thingPart + visible + scale pattern).
- Box3.setFromObject returns WORLD-space coords - do NOT applyMatrix4 the group's matrixWorld to
  its corners again. camera.matrixWorld-Inverse may be stale after manual moves.
- Pixel sampling inside one eval: `document.querySelector('canvas').getContext('webgl2')` then
  `gl.readPixels(x, H-1-y, 1, 1, ...)` - ALWAYS AFTER a fresh `await window.__film.seek(t,{samples:1})`
  in the SAME eval task.
- Dynamic `await import('/src/scenery.js')` / `('/src/shots/s15.js').default` works in eval - use
  it to call sceneryAt with the live camera instead of guessing screen boxes.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules/three - out/*.mjs tests can import src modules. (Models
  need `document` - they cannot be built in plain node.)
- Side-by-side composites: PIL paste original (0,0) + still (720,0) into out/*.jpg.
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

- s269: the S12 wall as a code task: CLOSED BY DECISION. s268: closing S12's colour with the
  snow field: CLOSED. Re-widening or re-darkening the s262 forest shade band: CLOSED (the 6.0
  lesson).
- T18e rim point sprites: CLOSED. T38 map tree picture width: CLOSED. T38 fringe droop: CLOSED.
  T37 glints: CLOSED.
- T35 backdrop: greener SPRIG_COLS + fir lift REVERTED; plump cushion REVERTED.
- s235: T33/T34 code copied from outside was taken back; every line is written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split.
- A STATIC S12 dome; the camera-hung turn track WAS the answer (T18h) - T41 replaced the S12 hill
  wholesale.
- T34: do not chase S08/S01 per-shot colour with more solver rounds (s238).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside the remake's frame edge: ACCEPTED (s253). T43 stay 0->1 drift:
  accepted.
- T40: the per-frame world place TRACK floats the gate's post - CLOSED; ~4 px cloth-y residual +
  f165 sliver ACCEPTED.
- s262: the task's literal shade edge + (0.17 0.28 0.42) on flat snow: CLOSED (calibrated).
- s262: waiting for ray-missing presents: CLOSED (160 m clamp).
- s263: the thin dark line's cause was the contact shade's missing away-part (FIXED in s265);
  the grey slab at the house foot IS the ring (T47); the unlit ribbon text is the model's colour.
- s265: the crumb mask with ABSOLUTE hill coords: CLOSED (aCen relative coords in).
- s266: band mirror lever CLOSED (order kept); band groove softness = scene shadow, T21/T47;
  .visible hide tests INVALID; raycast face.a/b/c are vertex ids.
- s267: the vertex-order continuity kill and any row-cull of the gate-side chain: CLOSED.
- s272: world-space hold for the S15 props (props rising with the camera at 523-525): CLOSED -
  a pure function of time cannot know the last frame's camera; screen hold + accepted residual.

## Blocked / not to re-prove (carry forward)

- S12 late left forest wall: ACCEPTED RESIDUAL (s269 decision). Do not pre-chase.
- S12 banner2026 size x0.4/x0.3 at 414/426: ACCEPTED residual of `behind`. Do not chase.
- S12 f454 soft-shadow fields and the wide soft mid band at 426: T42/T21 territory. Do not
  pre-chase.
- S15 f523-525 held-prop height residual (~60-140 px on 20-46 px blobs, 3 frames): ACCEPTED
  (s272). Do not pre-chase; it closes with the shot's cut to S16.
- S05 f132 gift sliver (~16 px, one frame at the window end): ACCEPTED (s272).
- T15n2 `colour` was blocked on f49 for sessions 158-228; T31 fixed it. Do not re-prove.
  (T15n2 and T18 sit at [~] with stale notes; their remainders were absorbed by T31/T32 and
  T18a-e - do not reopen them.)
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget.
- T38 left-column f560 gap (y ~120-190): accepted residual (decisions s250).
- decisions.md s200-s272 carry the whole history; s272 = T44 done; s273 = this session (T49
  recon only - add the s273 line when you next touch decisions.md).