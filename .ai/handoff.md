# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 93: **T15h4 DONE** (banner cloth proportions). banner.js re-parented - the gold trim lines,
studs and digit mesh are now CHILDREN of the cloth (userData.clothParts = [cloth] only), so the
existing mod.clothY fy can grow the whole banner vertically with its trim at the cloth edges and
the digits filling the cloth; the digit plane is the cloth height (0.42, was 0.44 and pinned the
measured box) and the glyphs were enlarged via a new `fill` option on textCanvas (0.75 for the
banner digits, default 0.62 kept for every other label). scripts/solve-t15h3.mjs was rewritten
(matrixWorld walk of the live objects; q bisected on width, fy on height) and re-typed: s16
scaleRoot + new clothY tracks, s17 ramps q and fy from the 554 join values to the 560 solved
values over 555-560 (the camera settles there; the original's own banner grows 18->24 px between
554 and 560). Result: EVERY S16/S17 banner box now matches the original in width AND height
(sizeX 1.00-1.01 at 531-594; resting cloth height ratio 24/24 = 1.00, was 0.82-0.91; 554 18/18
and 22/22). World banners unmoved: S01 boxes byte-identical, S15 4% shorter (157->151 at 504,
218->209 at 522 = closer to the original's 150/209), glyphs slightly bigger (things gate
banner2026 tan share 11->12%). Full check out/check-t15h4-s93-run1.log: failing set IDENTICAL to
the session-92 baseline out/check-t15h3-s92-run2.log (the 9 external lines only), place p50 1.2 /
p90 2.9 (2 >10% = accepted S10 bells), between 6/313, shape 139/139, size 95%, things 12/12,
labels weakest x0.51 unchanged, colour 11.9/24.1 unchanged. Looked at: compare S17 sheet (resting
cloth as tall as the original's, digits filling it), compare S16-2 (mid pull-back 540-550: cloth
and digits read, trim on the cloth, no float), 4x crops of both banners at 560, world stills f24/
f54 crops. 526 clipped box: sizeX 0.81 (in band), centre 8% off - accepted, see decisions.
Commits this session: banner.js/canvas.js/solve/shot files + check log + tick + handoff.

## What session 93 changed (do not revert)
- `src/models/banner.js`: trim/studs/digits children of the cloth; clothParts = [cloth]; digit
  plane 0.42; withLabel called BEFORE re-parenting the digits under the cloth (withLabel does
  group.add(mesh) - it re-parents!).
- `src/models/canvas.js`: textCanvas gained `fill` (default 0.62 - every other label unchanged).
- `scripts/solve-t15h3.mjs`: rewritten (matrixWorld walk, q+fy bisections; clipped boxes still fit
  height - imperfect at 526, accepted).
- `scripts/banner-boxes.mjs`: frames now passable as argv (world probes pass their own frames).
- `src/shots/s16.js`: scaleRoot re-solved (2026 ... 546 0.7654 / 550 0.7654 / 554 0.6838; 2027
  526 1.1998 ... 554 0.5582) + NEW clothY tracks (2026 546 1.0802 / 550 0.9758 / 554 0.8942;
  2027 534 0.9735 / 537 0.9165 / 540 1.2138 / 543 1.0634 / 546 1.1773 / 550 1.0772 / 554 1.4005).
- `src/shots/s17.js`: scaleRoot tracks [[555,0.6838],[560,0.7392]] / [[555,0.5582],[560,0.6228]]
  and clothY tracks [[555,0.8942],[560,1.1046]] / [[555,1.4005],[560,1.3608]] (were constants
  0.71/0.59). The 554/555 join values are EQUAL in both files - keep them equal in any edit.
- The rack-focus tracks/constants from session 92 (s16 focus track 60@526->24@554, s17 focus 24)
  are UNCHANGED - focus does not move geometry.

## Next step (session 94)
Next task: **T15m** (chest/hands/neck; the first open task whose deps are met - T05c's deps are
not). It is a long task with an external recipe in tasks.md (body turn from a `chest` channel,
mittens aimed at `hands`, neck length factor; keys.json has chest/hands). It moves the rider
rig, so after typing: re-run the head solve (scripts/solve-head.mjs + type-head.mjs) ONLY if head
origin/aim moves, watch things/place/legs/stance/face, and finish with a full check judged against
out/check-t15h4-s93-run1.log. Other open tasks: T15e (trees), T15f (snow/spray/seen), T15n
(backdrop/extra), T17 (music), T18-T22. Do NOT chase the 9 external fails under other tasks.
Optional polish still open from T15h4 (NOT done-when, accept or hand on): the 526 clipped box
(sizeX 0.81, centre 8% - the solver's clipped-branch fit); the fy zigzag at 537-550 chases small-
box measurement noise (cloth height wobbles a little mid pull-back); banner2026 centres 12-38 px
high and S16 534 dx residuals (pre-existing, inside budget).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`. Stills MUST be at `--samples 4`.
   `python3 scripts/things-gate.py [--all]` (2 s). /tmp/frame-list.txt = the 99 key frames outside S16/S17.
2. Banner boxes: `node scripts/banner-boxes.mjs [frames...] > /tmp/banner-boxes.js && node tools/film.mjs
   eval "$(cat /tmp/banner-boxes.js)" > /tmp/banner-boxes2.json` (samples 1, geometric boxes only;
   frames optional since session 93 - world probes pass e.g. `24 31 504 519 522`).
3. **The replica DISAGREES with the real gate on hex clustering**. Use it ONLY for per-thing
   direction; the FULL check is the authority for accept/reject; bisect by full check.
4. Look at renders: crop boxes (orig vs remake) with PIL and open with read. FRAMES are 720x1280
   PORTRAIT; boxes [x1,y1,x2,y2]; stills saved as shots/still/NNNN.jpg (4-digit). reference/frames
   are 3-digit zero-padded (024.jpg). compare --zoom rider sheets land in shots/compare/<shot>-rider-N.jpg.
   For digit readability crop [250,95,430,195] (2026) / [250,1015,430,1125] (2027) at 4x from
   shots/still/NNNN.jpg vs reference/frames/NNN.jpg - the session-92/93 recipe.
5. `check` opens its player page at the END of the run (a fresh fetch of src/): never edit src/
   while a check is running; .ai/ files and scripts/ are safe.
6. Purity probes: snapshot scene state with COPIED values (live o.matrixWorld references alias and
   fake purity). Pixel probes: in-page same-task `canvas.toDataURL()` right after seek() works.
7. git stash / checkout one file for bisects is safe (remember to restore).
8. In-page solvers: seek per frame, recover the live transform chain from the page, project
   candidates with cam.matrixWorld inverse + projectionMatrix, bisect. solve-t15h3.mjs is the
   template (now matrixWorld-based: set candidate state on the live objects, updateWorldMatrix,
   walk with o.matrixWorld).
9. Distances for focus/CoC work: eval probe of `F.camera.position.distanceTo(obj.getWorldPosition())`
   per object per frame. Resting S17: 2026 27.0 m, 2027 22.1 m, things 22.9-26.9 m, constant over 554-674.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom; (b) the surface behind the word is clearly darker than the glowing glyphs; (c)
MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. NOTE withLabel SETS the material colour to the `unlit` argument at every
unlit frame - to change an unlit digit/label colour you must change the withLabel unlit argument,
not just the material in the factory. NOTE withLabel does group.add(mesh) - it RE-PARENTS the mesh
into the group; re-add it under its intended parent afterwards (session 93 bug).

## Measured numbers
- Session-93 check (out/check-t15h4-s93-run1.log): gate set identical to session-92 baseline;
  place p50 1.2 p90 2.9, >10% = 2 (S10 bells), between 6/313, shape 139/139, size 95%, things 12/12,
  colour mean 11.9 worst 24.1 (pre-existing, T05c); banner boxes: 526 0.81, 531-594 1.00-1.01
  (both banners); world 24/31 identical to pre-session, 504 151/150, 522 209/209.
- Session-91 banner probe (superseded by session 93's re-solve): centres dy -40..+76 px, dx <= 66 (534).
- keys.json S12 "above" keys: 405/414/426/435/444; horizon PASS since session 90.
- Lit windows (keys.json `lit`): gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234,
  bell 284-302, wreath 323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463.
  NONE in S16/S17 - sharpness/focus changes cannot move labels or glow.
- Original banner aspects: world shots ~4.2-4.3 (frames 0-31, 504-516); resting map 3.75/3.88
  (560/594); mid map 3.4-5.75 (noisy small boxes). Our world cloth 1.81x0.42 = 4.31.

## Rubric scores
Not reviewed (T15h3/T15h4 are map-scale tasks; rubric scored in T18-T22).

## Calibration (reuse this)
- **The size gate** = sqrt(remake box area / original box area), in [0.75,1.33] on >=90% of the
  370 measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3
  places >10%. **between** = at the midpoint frame of every key pair with >1 frame between, the
  remake centre must be within 9% of frame height (115 px) of the straight line between the two
  original centres, at most 9 of ~313 may miss (only CENTRES).
- **The shape gate** = width-to-height of each thing box beside the original's, wanted x0.69-1.45,
  at most 2 of ~133 may miss.
- **keys.json boxes are "the visible part only"**; `covered` boxes are not counted. MEASURE is
  geometry-based (sprites excluded, transparent<0.1 excluded, clipped boxes counted as drawn) -
  SHARPNESS/FOCUS MOVES NO GEOMETRIC GATE (verified sessions 92/93). MEASURE walks every drawn
  mesh under the root INCLUDING child meshes and the transparent digit plane (opacity 1 counts).
- **The things gate**: per thing k-means-ish colour groups of the middle 80% of the box over ALL
  key frames outside S16/S17; at most 12 total. check renders key frames at 4 samples.
- **horizon "above"** = CAMERA-ONLY metric: is = (1 - tan(pitch)/tan(fov/2))/2; "above" needs is <= 0.02.
- **The compressed course (~13.5 m vs ~30 m)**: a single camera per key can match the 8-thing box
  CENTRES at 534-550 but NOT their sizes - the per-thing scale ramps + banner z offset + scaleRoot
  fix that. Do not try to fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; `still` only overwrites listed frames.
- **The face/goggles/legs/stance/posture/ground/boots/side/slope/steady gates** as in
  tools/film.mjs; the external gates chest/hands/neck/seen/extra/backdrop are owned by
  T15m/T15n/T15f; trees by T15e; snow by T15f; colour mean by T05c.
- Lens CoC at rest with lens 0.06: ~3 px on the 22.1 m cloth at focus 60, ~0.4 px at focus 24.
  mod.focus may be a number, a track (timeline.js track()) or a function (tf, camera) - film.js
  line ~214.

## Gotchas (carry forward every one that still applies)
- **The 554->555 join is seamless by typed equality**: s16 scaleRoot@554 (0.6838/0.5582) and
  clothY@554 (0.8942/1.4005), place y 0, the focus value at 554 (24 in both files) and the s17
  555 ramp starts must stay equal - check any banner/focus edit against both files.
- **Banner trim/studs/digits are CHILDREN of the cloth** (session 93): the clothParts scale
  (s, s*fy, s) carries them; do NOT re-flatten them into the group - the trim would pin the box
  again and float inside a taller cloth. clothParts = [cloth] is the whole list.
- **The digit plane is the cloth height (0.42)**; before session 93 it was 0.44 and pinned the
  measured box above the cloth. Glyph fill = textCanvas `fill` (0.75 banner, 0.62 default).
- **Rack focus is the crisp-digits lever, not scale**: q/fy scale the box; focus removes the blur.
- **z-sliding a map banner to move its centre**: leverage is sane at the S16 middle cameras
  (534-550) and DEAD at 554/560 (banner nearly under the resting camera). py (place y) instead
  FLOATS the base off the snow - py 0 is the honest choice; accept the residual centre offsets.
- **S06 144/150 head keys are deliberate pre-solve** (face mass in the bauble window). type-head.mjs
  re-types ALL shots from a fresh solve - ALWAYS restore those two keys after any full head re-type.
- **S12 wreath world moved ~6 m nearer at 426-444** (steep-camera layout). The 450/454 wreath keys
  are unchanged for the S12->S13 cut; do not "fix" the 444->450 jump without checking the cut.
- **effects.js groove material swap is per-frame state (gmapWarm)**; the trail spark emission
  re-sets the spark draw range AFTER the pool loop; keep that order if you touch update().
- **banner posts (extras) scale by s*srv** (main.js ~402): keep the post scaling consistent with any
  scale change or the posts tower over / sink into the cloth.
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
- Bauble albedos: darkening REGRESSED earlier; session 80 committed GREEN #3f6a3e / GOLD #8a5248
  anyway. Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits
  need `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e); the digit AREA caps the
  tan cluster.
- Frames are 720x1280 portrait; boxes [x1,y1,x2,y2]. Still files are shots/still/NNNN.jpg (4
  digits); reference/frames are NNN.jpg (3 digits, zero-padded).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77.
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail;
  references: out/check-t15g-start.log ... out/check-t15h3-s92-run2.log, and now
  out/check-t15h4-s93-run1.log (the current baseline).
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a
  dark map per-texel; keep the fill uniform. The fill lifts every box median: after any global
  light change re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin**
  (and after any unifyRider change) - and re-check things/place after typing.
- The object sheets light the model neutrally: judge things by probe/gate numbers, SHAPE by sheets;
  judge COMPARE-sheet colours from full-res still crops.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO emissive.
- **Vertex colours multiply the material colour.** The edit tool is atomic; surgical multi-line
  source surgery = python heredoc.
- **The stance sign trap**: stance' = folded(boardYaw - bt). **fitLock in src/shots is OFFLINE-ONLY**.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.** Small bright dots do
  not survive a cascaded gaussian; COMP_FRAG add tinted warm.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can be wrong.
- **Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera.**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces
  camera; lean + tips toward -x; rider's LEFT is +x; board length axis body-local x; rider faces +z.
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **s03's rider pos is the module-level `const riderPos`**. **Dense pos/lean/boardOff tracks are
  linearly re-interpolated between new fitted keys.** NOTE: track() is a Hermite spline with
  tangents (NOT linear) - values BETWEEN keys are not simple lerps; probe the page for exact captured values.
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- The map lean keeps the 3D centre, not the screen centre: re-check place on S17 after any lean change.
- The original map is a tilted diorama: every front face is seen from ~25-30 deg above the face
  normal at the resting 68.8 deg camera; in our flat world each thing leans back 40-62 deg.
- **The wreath root scale knob is DEAD**: main.js scales only extras.wreath for the wreath, so S17's
  `wreath: 1.65` never scales the measured wreath. Do not "fix" the knob blindly; it needs its own task.
- **banner2027 in S16 is special**: per-key place z (bz slide) + scaleRoot shrink + clothY fy + posts scale s*srv.

## Known problems / blockers
- **External failing gates** (T15m chest/hands/neck, T15n extra/backdrop, T15f seen/snow, T15e
  trees): all fail at baseline; do not chase under other tasks.
- **T05c (pre-existing)**: colour mean ~11.9 - owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail thin.
- **T15g2 residuals (accepted)**: S10 339-347 board underside (T20); S10 353 rider ~half size (T20);
  S05 upright arms-out (T19); S12 393/399 torso floats left of the boots (T19/T20).
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma at 660-674.
- **T15h4 residuals (accepted)**: 526 clipped box sizeX 0.81 + centre 8% (solver clipped-branch
  fit); fy zigzag 537-550 chases small-box noise (cloth height wobbles mid pull-back); banner2026
  centres 12-38 px high (compressed course); the resting trail reads thicker than the original's
  thin line (S17 - trail shape = T15f family).
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it.
- S06 144/150 head gaze is pre-solve on purpose (things merge) - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller than the original's; shadow bands a touch strong;
  spray shape (grains vs cloud) = T15f.