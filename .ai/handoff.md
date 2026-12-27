# Handoff

## Current state (session 347 end)

**T73 is [~] PARTIAL (s347): PART 1 of 10 landed. Only src/headcalm.js changed.**
Baseline confirmed at session start: out/check-t73-s347-base.log = 69 PASS / 0 FAIL exit 0
(code 6c07ff0 + this session's two commits; working tree clean at handoff).

What happened (s347):
- Read handoff, project.md, tasks.md (T73/T74 in full), reference/README.md; read in full:
  src/models/capybara.js (1890 lines), src/headcalm.js, src/pose.js, src/hemtrack.js,
  src/riderdata.js, src/shadefill.js, and main.js applyLight (~113) / rimGlow+applyGlow (~916) /
  applyShot (~980, rider block ~1210-1470) / the init shadeFill loop (~704); the gate probes in
  tools/film.mjs (CLOTH/REACH/BUILD/GOGGLES/OUT/JOINED/HANDS/HEM, LIMIT line 42).
- **PART 1 DONE**: out/t73-calm.mjs transformed src/headcalm.js - the 56 task rows typed verbatim
  (3-decimal values are fine: a quaternion's rotation is scale-invariant). 3 new anchors
  (45 262 330), 53 replaced, 113 rows total, every other row kept verbatim. Page seeks clean
  (eval ready=true at t 6.8). NO full check run since (data-only change, low risk; run it next
  session before/while building).
- All other parts: NOTHING changed yet. The complete spec readings decided this session are in
  .ai/decisions.md (s347) - read them before coding.

## NEXT STEP (session 348) - implement T73 parts 2-10, then look, then check

Numbers are TYPED in .ai/tasks.md under T73 (grep -n "T73 The rider" .ai/tasks.md and read the
block; the 56 CALM rows are already in). "The numbers belong together: in between, single checks
may fail; put in the remaining parts first instead of bending a number." Do ALL parts before
judging a check. Order (from the s346 handoff, still the plan):

1. **Data tables:**
   - PART 2: src/pose.js - ONLY columns headX headY headScale (cols 1,2,3) of rows
     21 162 192 204 211 339 342 345 399 405 414 426 444 471 477 483 498 (all rows exist; e.g.
     "21 304 552 324" = frame 21, headX 304, headY 552, headScale 324). Do not touch other cols.
     src/hemtrack.js HEM: 204 -.39 .87 | 211 -.15 .93 | 240 .08 1.05 (NEW row) | 291 .55 .385 |
     300 .24 1.03 | 330 -.11 1.04 (NEW row); plus PART 10's third column a (degrees):
     350 18 | 351 22 | 352 36 | 353 46 | 354 48 | 356 42 | 357 14 | 358 10, others 0.
     Extend hemAt to return [dx, dy, a] (a lerped like dx/dy, 0 where no row gives one);
     main.js passes it to unifyRider as hemXY; unifyRider must read hemXY[2] (undefined-safe).
   - PART 9 tail: src/riderdata.js HANDS_S10 gets key 330 [126,605],[345,650],[252,551],161
     (insert between 327 and 333; row format [frame, handL|null, handR, headCentre, headWidth]).
2. **capybara.js geometry/materials** (parts 3-10; decisions.md s347 has the spec readings):
   - PART 3 hood: HEM roll table first four points [0 .137 .099 .0180 | .058 .128 .097 .0180 |
     .107 .098 .088 .0175 | .143 .047 .078 .0170], rest as is; everything of the hood behind
     z -.005 stretched backwards x1.22 (new normals); the roll gets its OWN material clone of
     hoodMat (same cloth incl. fill userData) for PART 6's hood-roll light - store it (return as
     e.g. hoodRollMat) so main.js can drive its emission.
   - PART 4 updateNeckTube rewrite: axis from hood-ball middle (0,.005,-.03+HEAD_LIFT) to the
     lower ring's middle (not straight down); upper ring at .171 from the ball middle at angle
     A = 50deg + 5 x min(0, cos to body front) - 22 x (cos to face direction, not below 0)^2;
     flap row 10 deg further out at .150 so both lie INSIDE the ball; lower ring half axes
     .150 (.012 less in front) across, .129 (.016 less in front) deep; first control point at
     .35 of the length (now .5); crease in the shade: vertex colours by row flap->shoulder
     .42 .42 .50 .62 .75 .87 .95 1 1 1 (neck tube needs a color attribute now).
   - PART 5 face: skin #865b56 (C.face), muzzle (70,42,41) (MZ base), muzzle middle y -.074
     (position and the muzCanvas hy offset -0.074), face and muzzle receive no cast shadows
     (receiveShadow=false on those meshes); T bar half .0265 x .0060, stem .0052 x .038 middle
     -.072 (rbox calls + muzCanvas), inside x (.90 .87 .88) edge .0028 as is; EYES = flat dark
     bars half .0205 x .0082 corners .0022 depth .005 at (.090,.034,.1535) turned .50 rad y
     (outer end back) then .21 rad outer-end-up, #4a3e40 MeshBasicMaterial TRANSPARENT opacity 1
     renderOrder above the lens, no fill; arches likewise after the lens; BROW shade per-frame:
     cache per-vertex wb (brow mask sm(-0.02,0.08,hy)) and ws (visor line) at build, rewrite the
     colour attribute per frame from main.js: [(1-.86 s wb)(1-.42 ws), (1-.89 s wb)(1-.42 ws),
     (1-.82 s wb)(1-.42 ws)]; expose faceGeo/mask arrays (return or userData).
   - PART 6 goggles: VZ x-denominator .185 (z = .2 sqrt(1-(x/.185)^2)+.004); new VUP/VLO tables
     (task verbatim, outer x now .151); strap from (.145,.042,.112); glass #9095b2->#9a9cbc,
     alpha .105+.18 x (x/.151); rim tube radius .0018, opacity .5 to f205 / .8 from f222
     (smoothstep between, per frame); SECOND additive tube .0034 (separate mesh under headIn,
     NOT a child of the rim; MeshBasicMaterial additive depthWrite false; ONLY the material in
     userData/returned): colour = k(1-.75c), k(.88+.32c), k(1.08+.10c)(1-.25g) from the k/c/g
     table (linear interp); hood-roll emission (.022,.082,.072) x the 440-488 table ADDED to the
     roll material's fillEm x f_hood.
   - PART 7 ears/tuft/headphones: ear = GROUP at (.126,.137,-.012) rot.x -.3 (mirror x): ball
     .0265 scale.z .5 at z -.010, ring (torus) .0235 tube .0088 at z 0, flat ball .0190
     scale.z .25 at z .002 #1d0c0b; tuft TWO sprouts: (-.019,.190,-.030) rot +.80 r .0150
     l .013 and (.018,.193,-.032) rot -.66 r .0138 l .021 (capsule radius/length); ears+tuft
     #765650 rough .8 ONE shared material, per-frame darkened: linear x (k^.8, k, k) from the k
     table (linear interp); headphones z +.007 (shell/disc/ring), disc #cfc6c2.
   - PART 8 cloth: C.jacket #1c2156, C.hood #272c62, neck #171948; jacketMat/hoodMat/neckMat +
     collar become MeshPhysicalMaterial (specularIntensity .3 - only effective on physical in
     r187), fillCol #4d4f76 (fillT .030 stays); sleeves, mittens, thumbs, wrist rings MOVE to
     jacketMat (jacketDark unused); per-shot factors [jacket,hood,dark] on colour AND fill
     (fillEm x f) per frame in applyLight from bases saved after shadeFill; S02 verbatim
     (#242955 incl. jacketMat.color, emissive #34394e x .45, reflections 1); lining cap =
     hemCap radius .147 #24100f rough .95 own material, NO factor.
   - PART 9 arms: shoulder y .438 (arm group position), x = .156 - .036 side - .036 hidden
     (side = +-1; hidden = the hidden-mitten share); shoulder ball .066 28x20; sleeve radius
     table .049@-.232 .051@-.202 .054@-.172 .058@-.110 .061@-.05 .060@0, 28 segments; TWO folds
     at -.134/-.174 tube .0062 ring radius .0045 less than sleeve; white stripes -.072/-.0955;
     wrist ring .0450 tube .0070 at -.215; mitten ball .052 at -.254, thumb .0215 at
     (.038,-.242,.024); ARM_REACH .257 (export - aimHands uses it); HIDDEN MITTENS: hidden = 1
     where a mitten is null in HANDS (up to f510), 0 where shown, smooth between (linear over
     the key gap); arm direction goes over by that share to .80 down along the body and .60
     away from the camera; arm shrinks to 1 - .22 x hidden. (Implement hidden share where the
     arm aim/pose happens - main.js after handsAt, or in aimHands; keep it pure from tf.)
   - PART 10 jacket shear: shift every jacket point along the chest direction (+z of body) by
     (height above y .195) x lean, lean = -.03 + .115 x side at the head's middle height;
     side = 0 up to |sin(chest angle)| .5 smoothly to 1 at .95 (chest angle from chestAt / the
     body's turn vs camera); neck lower ring + axis go along. BIG AIR: hemtrack third column a;
     head moves 1.15 x d x tan a away from camera, hem .15 x d x tan a, d = hem-to-head distance
     in the picture plane (apply in unifyRider where hemXY is used).
3. **main.js per-frame drivers** (all pure functions of tf; put where the existing per-shot
   material writes live): cloth factors + lining in applyLight (~113, replace the S02/else block
   with the factor machinery, keep S02 verbatim); brow strength; goggle k/c/g + rim opacity +
   hood-roll emission + ear/tuft k in applyGlow (~938) or applyShot; hidden-mitten share; the
   per-shot tables typed as consts near the top. Save material bases ONCE after the shadeFill
   loop (~line 704): userData.t73 = {color, fillEm} for jacketMat/hoodMat/neckMat (+ roll clone).
4. **Look (required by done-when):** `compare f162 f192 f204 f211 f249 f309 f345 f450 f501`
   and `compare f354` (or stills at 3x) beside the original - heads look the same way with the
   same outline, hood ball stands off the shoulders with a soft dark crease, f354 leaning away
   with arm up. Fix what the eyes find; do NOT bend a typed number for one frame.
5. **Full check** (timeout 240-400, write out/check-t73-s348.log): everything the baseline
   (out/check-t73-s347-base.log, 69 PASS) passed must still pass. Expect cloth to move toward
   the targets (per-shot jacket medians must come within 3-6 of the task's targets; the gate
   itself only checks OVERALL Lab median <= 13 + S02 <= 7). If cloth/boots FAIL after a faithful
   implementation, the per-channel factor reading is the fallback (decisions.md s346/s347).

Harness from s346 (still on disk, out/): out/t73-pos.json (fresh CLOTH probe positions for the
19 cloth frames), out/t73-sample.js (seek+sample eval), scripts/t15n2-cloth.py reads
out/t73-pos.json + shots/still/. The 19 stills in shots/still/ are BASELINE code - re-render
before reusing. BOOT points in check.json are NOISY (land on snow/board) - do not trust
single-frame boot medians; T74 boots verified by eye at 3x.

Then T74 (same file, boots/trousers/board/leap/stocking), then T21, T47, T22.

## Rubric reviews S01-S11 (T19/T20, DONE - kept for the scoring style T21 copies)

- S01-S06 (s341): capybara/things/snow+landscape/light+colour/motion+camera/effects all 4 with
  reasons in git history (c8e2205); S02 under-lit rider fixed with a scoped fill/sky/amb lift.
- S07: capybara 4. things 4. snow/landscape 4. light/colour 4. motion 4. effects 4.
- S08: capybara 4. things 4. snow 4. light/colour 4. motion 4. effects 4.
- S09: capybara 4. things 4 (snowman stubbier, banner ~65 px low). snow 4. light/colour 4. motion 4.
  effects 4.
- S10: capybara 4 (354 raised arm shorter than our reach, 348 lens hides from the side). things 4.
  snow 4. light/colour 4. motion 4. effects 4.
- S11: capybara 4. things 4. snow 4. light/colour 4. motion 4. effects 4.

## Verification state

- Baseline: out/check-t73-s347-base.log = 69 PASS / 0 FAIL exit 0 (same as out/check-t72-s345-base.log).
- s347 changed src/headcalm.js only (data); page seeks clean; NO full check since - run one early
  next session if in doubt, but the priority is parts 2-10 (single checks may fail in between).

## Carry-forward gotchas (still apply)

- **s347: T73 spec readings for parts 2-10 are in decisions.md s347 (physical materials for
  specularIntensity, glow tube separate from the rim mesh + material-only in userData, eyes
  transparent+renderOrder to draw after the lens, brow per-vertex masks, hemAt third column,
  collar on hoodMat, lining cap unfactored). PART 1's CALM rows are typed; do not re-do.**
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