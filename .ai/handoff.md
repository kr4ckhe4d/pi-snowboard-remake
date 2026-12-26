# Handoff

## Current state (session 274 end)

**T49 is [~] - DATA LAYER DONE, NO PLACEMENT CODE YET.** Working tree: src/pose.js (new), patched
src/headcalm.js, src/riderdata.js, src/hemtrack.js, new scripts/make-t49-data.mjs, tasks.md note.
Committed. Baseline `check` (out/check-t49-s273-base.log): **67 PASS + pose FAIL 76/98**, feet
7/95 - pose is the only red line and is T49's (red by design until the placement lands). Smoke after
the data patches: page seeks f10/100/169/198/342/351/360/500 with zero errors (full check NOT run
since the patches - the patched CALM/CHEST/HANDS/HEM rows change head/chest/hands/hem draws; if a
gate moved, it moved because of the new measured rows, which is the point of T49).

**Next session: write the code that READS the table.** Order: (1) capybara.js (riderCentres export,
boots splay, hips, board shape + prints), (2) main.js applyShot placement + boot toe rule,
(3) data-table-driven effects (edge anchor, poseBoardEdge, burst specs, s06 spray life, s01 mist
op), (4) full check, (5) the done-when frames. Everything is measured and specified below - do not
re-derive it.

## What is done (session 274)

- `scripts/make-t49-data.mjs` (offline, reads reference/keys.json like make-t15m-data.mjs; idempotent)
  wrote and patched:
  - **src/pose.js**: `POSE_S01..POSE_S15` rows [frame, headX, headY, headScale, boardX, boardY,
    boardScale, turn, pitch, roll] (turn column unwrapped) + `poseAt(id, f)` -> the 9 values or
    null (S16/S17). Interpolation = the task's monotone cubic Hermite: slope at a row = harmonic
    mean of the two adjacent piece slopes (2ab/(a+b), 0 when signs differ), endpoint rows use their
    piece slope, hold before first/after last. VERIFIED: dense sampling never leaves a segment's
    [min, max] (worst overshoot 0), exact at rows, S10@351 = the row.
  - **src/headcalm.js**: CALM rows for heads frames 169 170 174 192 194 196 198 201 203 204 211 and
    jump face rows 346 347 348 350 351 352 353 354 356 357 358 360 replaced/added as quaternion of
    THREE.Euler(nod*DEG, turn*DEG, tilt*DEG, "YXZ"); the old captured rows of those frames removed.
    BUG FIXED: `SHOTS.find(s => f >= s.from - 0.5 && f <= s.to + 0.5)` in BOTH calmAt and LISTS
    (the 31.000000000000004 snap).
  - **src/riderdata.js**: CHEST_S10 rows 346-360 = jump chest (345:0 kept); HANDS_S10 rows 346-360 =
    jump hands with head middle = pose row (headX, headY) and width 0.404 * pose headScale
    (e.g. 346: [84,608], null, [205,445], 216.14).
  - **src/hemtrack.js**: HEM S10 rows 346-360 = jump hem (345 kept; 348/351/360 unchanged,
    354/357 changed slightly).

## Next step (exact) - the rest of T49

### 1. capybara.js

- **riderCentres**: extract the `if (!ud.cHead) { ud.cHead = centreLocal(rider.head); ud.cBL =
  centreLocal(rider.boots.bootL); ud.cBR = centreLocal(rider.boots.bootR); ud.torso = HEAD_Y -
  HIP_Y + ud.cHead.y; }` block from unifyRider (top of the function, ~line 1090) into
  `export function riderCentres(rider)`; call it from unifyRider AND from the main.js placement
  (the placement needs cHead BEFORE the first unifyRider ever runs). centreLocal is ~line 1056.
- **BOOTS STATIC**: makeCapybara ~line 304: `bgOuter.position.set(s * 0.16, 0.044, 0)` (was
  s * 0.12). Boots gate: along = 0.16/0.44 = 0.36 < 0.75 OK; across (z) unaffected.
- **HIPS 0.11 -> 0.072** at EVERY place that uses that number: line ~371 `lg.position.set(s *
  0.072, HIP_Y, 0)` AND the three `hx = name === "legL" ? -0.072 : 0.072` in bridgeLegs (~lines
  1335, 1344, 1354). (The 0.11 in sectionPoints is the board half width - NOT a hip; line 782 is
  the eyes comment; line 1368 a comment.)
- **BOARD SHAPE** (makeBoard + sectionPoints + boardTexture, ~lines 96-213):
  - sectionPoints: `const a = 0.135, b = 0.015;` (half width 0.27/2, half thickness 0.030/2; was
    0.11/0.017). Same 22-point layout (bottom 8, right rim 3, top 8, left rim 3).
  - makeBoard: length 0.88 (x +-0.44) as now; rocker starts at 0.325 (was 0.24); plan ends round
    and full: `s = (1 - u^2.7)^0.45`, u = (|x| - 0.325)/0.115 clamped 0..1 (replaces the
    sqrt(1-u^2) taper from x1 = 0.32; keep a small clamp like the old 0.05 minimum); `sb =
    0.5 + 0.5 * s` as now; slab centre stays y 0.032 (deck top 0.047; boot sole bottom 0.044 ->
    0.003 sunk, boots gate <= 0.03 OK).
  - RINGS: 72, closer together near the tips: `x = 0.44 * tanh(1.5 * (2t - 1)) / tanh(1.5)`,
    t = i/71, i = 0..71 (middle spacing ~0.021, tip ~0.004).
  - Rock: `rock(x)`: t = max(0, |x| - 0.325), w = 0.04, A = 0.72; t <= 0 -> 0; t <= w -> A*t*t/
    (2w); else A * (t - w/2) (no cap). THESE ARE FIRST GUESSES - see the DECK measurement below,
    then tune A within 0.65-0.78 and w within 0.03-0.05 until the gate sits inside with margin.
  - **DECK GATE MEASURED THIS SESSION** (live probe at f60): the gate's vertex list q belongs to
    the ONE mesh with the longest axis - the slab ONLY; boot vertices are traversed but discarded
    (their mesh is shorter), so bands see no boots. Current numbers: len 0.88, m band (|x| <=
    0.176) 374 verts y 0.032 (flat: rock = 0 there, and it stays 0 for any rock start >= 0.176),
    i band 88 verts y 0.0813, o band 88 verts y 0.1163 -> bend 28 deg, rise 0.0955. The mesh's
    +0.032 y offset is in every band's y; rise = (o.y - m.y)/0.88 = rock_o_avg/0.88. Limits: bend
    <= 38 deg, rise 0.06-0.135. With both bands on the straight ramp bend = atan(A) -> A <= 0.77;
    rise >= 0.06 needs rock_o_avg >= 0.0528 (A*(0.429 - 0.325 - w/2) with tanh sampling). Estimate
    for A=0.72 w=0.04: bend ~30-36, rise ~0.065-0.07 - PASSES with thin margin; MEASURE with the
    probe (same eval as this session's, or `check`) and adjust. Ring positions decide x_i_avg/
    x_o_avg - the probe prints band counts/means; use it.
  - **PRINTS** (boardTexture): keep the canvas 512x256, crimson base, gold rim pinstripes at the
    top band edges (topY = 11/22*256, topH = 8/22*256, flipY = false as now). NEW deck prints,
    small and white, drawn through an explicit x/z -> px transform so they read round on the deck:
    PX = 512/0.88 = 581.8 px per unit of length; the top band maps z +0.1161..-0.1161 (the flat
    part, 1.72*a with a = 0.135) onto topH = 93.09 px -> PZ = 93.09/0.2322 = 400.9 px per unit of
    width; px = (x + 0.44) * PX; pz = topY + (0.1161 - z) * PZ. Draw every flake with
    translate(px, pz) + scale(PX*r, PZ*r) and unit-radius spokes (lineWidth 0.22 in that space);
    stripes as lines px(x), pz(-0.095)..pz(+0.095), lineWidth 0.0075*PX. THE PRINTS (model units):
    flakes r 0.036 at (x -0.352, z -0.050) and (x -0.338, z +0.052); r 0.032 at (x +0.340, z
    +0.048) and (x +0.352, z -0.054); tiny r 0.015 at x 0.392 (z 0); three stripes 0.0075 wide,
    0.017 apart, z -0.095..+0.095, from x -0.272 (-0.272, -0.255, -0.238) and from x +0.238
    (+0.238, +0.255, +0.272); two small flakes between the boots r 0.028 at (0.004, 0.030) and r
    0.018 at (-0.024, -0.052). REMOVE the old big-flake/stripe pattern (the spec enumerates the
    deck's prints; the old centre flake at 256 is not in it).
  - The contact line's five underside points in main.js (0,0.015,0), (+-0.24,0.015,0), (0,0.015,
    +-0.11) are NOT mentioned by T49 - leave them (touch gate); they sit inside the new width.

### 2. main.js applyShot placement + boot rule

- Imports: `poseAt` from "./pose.js", `riderCentres` from capybara.js.
- INSERT the placement AFTER the last channel write (`rider.head.position.set(0, HEAD_Y - hl, 0)`,
  ~line 1163) and BEFORE `const mgLong = ...; bridgeLegs(rider, false, mgLong);`. Everything after
  (bridgeLegs false, unifyRider, bridgeLegs true, aimHands, ground trick) runs as now.
  - `const ps = rider.root.visible ? poseAt(mod.id, tf) : null;` (tf = t * FPS, fractional; W =
    720, H = 1280 module constants).
  - If ps: `riderCentres(rider);` S = RIDER_BASE * bd; FP = camera.projectionMatrix.elements[5] *
    (H / 2); Db = S * FP / ps[5] (board scale), Dh = S * FP / ps[2] (head scale).
  - BOARD: `_q.setFromEuler(_e.set(ps[8] * DEG, ps[6] * DEG, ps[7] * DEG, "YZX"));
    rider.board.quaternion.copy(camera.quaternion).multiply(_q); rider.board.position.set(0, 0, 0);
    rider.board.scale.setScalar(1);` (the channels' rotation writes above are superseded; leave
    them). ps = [hx, hy, hs, bx, by, bs, turn, pitch, roll]: ps[6] turn, ps[7] pitch, ps[8] roll.
    VERIFIED in s273: the gate's R = exactly Euler(x=roll, y=turn, z=pitch, order YZX).
  - ROOT: board point world = camera.localToWorld of ((ps[3] - 360) * Db / FP, (640 - ps[4]) * Db
    / FP, -Db); boardUp = (0,1,0) through board.quaternion; `rider.root.position = boardPoint -
    0.03 * S * boardUp` (so board.matrixWorld * (0, 0.03, 0) lands EXACTLY on the table's board
    point - the gate's DECKNOW y-offset residual ~3.4% of length, inside the 9% budget);
    `rider.root.rotation.set(0, 0, 0); rider.root.scale.setScalar(S);`
  - BODY: `rider.body.position.set(0, 0, 0); rider.body.rotation.set(0, 0, 0);
    rider.body.scale.setScalar(1);` (lean/crouch/twist now come out of where head and board are;
    unifyRider derives the body from head + boots).
  - HEAD: `rider.head.rotation.set(0, 0, 0);` then `rider.root.updateMatrixWorld(true);` head point
    world = camera.localToWorld(((ps[0] - 360) * Dh / FP, (640 - ps[1]) * Dh / FP, -Dh));
    `rider.head.position.copy(rider.body.worldToLocal(headPoint)).sub(rider.root.userData.cHead);`
    (head rotation 0, scale 1 - the channel wrote scale 1 already). unifyRider then turns it as
    before and moves the middle to P (the point of its line of sight nearest the boots' middle);
    because the head was placed ON its own camera ray the screen position stays (hx, hy); the head
    DISTANCE comes from the board/boots geometry (the original is self-consistent).
  - DEAD channels after this (overwritten every frame; leave the writes): pos, yaw, bodyTurn,
    boardRoll/boardYaw/boardPitch, boardScale, boardOff, crouch, lean, headTilt/headNod/headTurn,
    riderScale (body.scale -> 1), headLift (head.position reset is overwritten). ALIVE: build (bd),
    armL/armR. The fitLock maps in s02/s04/s15 and the typed board channels become dead weight -
    leave them.
  - unifyRider may half-turn the board this frame (chest > 80 deg from the toes): `ud.flip = true`
    and board.quaternion *= A_FLIP. The boot rule reads ud.flip.
- **BOOT TOE RULE** AFTER the `unifyRider(...)` call (~line 1177) and BEFORE `bridgeLegs(rider,
  true, mgLong)` (~line 1180): normally the toes point to the board's toe side (+z local).
  `const c = Math.cos((ps[6] + (rider.root.userData.flip ? 180 : 0)) * DEG);` where c < -0.2 (toe
  side faces away), in full from -0.8: `const k = smooth01((-0.2 - c) / 0.6);` (smooth01 exists at
  main.js line 256). For each boot: reset `boot.rotation.y = 0` when k <= 0 (pure function of
  time!); else chest direction = (0,0,1) through body.matrixWorld (transformDirection), into board
  space through board.matrixWorld inverted (transformDirection), angle = atan2(x, z);
  `boot.rotation.y = Math.sign(ang) * Math.min(Math.abs(ang), 100 * DEG) * k;` (at most 100
  degrees, times the smoothstep factor). Boots rotate about the board's local y ON THE SPOT; the
  bridgeLegs anchor (0, BOOT_TOP, 0) is invariant under it; the boots gate's along/across barely
  move (boot geometry is z-symmetric about its group origin).
- The ground trick after everything scales root about the camera - picture-preserving, so the pose
  gate's five points keep their screen places.

### 3. Effects (main.js ~1315-1377, effects.js, s01/s06/s10.js)

- The spray/furrow anchor moves from the board's MIDDLE to the LOWER one of its two long edges
  (board-local z -0.13 or +0.13; "lower" = the one lower in the world/picture). EXCEPTION: the
  white blobs in front of the board's underside at f102 (S04) and f333 (S10) come from the middle.
- For ANY OTHER frame of the shot (vel needs tf-1.5 and tf+1.5; samplePath/pathAt need past
  frames): "put a spare camera where the shot's camera is at that frame, place the board with the
  row of that frame, take its lowest edge point and follow the ray from the camera through it down
  to the snow." -> helper `poseBoardEdge(fk)`: a spare THREE.PerspectiveCamera set from
  mod.cam.pos/look/fov/roll at fk (same code path as applyShot's camera setup: fov, aspect,
  position, up, lookAt, cam.roll(fk) rotateZ, updateProjectionMatrix + updateMatrixWorld), the
  board matrix from poseAt(mod.id, fk) with the same S/FP math (S = RIDER_BASE * build(fk)), the
  lowest long-edge midpoint (local (0, 0.03, +-0.13) -> pick the lower world y), then the ray
  camera->point intersected with the snow plane y = 0. Use it for `vel` (from 1.5 frames before to
  1.5 after), for the furrow (`samplePath`; keep the existing "nothing from 2 frames before to 2
  frames after a jump" - JUMP_FRAMES +-2) and for `pathAt`.
- "A burst takes the speed of the 3 frames before a take-off, or of the 3 frames after a landing,
  not the speed of the frame that is drawn." JUMP_FRAMES = [[167,184],[346,360],[503,516]]; the
  bursts sit at f167 (S06, take-off of jump 1), f342 (S10, 4 frames before jump 2), and the S07/
  S15 bursts (check s07.js f184 / s15.js fx).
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

### 4. The pose gate mechanics (tools/film.mjs - read, do not edit)

- `FIVE = [[0,0],[.4,0],[-.4,0],[0,.12],[0,-.12]]` board-local (x along LENGTH +-0.44, z across
  WIDTH). DECKNOW measures the points (x, 0.03, z) through board.matrixWorld (board must be
  visible up the whole parent chain); `deckWas` predicts the original's five points: rotation
  R = MY(turn)*MZ(pitch)*MX(roll) applied to (x, 0, z), board centre at camera-space distance
  d = fp/boardScale, fp = projectionMatrix.elements[5]*640. Deviation / (0.88*boardScale px) <=
  0.09, at most 6 of 98 frames. Measured frames = pose rows with f <= 516 (98 rows; S15's
  519/525 excluded). Root scale S cancels in the projection; the gate measures only the five
  canonical points, NOT geometry.
- keys.json `pose` rows: S01 4, S02 3, S03 6, S04 7, S05 3, S06 5, S07 10, S08 4, S09 4, S10 24,
  S11 4, S12 8, S13 3, S14 5, S15 10. S10's rows cover every jump frame: 346,347,348,350,351,352,
  353,354,356,357,358,360 (NO 349/355/359 - they are not key frames). Shot ranges: S01 0-31, S02
  32-49, S03 50-77, S04 78-119, S05 120-134, S06 135-169, S07 170-211, S08 212-239, S09 240-272,
  S10 273-360, S11 361-392, S12 393-454, S13 455-463, S14 464-487, S15 488-525. S06's first row
  is 144 (> shot start 135) and S09's last is 264 (< 272): hold the end rows there (poseAt does).
  S10's turn accumulates 315->688 (continuous; pose.js unwraps anyway).

### 5. Gates to watch after the placement change (they all read the rider)

pose (the target), ground (lowest point -0.015..-0.1, tilt <= 7), boots (sole <= 0.03 from deck,
along <= 0.75, across <= 0.8, not both on one side), legs (hem-to-boots; hips now 0.072), stance
(hips vs boots), steady (board <= 20 deg/frame - the table is smooth but the S10 spin accumulates
360+; the interpolation must not overshoot - verified it does not), side + slope + lean (board
orientation now purely from the table), place/size/between (head and board boxes), posture,
face/calm (head orientation from the new CALM anchors), hands (new HANDS_S10 rows), hem (new HEM
rows), chest (new CHEST_S10 rows), joined/neck/build/rider (proportions), deck (bend/rise),
touch (contact points unchanged), feet (may go red up to 12/95 - the ONLY line allowed to
regress). The build gate's ratios (hem-to-head, soles-to-hem, boots high) change with the new
hips/splay - they were measured against the original's picture, and the table is the original's,
so they should hold; if one fails, look before acting.

### 6. Done-when checklist

- `check` passes everything it passed before (baseline out/check-t49-s273-base.log) AND pose AND
  ground; only `feet` may be red, at most 12 of 95.
- Looked at LARGE beside the original (reference/frames/NNN.jpg, 3-digit zero-pad below 100):
  f21 f66 f84 f102 f114 f156 f180 f192 f194 f196 f198 f201 f204 f231 f300 f333 f393 and EVERY
  frame f341-f360: the board stands, turns and tips as there, the boots point as there, his head
  looks where it looks there.
- Then S07 and S10 frame by frame (`strip f170 f211 --n 42`-style, neighbouring frames): nothing
  jumps from one frame to the next.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change (T49
  changes the head's PLACE - run it after the placement is in, and re-compare two or three other
  shots; s10.js focusDist+focus pin re-blurs without it).

## Verification state

- out/check-t49-s273-base.log = CURRENT baseline: 67 PASS, pose FAIL 76/98, feet 7/95.
- No check run since the data patches (smoke eval only). Run the full check early next session so
  you know whether the patched tables alone moved any line.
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
- node resolves "three" from node_modules/three - out/*.mjs tests and scripts/*.mjs can import src
  modules and three (r187). (Models need `document` - they cannot be built in plain node.)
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
- decisions.md s200-s273 carry the whole history; s273 = T49 recon; s274 = this session (T49 data
  layer - add the s274 line when you next touch decisions.md).