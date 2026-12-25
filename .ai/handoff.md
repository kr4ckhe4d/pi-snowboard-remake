# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 90: **T15h2 [x] DONE and T15h [x] DONE** (T15h superseded, its bullets landed in T15h1/T15h2). The S12 steep re-solve is TYPED and the run1 check
(out/check-t15h2-s90-run1.log) PASSES horizon (all 108 keys, the five S12 "above" keys now measure
-0.027..-0.03) with NO line that passed at baseline failing: place p50 1.2 / p90 2.9, between 6/313,
size 94%, shape 138/138, face 4/85, seen improved 34->33 (S12 444 dropped off its list), colour mean
11.9 / worst 24.1 (pre-existing fail). strip S12 looked at: the views move like the original (top
band of cut trees, thin warm trail, soft left shadows, house/rider beats). AFTER run1 one tweak went
in and is VERIFIED ONLY BY RUN2 (out/check-t15h2-s90-run2.log, started at the end of session 90):
the near-left decor row switched from the snowy to the "dark" look, because the trees gate read S12
at 2.5% (original 30.6%) with the bright row - the line failed anyway at baseline (11 of 13 shots)
so nothing that PASSED broke, but S12 should read much closer to the original with dark spruces.
RUN2 VERIFIED (out/check-t15h2-s90-run2.log): FAIL list = the nine external/pre-existing gates,
PASS set identical to run1 plus horizon; trees S12 8.8% (was 2.5% with the bright row, original
30.6% - the line is T15e's), S12 colour 11.1, place 0.8%. T15h2 and T15h are TICKED [x].
NEXT SESSION: any task whose deps are [x] - see tasks.md (T15h3 optional polish, T15e/T15f/T15m/
T15n external gates, T05c colour). No S12 work remains in this loop's camera/decor scope.

## What session 90 changed (do not revert)
- src/shots/s12.js: the five steep cameras (405/414/426/435/444) typed from scripts/solve-t15h2b.mjs
  (pitch ~21 deg; pos/look tracks; the wreath place track re-solved to [1.82,-39.61]/[2.86,-38.99]/
  [2.27,-35.70] at 426/435/444 - the old -46/-45.4/-41 worlds were fitted to the shallow cameras and
  a steep camera implies ~6 m nearer; the house stays at [-1.6,-20] for the S12->S13 cut).
  Rider pos/lean re-fitted (fit-t02 --freepose) at 405/414/426/444; the dense boardOff track got the
  per-key deltas blended piecewise-linearly through the intermediate keys (399..450 breakpoints) so
  no frame-to-frame jump. fx.groove { w: 0.12, warm: true, spark: 26 }; spray window 398-414 life 16
  (the original shows no plume at 426-444; the old 22-frame life veiled the rider at 444).
  shade: [] - the hard wall is gone, the left row casts the soft bands. Decor reworked: near horizon
  row grown/brought to -38..-42 f[393,404]; right cluster f[400,420]; far row f[400,419] + f[446,454];
  left dark row (look "dark", casting) f[414,454] at x -6.8..-14, z -17..-62; dark row pair moved to
  x -16..-19, z -50..-58 f[420,454].
- src/effects.js: warmTrailTex() (thin warm line + glints, fades to tail) and in the groove update a
  material swap when G.warm plus spark emission along the ribbon (G.spark) re-setting the spark draw
  range after emission. Only S12 sets warm/spark; other groove shots keep the old band (gmap).
- All shots' head tracks re-typed from a fresh full head solve (type-head.mjs); S06 144/150 restored
  to their deliberate pre-solve values afterwards (the bauble-window note - see Gotchas).
- scripts/solve-t15h2.mjs + solve-t15h2b.mjs (scratch solvers, offline, read keys.json).

## Next step (session 91)
1. Verify run2 (or run a fresh check). Expected FAIL list: chest, hands, neck, seen, extra, backdrop,
   trees, snow, colour (the nine external/pre-existing gates). PASS must include horizon, place,
   between, size, shape, ground, boots, slope, side, steady, stance, posture, legs, face, skin,
   things, black, labels, glow, texts, player, own work, errors.
2. Residuals accepted this session (owners in tasks.md): S12 393/399 horizon row still reads smaller
   than the original's; trees S12 8.8% vs 30.6% (T15e - fatten the left dark row if you want the
   share up); the two shadow bands a touch stronger than the original's; spray SHAPE (white cloud vs
   grains) stays T15f; chest/neck S12 frames stay T15m; S12 colour 11.1 (T05c).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`. Stills MUST be at `--samples 4`.
   `python3 scripts/things-gate.py [--all]` (2 s). /tmp/frame-list.txt = the 99 key frames outside S16/S17.
2. **The replica DISAGREES with the real gate on hex clustering**. Use it ONLY for per-thing direction;
   the FULL check is the authority for accept/reject; bisect by full check (revert one shot's keys).
3. Look at renders: crop boxes (orig vs remake) with PIL and open with read. FRAMES are 720x1280
   PORTRAIT; boxes [x1,y1,x2,y2]; stills saved as shots/still/NNNN.jpg (4-digit). reference/frames are
   3-digit (NNN.jpg). compare --zoom rider sheets land in shots/compare/<shot>-rider-N.jpg.
4. `check` opens its player page at the END of the run (a fresh fetch of src/): never edit src/ while a
   check is running; .ai/ files and scripts/ are safe.
5. Purity probes: snapshot scene state with COPIED values (live o.matrixWorld references alias and
   fake purity). Pixel probes: in-page same-task `canvas.toDataURL()` right after seek() works.
6. git stash / checkout one file for bisects is safe (remember to restore).
7. Camera solves for "above" keys: scripts/solve-t15h2b.mjs is the template (least-squares over
   camera ground/height/yaw/pitch with pitch >= ~20.5 deg, anchor worlds fixed, optional per-thing
   world offsets with a penalty). fit-t02 --freepose refits the rider under a new camera; type only
   pos/lean/boardOff and blend boardOff deltas through dense intermediates.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial
labels need an emissive drive. withLabel sizes the halo from geometry.boundingBox. NOTE withLabel SETS
the material colour to the `unlit` argument at every unlit frame - to change an unlit digit/label colour
you must change the withLabel unlit argument, not just the material in the factory.

## Measured numbers
- Session-90 run1 check: horizon PASS (S12 keys -0.027..-0.03); place p50 1.2 p90 2.9, >10% = 2 (the
  accepted S10 bells); between 6/313; size 94%; shape 138/138; face 4/85; seen 33/259; colour mean
  11.9 worst 24.1 (f49); per-shot S12 place 0.8% colour 11.3. trees: S12 2.5% (original 30.6%) with
  the BRIGHT left row - run2 tests the dark row.
- keys.json S12 "above" keys: 405/414/426/435/444; measured horizons elsewhere: 393 0.295, 399 0.205,
  450 0.08, 454 0.14 (remake now 0.294/0.205/0.105/0.161 - within 0.06).
- horizon "above" needs is <= 0.02; pitch >= ~19.3 deg; solve-t15h2b used 20.5-21 (is ~ -0.014..-0.03).

## Rubric scores
Not reviewed (T15h2 is a camera/decor task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The size gate** = sqrt(remake box area / original box area), in [0.75,1.33] on >=90% of the 370
  measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3 places >10%.
  **between** = at the midpoint frame of every key pair with >1 frame between, the remake centre
  must be within 9% of frame height (115 px) of the straight line between the two original centres,
  at most 9 of ~313 may miss (only CENTRES - sizes are not measured between keys).
- **The shape gate** = width-to-height of each thing box beside the original's, wanted x0.69-1.45,
  at most 2 of ~133 may miss.
- **keys.json boxes are "the visible part only"**; `covered` boxes are not counted. MEASURE is geometry-based.
- **The things gate**: per thing k-means-ish colour groups of the middle 80% of the box over ALL key
  frames outside S16/S17; at most 12 total. check renders key frames at 4 samples.
- **horizon "above"** = CAMERA-ONLY metric: is = (1 - tan(pitch)/tan(fov/2))/2; "above" needs is <= 0.02.
- **The compressed course (~13.5 m vs ~30 m)**: a single camera per key can match the 8-thing box
  CENTRES at 534-550 but NOT their sizes - the per-thing scale ramps + banner z offset + scaleRoot fix
  that. Do not try to fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; `still` only overwrites listed frames.
- **The face/goggles/legs/stance/posture/ground/boots/side/slope/steady gates** as in tools/film.mjs;
  the external gates chest/hands/neck/seen/extra/backdrop are owned by T15m/T15n/T15f.

## Gotchas (carry forward every one that still applies)
- **S06 144/150 head keys are deliberate pre-solve** (face mass in the bauble window). type-head.mjs
  re-types ALL shots from a fresh solve - ALWAYS restore those two keys after any full head re-type
  (session 90 did).
- **S12 wreath world moved ~6 m nearer at 426-444** (steep-camera layout). The 450/454 wreath keys are
  unchanged for the S12->S13 cut; do not "fix" the 444->450 jump without checking the cut.
- **effects.js groove material swap is per-frame state (gmapWarm)** - a shot that toggles warm mid-shot
  would swap maps; none does. The trail spark emission re-sets the spark draw range AFTER the pool
  loop; keep that order if you touch update().
- **banner posts (extras) scale by s*srv** (main.js ~402): if you change scaleRoot semantics or the
  cloth scale, keep the post scaling consistent or the posts tower over the shrunken cloth again.
- **banner scale below ~x0.95 MUST go through mod.scaleRoot (root), never the clothParts scale
  track**: clothParts scales each part about its own origin, leaving the corner studs at +-0.85 -
  the measured box stays pinned by the stud span and the studs float outside the cloth.
- **out/s16-cams.json holds the s88 RELATIVE solve** (misleading). Absolute typed values: src/shots/s16.js.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **Head keys change the rider SILHOUETTE against every measured box it passes**: after ANY head
  reshape/solve/typing, watch things and place, not just face/legs.
- The offline things replica cannot reproduce the gate's clustering; bisect by full check.
- applyShot must reset EVERY Euler component of any transform unifyRider derives; audit any new
  derivation. applyShot runs ONCE PER LENS SAMPLE.
- Post-unify, lean/crouch-fold are head-ray knobs only - the jacket axis comes from M->head. The
  offline fitters do NOT mirror unifyRider; mirror it before trusting predictions.
- The slide branch's side is a q2 criterion; 357 is an accepted q2 miss. Limit 5, now 3.
- Probe matrices by VALUE (copy elements); live references alias and fake purity. Pixel diffs:
  same-task canvas.toDataURL() after seek() is valid.
- Anything applyShot DERIVES (head.position, body.rotation.y) must be RESET at the top of every call.
- q2 is essentially angle(M->head, boardUp): the head's screen place pins it.
- The board's 180 deg re-signs preserve the board's world matrix; boots are children of the board.
- The ground trick (scale about the camera) commutes with the derivation. Keep unify BEFORE it.
- `check` fetches src/ again for its player page at the END of the run - never edit src/ mid-check.
- The per-material fill override (fillT/noCut) is surgical and safe; a GLOBAL sky/hemi raise was
  rejected. Do not switch to global light.
- Bauble albedos: darkening REGRESSED earlier; session 80 committed GREEN #3f6a3e / GOLD #8a5248 anyway.
  Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits need
  `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e); the digit AREA caps the tan cluster.
- Frames are 720x1280 portrait; boxes [x1,y1,x2,y2]. Still files are shots/still/NNNN.jpg (4 digits);
  reference/frames are NNN.jpg (3 digits).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77.
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; references:
  out/check-t15g-start.log, out/check-t15j-s80-run4.log, out/check-t15k-s84-base.log,
  out/check-t15l-s85-base.log, out/check-t15l-s85-run5.log, out/check-t15j-s86-base.log,
  out/check-t15h1-s86-run1.log, out/check-t15h1-s89-base.log, out/check-t15h1-s89-run1.log,
  out/check-t15h2-s90-base.log (session-90 baseline), out/check-t15h2-s90-run1.log (post re-solve).
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a dark
  map per-texel; keep the fill uniform. The fill lifts every box median: after any global light change
  re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin**
  (and after any unifyRider change) - and re-check things/place after typing.
- The object sheets light the model neutrally: judge things by probe/gate numbers, SHAPE by sheets;
  judge COMPARE-sheet colours from full-res still crops.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO emissive.
- **Vertex colours multiply the material colour.** The edit tool is atomic; surgical multi-line source
  surgery = python heredoc.
- **The stance sign trap**: stance' = folded(boardYaw - bt). **fitLock in src/shots is OFFLINE-ONLY**.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.** Small bright dots do not
  survive a cascaded gaussian; COMP_FRAG add tinted warm.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can be wrong.
- **Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera.**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera;
  lean + tips toward -x; rider's LEFT is +x; board length axis body-local x; rider faces +z.
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **s03's rider pos is the module-level `const riderPos`**. **Dense pos/lean/boardOff tracks are linearly
  re-interpolated between new fitted keys.** NOTE: track() is a Hermite spline with tangents (NOT
  linear) - values BETWEEN keys are not simple lerps; probe the page for exact captured values.
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- The map lean keeps the 3D centre, not the screen centre: re-check place on S17 after any lean change.
- The original map is a tilted diorama: every front face is seen from ~25-30 deg above the face
  normal at the resting 68.8 deg camera; in our flat world each thing leans back 40-62 deg.
- **The wreath root scale knob is DEAD**: main.js scales only extras.wreath for the wreath, so S17's
  `wreath: 1.65` never scales the measured wreath. Do not "fix" the knob blindly; it needs its own task.
- **banner2027 in S16 is special**: per-key place z (bz slide) + scaleRoot shrink + posts scale s*srv.

## Known problems / blockers
- **T15h3**: resting-banner map-scale - banner2027 x1.42 at S17 560/594, banner2026 x1.33 at the
  limit, 554 join x1.58/1.6; digits smudge at the steep camera. Optional polish.
- **External failing gates** (T15m chest/hands/neck, T15n extra/backdrop, T15f seen/snow, T15e trees):
  all fail at baseline; do not chase under camera/decor tasks. trees now also lists S12 (2.5% with the
  bright row; run2 tests the dark row - if run2's S12 share is still ~3%, give the left row more dark
  foliage or accept it as T15e's).
- **T05c (pre-existing)**: colour mean ~11.9 - owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail now thin -
  the old broad groove look is gone in S12 only.
- **T15g2 residuals (accepted)**: S10 339-347 board underside (T20); S10 353 rider ~half size (T20);
  S05 upright arms-out (T19); S12 393/399 torso floats left of the boots (T19/T20).
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma at 660-674.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it.
- S06 144/150 head gaze is pre-solve on purpose (things merge) - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller than the original's; shadow bands a touch strong;
  spray shape (grains vs cloud) = T15f.