# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 91: **T15h3 [~] PARTIAL** (closing-map banners). Built and ran `scripts/solve-t15h3.mjs`
(in-page analytic solver: for each map key and banner it solves the scaleRoot q about the base so
the projected cloth box width/height match keys.json; its projection model reproduces the tool's
MEASURE boxes exactly on the current state, verified on 534/537/546/550/554/560). Typed into
`src/shots/s16.js` + `src/shots/s17.js`: the banner clothParts scale tracks and clothY are REMOVED
(they only pinned the measured box at the corner studs - the session-88 gotcha), the map shrink is
now `mod.scaleRoot` about the base with the base ON THE SNOW (place y 0 for both banners in both
shots): S16 scaleRoot tracks 2026 `1@526-543 -> 0.765@546/550 -> 0.71@554`, 2027
`1.056@526, 0.9@531, 0.95@534, 0.75@537, 0.78@540, 0.64@543, 0.557@546, 0.585@550, 0.59@554`;
S17 constants `banner2026: 0.71, banner2027: 0.59` = the 554 join values so the 554->555 join (no
cut between S16 and S17) stays seamless. Posts (extras) still scale by s*srv = q (session-89
mechanism, unchanged). Probe (`scripts/banner-boxes.mjs` pattern, /tmp/banner-boxes2.json):
ALL 16 banner boxes now in x0.75-1.33 (was 1.33-1.60 at 554/560/594, 1.30-1.35 at 546/550),
centres within 76 px of the originals (5.9% at 537 - inside the place gate's 6% nine-of-ten band;
526-550 centres sit 16-76 px LOW, 554-594 12-28 px HIGH).
NOT DONE (the rest of the task): the full `check`, the `compare S16`/`compare S17` sheets (digits
readable at the resting camera is the done-when), a look at the 554/555 join, and the optional
z-slide polish. Commit 032f198.

## What session 91 changed (do not revert)
- `scripts/solve-t15h3.mjs` (new): the eval-payload solver above; FY constant (fy per banner) is
  1.0/1.0 now - fy was only ever tried to fix the box height, and the box aspect is q-INDEPENDENT
  (screen aspect = 1.81/(max(0.44*fy,0.42)*0.876) = 4.92 at fy 1 vs the original's 3.875 = shape
  ratio 1.27, comfortable), while fy > 1 only stretches the digit glyphs. Do not raise fy without
  re-checking the shape gate.
- `scripts/banner-boxes.mjs` (new): measures remake banner2026/2027 boxes at frames
  [526,531,534,537,540,543,546,550,554,560,594] with samples 1 via the tool's MEASURE; pair with
  a python ratio table (the one in this session's transcript or re-derive: ratio =
  sqrt(rem area / orig area), centres dx,dy).
- `src/shots/s16.js`: scale entries for the banners deleted; clothY deleted; scaleRoot tracks
  re-typed (above); place y 0 for both banners (bz z-slide kept unchanged).
- `src/shots/s17.js`: scale = { house: 1.9, wreath: 1.65 } only; clothY deleted; scaleRoot added;
  place y 0.

## Next step (session 92)
1. Run the full `node tools/film.mjs check` ONCE before judging (baseline = out/check-t15h2-s90-run2.log:
   FAIL chest, hands, neck, seen, extra, backdrop, trees, snow, colour; PASS contract, cuts, repeat,
   place p50 1.2/p90 2.9 (2 >10% = the S10 bells), between 6/313, shape 138/138, size 94%, horizon,
   ground, side, slope, steady, stance, posture, legs, goggles, boots, face, skin, things, black,
   labels, glow, texts, player, own work, errors). The banner centres now add ~8 places at 0.3-5.9%:
   watch that `place` keeps its nine-of-ten within 6% (537 at 5.94% is the tight one) and that
   `between` (midpoints 535/538/.../557) and `shape` do not regress. If 537's 5.9% or a between
   midpoint fails, do the z-slide polish (step 2) instead of loosening anything.
2. Optional polish, only if step 1 or the sheets show it: slide the banner z per key at 534-550
   (leverage sane at those cameras: ~-0.5 m z raises the centre ~40-70 px and shrinks the box ~5%,
   so re-solve q after sliding with solve-t15h3.mjs, which recovers z from the live track). At
   554/560 the z-leverage is DEAD (banner nearly under the camera, centre jumps 80+ px per 0.5 m
   non-monotonically) - do not slide there; accept the 12-28 px offsets.
3. Done-when: `compare S17` (and a look at `compare S16`) shows both resting banners at the
   original's size with readable digits (crop the banner boxes at full-res stills, e.g.
   `still f560 --samples 8` then crop [293,1058,386,1082]-class boxes with PIL); the 554->555 join
   shows no size pop (stills f554/f555); then tick T15h3 [x], rewrite this handoff, commit.
4. Residuals to accept or hand on: S16 534 centre dx -66 px (pre-existing solve residual, 5.2%,
   passes); the 2027 boxes read 0.82-0.94 (height short: the gold trim lines pin the cloth height
   at 0.42 world while the original's cloth is proportionally taller - fixing it means a banner.js
   geometry change that moves every world-shot banner, i.e. a new task); banner2026 centres
   12-38 px high (compressed 13.5 m course vs the original's ~30 m - same class as the accepted
   map residuals).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`. Stills MUST be at `--samples 4`.
   `python3 scripts/things-gate.py [--all]` (2 s). /tmp/frame-list.txt = the 99 key frames outside S16/S17.
2. Banner boxes: `node scripts/banner-boxes.mjs > /tmp/banner-boxes.js && node tools/film.mjs eval
   "$(cat /tmp/banner-boxes.js)" > /tmp/banner-boxes2.json` (samples 1, geometric boxes only).
3. **The replica DISAGREES with the real gate on hex clustering**. Use it ONLY for per-thing
   direction; the FULL check is the authority for accept/reject; bisect by full check.
4. Look at renders: crop boxes (orig vs remake) with PIL and open with read. FRAMES are 720x1280
   PORTRAIT; boxes [x1,y1,x2,y2]; stills saved as shots/still/NNNN.jpg (4-digit). reference/frames
   are 3-digit (NNN.jpg). compare --zoom rider sheets land in shots/compare/<shot>-rider-N.jpg.
5. `check` opens its player page at the END of the run (a fresh fetch of src/): never edit src/
   while a check is running; .ai/ files and scripts/ are safe.
6. Purity probes: snapshot scene state with COPIED values (live o.matrixWorld references alias and
   fake purity). Pixel probes: in-page same-task `canvas.toDataURL()` right after seek() works.
7. git stash / checkout one file for bisects is safe (remember to restore).
8. In-page solvers: seek per frame, recover the live transform chain from the page (position minus
   the lean correction, g.scale.y as q, clothParts scale as s*fy), project candidates with
   cam.matrixWorld inverse + projectionMatrix, bisect. solve-t15h3.mjs is the template.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can
bloom; (b) the surface behind the word is clearly darker than the glowing glyphs; (c)
MeshStandardMaterial labels need an emissive drive. withLabel sizes the halo from
geometry.boundingBox. NOTE withLabel SETS the material colour to the `unlit` argument at every
unlit frame - to change an unlit digit/label colour you must change the withLabel unlit argument,
not just the material in the factory.

## Measured numbers
- Session-91 banner probe after typing: 526 0.94 / 531 0.94 / 534 1.00 / 537 1.06 / 540 0.93 /
  543 1.01 / 546 0.98+0.94 / 550 1.04+0.98 / 554 1.10+0.91 / 560+594 0.91+0.82 (2026+2027);
  centre dy: -40,+56,+32,+76,+42,+30,+37,+37,+16,+18,-14,-27,-12,-17,-12,-17; dx <= 66 (534).
- Session-90 run2 check (baseline): place p50 1.2 p90 2.9, >10% = 2; between 6/313; size 94%;
  shape 138/138; colour mean 11.9 worst 24.1 (pre-existing fail).
- keys.json S12 "above" keys: 405/414/426/435/444; horizon PASS since session 90.

## Rubric scores
Not reviewed (T15h3 is a map-scale task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The size gate** = sqrt(remake box area / original box area), in [0.75,1.33] on >=90% of the
  370 measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3
  places >10%. **between** = at the midpoint frame of every key pair with >1 frame between, the
  remake centre must be within 9% of frame height (115 px) of the straight line between the two
  original centres, at most 9 of ~313 may miss (only CENTRES).
- **The shape gate** = width-to-height of each thing box beside the original's, wanted x0.69-1.45,
  at most 2 of ~133 may miss. Banner aspect at fy 1 = 4.92 screen vs original 3.875 = 1.27.
- **keys.json boxes are "the visible part only"**; `covered` boxes are not counted. MEASURE is
  geometry-based (sprites excluded, transparent<0.1 excluded, clipped boxes counted as drawn).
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

## Gotchas (carry forward every one that still applies)
- **Banner cloth scale below ~x0.95 via clothParts PINS the measured box at the stud span** (the
  studs keep their positions) and floats the studs outside the cloth: the map shrink MUST go through
  mod.scaleRoot (whole-banner scale about the base), never the clothParts scale track. T15h3 removed
  the last clothParts banner scales on the map; world shots (S01/S03/S15) still use s ~0.92-1.
- **The 554->555 join is seamless by typed equality**: S16 scaleRoot@554 (0.71/0.59), place y 0 and
  S17 constants (0.71/0.59), place y 0 must stay equal - check any banner edit against both files.
- **Banner box height is pinned by the gold trim lines** (spread +-0.203 world, positions do not
  scale with clothParts s): fy/cloth or q only; the original's cloth is proportionally taller
  (aspect 3.875 vs our 4.92 screen at fy 1) - a geometry fix in banner.js would move every
  world-shot banner (labels gate), so it is a separate task, not T15h3's.
- **z-sliding a map banner to move its centre**: leverage is sane at the S16 middle cameras
  (534-550, ~-0.5 m raises ~40-70 px) and DEAD at 554/560 (banner nearly under the resting camera,
  non-monotonic 80+ px jumps). py (place y) instead FLOATS the base off the snow (post gap) or
  buries it - py 0 is the honest choice; accept the residual centre offsets.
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
- Bauble albedos: darkening REGRESSED earlier; session 80 committed GREEN #3f6a3e / GOLD #8a5248 anyway.
  Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits
  need `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e); the digit AREA caps the
  tan cluster.
- Frames are 720x1280 portrait; boxes [x1,y1,x2,y2]. Still files are shots/still/NNNN.jpg (4
  digits); reference/frames are NNN.jpg (3 digits).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77.
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail;
  references: out/check-t15g-start.log, out/check-t15j-s80-run4.log, out/check-t15k-s84-base.log,
  out/check-t15l-s85-base.log, out/check-t15l-s85-run5.log, out/check-t15j-s86-base.log,
  out/check-t15h1-s86-run1.log, out/check-t15h1-s89-base.log, out/check-t15h1-s89-run1.log,
  out/check-t15h2-s90-base.log, out/check-t15h2-s90-run1.log, out/check-t15h2-s90-run2.log
  (the current baseline).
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
- **banner2027 in S16 is special**: per-key place z (bz slide) + scaleRoot shrink + posts scale s*srv.

## Known problems / blockers
- **External failing gates** (T15m chest/hands/neck, T15n extra/backdrop, T15f seen/snow, T15e
  trees): all fail at baseline; do not chase under other tasks.
- **T05c (pre-existing)**: colour mean ~11.9 - owned by T19/T20/T21 EXCEPT S02.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks; S12 trail thin.
- **T15g2 residuals (accepted)**: S10 339-347 board underside (T20); S10 353 rider ~half size (T20);
  S05 upright arms-out (T19); S12 393/399 torso floats left of the boots (T19/T20).
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma at 660-674.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it.
- S06 144/150 head gaze is pre-solve on purpose (things merge) - re-test things before touching those keys.
- S12 residual views: 393/399 horizon row smaller than the original's; shadow bands a touch strong;
  spray shape (grains vs cloud) = T15f.
- Banner height short (0.82-0.94 at S17) because the gold trim lines pin the cloth height: a
  banner.js geometry fix = new task (moves every world-shot banner).