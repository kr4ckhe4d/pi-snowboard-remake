# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T15k is **DONE** (session 84). All nine done-when gates PASS in out/check-t15k-s84-base.log
(legs 1/517 miss 357 accepted, stance 0/517, face 3/85 (f108 tilt + the two s06 keys), steady,
boots 259/259, ground 242/242, slope 0/80, side 2/46, posture 6/68) and the last two done-when
sheets were opened and looked right (trousers join the jacket to both boots in every frame).
The 10 fails are the pre-existing set: place (p50 1.3, p90 4.8, 32>10%), between 37, shape 15,
size 88%, horizon 7, goggles (head.userData.goggles MISSING), skin (ONE component: the carved T
#7b2d3f vs original #5a2429, 14 apart), trees, snow, colour 11.9/23.7. things PASS 12.
The next real task is **T15l** (face, goggles and boots).

## What session 84 changed (do not revert)
- Nothing in src/. Opened the two remaining done-when sheets (shots/compare/S10-rider-1.jpg,
  S14-rider-2.jpg), ticked T15k [x], ran a fresh full check (out/check-t15k-s84-base.log,
  gate-identical to s83-run2) to confirm the session-start state.

## Next step (session 85): T15l - face, goggles and boots
1. **goggles gate** (currently "head.userData.goggles is missing"): add `head.userData.goggles` -
   the rim MESH (a closed line around the lens) - in src/models/capybara.js. The gate (tools/film.mjs
   GOGGLES/gogglesSay) projects the rim's world bbox into the picture on the 14 key frames with
   `goggles` in keys.json and compares, in head-box widths: centre offset from the face T <= 0.12,
   width <= x1.2, height <= x1.3 of the original's, at most 3 misses. Shape spec in .ai/tasks.md:
   one large clear lens, thin closed rim (~0.02 of head width thick), 0.78 wide x 0.32 high, upper
   edge dips in the middle, lower edge two round lobes arching up over the nose; rim close to the
   face, behind the muzzle tip; from the side (f174-184) it must NOT hang in front of the face.
   NOTE session 83's rim is already "one thin pale tube on a closed centripetal curve hugging the
   face" - the gate may mostly need the userData export + size/shape tuning against keys.json
   goggles boxes (read them first: KEYS.keys[f].goggles is a box like the others).
2. **skin gate**: ONE component off - the carved T #7b2d3f vs #5a2429 (14 apart, too light). Darken
   the T (it is "engraved and darker than the muzzle", muzzle #8a473f pear-shaped bulge 0.42 of head
   width running into the cheeks; hood opening tight around the face, no brown ring with blue
   splinters).
3. **face + legs gates already PASS** (3/85, 1/517): do not regress. Any head reshape moves the
   silhouette => re-run the head solve + re-check things/place (session-83 gotcha).
4. **boots**: currently read "striped Christmas balls on black blocks" (visible on the S10/S14
   rider sheets). Reshape to: blue shoe, rounded toe, short shaft, two light-grey straps with silver
   buckles across the front, thick dark lugged sole; ~0.3 of board length heel-to-toe, 0.2 high;
   stand across the board, toes toward the side the chest faces. Boots sit on MEASURED boxes
   (size/boots gates) - keep the bounding envelope.
5. Done-when sheets: `object capybara` + `compare S05 S14 S15 --zoom rider` (goggles, eyes, nose,
   hood, boots same things as the original); reference/objects/capybara.jpg frames 125/471/507/40.
6. Eyes spec (task text): two thick dark dashes #4a3a40, 0.11 of head width long x 0.045 thick,
   0.22 left/right of the T and 0.17 above it, inner ends 15 deg lower (yours thin and level).
NOTE: T15j [~] is blocked ONLY by the external skin gate which T15l owns; do NOT redo T15j colour
work (its own colour work is done, session 80).

## q2 sweep recipe (pure, ~2 min, one eval session; /tmp/q2-sweep.js exists but may be gone - rewrite)
Seek f = 0..516 at samples 1; per frame compute the gate's own reach(): hem world pos H; boot middles
via the gate's middle() (vertex-bbox centre in the object's own frame, cached in a WeakMap); d = H -
mid(boots); q0 = |d|/|middle(head)-H|; q2 = acos(dot(d/|d|, board.matrixWorld column 1)) in degrees;
flag q0 > 0.6 or q1 > 0.35 or q2 > 70 (LIMIT.legs/legsBeside/legsDown; the gate's REACH text lives in
tools/film.mjs const REACH - copy middle() verbatim). Session 83 result: 1 miss (357 q2 82.3).

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`. Stills MUST be at `--samples 4`.
   `python3 scripts/things-gate.py [--all]` (2 s). /tmp/frame-list.txt = the 99 key frames outside S16/S17.
2. **The replica DISAGREES with the real gate on hex clustering**. Use it ONLY for per-thing direction;
   the FULL check is the authority for accept/reject; bisect by full check (revert one shot's keys).
3. Look at renders: crop boxes (orig vs remake) with PIL and open with read. FRAMES are 720x1280
   PORTRAIT; boxes [x1,y1,x2,y2]; stills are saved as shots/still/NNNN.jpg (4-digit). compare --zoom
   rider sheets land in shots/compare/<shot>-rider-N.jpg. Pose/camera loops: compare/strip/still/
   object/eval; never two film.mjs in parallel.
4. `check` opens its player page at the END of the run (a fresh fetch of src/): never edit src/ while a
   check is running; .ai/ files and scripts/ are safe. A check run takes ~3 min (background + poll).
5. Purity probes: snapshot scene state with COPIED values (live o.matrixWorld references alias and fake
   purity). Pixel probes: in-page same-task `canvas.toDataURL()` right after seek() works.
6. git stash / checkout one file for bisects is safe (remember to restore).

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial
labels need an emissive drive. withLabel sizes the halo from geometry.boundingBox. NOTE withLabel SETS
the material colour to the `unlit` argument at every unlit frame - to change an unlit digit/label colour
you must change the withLabel unlit argument, not just the material in the factory.

## Measured numbers
- Session-start baseline out/check-t15k-s84-base.log (= s83-run2, gate-identical): 10 fails - place
  p50 1.3 p90 4.8 32>10%, between 37, shape 15, size 88%, horizon 7, goggles (missing userData),
  skin ONE component (T 14 apart), trees, snow, colour 11.9 worst 23.7.
  PASS: contract/cuts/repeat 0.00/ground/side/slope/steady/stance/posture 6/68/legs 1/517/boots/
  things(12)/black/face 3/85/labels/glow/texts/player/own-work/errors.
- By-shot colour (s83 run2): S01 17.5 S02 22.2 S03 12.9 S04 15.1 S05 21.9 S06 11.3 S07 11.1 S08 11.9
  S09 10.9 S10 11.3 S11 9.4 S12 10.2 S13 14.8 S14 8.3 S15 9.9 S16 11.8 S17 10.6 (S02/S05 = T19).

## Rubric scores
Not reviewed (T15k is a rig task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The size gate** = sqrt(remake box area / original box area), in [0.75,1.33] on >=90% of the 370
  measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3 places >10%.
- **keys.json boxes are "the visible part only"**; `covered` boxes are not counted. MEASURE is geometry-based.
- **The things gate**: per thing k-means-ish colour groups of the middle 80% of the box over ALL key
  frames outside S16/S17 (400 px/frame downsampled to 20x20 Lab, clusters >=12% membership, tol 13;
  lack = original group with remake share < 0.5*original; extra = remake group with original share <
  0.4*remake); at most 12 total. check renders key frames at 4 samples.
- **The legs gate** (tools/film.mjs REACH, frames 0..516, samples 1): q0 <= 0.6; q1 <= 0.35; q2 <= 70
  deg; at most 5 misses; hem = body.userData.hem. stance = angle(bootR-bootL, body +x) <= 90, <= 5%.
- **The face gate**: T within 0.2 of the head box, tilt within 20 deg, front >= -0.25 (side frames -0.8);
  at most 12 of 85 fail.
- **The goggles gate**: rim = head.userData.goggles; projected bbox centre from the face T <= 0.12 head
  widths, width <= x1.2, height <= x1.3 of the original's, at most 3 of the 14 `goggles` key frames miss.
- **The shade fill** (src/shadefill.js): uniform emissive k = fillT/lum(fill colour); `userData.fillT`
  overrides FILL_T (0.035) per material, `userData.noCut` keeps the albedo. Mapped materials also get an
  albedo cut unless noCut.
- **The black gate**: Lab L < 12 on the downsample of every key frame; remake <= original + 4 in at most 8% of frames. **The skin gate**: four 8x8 samples around the face marker, Lab <= 12 each.
- **The labels gate**: letters() dark > max(15, 2*o.dark) or clear ratio < 0.5 fails.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; `still` only overwrites listed frames;
  check saves stills only for some key frames (render the rest yourself at --samples 4).

## Gotchas (carry forward every one that still applies)
- Head keys change the rider SILHOUETTE against every measured box it passes: the solved face mass
  became an extra colour cluster inside the bauble's middle-80% window at S06 135-150 (things 12 -> 13).
  After ANY head reshape/solve/typing, watch things and place, not just face/legs.
- The offline things replica cannot reproduce the gate's clustering; bisect by full check.
- applyShot must reset EVERY Euler component of any transform unifyRider derives (body.quaternion syncs
  back into body.rotation; y leaked and fed the derivation on itself). Audit any new derivation the same
  way: what does the next call read that this call wrote?
- Post-unify, lean/crouch-fold are head-ray knobs only - the jacket axis comes from M->head, so retuning
  lean moves the head's screen place, not the body box. The offline fitters (fit-t02/fit-t10d/fit-props)
  do NOT mirror unifyRider; mirror it there before trusting their predictions.
- The slide branch's side is a q2 criterion (sign of d.boardUp), not the spec's "side the head is on";
  the gate is the contract. 357 is an accepted q2 miss (the original leans the head opposite the board
  roll there) - limit 5, currently 1.
- Probe matrices by VALUE (copy elements); live references alias and fake purity. Pixel diffs:
  same-task canvas.toDataURL() after seek() is valid.
- Anything applyShot DERIVES (head.position, body.rotation.y) must be RESET at the top of every call.
- q2 is essentially angle(M->head, boardUp): the head's screen place pins it; the hem marker and ray
  slides barely move d.
- The board's 180 deg re-signs preserve the board's world matrix; the boots are children of the board,
  so the boot line - and the body aim aligned to it - is continuous in t: purity holds.
- The ground trick (scale about the camera) commutes with the derivation. Keep unify BEFORE it.
- `check` fetches src/ again for its player page at the END of the run - never edit src/ mid-check.
- The per-material fill override (fillT/noCut) is surgical and safe for colour/black/snow; a GLOBAL
  sky/hemi raise was rejected. Do not switch to global light.
- Bauble albedos: darkening REGRESSED earlier; session 80 committed GREEN #3f6a3e / GOLD #8a5248 anyway.
  Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits need
  `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e); the digit AREA caps the tan cluster.
- Frames are 720x1280 portrait; boxes [x1,y1,x2,y2]. Still files are shots/still/NNNN.jpg (4 digits).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77.
- **applyShot runs ONCE PER LENS SAMPLE: reset every channel it reads or writes on every call.**
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; references:
  out/check-t15g-start.log, out/check-t15j-s80-run4.log, out/check-t15k-s82-base.log,
  out/check-t15k-s83-base.log, out/check-t15k-s84-base.log.
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a dark
  map per-texel; keep the fill uniform. The fill lifts every box median: after any global light change
  re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin**
  (and after any unifyRider change) - and re-check things/place after typing.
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
- **T15l (next real task)**: goggles (userData missing + rim shape), skin (T too light, one component),
  eyes/nose/hood/boots shapes. Its done-when also includes face and legs which PASS now - keep them.
- **T15j [~]**: blocked ONLY by the external skin gate (owned by T15l); its colour work is done.
- **T05c (pre-existing)**: colour mean 11.9, worst 23.7 - owned by T19/T20/T21 EXCEPT S02 (S02 also
  reads: rider ~1.5x too big, head turn wrong, rider too dark, sun/long shadow missing).
- **T15h/T15e/T15f (external)**: horizon/place/between/shape/size residuals, trees shares, snow grain
  and spray reads - all pre-existing fails at baseline.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks.
- **T15g2 residuals (accepted)**: S10 339-347 board underside (T20); S10 353 rider ~half size (T20);
  S05 upright arms-out (T19); S12 393/399 torso floats left of the boots (T19/T20).
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma at 660-674.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it.
- S06 144/150 head gaze is pre-solve on purpose (things merge) - if a future session retunes S06 pose
  or the bauble track, re-test things before touching those keys.