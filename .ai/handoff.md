# Handoff

## Current state (session 348 end)

**T73 is [~] PARTIAL (s348): PARTS 1-3 DONE, PART 8 half done. Parts 4-7, 9, 10 and ALL main.js
drivers NOT started. NO full check run this session (page seeks clean at f162/204/345/354/450).**
Baseline (unchanged, still the reference): out/check-t73-s347-base.log = 69 PASS / 0 FAIL exit 0.

What landed this session (committed, working tree clean at handoff):
- **PART 2 (data, done):** src/pose.js - the 17 head rows' cols 1-3 typed (21 162 192 204 211 339
  342 345 399 405 414 426 444 471 477 483 498; every other col untouched). src/hemtrack.js -
  rows 204 -.39 .87 | 211 -.15 .93 | 240 .08 1.05 (new) | 291 .55 .385 | 300 .24 1.03 | 330 -.11
  1.04 (new); the third column a on rows 350-358 (18 22 36 46 48 42 14 10); hemAt returns
  [dx, dy, a], a lerped, 0 where no row gives one. src/riderdata.js - HANDS_S10 key 330
  [126,605],[345,650],[252,551],161 inserted between 327 and 333.
- **PART 3 (hood, done):** HEM roll first four points typed ([0,.137,.099,.0180] etc.); the roll
  mesh wears hoodRollMat (= hoodMat.clone(), made before shadeFill so it is filled separately -
  r187 Material.copy deep-copies userData); stretchBack(geo, off) = z' = -0.005 + (z+0.005)*1.22
  for head-local z < -0.005, applied to the hood ball (off = ballC.z), the cloth ribbon and the
  seam (off 0), computeVertexNormals after. The roll/face are wholly in front - untouched.
- **PART 8 (half):** C.hood #272c62, C.jacket #1c2156, C.face #865b56; jacketMat/hoodMat/neckMat
  are MeshPhysicalMaterial with specularIntensity 0.3 and fillCol #4d4f76 (fillT .030 stays);
  the collar is hoodMat now (hoodMat's definition was MOVED up next to jacketMat - the collar at
  ~line 714 needs it); the hem cap is liningMat #24100f rough .95 radius .147 (own material, NO
  factor). STILL OF PART 8: sleeves/mittens/thumbs/wrist rings move to jacketMat (jacketDark
  unused); S02 verbatim (jacketMat.color #242955 + emissive #34394e x .45 + reflections 1 - the
  base moved so S02 must set the colour explicitly); per-shot factors on colour AND fill in
  applyLight; the t73 bases saved ONCE after the shadeFill loop.
- Nothing else changed. The eyes are still the old capsules; the neck tube is still the old math;
  the goggles are still the old tables; the ears/tuft/headphones and the arms are untouched.

## NEXT STEP (session 349) - T73 parts 4-10 + drivers, in this order

Numbers are TYPED in .ai/tasks.md under T73 (grep -n "T73 The rider" .ai/tasks.md and read the
block). Interpretations decided this session are in .ai/decisions.md s348 - READ THEM FIRST (the
neck's per-point A, the muzzle frame offset, the eyes' material/rotation, VSH from the new VLO,
noRecv). "The numbers belong together: in between, single checks may fail; put in the remaining
parts first instead of bending a number." Do ALL parts before judging a check.

1. **PART 4 neck (capybara.js):** neckGeo gets a color attribute - 10 rows x 32, the row values
   .42 .42 .50 .62 .75 .87 .95 1 1 1 (flap to shoulder); neckMat.vertexColors = true. Rewrite
   updateNeckTube per decisions s348: axis from the ball middle (0,.005,-.03+HEAD_LIFT in head
   space, via head.matrixWorld) to the lower ring's middle (centroid of the 32 lower points);
   lower ring half axes .150 (.012 less in front via the existing frL mask) across and .129 (.016
   less in front) deep at (sa*, HIP_Y + 0.147*ts.y, ca*) * body.matrixWorld; upper ring .171 from
   the ball middle at angle A (per point, one correction pass from a 50deg estimate; bf = body +z
   world, ff = head +z world); flap row A+10deg at .150; both rings' azimuth 0 = e1 (body front
   projected perpendicular to the axis), e2 = axis x e1; rows 2-8 cubic as now but the FIRST
   control point at .35 L (was .5) down world-down, the second control point and the front
   draw-in (.012 - .030*frC, -0.055 down) as now; world->body via _ni for every row. Need a few
   more module temporaries (_n7.._n10) and the head's world quaternion for ff.
2. **PART 5 face (capybara.js + main.js):** MZ = [0x46, 0x2a, 0x29] (70,42,41); the T rbox calls
   (BOTH the muzGeo relief loop and muzCanvas): bar (0,-0.034, 0.0265, 0.0060), stem
   (0,-0.072, 0.0052, 0.038); the relief loop's frame offset y - 0.08 -> y - 0.074 AND muzCanvas's
   hy offset -0.08 -> -0.074; muzzle.position (0,-0.074,0.15); painted floor [.90,.87,.88], edge
   width .0028 (edge factors as is). Brow: cache per-vertex wb = sm(-0.02,0.08,hy) and ws (the
   visor line distance mask, VSH = the NEW VLO reversed - do this with PART 6's tables) at build,
   store on faceGeo.userData { wb, ws }, initial colour at strength 1; main.js rewrites the colour
   attribute per frame: [(1-.86 s wb)(1-.42 ws), (1-.89 s wb)(1-.42 ws), (1-.82 s wb)(1-.42 ws)]
   with s from the brow table (typed near the top of main.js, linear between keys, clamped - the
   table is in the task text). Eyes: flat rounded bars per decisions s348 (ExtrudeGeometry rounded
   rect, #4a3e40 MeshBasicMaterial transparent opacity 1, renderOrder 2, rotation.y = s*.50,
   rotation.z = s*.21, at (s*.090,.034,.1535)); the arches get the same material + renderOrder 2;
   face.userData.noRecv = muzzle.userData.noRecv = true AND main.js's init shadow loop honours
   userData.noRecv (o.receiveShadow = o.userData.noRecv !== true).
3. **PART 6 goggles (capybara.js):** VZ denominator .185; new VUP [[0,.071],[.042,.076],[.088,.092],
   [.115,.095],[.139,.080],[.151,.046]] and VLO [[0,.029],[.033,.020],[.065,-.003],[.097,-.018],
   [.126,-.012],[.146,.012],[.151,.046]]; the strap curve starts at (.145,.042,.112); glass
   #9095b2 middle to #9a9cbc outside, alpha .105 + .18*(x/.151); rim tube radius .0018; the rim's
   opacity .5 to f205 / .8 from f222 (smoothstep between, per frame in main.js); the SECOND
   additive tube radius .0034 as a SEPARATE mesh under headIn (NOT a child of the rim - the
   GOGGLES probe traverses userData.goggles) with a MeshBasicMaterial additive depthWrite false
   whose colour = k(1-.75c), k(.88+.32c), k(1.08+.10c)(1-.25g) from the k/c/g table (linear
   interp, clamped) - keep ONLY that material in userData/returned; the hood-roll emission
   (.022,.082,.072) x the 440-488 table ADDED to hoodRollMat's fillEm x f_hood per frame.
   ALSO: VSH (the face's painted visor line) = the new VLO reversed, shifted 0.013 down as now.
4. **PART 7 ears/tuft/headphones (capybara.js):** ear = GROUP at (s*.126,.137,-.012) rot.x -.3
   (mirror x): ball .0265 scale.z .5 at z -.010, torus ring .0235 tube .0088 at z 0, flat ball
   .0190 scale.z .25 at z .002 #1d0c0b; tuft TWO sprouts (-.019,.190,-.030) rot +.80 r .0150
   l .013 and (.018,.193,-.032) rot -.66 r .0138 l .021 (capsule radius/length); ears+tuft
   #765650 rough .8 ONE shared material, darkened per frame: linear x (k^.8, k, k) from the k
   table (linear interp); headphones z +.007 (shell/disc/ring), disc #cfc6c2.
5. **PART 8 rest:** sleeves, mittens, thumbs, wrist rings -> jacketMat; in applyLight S02 sets
   jacketMat.color #242955 explicitly (the base moved) + emissive #34394e x .45 (verbatim,
   reflections 1); the per-shot factors [jacket, hood, dark] on colour AND fill (fillEm x f) of
   jacketMat/hoodMat/neckMat (+ the roll clone follows f_hood) per frame from bases saved ONCE
   after the shadeFill loop (~line 704): userData.t73 = { color, fillEm } for all four.
6. **PART 9 arms (capybara.js):** shoulder y .438 (arm group position), x = s*(.156 - .036 -
   hiddenShare*.036)... NO: x = .156 - .036*side - .036*hidden (side = +-1; hidden = the
   hidden-mitten share, 0..1); shoulder ball .066 28x20 segments; sleeve radius table .049@-.232
   .051@-.202 .054@-.172 .058@-.110 .061@-.05 .060@0, 28 segments; TWO folds at -.134/-.174,
   tube .0062, ring radius .0045 less than the sleeve; white stripes -.072/-.0955; wrist ring
   .0450 tube .0070 at -.215; mitten ball .052 at -.254; thumb .0215 at (s*.038,-.242,.024);
   ARM_REACH .257 (exported - aimHands reads it); HIDDEN MITTENS: hidden = 1 where a mitten is
   null in HANDS (up to f510), 0 where shown, linear over the key gap (compute per frame in
   main.js from handsAt's raw table or a small exported helper); the arm's direction goes over by
   that share to .80 down along the body and .60 away from the camera; the arm shrinks to
   1 - .22*hidden. (Implement where the arm aim happens - main.js after handsAt, or aimHands;
   keep it pure from tf.)
7. **PART 10 (capybara.js unifyRider + main.js):** the jacket shear - shift every jacket point
   along the chest direction (body +z) by (height above y .195)*lean, lean = -.03 + .115*side at
   the head's middle height; side = 0 up to |sin(chest angle)| .5, smoothly (smoothstep) to 1 at
   .95; the chest angle = the chestDeg unifyRider already receives (main.js must PASS it - it
   does: chestAt(mod.id, tf)); the neck's lower ring + axis go along (updateNeckTube reads the
   same lean). A shear group inside torso (matrixAutoUpdate false, matrix composed per frame) is
   the clean way - the head must NOT shear. BIG AIR: unifyRider reads hemXY[2] (a, degrees,
   undefined-safe): d = hw*hypot(dx,dy) (the hem-to-head distance in the picture plane), the head
   moves 1.15*d*tan(a) and the hem 0.15*d*tan(a) AWAY from the camera (along the line of sight,
   the already-computed d direction) - the screen places do not move, the axis tilts away.
8. **main.js per-frame drivers** (all pure functions of tf; put where the existing per-shot
   material writes live): cloth factors + lining (applyLight ~113, replace the S02/else block
   with the factor machinery, keep S02 verbatim); brow strength; goggle k/c/g + rim opacity +
   hood-roll emission + ear/tuft k in applyGlow (~938) or applyShot; hidden-mitten share.
9. **Look (required by done-when):** `compare f162 f192 f204 f211 f249 f309 f345 f450 f501` and
   `compare f354` (or stills at 3x) beside the original - heads look the same way with the same
   outline, hood ball stands off the shoulders with a soft dark crease, f354 leaning away with
   arm up. Fix what the eyes find; do NOT bend a typed number for one frame.
10. **Full check** (timeout 240-400, write out/check-t73-s348b.log): everything the baseline
    (out/check-t73-s347-base.log, 69 PASS) passed must still pass. Expect cloth to move toward
    the targets (per-shot jacket medians within 3-6 of the task's targets; the gate only checks
    OVERALL Lab median <= 13 + S02 <= 7). If cloth/boots FAIL after a faithful implementation,
    the per-channel factor reading is the fallback (decisions.md s346/s347).

Then T74 (same file, boots/trousers/board/leap/stocking), then T21, T47, T22.

## Rubric reviews S01-S11 (T19/T20, DONE - kept for the scoring style T21 copies)

- S01-S06 (s341): capybara/things/snow+landscape/light+colour/motion+camera/effects all 4 with
  reasons in git history (c8e2205); S02 under-lit rider fixed with a scoped fill/sky/amb lift.
- S07: capybara 4. things 4. snow/landscape 4. light/colour 4. motion 4. effects 4.
- S08: capybara 4. things 4. snow 4. light/colour 4. motion 4. effects 4.
- S09: capybara 4. things 4 (snowman stubbier, banner ~65 px low). snow 4. light/colour 4.
  motion 4. effects 4.
- S10: capybara 4 (354 raised arm shorter than our reach, 348 lens hides from the side). things 4.
  snow 4. light/colour 4. motion 4. effects 4.
- S11: capybara 4. things 4. snow 4. light/colour 4. motion 4. effects 4.

## Verification state

- Baseline: out/check-t73-s347-base.log = 69 PASS / 0 FAIL exit 0 (same as out/check-t72-s345-base.log).
- s347 changed src/headcalm.js only (data). s348 changed pose.js/hemtrack.js/riderdata.js (data)
  + capybara.js (parts 3, 8-half); page seeks clean at f162/204/345/354/450 (eval, samples 1);
  NO full check since - single checks may fail in between until all parts are in.

## Carry-forward gotchas (still apply)

- **s348: the collar is hoodMat now and hoodMat's definition moved UP next to jacketMat (the
  collar at ~line 714 needs it) - do not move it back down. hoodRollMat exists (clone of hoodMat,
  pre-shadeFill); main.js must save its t73 base and drive its emission (PART 6). stretchBack is
  the CONTINUOUS variant anchored at z=-0.005. hemCap is liningMat #24100f radius .147 (no
  factor). The hood ball's back is 1.22 stretched - the head box is ~0.04 deeper in z; the pose
  headScale table (PART 2) carries 17 frames, the others were tried by Claude and passed.**
- **s348: PART 4's A is per-point (decisions s348); the muzzle relief frame offset becomes -0.074
  too; eyes = transparent MeshBasicMaterial + renderOrder 2 (the lens is depthWrite false,
  renderOrder 0); face/muzzle need userData.noRecv honoured by main.js's init shadow loop (it runs
  AFTER makeCapybara and would overwrite receiveShadow). VSH (face visor line) = new VLO reversed.**
- **s347: T73 spec readings for parts 2-10 are in decisions.md s347 + s348. PART 1's CALM rows are
  typed; do not re-do.**
- **s346: T73 factors = per-material scalar on colour AND fill (decisions.md); "dark #171948"
  = neck tube cloth; mittens/thumbs/wrist rings move to the jacket's cloth; S02 untouched.
  Boot CLOTH points in check.json are noisy (snow/board) - verify T74 boots by eye at 3x.**
- **s345: T72 replaced the cap lathe with the seven-ball heap and Claude's blanket numbers are the
  spec for the b trees (c .16->.62 within .30, half balls .72/.36, balls .052 two-per-lower-ring).
  Do NOT revive MAP_CAP or the lathe, and do not re-tune the cap shade by eye - Claude tried it.**
- **s344: T71's wreath "tube RADIUS is 8.6 (17 thick)" is the TorusGeometry TUBE RADIUS - carry it
  as T = 17.2 in the code. The map tree's shade/lobes/noise/tufts are T71's; the T69b percentile
  chasing is superseded - if the f594 windows drift, the LOOK decides per T71/T72.**
- **s344: mapthings colours are SEEN triples (0-255) backgraded through bg(); paint() applies bg()
  itself - never pre-backgrade (s332). The map look's parts.wood is EMPTY now.**
- **s343: S10 (and any shot with a pose-table row) pose is owned by src/pose.js + hemtrack.js +
  headcalm.js (CALM) + riderdata.js (HANDS/CHEST); the shot file's crouch/lean/arm/headTurn/
  board* tracks are inert there. handsAt REPLACES the arm quaternion wherever a HANDS target
  exists; CALM pins the head world rotation at anchor frames. Edit the tables, not the channels.**
- **s342: probe Box3 of an objects[name] wrapper MUST skip Sprites. The banner2026 object is the
  CLOTH ALONE. On flat snow a standing object's foot projects no higher than the horizon.**
- **s342: the S09 far-row scale windows ([256,0],[258,s],[260,0]) hide the row outside its frame;
  keep the windows when changing the 258/264 values.**
- **s341: S02's rider shadow side is darker than the original by design; the s02.js fill/sky/amb
  lift is the ceiling. Do not chase it further or raise rimInt toward 2.4.**
- **s340: the spray gate is at its 3-frame cap (f345, f512, f514) and the plume n is FINAL at 700.
  Any S15 powder edit that adds white below the horizon in f512-516 fails spray; thickening the
  plume re-closes the f522 furrow dip. Full check after every S15 powder edit.**
- **s340: at map distance (f540-594) the post mound is ~3 px of same-coloured snow - ACCEPTED.**
- **s339: in the powder pools the per-sprite op is DEAD once n saturates alpha; the COUNT is the
  lever. s339: s15 group children are [0] band, [1] patch, [2] apron, [3] clumps.**
- **s338: T64's levers live in src/trail.js update() behind kb (0 until f634); uOffK is DEAD.**
- **s337: the defocus disc is ~15 px; do NOT grow spark sprites under kb; fix grain by strength/
  density. `flat` is a reserved GLSL keyword - the PT_FRAG falloff variable is `disc`.**
- **s332: paint() applies bg() itself - paint callbacks return DISPLAY 0-255.**
- **s330: bell bow = flat extruded plates, holly IN FRONT at z 8; cone top 36.5. House porch block
  12.6x23x7 at y 11.5, posts z 31.6 IN FRONT of the block front face z 30.7.**
- **s329: redFix() is per call site, not in bg(). Gift bow final geometry 150/30 deg, 0.5L middles,
  knot (0,34.6,7); gift card at z 19.**
- **s324: the map light line lives in s16 AND s17 - keep identical. The map gate measures trail/
  groove/gold/names/blur at 560/618/660, NOT trees; the colour gate has NO colour cells at
  S16/S17.**
- **s315: on the map the gates cast NO shadow of their own; the upright stand-ins cast until f542,
  the old small ones from f543 (SHADOW_S in S16, 1 in S17). T66a's camera table/fov/mapSize are
  TYPED and verified.**
- **s312: patch mesh = position.count === 45451; the powder throws MUST stay above the draw-range/
  needsUpdate loop in effects.js update().**
- **s309: the rightside rule flags FrontSide shapes with negative signed volume AND DoubleSide
  shapes whose stored normals point against the winding.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; shadeFill runs at init
  AFTER makeCapybara. userData.fillEm remembers the fill's emissive for per-shot restores.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-shot
  while in frame is a miss (cap 2); skips F.objects + thingPart.**
- **S12 forest wall CLOSED by decision (s269); s262 shade calibration load-bearing.**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287)
  and S01/S02 (s289) - do not re-run for their colour. solve-sky: ONLY=Sxx ROUNDS=n; S01 keys
  0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; THREE from window.__dbg.THREE;
  window.__dbg.{scene,camera,film}; window.__fx.dbg = the point pools; window.__trail.path is the
  UNEXTENDED trail). F.objects.<name> = wrapper. NOTE: the eval tool ALREADY seeks to --t before
  the expression; a second internal seek with a wrong/NaN t corrupts the frame (s342).
- Camera matrices for screen-space solves: out/s342-cam.js pattern (matrixWorldInverse +
  projectionMatrix; f_px = 640*pj[5]); screen box = project the 8 bbox corners of the MESHES only.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- `still fN --samples N` (f-prefix REQUIRED; multiple frames in ONE call: `still f21 f39 ...`);
  `compare Sxx [--zoom rider]`; `compare f60 f66 --boxes`; `strip Sxx`; `object <name>`;
  `check` authoritative ~2 min, timeout 240-400, write out/check-*.log.
- Cloth-gate replica: scripts/t15n2-cloth.py (reads out/t73-pos.json + shots/still/);
  out/t69b-pct.py, out/t72/crop4x.py as before. out/t73-calm.mjs = the PART 1 transformer (done).
  The 19 stills in shots/still/ are BASELINE code - re-render before reusing.
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and
  reference/frames/ are NOT in git; compare sheets on disk can be stale - check mtimes.

## Residuals accepted, not tasks

- S16/S17 map trees (T71+T72): ring lobes read as smoother crescent "shingles" at 6x; a few tree
  tops keep a faint swirl facet at 6x; the f594 L-window p30 reads warm; the wreath's bows read as
  two balls at 6x; the wreath's leaf fringe is spikier than the original's clumpy foliage.
- S09 far banner ~65 px low at f258; S09 snowman/bauble widths stubbier; S09 behind gate reads
  banner2026 x0.4 at 258 (PASS); S09 240/249 board roll shows less underside.
- S07 186 stocking sweep frames the rider left of the cuff; S07 170 head x1.17; S02 rider shadow
  side a few points darker; S05 head tilts back a touch; S06 pop a few frames nuance.
- S10 354 the original's raised right arm is longer than our fixed reach; S10 348 the goggle lens
  hides from the side; S10 300 head x1.21 (hint only).
- S11 361/366 sky top +7-11 L / +7-8 b over the original.
- the dark-band value floor; the R p50-70 lobe-tint + wedge-penumbra gap; the cap/widened scallops
  read smoother than the original's lumpy ones; the bloom spike at the bell's gold at f582; the
  gate-stand-in shadow's blue slab left of the groove at f526-540; the 2027 gate's shadow reads
  fainter; the gift bow is a compact four-lobe mass; the house reads a few percent larger at 6x;
  the map wreath's band reads ~+15% brighter; T64's far grains read 0 in ours; s339/s340 S15 band
  wall/patch edge/apron/plume residuals; the f540 post-tip exposure and ~3 px map-distance mound.