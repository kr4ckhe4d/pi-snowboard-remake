# Handoff

## Current state (session 349 end)

**T73 is [~] PARTIAL. The capybara.js + riderdata.js BUILD side of PARTS 4-10 LANDED and seeks clean
(f162/354/450, samples 1). The main.js per-frame DRIVERS are NOT wired yet - that is the whole of the
next session. NO full check run (a single check may fail in between until the drivers are in).**
Baseline (unchanged, still the reference): out/check-t73-s347-base.log = 69 PASS / 0 FAIL exit 0.

What landed this session (committed, tree clean at handoff):
- **PART 4 neck (capybara.js):** neckGeo got a color attribute (10 rows x 32, row values .42 .42 .50
  .62 .75 .87 .95 1 1 1); neckMat.vertexColors = true; neckMat color is now "#171948" (the DARK cloth,
  not C.jacket). updateNeckTube REWRITTEN: lower ring first (half axes .150/.129 with the existing frL
  draw-in, plus the shear leanZ = lean*(HIP_Y+0.147*ts.y-0.195) on z), axis = ball middle (0,.005+HEAD_LIFT,
  -.03 via head.matrixWorld) -> lower-ring centroid; azimuth frame e1 = body +z projected perpendicular to
  axis, e2 = e1 x axis (NOT axis x e1 - that would reverse the tube's winding vs the lower ring); upper ring
  .171 and flap .150 at per-point A = 50deg + 5*min(0,cosBF) - 22*max(0,cosFF)^2 (one correction pass from a
  50deg estimate); rows 2-8 cubic, first control point .35 L down (was .5), second control point + front
  draw-in as before; every row world->body via _ni. New module temps _n7.._n12, _nqq.
- **PART 5 face:** VSH = the NEW VLO reversed (still shifted .013 down in the distance loop); faceGeo.userData
  = { wb, ws } cached per vertex, initial colour at strength 1 = (1-.86wb)(1-.42ws) etc; muzzle MZ [0x46,0x2a,0x29],
  relief + canvas frame offset y-0.074, T bar (0,-.034,.0265,.0060) stem (0,-.072,.0052,.038), inside [.90,.87,.88],
  edge .0028; muzzle.position (0,-.074,0.15); face.userData.noRecv = muzzle.userData.noRecv = true. Eyes are now
  flat rounded-bar ExtrudeGeometry (hx .0205 hy .0082 r .0022, depth .005 centred) in MeshBasicMaterial #4a3e40
  transparent opacity 1, renderOrder 2, rotation.y s*.50 / rotation.z s*.21 at (s*.090,.034,.1535); arches same
  material + renderOrder 2, positions unchanged.
- **PART 6 goggles:** VZ denominator .185; new VUP/VLO tables; glass #9095b2->#9a9cbc, alpha .105+.18*(x/.151);
  rim tube .0018; strap starts (.145,.042,.112); a SECOND additive tube .0034 (its own mesh under headIn, NOT a
  child of the rim) in goggleGlowMat (MeshBasicMaterial additive, depthWrite false, transparent, userData.nofill),
  hoisted with `let` so the return can see it; only the material is returned (head.userData.goggles stays gRim).
- **PART 7 ears/tuft/headphones:** ear = GROUP at (s*.126,.137,-.012) rot.x -.3 (ball .0265 scale.z .5 at z -.010,
  torus .0235 tube .0088 at 0, hollow .0190 scale.z .25 at z .002 #1d0c0b); tuft TWO sprouts (-.019,.190,-.030)
  rot +.80 r .0150 l .013 and (.018,.193,-.032) rot -.66 r .0138 l .021; ears+tuft ONE shared earSkinMat #765650
  rough .8 (returned); headphones z +.007, disc #cfc6c2.
- **PART 8 rest:** sleeves/mittens/thumbs/wrist rings now jacketMat; ARM_REACH exported 0.257.
- **PART 9 arms:** shoulder y .438, x base s*.120 (main.js writes x per frame for hidden); shoulder ball .066
  28x20; sleeve table .049@-.232 .051@-.202 .054@-.172 .058@-.110 .061@-.05 .060@0, 28 seg; TWO folds -.134/-.174
  tube .0062 ring .0045 less; white stripes -.072/-.0955; wrist ring .0450 tube .0070 at -.215; mitten .052 at
  -.254; thumb .0215 at (s*.038,-.242,.024). aimHands blends a hidden mitten's direction to .80 down + .60 away
  by the share (reads data.hid). riderdata.js exports hiddenShare(id, f) -> [hL, hR].
- **PART 10:** torso got a shear group (matrixAutoUpdate false) holding jacket/hem/collar/furn/arms (hemMark and
  hemCap stay on body); unifyRider computes side/lean from chestDeg and composes the shear matrix
  (z' = z + (lean*sv/w)*y + lean*.03/w), stores rider.root.userData.lean; BIG AIR reads hemXY[2] (a) and moves head
  1.15*d*tan a and hem .15*d*tan a away from the camera (d = hw*hypot(dx,dy)); updateNeckTube reads the lean.
- makeCapybara now returns hoodRollMat, face, goggleGlowMat, earSkinMat too.

## NEXT STEP (session 350) - the main.js drivers, then look + full check

The build is done and pure; only the per-frame writes are missing. Type the tables near the top of main.js and
wire them where the existing per-shot material writes live. All tables interpolate LINEARLY between keys, clamped.
A local lin helper is fine (riderdata has one; main.js can add its own).

1. **import** hiddenShare from riderdata.js (line ~17).
2. **t73 bases** saved ONCE after the shadeFill loop (~line 704): for [jacketMat, hoodMat, hoodRollMat, neckMat]
   set userData.t73 = { color: m.color.clone(), fillEm: m.userData.fillEm ? m.userData.fillEm.clone() : null }.
3. **applyLight (~113)** replace the S02/else block with the factor machinery. Factor triples [jacket, hood, dark/neck]
   per shot: S01 .53 .63 .64 | S04 1.17 1.28 1.10 | S05 .64 .67 .74 | S07 1.55 1.45 1.30 | S09 1.30 1.23 1.07 |
   S10 1.38 1.32 1.15 | S11 .92 1 1 | S12 1.05 1.06 .78 | S13 .95 1.30 1.05 | S14 1.07 1.15 1.04 | S15 1.18 1.17 1.08,
   others 1. For each of jacketMat/hoodMat/neckMat (+ hoodRollMat follows the HOOD factor): color = t73.color * f
   component-wise, emissive = t73.fillEm * f, emissiveIntensity 1. S02 stays VERBATIM: jacketMat.color #242955 +
   emissive #34394e x .45 + specularIntensity 1; hood/neck keep the t33 code (#242955, #34394e x .45) + specularIntensity 1.
4. **init shadow loop** (~663 and ~701): o.receiveShadow = o.userData.noRecv !== true (honours face/muzzle).
5. **per-frame drivers** (applyGlow ~938 or applyShot; pure functions of tf = t*FPS):
   - BROW strength -> rewrite face colour attribute from faceGeo.userData {wb, ws}: col = [(1-.86 s wb)(1-.42 ws),
     (1-.89 s wb)(1-.42 ws), (1-.82 s wb)(1-.42 ws)], s = brow table. BROW per-shot keys: S01 .93 | S02 1 | S03 .50 |
     S04 .48 | S05 1 | S06 135 .62,162 .50 | S07 170 .45,204 .65 | S08 .68 | S09 240 .70,249 .62,262 .97 | S10 273 .50,
     291 .36,309 .62,330 .68,345 .42 | S11 .30 | S12 393 .35,450 .93 | S13 .83 | S14 .93 | S15 488 .30,495 .32,501 .82,
     507 .95,510 .80. (Index by mod.id so a shot's value holds across it; interior keys ramp within the shot.)
   - goggle k/c/g -> goggleGlowMat.color = k(1-.75c), k(.88+.32c), k(1.08+.10c)(1-.25g). Keys [f,k,c,g]: 0 .015 0 0 |
     60 .03 0 0 | 90 .02 0 0 | 145 .04 0 0 | 162 .03 0 0 | 205 .03 0 0 | 222 .14 .35 0 | 239 .12 .25 0 | 262 .07 .10 0 |
     330 .10 .20 0 | 342 .14 .40 0 | 348 .20 .60 0 | 354 .45 .90 0 | 360 .60 1 0 | 361 .10 .30 0 | 392 .10 .30 0 | 440 .08
     .20 0 | 446 .25 .80 .7 | 450 .55 1 1 | 463 .62 1 1 | 471 .55 1 .6 | 477 .35 .90 .2 | 483 .22 .60 0 | 488 .22 .60 0 |
     495 .30 .70 0 | 498 .55 .95 0 | 506 .70 .90 0 | 525 .70 .90 0.
   - rim opacity: goggleRimMat.opacity = .5 + .3*smoothstep((tf-205)/17).
   - hood-roll emission: hoodRollMat.emissive = t73Roll.fillEm * f_hood, THEN add (.022,.082,.072)*tab(tf), tab keys
     440 0 | 446 .35 | 450 .70 | 454 1 | 463 1 | 464 .60 | 471 .50 | 477 .20 | 483 .05 | 488 0.
   - ear/tuft k: earSkinMat.color = base*(k^.8, k, k) (linear), and scale its fillEm the same (decide; colour-only is
     the literal reading). Keys: 0 .8 | 211 .8 | 212 .45 | 239 .45 | 240 .32 | 272 .32 | 273 .80 | 300 .80 | 315 .60 |
     330 .52 | 342 .90 | 360 .90 | 361 .75 | 399 .75 | 414 .45 | 444 .38 | 450 .24 | 463 .24 | 464 .32 | 471 .32 | 477 .48 |
     487 .62 | 488 .70 | 498 .36 | 504 .26 | 525 .26.
6. **hidden mittens** in applyShot: hid = hiddenShare(mod.id, tf); for each arm set arm.position.x = s*(.120 - .036*hid)
   and arm.scale.setScalar(1 - .22*hid); pass data.hid = hid into aimHands (aimHands reads data.hid). Do this just
   before the handsAt/aimHands call (~1411).
7. **Look (done-when):** `compare f162 f192 f204 f211 f249 f309 f345 f450 f501` and `compare f354` beside the original
   at 3x; heads same outline, hood ball stands off the shoulders with a soft dark crease, f354 leaning away arm up.
8. **Full check** (timeout 240-400, write out/check-t73-s350.log): everything the baseline passed must still pass.

Then T74, then T21, T47, T22.

## Carry-forward gotchas (still apply)

- **s349: e2 = e1 x axis (NOT axis x e1) in updateNeckTube - the handoff's "axis x e1" would reverse the tube's
  winding against the lower ring. neckMat is #171948 now (the dark cloth). goggleGlowMat is hoisted with `let`
  before the rim block so the return sees it. The shear group holds jacket/hem/collar/furn/arms; hemMark + hemCap
  stay on body. aimHands reads data.hid; riderdata exports hiddenShare.**
- **s348: the collar is hoodMat and hoodMat's definition is up next to jacketMat. hoodRollMat = hoodMat.clone()
  made pre-shadeFill; main.js must save its t73 base and drive its emission. stretchBack anchored at z=-0.005.
  hemCap liningMat #24100f radius .147 (no factor). Hood ball back 1.22 stretched; pose headScale table carries
  17 frames. Eyes transparent + renderOrder 2; face/muzzle userData.noRecv must be honoured by the init shadow
  loop. VSH = new VLO reversed.**
- **s347: T73 factors = per-material scalar on colour AND fill; "dark #171948" = neck tube cloth; S02 untouched.
  Boot CLOTH points in check.json are noisy - verify T74 boots by eye at 3x.**
- **s345: T72 cap is the seven-ball heap; do NOT revive MAP_CAP/lathe.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius, carry T=17.2. mapthings colours are SEEN triples
  backgraded through bg(); paint() applies bg() itself.**
- **s343: S10 pose owned by pose.js + hemtrack.js + headcalm.js + riderdata.js; edit the tables, not channels.**
- **s342: probe Box3 of objects[name] wrapper MUST skip Sprites. banner2026 object = CLOTH ALONE.**
- **s341: S02 rider shadow side darker by design; s02.js fill lift is the ceiling.**
- **s340: spray gate at 3-frame cap; plume n FINAL 700; full check after every S15 powder edit.**
- **s339: powder pools - COUNT is the lever; s15 group children [0] band [1] patch [2] apron [3] clumps.**
- **s338: T64 levers in trail.js update() behind kb; uOffK DEAD.**
- **s337: defocus disc ~15 px; `flat` is a reserved GLSL keyword.**
- **s332: paint() applies bg() itself - callbacks return DISPLAY 0-255.**
- **s330/s329/s324/s315/s312/s309:** as in earlier handoffs (house porch, gift bow, map light line in s16+s17,
  map gates cast no shadow, patch mesh position.count 45451, rightside rule).
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills fill; userData.nofill
  skips; idempotent; MeshBasicMaterial not filled; shadeFill runs at init AFTER makeCapybara; userData.fillEm remembers
  the fill's emissive for per-shot restores.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is a miss (cap 2).**
- **S12 forest wall CLOSED (s269); s262 shade calibration load-bearing.**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15; field AT solution for S12/S15/S01/S02 - do not re-run for their colour.
  solve-sky: ONLY=Sxx ROUNDS=n; S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table; others frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; the eval tool ALREADY seeks to --t before the expression;
  a second internal seek with a wrong/NaN t corrupts the frame). THREE from window.__dbg.THREE;
  window.__dbg.{scene,camera,film}; window.__fx.dbg = point pools; window.__trail.path unextended.
  F.objects.<name> = wrapper.
- `still fN --samples N` (f-prefix REQUIRED; multiple frames in ONE call); `compare Sxx [--zoom rider]`;
  `compare f60 f66 --boxes`; `strip Sxx`; `object <name>`; `check` authoritative ~2 min, timeout 240-400, write
  out/check-*.log. Cloth-gate replica: scripts/t15n2-cloth.py (reads out/t73-pos.json + shots/still/).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- S16/S17 map trees, wreath bows/leaf fringe, S09 far banner ~65 px low, S09 snowman stubbier, S07 186 stocking
  sweep, S07 170 head x1.17, S02 rider shadow side, S05 head tilt, S06 pop, S10 354 raised arm length, S10 348
  goggle lens hides, S11 361/366 sky top, dark-band floor, cap scallops, bloom spike, gate-stand-in shadow, 2027
  gate shadow, gift bow, house size, map wreath band, T64 far grains, S15 band/plume residuals, f540 post-tip.