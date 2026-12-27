# Handoff

## Current state (session 353 end)

**T74 is [~] PARTIAL.** Four commits on top of the s352 state: 34c2060 (s352 handoff) and
**f4601cc (THIS session: ALL main.js drivers + all data tables wired)**. The page builds and
seeks clean (smoke f60..f516 at t=f/30, zero console errors, no throws). **NO full check has been
run since f4601cc** - the last authoritative run is out/check-t74-s353-base.log (the session START
state, before f4601cc): **68 PASS / 1 FAIL**, the fail being `alike` with a THIRD miss
(stocking 8.0 at f239, at its limit) while `cloth` now PASSES (boots #3c417d vs #314371). The
s352 start (pre-b85edcf) was also 68/1 but with `cloth` failing and `alike` passing; the t73
baseline to beat is out/check-t73-s350.log = 69 PASS / 0 FAIL.

What landed in f4601cc (all of it, per the handoff's step list):
- **main.js drivers**: T74_BOOT_F table + t74BootF(id, tf) (S12 step at f418, S15 step after f508)
  + t74ShaftK(tf) (0.55 at 418-454; 0.82 at 312-345, 414-417, 455-508; else 1) + T74_LINE set
  (S03 S08 S09 S10 S13 S14 S15; else x 0.06); `applyRiderT74(mod, tf)` called right after
  applyRiderT73 (after applyGlow, like T73) - factors on colour AND fill of bootMats.{up,shaft,dark}
  from `userData.t74` bases saved at init after shadeFill (same pattern as t73), sole line x 1/0.06;
  setBootStyle(rider, tall, tf>=418&&tf<=508, tf>=346&&tf<=360); shaft scale.y written to both
  boots' userData.shaft; setBoardStyle(rider, mod.id, tf) imported + called next to it; bridgeLegs'
  3rd arg is now `lean = clamp((hemAt(tf)||[0,0,0])[2]/30, 0, 1)` at BOTH call sites (mgLong and
  TROUSER_MG gone from main.js's body; the import line still lists TROUSER_MG - unused, harmless);
  ground trick now `a = w*h - 0.018*(1-w)`, clamp `a < -0.018`; side-turn rule after the TOE_OUT
  block: chestAt folded to (-180,180], k74 = smooth01((|ang|-52)/18), the boot FARTHER from
  camera.position turns `-sign(cross(toeWorldDir, camDirFromBoot).y) * 1.15 * k74` added to its
  rotation.y (toeWorldDir = the boot's own world +z).
- **data tables**: pose.js POSE_S04 f84 roll 8, POSE_S06 f162 roll 14, POSE_S10 new row
  [305,349,525,308,370,758,336,197.8,-6,-9] between 300 and 309, POSE_S15 510/513/519/525 replaced
  by the six leap rows (510..525, turn 343.2); hemtrack.js S15 [510,0.14,1.17] [512,0.11,1.21]
  [514,0.106,1.235] [516,0.1,1.24]; riderdata.js HANDS_S15 513 [522,490],[892,470],[686,416],244 +
  appended 516 [665,494],[1010,470],[844,408],268; stocking.js woolMat fillCol "#4c0022".

Verified by eval probes (all exact): per-material boot factors at f60/f204/f354/f430/f459/f501/
f512; shaft 0.55/0.82/1 windows; cap on 418-508 only; pipe on 346-360 only; sole line full in the
seven shots, x0.06 elsewhere; side-turn adds exactly +-1.15 rad to the far boot (checked f84/f162/
f174/f198/f354 against the T49 base); lean -> seat ellipsoid (f354 lean 1: seat 0.110/0.045/0.093);
board texture variants distinct where they should be (S04 f100 base vs f114 litBase; S12 nodes;
S15 s15; S13 = base = S04-f100). Sheets LOOKED at: S03 (both rider sheets, f51-77) and S07 sheet 2
(f192-211) and S10 sheet 3 (f333-345) - closed boots with shafts, trousers running into the shafts,
fat petal flakes, plain crimson underside in the jumps, far boot's back on side views.

## NEXT STEP (session 354) - finish T74, in this order

1. **Run the FULL check first** (`node tools/film.mjs check > out/check-t74-s354.log 2>&1; tail -3`,
   foreground, timeout 300-400). Targets vs the s353 base (68/1): `cloth` must STAY passing (boots
   Lab <= 13; the factors changed boot colours - S07/S08/S09/S10/S14 brighten, S05/S11/S12/S13
   darken), `alike` must come BACK to passing (the stocking fillCol #4c0022 darkens its shade side,
   the third miss was stocking 8.0 at f239), and nothing that passed may fail - watch `feet`,
   `legs`, `stance`, `hands`, `there`, `pose`, `steady`, `ground`, `boots`, `side`, `slope`,
   `things`, `touch` (the ground .018 and the new pose rows move these). Boot medians per shot and
   the lit underside f114 148,54,80 | f169 162,70,101 | f354 165,59,82 are in the task text -
   Boot CLOTH points in check.json are noisy, verify by eye at 3x (s347 gotcha).
2. Look at the sheets not yet seen: S10 rider sheets with f309 and f354 (S10-rider-2 and -4/-5),
   S13 (f459), S15 (f501, f512, f516 - the leap: at f512/f516 he must be as large and as far right
   as the original). `compare Sxx --zoom rider`; the original 3x crops are out/t74/refz-*.png.
3. If the check shows a regression owned by T74, fix with the smallest lever (the factor tables /
   windows / pose rows are the levers); if `alike` still fails on bauble+bell only (2 misses =
   PASS), that is the baseline state - fine.
4. Then the done-when: tick T74 [x] only when the check is 69/0-equivalent (no line that passed at
   the session start fails; alike/cloth as above) AND the sheets above looked at. Then T21, T47, T22
   in order; do not start them early.

## Carry-forward gotchas (still apply)

- **s353: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30 (probe with F.seek(N/30)).
  The boot factors are PER MATERIAL (up gets f[0] on all its channels, shaft f[1], dark f[2]), not
  per colour channel. T49's turn cosine reads the pose table's turn column ps[6] (S10 spin turn
  runs to 565 deg, so T49 is ON through the spin). The side-turn's far-boot test is world distance
  to camera.position; its sign flips with geometry (f174 +1.15, f198 -1.15) - both correct.**
- **s353: the check's `alike` gate allows 2 misses of 8 things; at the s353 base stocking joined
  bauble+bell (3 misses = FAIL). The stocking fillCol #4c0022 is the lever for it.**
- **s352: the trouser cut is a BODY-SPACE shader discard on pantsMat (uInvBody), not the world
  trouserClipPlane - the plane is inert; updateTrouserCut is called from main.js after the rider is
  placed. Shadows are NOT clipped by the discard. bridgeLegs' 3rd arg is LEAN (hemAt[2]/30 clamped).
  The closing ball at each leg's lower end is `lg.userData.ball`, scaled back in bridgeLegs.**
- **s351: white toe band strips use shortN/shortArc of SHORT_ROWS; the shaft group scales in y only
  (origin at the shaft's bottom, boot-local y 0.046), piping rings carry scale.set(1, 1.08, 1).**
- **s350: applyLight's else branch resets specularIntensity to .3 on the four cloth materials;
  applyRiderT73/T74 must stay AFTER applyLight+applyGlow; t73/t74/earT73 bases saved at init before
  any factor runs.**
- **s349: e2 = e1 x axis in updateNeckTube; neckMat #171948; shear group holds jacket/hem/collar/
  furn/arms; eyes renderOrder 2; noRecv honoured by init shadow loops.**
- **s347: T73 factors = per-material scalar on colour AND fill; Boot CLOTH points in check.json are
  noisy - verify boots by eye at 3x.**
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
  {samples:4}); ... })()" --t T` (ALWAYS seek first; t is SECONDS at FPS=30). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider is the
  rider handle (the module-level one).
- `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]` (sheets land in
  shots/compare/, not in git); `compare f60 f66 --boxes`; `strip Sxx`; `object <name>`; `check`
  authoritative ~2 min, timeout 240-400, write out/check-*.log. Cloth-gate replica:
  scripts/t15n2-cloth.py.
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
  far grains, S15 band/plume residuals, f540 post-tip, f354 rust hem cap + dotted sleeve stripe,
  S07 f204 boots read bluer than the original's grey-blue at 1 frame (the cloth gate owns the
  median).