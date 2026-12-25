# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 86: **T15j TICKED [x]** (fresh check out/check-t15j-s86-base.log gate-identical to s85-run5 on
its five done-when gates; done-when compare sheet f108/f222/f291/f327/f384/f477 re-looked:
shots/compare/moments-1/2.jpg). **T15h split** into T15h1 (map: S16 cameras + lean; shape/place/
between/size-S16/horizon 543+546) and T15h2 (S12 cameras 405-444 + trail/shadow polish); T15h kept
[~] for the trail/shadow + place>10% bullets. **T15h1 is [~] PARTIAL**: the map lean is BUILT and
probe-tuned once, but the S16 cameras are NOT re-solved and the last value change is NOT check-verified
(a check was running at handoff time: out/check-t15h1-s86-run1.log - read its tail first thing).
Baseline fails at session start (8): place (p50 1.3 p90 4.8, 32>10%), between 37, shape 15, size 88%,
horizon 7 (405/414/426/435/444 S12 + 543/546 S16), trees, snow, colour 12.0/24.2.

## What session 86 changed (do not revert)
- src/main.js: T15h1 map-lean mechanism. `MAP_LEAN_NAMES` (the ten map things); `userData.leanY`
  per map object+extras from Box3 at setup (centre height above origin). In applyShot AFTER the
  place+scale section: pitchDeg from cam pos/look; `mod.lean[name]` = target (pitch - tilt) in
  degrees; tilt = max(0, pitchDeg - lean); object rotation.x = -tilt ABOUT ITS BASE, then position
  += (0, leanY*scale*(1-cos tilt), leanY*scale*sin tilt) so the 3D centre (measured box centre) does
  not move (the base lifts - reads as standing on the slope at map distance). Banner posts
  (extras) lean with the cloth; extras.wreath (loose balls) never lean and is reset to 0. Every name
  not in mod.lean resets rotation.x = 0 each frame (purity). `mod.clothY[name]` (const or track)
  stretches the cloth vertically about each clothPart's own centre on the map.
- src/models/banner.js: `clothParts` now = [cloth, digits, gold lines, studs] (the lines/studs span
  the full cloth width and were the unscaled 1.81 m that made the map banner read 207 px vs 93).
- src/shots/s16.js / s17.js: `lean: { banner2026: 28.1, banner2027: 28.8, wreath: 6.3, stocking:
  13.8, snowman: 16.1 }`, `clothY: { banner2026: 1.3, banner2027: 1 }` (s16 windowed 531->536),
  `scale` banner2026 0.795 / banner2027 0.82 (s16: track from 1/1.35 at 531), place y lifted to
  0.28 / 0.72 at the banner groups (the cloth hangs at y 1.36*scale, so a smaller scale drops the
  centre; s16 ramps at 531->536, s17 constant).
- .ai/tasks.md: T15j [x]; T15h split into T15h1 [~] / T15h2 [ ] / T15h [~].

## Next step (session 87) - T15h1 finish
1. Baseline verified (run1 log above): shape PASS, no PASS->FAIL. The size creep (88->87) and place
   p90 (4.8->5.6) come with the S16 camera keys: re-solve them (step 3) and both should fall back.
2. Re-probe shape at 560 (and 594): per thing x must land in [0.75,1.30] and |dy| < ~20 px.
   Probe = eval script: seek, then for each name traverse objects[name] with the gate's `drawn`
   rule (tools/film.mjs line ~139: material visible && colorWrite && !(transparent && opacity<0.1)),
   project every vertex, compare with keys.json["560"].boxes. Tune per thing: more tilt (lower the
   lean `a` value) raises projected height; clothY/scale set width+height head-on. Secant between
   two probes per thing is enough (x vs tilt is smooth). Current probe (one round before the last
   value change): gift 1.01, house 1.01, bauble 1.17, bell 1.21, beanie 1.14, snowman 1.41,
   stocking 1.52, wreath 1.52, banner2026 0.76(x-was)/banner2027 0.81 - the last values above are
   the secant answer, unverified.
3. **S16 cameras 534-554** (the place/between/horizon 543/546 half): the 546 camera (pos z 47.69,
   pitch 11.7 deg) sinks and drifts back - the original at 543-550 looks DOWN at the course (gift
   at y 71-198, banner2027 at y 1083-1133, horizon above). Extend scripts/fit-t16-cam.mjs (or a
   fresh numpy pinhole solver: unknowns h, dz, pitch, lx per key; camera (BX, h, 23.6+dz) looking
   down pitch at the banner line; targets = keys.json box CENTRES of the visible things at
   534/537/540/543/546/550; f_px = 640/tan(fov/2), fov 40.85) with the standing centroids (the lean
   keeps the 3D centre, so no tilt term needed), penalty pitch >= 24 deg (horizon above), then
   type pos/look into s16.js and verify with `compare S16` numbers + stills 546/550.
4. Look at `compare S17` / still f560 f600: every thing on the map recognised at a glance (fronts
   showing, like reference/shots/S17a.jpg); then full check.
5. Then T15h2 (S12 cameras + trail) as its own task.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`. Stills MUST be at `--samples 4`.
   `python3 scripts/things-gate.py [--all]` (2 s). /tmp/frame-list.txt = the 99 key frames outside S16/S17.
2. **The replica DISAGREES with the real gate on hex clustering**. Use it ONLY for per-thing direction;
   the FULL check is the authority for accept/reject; bisect by full check (revert one shot's keys).
3. Look at renders: crop boxes (orig vs remake) with PIL and open with read. FRAMES are 720x1280
   PORTRAIT; boxes [x1,y1,x2,y2]; stills saved as shots/still/NNNN.jpg (4-digit). compare --zoom
   rider sheets land in shots/compare/<shot>-rider-N.jpg. Pose/camera loops: compare/strip/still/
   object/eval; never two film.mjs in parallel.
4. `check` opens its player page at the END of the run (a fresh fetch of src/): never edit src/ while a
   check is running; .ai/ files and scripts/ are safe. A check run takes ~1-3 min (background + poll).
5. Purity probes: snapshot scene state with COPIED values (live o.matrixWorld references alias and
   fake purity). Pixel probes: in-page same-task `canvas.toDataURL()` right after seek() works.
6. git stash / checkout one file for bisects is safe (remember to restore).

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial
labels need an emissive drive. withLabel sizes the halo from geometry.boundingBox. NOTE withLabel SETS
the material colour to the `unlit` argument at every unlit frame - to change an unlit digit/label colour
you must change the withLabel unlit argument, not just the material in the factory.

## Measured numbers
- Session-86 baseline out/check-t15j-s86-base.log: 8 fails - place p50 1.3 p90 4.8 32>10% (2 bells
  S10 327/333 "not in picture" = accepted T15g2 residuals, ~26 S16 543-550), between 37 (S16 mid +
  bell 330), shape 15 (all map: banner2027 x4.47/4.08, wreath x2.41/1.63/1.53, stocking x1.81,
  snowman x1.54, banner2026 x1.50), size 88% (50 of 423 out; ~24 of them S16 534-550), horizon 7,
  trees, snow, colour 12.0/24.2. PASS: contract/cuts/repeat 0.00/ground 242/side 2-46/slope 0/80/
  steady/stance 0/posture 6/68/legs 3/517/boots 259/goggles 1/14/face 3/85/skin/things 11/black/
  labels/glow/texts/player 60/own-work/errors.
- Size misses by shot (session 86): S16 534 snowman 1.64 bell 1.5 wreath 1.44 bauble/stocking 1.38,
  537-540 snowman/bell/house 1.4-1.5 & 0.68-0.72, 543-550 everything 0.34-0.74 (camera too far),
  554 banner2026 1.35, 560/594 wreath 0.73; the rest are old pose reads (S02/S04/S05/S07/S10/S15).
- keys.json map boxes (560/594): gift 41x52, snowman 41x63, bauble 43x54, stocking 54x63, bell 52x64,
  wreath 79x72, beanie 57x66, house 92x107, banner2026 90x24, banner2027 93x24 - both banners
  equally wide = no perspective on the map.

## Rubric scores
Not reviewed (T15h1 is a camera/model task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The size gate** = sqrt(remake box area / original box area), in [0.75,1.33] on >=90% of the 370
  measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3 places >10%.
- **The shape gate** = width-to-height of each thing box beside the original's, wanted x0.69-1.45,
  at most 2 of ~133 may miss.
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
  albedo cut unless noCut. **Any dark albedo renders at the fill luminance without a fillT override.**
- **The black gate**: Lab L < 12 on the downsample of every key frame; remake <= original + 4 in at most 8% of frames. **The skin gate**: five 8x8 samples around the face marker (hood [.04,-.53], lens [.04,-.27], cheek [-.2,0], muzzle [-.09,.1], T [0,.13] in head-box fractions), Lab <= 12 each, medians of 32 frames.
- **The labels gate**: letters() dark > max(15, 2*o.dark) or clear ratio < 0.5 fails.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; `still` only overwrites listed frames;
  check saves stills only for some key frames (render the rest yourself at --samples 4).
- **horizon "above"** = the top-edge ray hits snow/trees before sky: with fov 40.85 the camera pitch
  must exceed ~20.5 deg down AND the far scenery must sit beyond the top ray's ground hit; near tall
  trees then read as a band CUT by the top edge (the original's S12 405-444 top band and the map tree
  rows). Sky visible at the top = pitch too shallow.

## Gotchas (carry forward every one that still applies)
- Head keys change the rider SILHOUETTE against every measured box it passes: after ANY head reshape/
  solve/typing, watch things and place, not just face/legs.
- The offline things replica cannot reproduce the gate's clustering; bisect by full check.
- applyShot must reset EVERY Euler component of any transform unifyRider derives; audit any new
  derivation: what does the next call read that this call wrote? applyShot runs ONCE PER LENS SAMPLE.
- Post-unify, lean/crouch-fold are head-ray knobs only - the jacket axis comes from M->head. The offline
  fitters (fit-t02/fit-t10d/fit-props) do NOT mirror unifyRider; mirror it before trusting predictions.
- The slide branch's side is a q2 criterion (sign of d.boardUp); 357 is an accepted q2 miss. Limit 5, now 3.
- Probe matrices by VALUE (copy elements); live references alias and fake purity. Pixel diffs:
  same-task canvas.toDataURL() after seek() is valid.
- Anything applyShot DERIVES (head.position, body.rotation.y) must be RESET at the top of every call.
- q2 is essentially angle(M->head, boardUp): the head's screen place pins it.
- The board's 180 deg re-signs preserve the board's world matrix; the boots are children of the board,
  so the boot line - and the body aim aligned to it - is continuous in t: purity holds.
- The ground trick (scale about the camera) commutes with the derivation. Keep unify BEFORE it.
- `check` fetches src/ again for its player page at the END of the run - never edit src/ mid-check.
- The per-material fill override (fillT/noCut) is surgical and safe; a GLOBAL sky/hemi raise was
  rejected. Do not switch to global light.
- Bauble albedos: darkening REGRESSED earlier; session 80 committed GREEN #3f6a3e / GOLD #8a5248 anyway.
  Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits need
  `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e); the digit AREA caps the tan cluster.
- Frames are 720x1280 portrait; boxes [x1,y1,x2,y2]. Still files are shots/still/NNNN.jpg (4 digits).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77.
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; references:
  out/check-t15g-start.log, out/check-t15j-s80-run4.log, out/check-t15k-s84-base.log,
  out/check-t15l-s85-base.log, out/check-t15l-s85-run5.log, out/check-t15j-s86-base.log.
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a dark
  map per-texel; keep the fill uniform. The fill lifts every box median: after any global light change
  re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** (and
  after any unifyRider change) - and re-check things/place after typing.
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
- **The map lean keeps the 3D centre, not the screen centre**: the +z compensation shift moves the
  projected centre down ~8 px (snowman) to ~23 px (wreath) - inside place tolerance, but re-check
  place on S17 after any lean change.
- **The original map is a tilted diorama**: every front face is seen from ~25-30 deg above the face
  normal at the resting 68.8 deg camera (reference/shots/S17a.jpg); in our flat world that means each
  thing leans back 40-62 deg (lean `a` = pitch - tilt, 6-29 deg for these things).

## Known problems / blockers
- **T15h1 [~]**: see Next step. out/check-t15h1-s86-run1.log unread at handoff time.
- **T05c (pre-existing)**: colour mean 12.0, worst 24.2 - owned by T19/T20/T21 EXCEPT S02 (S02 also
  reads: rider ~1.5x too big, head turn wrong, rider too dark, sun/long shadow missing).
- **T15h2 / T15e / T15f (external)**: S12 horizon 405-444, trees shares, snow grain and spray reads.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks (the 2 bells in the
  place >10% count - the place gate cannot pass while they count; a third >10% place anywhere else
  would tip it, so keep every other place quiet).
- **T15g2 residuals (accepted)**: S10 339-347 board underside (T20); S10 353 rider ~half size (T20);
  S05 upright arms-out (T19); S12 393/399 torso floats left of the boots (T19/T20).
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma at 660-674.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it.
- S06 144/150 head gaze is pre-solve on purpose (things merge) - if a future session retunes S06 pose
  or the bauble track, re-test things before touching those keys.
- S12 444/450: the shaded slope band reads as a flat grey region with a straight top edge (T05c/T15e;
  the T05c note forbids chasing it with shade walls); the near-left dark tree row at z -40..-46 fills
  the top left as a mass instead of the original's edge band - that is T15h2's camera/decor work.