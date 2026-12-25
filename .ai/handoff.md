# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15k is **PARTIAL** (session 81). The one-piece derivation is BUILT, WIRED and PURE: `unifyRider()` in
src/models/capybara.js (called in applyShot between two `bridgeLegs()` calls, before the ground trick)
plus the `body.userData.hem` marker. `stance` now passes with 0 of 517 crossed (was 9). BUT:
- `legs` still FAILS at **19 of 517** (limit 5), every miss on q2 = angle(bootMid->hem, boardUp) > 70 deg,
  at frames 195,196,357,365,366,367,368,369,426..435,484 (worst 88.6 @367). q0 <= 0.33 (limit 0.6) and
  q1 ~ 0 (limit 0.35) pass with margin everywhere.
- The crouch/fold frames are the cause: at 367 (S11) and 427 (S12) the ORIGINAL folds its torso over the
  board (deep crouch / bank) while the remake's jacket stands upright, because unify overwrites
  body.rotation.x (the crouch fold) and .z (lean) with the M->head axis. Look at /tmp/pair-367.jpg and
  /tmp/pair-427.jpg (original left, remake right; regenerate with `still f367 f427 --samples 4` + PIL).
- `face` 70/85 and `posture` 18/67: the head keys (headNod/Turn/Tilt) are STALE against the new body aim
  and the head reads high at the crouch frames. `skin` got worse for the same reason (samples hit
  background). `repeat` still leaks: 2.86 of 255 (limit 0.8) - a remaining order-dependence somewhere
  (body matrix tested pure across seek orders; test head/camera/materials next).
- Everything else at baseline or better: ground/side/slope/steady/boots/stance/black/things(12)/labels/
  glow/texts/player/own-work/errors PASS; place p50 1.6 p90 6.5 with 33 >10% (baseline 1.2/5.1/32),
  between 37 (was 36), size 88% unchanged, colour 12.1 worst 24.0 (baseline 12.0/24.3), horizon/trees/
  snow/skin/goggles fail as at baseline (external).

## What session 81 changed (do not revert)
- **src/models/capybara.js**: `body.userData.hem` = Object3D at (0, 0.195, 0) (+y up into the jacket);
  `centreLocal(group)` (the gate's middle(): vertex-bbox centre in the group's own frame, cached once in
  `rider.root.userData` as cHead/cBL/cBR plus `torso` = 0.58 - HIP_Y + cHead.y); `unifyRider(rider, camPos)`:
  M = middle of the two boot middles (the gate's points, so q1 is 0 by construction); the head's line of
  sight = camera ray through the middle of the head as the channels put it; P = its point nearest M;
  D = |M-P|; leg = clamp(D - torso, half, full) with the head at P, or when D < Lmin the head slid along
  the ray on the side it is on until |M-X| = Lmin, or legs straight with the head at P when D >= Lmax;
  then body +y along u = M->X, body +x along the boot line (perpendicular to u), hips one leg above M,
  head placed so its middle lands on X keeping its local rotation.
- **src/main.js**: import unifyRider; in applyShot: `rider.head.position.set(0, 0.58, 0)` reset (THE leak
  fix - without it the next call read the previous seek's derived head place), bridgeLegs, unifyRider when
  the rider is visible, bridgeLegs again; all BEFORE the ground trick (the trick scales about the camera
  and commutes with the derivation).
- .ai/decisions.md has the session-81 entry (task pick, M choice, no-head-compensation rationale, purity).

## Next step (session 82), in order
1. **Find the remaining repeat leak** (2.86): extend the purity probe beyond the body origin - hash
   head/board/boot/leg matrices, camera matrix, and a few material emissives/intensities across seek
   orders (solo vs after-other-frames vs samples 1 vs 4). Suspects: anything written per frame and not
   reset (legs group transforms are reset by bridgeLegs; check `film.lens` focus distance source,
   snowAir/trail, decor visibility, applyGlow).
2. **Fix the crouch/fold read so q2 drops**: the jacket must fold over the board where the original
   does. Cheapest candidate: give the head base y a crouch drop of its own (e.g. in the reset line
   `rider.head.position.set(0, 0.58 - CROUCH_DROP * cr * K, 0)`, K ~ 1-2) so M->head tilts down-forward
   at the crouch frames and u leans toward boardUp; re-sweep q2 after (recipe below). If a single frame
   or run still misses, the gate allows 5 misses total - getting 19 -> <=5 is enough to pass.
   Do NOT tilt the jacket axis off M->head with the head pinned: q1 has slack (q0*sin < 0.35) but the
   head would float off the collar.
3. **Re-run the head solve** once the pose read is final: `node scripts/solve-head.mjs` then
   `node scripts/type-head.mjs` (face 70/85 now because the body aim changed under the old keys).
4. Full `node tools/film.mjs check`; compare against out/check-t15k-s81-base.log (the session-start
   baseline, 11 fails). Done-when of T15k: legs, stance, face, steady, boots, ground, slope, side,
   posture pass and no other line worse; then look at `compare S04 S07 S10 S14 --zoom rider`
   (trousers join jacket to both boots).
5. If places need re-fitting: fit-t02.mjs and the other offline fitters do NOT mirror unifyRider -
   mirror the derivation there first or their predictions will be wrong.

## q2 sweep recipe (pure, ~2 min, one eval session)
Seek f = 0..516 at samples 1; per frame compute the gate's own reach(): hem world pos H; boot middles via
the gate's middle() (vertex-bbox centre, cache in a WeakMap); d = H - mid(boots); q0 = |d|/|middle(head)-H|;
q2 = acos(dot(d/|d|, board.matrixWorld column 1)) in degrees; flag q0 > 0.6 or q2 > 70. Session 81 result
with the current code: worst q0 0.33 @66, worst q2 88.6 @367, 19 over q2 (list in Current state).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`. Stills MUST be at `--samples 4`.
   `python3 scripts/things-gate.py [--all]` (2 s). /tmp/frame-list.txt = the 99 key frames outside S16/S17.
2. **The replica DISAGREES with the real gate on hex clustering**; use it ONLY for per-thing direction
   after re-rendering that thing's own frames; the FULL check is the authority for accept/reject.
3. Look at renders: crop boxes (orig vs remake) with PIL and open with read. FRAMES are 720x1280
   PORTRAIT; boxes [x1,y1,x2,y2]; stills are saved as shots/still/NNNN.jpg (4-digit). Pose/camera loops:
   compare/strip/still/object/eval; never two film.mjs in parallel.
4. `check` opens its player page at the END of the run (a fresh fetch of src/): never edit src/ while a
   check is running; .ai/ files are safe.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial labels
need an emissive drive. withLabel sizes the halo from geometry.boundingBox. NOTE withLabel SETS the
material colour to the `unlit` argument at every unlit frame - to change an unlit digit/label colour you
must change the withLabel unlit argument, not just the material in the factory.

## Measured numbers
- Session-start baseline out/check-t15k-s81-base.log (= session 80 run4): PASS contract/cuts/repeat/
  ground/side/slope/steady/stance/posture/boots/face/things(11)/black/labels/glow/texts/player/own
  work/errors; FAIL place(1.2/5.1, 32>10%)/between(36)/shape(15)/size(88%)/horizon(7)/legs(hem
  missing)/goggles(missing)/skin/trees/snow/colour(12.0, worst f49 24.3). 11 of 30.
- Current (out/check-t15k-s81-run2.log): same fails except legs now 19 misses; new: repeat 2.86, face
  70/85, posture 18/67, things 12, place 1.6/6.5 33>10%, between 37, skin worse (head displaced).
- By-shot colour session 80: S01 17.5 S02 22.5 S03 12.7 S04 15.2 S05 20.5 S06 11.4 S07 11.2 S08 11.8
  S09 10.9 S10 11.2 S11 9.5 S12 10.2 S13 14.7 S14 8.3 S15 9.8 S16 11.8 S17 10.6 (S02/S05 = T19).

## Rubric scores
Not reviewed (T15k is a rig task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The size gate** = sqrt(remake box area / original box area), in [0.75,1.33] on >=90% of the 370
  measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3 places >10%.
- **keys.json boxes are "the visible part only"**; `covered` boxes are not counted. MEASURE is geometry-based.
- **The things gate**: per thing k-means-ish colour groups of the middle 80% of the box over ALL key
  frames outside S16/S17; lack = original group with remake share < 0.5*original; extra = remake group
  with original share < 0.4*remake; tol 13; at most 12 total. check renders key frames at 4 samples.
- **The legs gate** (tools/film.mjs REACH, frames 0..516, samples 1): q0 = |hem-bootMid| / |headMid-hem|
  <= 0.6; q1 = q0*sin(angle(d, hem +y)) <= 0.35; q2 = angle(d, board +y) <= 70 deg; at most 5 misses;
  hem = body.userData.hem (missing = fail outright). stance = angle(bootR-bootL, body +x) <= 90, <= 5% of frames.
- **The shade fill** (src/shadefill.js): uniform emissive k = fillT/lum(fill colour); `userData.fillT`
  overrides FILL_T (0.035) per material, `userData.noCut` keeps the albedo. Mapped materials also get an
  albedo cut unless noCut.
- **The black gate**: Lab L < 12 on the downsample of every key frame; remake <= original + 4 in at most 8% of frames. **The skin gate**: four 8x8 samples around the face marker, Lab <= 12 each.
- **The labels gate**: letters() dark > max(15, 2*o.dark) or clear ratio < 0.5 fails.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; `still` only overwrites listed frames.

## Gotchas (carry forward every one that still applies)
- **NEW (session 81)**: anything applyShot DERIVES (head.position now) must be RESET at the top of every
  applyShot call or the next call feeds on the previous seek's derived state (repeat/place/posture all
  caught it). body.position/rotation and head.rotation are channels and reset themselves; head.position
  was not one.
- **NEW**: q2 (jacket axis vs board upright) is essentially angle(M->head, boardUp): the head's screen
  place pins it. It cannot be fixed by moving the hem marker (d = u*leg - u_hem*0.03 barely moves) nor by
  sliding the head along the ray (the ray is metres long, the chain window centimetres). It moves only
  when the head's PLACE relative to the boots moves - i.e. the crouch/fold read.
- **NEW**: the board's 180 deg re-signs preserve the board's world matrix ((psi+pi,-phi,-theta) ==
  (psi,phi,theta)), and the boots are children of the board, so the boot line - and the body aim
  aligned to it - is continuous in t: no previous-frame state needed, purity holds.
- **NEW**: the ground trick (scale about the camera) commutes with the derivation: rays map to themselves
  and every chain length by k. Keep unify BEFORE it.
- **NEW**: fit-t02.mjs / fit-t10d / fit-props do NOT mirror unifyRider; re-fitting places before mirroring
  predicts the wrong boxes.
- **NEW**: `check` fetches src/ again for its player page at the END of the run - never edit src/ mid-check.
- The per-material fill override (fillT/noCut) is surgical and safe for colour/black/snow; a GLOBAL
  sky/hemi raise was rejected. Do not switch to global light.
- The things replica's hex clustering disagrees with the real gate; only the FULL check accepts.
- Bauble albedos: darkening REGRESSED earlier; session 80 committed GREEN #3f6a3e / GOLD #8a5248 anyway
  (baseline things 11 confirms the committed set passes). Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits need
  `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e); the digit AREA caps the tan cluster.
- Frames are 720x1280 portrait; boxes [x1,y1,x2,y2]. Still files are shots/still/NNNN.jpg (4 digits).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- `legs`/`goggles`/`skin` fails were external markers until now: hem exists (session 81), goggles still
  missing (T15l), skin external (T15l/T15c).
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77.
- **applyShot runs ONCE PER LENS SAMPLE: reset every channel it reads or writes on every call.**
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; references:
  out/check-t15g-start.log, out/check-t15j-s79.log, out/check-t15j-s80-run4.log, out/check-t15k-s81-base.log.
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a dark
  map per-texel; keep the fill uniform. The fill lifts every box median: after any global light change
  re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** (and now
  also after any unifyRider change).
- **The object sheets light the model neutrally**: judge things by probe/gate numbers, SHAPE by sheets;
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
  re-interpolated between new fitted keys.**
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- `still` only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN; size/horizon
  gates sample ONLY keys.json key frames.
- reference/frames are named 000.jpg..674.jpg. **fit-t02.mjs plain mode refits board channels per key
  independently - breaks `steady`; use --recenter or --freepose.**
- **The compressed course (~13.5 m vs ~30 m): only keyed boxes are gated - accept map-scale spreads.**

## Known problems / blockers
- **T15k (this task)**: legs 19/517 misses (q2, crouch/fold frames), repeat 2.86 leak, face/posture/skin
  stale head keys. Recipe in Next step.
- **T05c (pre-existing)**: colour mean 12.1, worst 24.0 - owned by T19/T20/T21 EXCEPT S02 (S02 also
  reads: rider ~1.5x too big, head turn wrong, rider too dark, sun/long shadow missing).
- **T15l (external)**: `goggles` gate - add head.userData.goggles (the rim mesh), the lens/rim/eyes/nose/
  hood/boots shape list; its done-when includes skin, face and legs.
- **T15h/T15e/T15f (external)**: horizon/place/between/shape/size residuals, trees shares, snow grain and
  spray reads - all pre-existing fails at baseline.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks.
- **T15g2 residuals (accepted)**: posture misses at crouch/spin frames (will change with T15k's pose fix);
  S10 339-347 board underside (T20); S10 353 rider ~half size (T20); S05 upright arms-out (T19);
  S12 393/399 torso floats left of the boots (T19/T20).
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma at 660-674.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it.