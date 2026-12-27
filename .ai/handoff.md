# Handoff

## Current state (session 352 end)

**T74 is [~] PARTIAL.** Three commits are on top of the s351 state: 9a5e9bf (T73 arm leftover, done
earlier), a6a885f (s351 capybara.js PART 1 build side), and **b85edcf (THIS session: capybara.js
PART 2 trousers + PART 3 board build side, plus the main.js trouser-cut wire).** The page builds and
seeks clean (smoke eval f60/204/354/459/501/512/516, rider visible + board map set, zero console
errors). **No full check has been run since b85edcf** - the trouser/board geometry changed but no
gate has been measured against them yet.

What landed in capybara.js this session (PART 2 + PART 3 build side ONLY):
- **PART 2 trousers.** legGeo rebuilt from the task table (rows [r, y] -0.392..0.030, smoothCurve
  48 rows x 28 around). A closing ball (SphereGeometry r 0.0565) is a child of each leg group at
  local y -0.392 (`lg.userData.ball`); bridgeLegs scales it (1/sxz, 1/sy, 1/sxz) so it stays round.
  bridgeLegs signature is now `(rider, useBase, lean = 0, thick = 1)` - the 3rd arg CHANGED from
  mgLong to lean. Hips moved to 0.85*HIP_X each side, HIP_Y - 0.028; the leg aims at boot-local
  (0, 0.168 - 0.046*lean, -0.004); margin is 0 at both places (the old mgLong/0.02 logic is gone).
  bridgeLegs stores `rider.root.userData.meanSy` (mean of the two legs' sy) and writes the new SEAT
  ellipsoid (`body.userData.seat`, SphereGeometry(1) at body y 0.186, shares pantsMat) half sizes
  (0.140-0.030 lean, max(0.045 lean, 0.012+0.076 q (1-0.8 lean)), 0.119-0.026 lean),
  q = ss01(clamp(meanSy/0.55 - 0.30, 0, 1)). makeCapybara now also returns `seat` and
  `bootMats: { up: shortUpMat, shaft: shaftMat, dark: soleDarkMat, line: soleLineMat }`.
- **Trouser cut.** The world trouserClipPlane is GONE from the materials. pantsMat (MeshStandard)
  got an onBeforeCompile body-space discard: uniform uInvBody (body.matrixWorld inverted), discard
  where vBody.y > 0.185 && abs(vBody.x) < 0.150 && abs(vBody.z) < 0.128. A closure Matrix4
  `trouserInvBody` is seeded into the uniform at compile and kept live by
  `body.userData.updateTrouserCut()` (so the first draw is not identity). main.js's old
  trouserClipPlane write block was replaced by a call to `rider.body.userData.updateTrouserCut()`
  (guarded by rider.root.visible, after rider.root.updateMatrixWorld(true)). padMat lost its
  clippingPlanes too. `trouserClipPlane` is still exported from capybara.js but inert; main.js still
  imports it (unused import, harmless).
- **PART 3 board.** Board material is now MeshPhysicalMaterial, roughness 0.72,
  specularIntensity 0.25, NO material.color (the canvas carries it). boardTexture(opts) redraws:
  base fill "#56043a"; the snowflakes are six fat closed bezier petals each, "#d9cfd8" (not lines);
  three white dashes across at each boot's outer side only when opts.dashes; the underside is plain
  (no cream line), filled "#a83658" when opts.lit, and carries a petal flake at either end only when
  opts.underFlakes. Six cached variants (BOARD_VARIANTS: base/dash/nodes/litBase/litDash/s15) and
  exported `setBoardStyle(rider, id, tf)` swap `rider.board.userData.mesh.material.map`. The board
  group carries `userData.mesh`.

## NEXT STEP (session 353) - finish T74, in this order

0. **FIRST: run the full check** (`node tools/film.mjs check > out/check-t74-s353-base.log 2>&1;
   tail -3 ...`, timeout 300-400, foreground). The session-352 START state (before b85edcf) was
   68 PASS / 1 FAIL - the one fail is `cloth` (boots #3a3d7d vs original #314371, 13 apart in Lab;
   the s351 PART 1 build darkened the boots). b85edcf changed the trouser + board geometry WITHOUT
   the drivers, so measure where the gates stand NOW before adding anything. Baseline to beat for
   the END: out/check-t73-s350.log = 69 PASS / 0 FAIL (there boots were #454a78 and cloth passed);
   `cloth` must be brought BACK to passing by the PART 1 boot factors below. Watch rows that the
   trouser/bridgeLegs change could move: legs, feet, posture, stance, joined, hem, shape, rightside,
   black, cloth-trousers.
1. main.js drivers for PART 1 (all pure functions of tf):
   - `setBootStyle(rider, tall, tf >= 418 && tf <= 508, tf >= 346 && tf <= 360)` (line ~1341; the
     cap window moves 455->418, the pipe arg is new).
   - shaft height track: k = 0.55 at f418-454; 0.82 at f414-417, f455-508 and f312-345; else 1;
     write `rider.boots[name].userData.shaft.scale.y = k` both boots.
   - boot factors on colour AND fill of upper + shaft + soleDark, bases saved ONCE at init after
     shadeFill (same pattern as userData.t73 at main.js ~775): S04 .88 .90 .80 | S05 .55 .45 .65 |
     S06 .68 .92 .86 | S07 2.4 1.9 1.25 | S08 2.1 1.85 1.15 | S09 2.1 1.6 .85 | S10 1.52 1.35 .95 |
     S11 .85 1.05 .85 | S12 .70 .76 .58 but from f418 1.70 1.38 .95 | S13 .70 .85 1.0 | S14 1.55
     1.65 1.10 | S15 1.45 1.40 .90 but after f508 .60 .42 .62; others 1. Drive in a new
     applyRiderT74(mod, tf) called right after applyRiderT73 (AFTER applyLight, like T73). Boot
     materials are `rider.bootMats.{up,shaft,dark,line}`.
   - sole light line (bootMats.line): seen only in S03 S08 S09 S10 S13 S14 S15; elsewhere its colour
     and fill x 0.06 (same base-multiply pattern).
   - side-turn rule after the TOE_OUT block (~line 1490): fold chestAt(mod.id, tf) into (-180,180];
     k = smooth01((|ang| - 52) / 18); the boot FARTHER from the camera (compare world distance to
     camera.position) turns 1.15 * k rad, sign -sign(cross(toeWorldDir, camDirFromBoot).y), added to
     its rotation.y.
   - **bridgeLegs lean arg (PART 2 main.js side):** main.js still calls `bridgeLegs(rider, false,
     mgLong, thick)` / `bridgeLegs(rider, true, mgLong, thick)` - the 3rd arg is now LEAN. Replace
     mgLong with `const lean = Math.min(1, Math.max(0, (hemAt(tf) || [0,0,0])[2] / 30));` and pass
     it. The TROUSER_MG import/const becomes unused (leave or drop).
2. PART 3 board main.js side: call `setBoardStyle(rider, mod.id, tf)` in applyShot (import it); and
   the ground trick: `let a = w * h - 0.018 * (1 - w); if (a < -0.018) a = -0.018;` (was 0.04 /
   -0.06, main.js ~1554).
3. PART 3 rolls (src/pose.js, last column): f84 16.5 -> 8, f162 30.6 -> 14; insert a new S10 row
   between 300 and 309: [305, 349, 525, 308, 370, 758, 336, 197.8, -6, -9].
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
   outside the jumps; then a FULL check (timeout 240-400, log out/check-t74-s353.log). Targets in the
   task text: boot medians per shot and lit underside f114 148,54,80 | f169 162,70,101 | f354
   165,59,82 (Boot CLOTH points in check.json are noisy - verify by eye at 3x, per the s347 gotcha).
   `cloth` must pass again (boots Lab <= 13). Then T21, T47, T22 in order; do not start them early.

## Carry-forward gotchas (still apply)

- **s352: the trouser cut is a BODY-SPACE shader discard on pantsMat now (uInvBody), not the world
  trouserClipPlane - the plane is inert. The shader seeds from trouserInvBody at compile so there is
  no identity first frame; updateTrouserCut is called from main.js after the rider is placed. The
  bridgeLegs 3rd arg is LEAN now, but main.js still passes mgLong - fix it (step 1 last bullet).
  Shadows are NOT clipped by the discard (the depth material is untouched) - if a shadow gate moves,
  that is why.**
- **s351: the white toe band strips use shortN/shortArc of the SHORT_ROWS table (tip rows h
  0.032/0.043 make q > 1 near the tip - the full-ring branch); the shaft group scales in y only,
  piping rings carry scale.set(1, 1.08, 1) because the torus is rotated x PI/2 (local y -> world z).
  The boot build side is UNVERIFIED against the gates - the first check run is the first measurement.**
- **s350: the else branch of applyLight MUST reset specularIntensity to .3 on all four cloth
  materials (S02's 1 leaks otherwise); hoodRollMat follows the HOOD factor and S02's tone;
  applyRiderT73 must stay AFTER applyLight+applyGlow; t73/earT73 bases are saved at init before
  any factor runs.**
- **s349: e2 = e1 x axis (NOT axis x e1) in updateNeckTube; neckMat #171948; goggleGlowMat hoisted;
  shear group holds jacket/hem/collar/furn/arms; hemMark + hemCap on body; eyes renderOrder 2;
  noRecv honoured by init shadow loops.**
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
  expression). THREE from window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>;
  window.__rig.rider is the rider handle.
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