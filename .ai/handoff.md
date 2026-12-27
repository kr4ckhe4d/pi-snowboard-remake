# Handoff

## Current state (session 351 end)

**T74 is [~] PARTIAL.** Two commits landed: 9a5e9bf (the T73 arm leftover Claude asked for: sleeve
stripes 28 sides like the sleeve, mitten 28x20, thumb 12x9, folds + wrist ring 12 round the tube /
32 round the ring; f162/f309 verified at 4x - two clean closed white lines per sleeve) and a6a885f
(capybara.js PART 1 build side of T74, below). Smoke eval clean (bootL + shaft group + 2 pipe
meshes exist). **No full check run since the PART 1 build side** - the page builds and seeks, but
nothing has been verified against the gates yet.

What landed in capybara.js (build side of T74 PART 1 ONLY):
- SHORT_ROWS replaced by the task's 13-row table (z, hw, h), heel -0.1255 to toe 0.136.
- Materials: shortUpMat and shaftMat both linear RGB (0.011, 0.018, 0.058), fillT 0.030, fillCol
  "#3a4170", noCut; soleDarkMat "#1f2445"; strapMat "#878a9c" (0.55); pipeMat "#c4bfd6"; capMat
  unchanged linear (0.300, 0.310, 0.370).
- strapBand: N=12 rings, t from 0.165pi to 0.835pi, proud tapers to 0 over the last fifth at each
  end (ss01); called at z 0.054 and 0.090 with w 0.0125, proud 0.008. Tongue roll and buckle cubes
  are GONE.
- Shaft: new group `gShaft` at (0, 0.046, 0) inside gShort holding the cylinder
  (0.068, 0.072, 0.088, 28 seg) at (0, 0.044, -0.034) rotation.x -0.06 scale.z 1.08 and the ring
  TorusGeometry(0.062, 0.013, 12, 28) at (0, 0.088, -0.037) rotation.x PI/2; plus the two piping
  rings (radius 0.069 at y 0.119 and 0.0712 at y 0.093, tube 0.0034, scale.set(1, 1.08, 1),
  z -0.0355) as its children. `bgOuter.userData.shaft` and `bgOuter.userData.pipes` are set;
  `variants.pipe` points at the piping meshes.
- White toe (gCap): band strips/full rings over z 0.004..0.136, offset 0.0045 along shortN, edge
  curve 0.036 -> 0.062; full section where the edge passes the upper's top.
- bgOuter.position.x = s * 0.112 (was 0.12). setBootStyle(rider, tall, cap, pipe) - pipe defaults
  hidden (main.js still passes only three args, so pipe is hidden and the cap window is still the
  OLD 455-508).

## NEXT STEP (session 352) - finish T74, in this order

1. main.js drivers for PART 1 (all in applyShot / applyLight, pure functions of tf):
   - `setBootStyle(rider, tall, tf >= 418 && tf <= 508, tf >= 346 && tf <= 360)` (line ~1341).
   - shaft height track: k = 0.55 at f418-454; 0.82 at f414-417, f455-508 and f312-345; else 1;
     write `rider.boots[name].userData.shaft.scale.y = k` both boots.
   - boot factors on colour AND fill of upper + shaft + soleDark, bases saved ONCE at init after
     shadeFill (same pattern as userData.t73 at main.js ~775): S04 .88 .90 .80 | S05 .55 .45 .65 |
     S06 .68 .92 .86 | S07 2.4 1.9 1.25 | S08 2.1 1.85 1.15 | S09 2.1 1.6 .85 | S10 1.52 1.35 .95 |
     S11 .85 1.05 .85 | S12 .70 .76 .58 but from f418 1.70 1.38 .95 | S13 .70 .85 1.0 | S14 1.55
     1.65 1.10 | S15 1.45 1.40 .90 but after f508 .60 .42 .62; others 1. Export the boot materials
     from makeCapybara's return (add e.g. `bootMats: { up: shortUpMat, shaft: shaftMat, dark:
     soleDarkMat, line: soleLineMat }`) and drive in a new applyRiderT74(mod, tf) called right
     after applyRiderT73 (AFTER applyLight, like T73).
   - sole light line (soleLineMat): seen only in S03 S08 S09 S10 S13 S14 S15; elsewhere its colour
     and fill x 0.06 (same base-multiply pattern).
   - side-turn rule after the TOE_OUT block (~line 1490): fold chestAt(mod.id, tf) into (-180,180];
     k = smooth01((|ang| - 52) / 18); the boot FARTHER from the camera (compare world distance to
     camera.position) turns 1.15 * k rad, sign -sign(cross(toeWorldDir, camDirFromBoot).y), added
     to its rotation.y.
2. PART 2 trousers (capybara.js): legGeo from the task table (radius, height from hip): .030 -.392 |
   .050 -.376 | .0566 -.360 | .0570 -.335 | .0580 -.300 | .0600 -.25 | .0640 -.18 | .0680 -.10 |
   .0680 -.04 | .0620 -.005 | .0450 .018 | .0220 .028 | .0015 .030 (rows are [r, y]; smoothCurve
   takes [y, r], sample -0.392..0.030, 48 rows, 28 around). Closing ball r 0.0565 child of the leg
   group at y -0.392, scale (1/sxz, 1/sy, 1/sxz) written in bridgeLegs beside the pad scale.
   bridgeLegs: hip anchor x = 0.85 * HIP_X, y = HIP_Y - 0.028 (both branches); aim point
   boot-local (0, 0.168 - 0.046 * lean, -0.004) instead of (0, BOOT_TOP, 0), lean =
   min(1, max(0, (hemAt(tf) || [0,0,0])[2] / 30)) passed in as a parameter from main.js; margins
   0 at BOTH places (drop mgLong/0.02). Seat: ellipsoid child of body at y 0.186, half sizes
   (0.140 - 0.030 lean, max(0.045 lean, 0.012 + 0.076 q (1 - 0.8 lean)), 0.119 - 0.026 lean),
   q = ss01(clamp(meanSy / 0.55 - 0.30, 0, 1)), meanSy = mean of the two legs' sy from bridgeLegs
   (store on rider.root.userData). Cut: replace the single trouserClipPlane world plane with a
   body-space shader discard on the trouser cloth (pantsMat): patch onBeforeCompile with a
   uInvBody uniform (body.matrixWorld inverted each frame from main.js) and discard where
   vBody.y > 0.185 && abs(vBody.x) < 0.150 && abs(vBody.z) < 0.128. The seat may share pantsMat
   (its top is inside the jacket anyway).
3. PART 3 board: material to MeshPhysicalMaterial, roughness 0.72, specularIntensity 0.25, map
   from boardTexture with the base fill "#56043a" (the canvas carries the colour - do NOT also set
   material.color). Petal flakes: six fat closed petals each (#d9cfd8), centres/radii (x, z, r):
   -.350 -.050 .046 | -.318 .058 .046 | .318 -.058 .044 | .350 .050 .044 | .262 .020 .024 |
   -.255 -.010 .022 | .006 .060 .030 | -.014 -.055 .026. Dashes (the three across at -.272 -.255
   -.238 and .238 .255 .272) only in S05, S10 from f340, S11 up to f368, S12, S14, S15; S12 from
   f418: dashes and NO flakes at all. Underside plain, no cream line; S15 underside a flake at
   either end; underside lit #a83658 in S04 from f110, S06 from f164, S10 from f346. Cache the
   variants (flakes/dashes/underFlakes/lit combos: base, dash, nodes, litBase, litDash, s15) and
   add setBoardStyle(rider, id, tf) in capybara.js + call it in applyShot. main.js ground trick:
   `let a = w * h - 0.018 * (1 - w); if (a < -0.018) a = -0.018;` (was 0.04 / -0.06).
   pose.js rolls: f84 16.5 -> 8, f162 30.6 -> 14; new S10 row inserted between 300 and 309:
   [305, 349, 525, 308, 370, 758, 336, 197.8, -6, -9].
4. PART 4 leap: pose.js POSE_S15 - replace the 510, 513, 519, 525 rows with six:
   [510,516,452,522,537.2,825,486.9,343.2,9,-18] | [512,588,438,538,593,826,502,343.2,9,-18] |
   [514,744,414,610,743,867,570,343.2,3,-16] | [516,836,400,655,830,900,610,343.2,0,-12] |
   [519,970,380,700,950,950,650,343.2,0,-10] | [525,1330,380,720,1300,980,670,343.2,2.1,-8].
   hemtrack.js S15: [510,0.14,1.17] (replaces [510,0.14,1.15]), [512,0.11,1.21], [514,0.106,1.235],
   [516,0.1,1.24]. riderdata.js HANDS_S15: replace [513,...] with [513,[522,490],[892,470],
   [686,416],244] and append [516,[665,494],[1010,470],[844,408],268].
5. PART 5: src/models/stocking.js line ~223 fillCol "#66002e" -> "#4c0022".
6. Then the done-when: compare --zoom rider (or 3x crops like out/t74/refz-*.png, original crops are
   on disk) at f60, f204, f309, f354, f459, f501 - one closed boot with a shaft, trousers running
   into it, fat flakes; f512/f516 as large and as far right as the original; board on the snow
   outside the jumps; then a FULL check (timeout 240-400, log out/check-t74-sNNN.log). Baseline to
   beat: out/check-t73-s350.log = 69 PASS / 0 FAIL. Targets in the task text: boot medians per shot
   and lit underside f114 148,54,80 | f169 162,70,101 | f354 165,59,82 (Boot CLOTH points in
   check.json are noisy - verify by eye at 3x, per the s347 gotcha).
Then T21, T47, T22 in order; do not start them early.

## Carry-forward gotchas (still apply)

- **s351: the boot build side is in but UNVERIFIED - the first thing to check is that the page
  still seeks clean (smoke eval done once) and then the gates; the white toe band strips use
  shortN/shortArc of the NEW table (tip rows h 0.032/0.043 make q > 1 near the tip - the full-ring
  branch); the shaft group scales in y only, piping rings carry scale.set(1, 1.08, 1) because the
  torus is rotated x PI/2 (local y -> world z).**
- **s350: the else branch of applyLight MUST reset specularIntensity to .3 on all four cloth
  materials (S02's 1 leaks otherwise); hoodRollMat follows the HOOD factor and S02's tone;
  applyRiderT73 must stay AFTER applyLight+applyGlow; t73/earT73 bases are saved at init before
  any factor runs.**
- **s349: e2 = e1 x axis (NOT axis x e1) in updateNeckTube; neckMat #171948; goggleGlowMat hoisted;
  shear group holds jacket/hem/collar/furn/arms; hemMark + hemCap on body; aimHands reads
  data.hid; riderdata exports hiddenShare.**
- **s348: collar is hoodMat; hoodRollMat = hoodMat.clone() pre-shadeFill; stretchBack z=-0.005;
  hemCap liningMat #24100f radius .147; eyes renderOrder 2; noRecv honoured by init shadow loops.**
- **s347: T73 factors = per-material scalar on colour AND fill; S02 untouched except #242955 +
  spec 1; Boot CLOTH points in check.json are noisy - verify T74 boots by eye at 3x.**
- **s345: T72 cap is the seven-ball heap; do NOT revive MAP_CAP/lathe.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius, carry T=17.2; mapthings colours are
  SEEN triples backgraded through bg(); paint() applies bg() itself.**
- **s343: S10 pose owned by pose.js + hemtrack.js + headcalm.js + riderdata.js; edit the tables.**
- **s342: probe Box3 of objects[name] wrapper MUST skip Sprites; banner2026 object = CLOTH ALONE.**
- **s341: S02 rider shadow side darker by design; s02.js fill lift is the ceiling.**
- **s340: spray gate at 3-frame cap; plume n FINAL 700; full check after every S15 powder edit.**
- **s339: powder pools - COUNT is the lever; s15 group children [0] band [1] patch [2] apron [3]
  clumps.**
- **s338: T64 levers in trail.js update() behind kb; uOffK DEAD.**
- **s337: defocus disc ~15 px; `flat` is a reserved GLSL keyword.**
- **s332: paint() applies bg() itself - callbacks return DISPLAY 0-255.**
- **s330/s329/s324/s315/s312/s309:** as in earlier handoffs (house porch, gift bow, map light line
  in s16+s17, map gates cast no shadow, patch mesh position.count 45451, rightside rule).
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; shadeFill runs at init
  AFTER makeCapybara; userData.fillEm remembers the fill's emissive for per-shot restores.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is
  a miss (cap 2).**
- **S12 forest wall CLOSED (s269); s262 shade calibration load-bearing.**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15; field AT solution for S12/S15/S01/S02 - do not re-run for their
  colour. solve-sky: ONLY=Sxx ROUNDS=n; S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table;
  others frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; the eval tool ALREADY seeks to --t before the
  expression). THREE from window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>.
- `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `compare f60 f66
  --boxes`; `strip Sxx`; `object <name>`; `check` authoritative ~2 min, timeout 240-400, write
  out/check-*.log. Cloth-gate replica: scripts/t15n2-cloth.py.
- out/t74/: reference crops refz-{60,204,354,435,459,501,512,516}.png (original, 3x around the
  rider) and ref-*.png (bottom halves) - the T74 look targets; arm-162-4x.png / arm-309-4x.png the
  verified arm fix.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and
  reference/frames/ NOT in git.

## Residuals accepted, not tasks

- S16/S17 map trees, wreath bows/leaf fringe, S09 far banner ~65 px low, S09 snowman stubbier, S07
  186 stocking sweep, S07 170 head x1.17, S02 rider shadow side, S05 head tilt, S06 pop, S10 354
  raised arm length, S10 348 goggle lens hides, S11 361/366 sky top, dark-band floor, cap scallops,
  bloom spike, gate-stand-in shadow, 2027 gate shadow, gift bow, house size, map wreath band, T64
  far grains, S15 band/plume residuals, f540 post-tip, f354 rust hem cap + dotted sleeve stripe.