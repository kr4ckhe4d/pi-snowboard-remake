# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 88: **T15h1 [~]** - the S16 solve is TYPED into src/shots/s16.js (cameras 534-550, banner2027
per-key place z + scaleRoot shrink, corrected snowman ramp) and the main.js `scaleRoot` mechanism is
BUILT and page-smoke-tested. The verification solver re-run (out/fit-t16h1-s88-run1.txt) CONFIRMS the
typed state: f534 reproduces run3's boxes exactly (bz 0, bs 1, camera unchanged); every size is in
band at every key (snowman 1.34->1.19 at 537, 1.31->1.28 at 546, 1.42->1.26 at 550; all others
unchanged from run3, in band). REMAINING: the visual/gate verification (compare S16 + stills + full
check) and the compare S17 done-when sheet. Baseline for regression checks: out/check-t15h1-s86-run1.log
(gate-identical at session-87 start): fails = place p50 1.4 p90 5.6 + 32>10%; between 37; size 87%;
horizon 7 (405/414/426/435/444 S12 + 543/546 S16); trees; snow; colour 12.0/24.2. PASS lines:
contract/cuts/repeat/shape/ground/side/slope/steady/stance/posture/legs/boots/goggles/face/skin/
things/black/labels/glow/texts/player/own-work/errors.
WARNING - external commit 44499de landed MID-session-88: tools/film.mjs gained new gates (`chest`,
`hands`, `neck`, `seen`, sky/snow colour reads) and .ai/tasks.md gained T15m/T15n (rider chest/arms,
external). The session-86 baseline log PREDATES them - the new gates have no baseline and will fail
(owned by T15m/T15n, NOT by T15h1: this session touched no rider code). Session 89 must FIRST run a
fresh full check to record the new-gate baseline, then apply "no line that passed may fail" to the
OLD gates only; the new gates must not get worse either (they are pose-model work, untouched here).

## What session 88 changed (do not revert)
- src/main.js: `mod.scaleRoot` in the banner/wreath scale branch - `g.scale.setScalar(sr ? sr(tf0) : 1)`
  on the banner/wreath ROOT every frame (reset like all channels). WHY: the clothParts scale scales
  each part about its OWN origin, so the 8 corner studs (children at x +-0.62/+-0.85, y 1.19/1.53)
  stay at their places while the cloth shrinks - below ~x0.95 scale the measured box (studs ARE
  clothParts, the gate's MEASURE walks all children via matrixWorld) is pinned by the stud span
  (probe: page-faithful model gave boxes 1/bs wider, studs floating outside the cloth). scaleRoot
  scales the WHOLE banner about its base = exactly the solver's model (vertices*q, lean lever
  ly*q). Only s16.js defines it; every other shot gets root scale 1 = the previous never-set
  default, so S03/S15/S17/S02 are untouched; the 554/555 join verified identical on the page
  (root 1, cloth 0.82, camera at rest). The wreath root stays scale 1 (the dead knob - do not use).
- src/shots/s16.js typed (all from out/s16-cams.json run3 `best` = [cx,h,dz,pitch,lx,bz,bs];
  pos = [cx,h,23.6+dz], look = [cx+lx, h-dz*tan(pitch deg), 23.6]):
  - cam.pos/look: keys 534 [-0.03,6.23,30.57]/[-0.03,1.199,23.6]; 537 [-0.18,8.289,28.675]/
    [-0.18,3.243,23.6]; 540 [-0.15,11.5,29.44]/[-0.15,4.092,23.6]; 543 [-0.15,13.91,29.35]/
    [-0.15,5.704,23.6]; 546 [-0.09,14.45,30.92]/[-0.09,5.244,23.6]; 550 [-0.15,18.26,30.04]/
    [-0.1,7.958,23.6]. Pitches 35.8-58.0 (all >= 22 -> horizon "above" holds). 526/531 and 554
    (S17 resting camera) untouched.
  - place.banner2027: [[526,y0,z23.6],[531,y0,23.6],[534,[-0.29,0.4666,26.12]],[537,[-0.29,0.72,24.7]],
    [540,[-0.29,0.72,25.28]],[543,[-0.29,0.72,24.97]],[546,[-0.29,0.72,25.38]],[550,[-0.29,0.72,24.82]],
    [554,[-0.29,0.72,23.6]]]. The y 0.4666 at 534 is the OLD spline's captured value - the solve
    assumed it; typing 0.72 there would lift the box ~80 px and break place. The old 536 key is
    REMOVED (z must never dip between 534 and 537). The z slide (23.6 -> 26.12 -> ... -> 24.82 ->
    23.6) is the solve's bz: LOOK at compare S16 for a visible lurch; accepted at map distance
    unless the sheet says otherwise (handoff session 87).
  - scaleRoot.banner2027: track([[531,1],[534,0.75],[537,0.69],[540,0.71],[543,0.61],[546,0.56],
    [550,0.56],[554,1]]) = the solve's bs per key. scale.banner2027 (clothParts) STAYS
    [[531,1.35],[536,0.82]] - the solve's captured capS; total banner scale = cloth * root.
  - scale.snowman corrected ramp: [[534,0.67],[537,0.68],[540,0.77],[543,0.82],[546,0.84],
    [550,0.835],[554,1]] (session 87's handoff "fix" was BACKWARDS - it raised the scale at 550
    but x1.42 = remake TOO BIG; ratios are remake/original, so shrink: new = old * target/achieved,
    target ~1.27). The solver's captured snowman scale includes BASE_SCALE 1.3 (main.js line ~212);
    corrections apply to the ramp value (BASE_SCALE cancels in the ratio).
  - house/gift/bauble/bell ramps and banner2026 tracks: unchanged (run3 sizes in band).
- out/fit-t16h1-s88-run1.txt: the verification re-run. f534 cost 91.33 EXACT reproduction
  (bz 0 bs 1); 537 cost 106->49.25, 540 30.22, 543 27.84, 546 53.9->48.37, 550 51.9->36.9.
  Full box tables there.
- .ai/decisions.md: session-88 entry (scaleRoot rationale, snowman direction fix, y 0.4666,
  the optional improvement round).

## Next step (session 89) - T15h1 finish, in order
1. OPTIONAL improvement round (skip if unsure - the typed state is in band everywhere): the s88
   re-run offers a better 537 camera (h 8.789, dz 5.935, pitch 45.026, look y 2.85; banner root
   0.69*1.05 = 0.7245, world z ~24.2), 546 (h 14.23, dz 7.05, root 0.532, z ~25.17) and 550
   (cx -0.07, root 0.5264). WARNING: out/s16-cams.json NOW HOLDS THE s88 RELATIVE solve (bz/bs
   relative to the typed state - the script's printed "scale" line is misleading, it assumes
   capS 0.82 and ignores the typed root scale). Converting relative->absolute keys is fiddly;
   the typed state already passes every size by arithmetic. If you do it, convert carefully, then
   re-run fit-t16h1.mjs ONCE to verify - one round only, then STOP.
2. Verify: run the FULL check FIRST (~1-3 min, background + poll; never edit src/ mid-check) to get
   the NEW-gate baseline (see the WARNING above - chest/hands/neck/seen/sky-snow will fail, owned by
   T15m/T15n). Then `node tools/film.mjs compare S16` (per-frame place/size/horizon), stills
   `still f534 f543 f546 f550 --samples 4` - LOOK at the sheets (banner studs must sit at the cloth
   corners, no floating studs; the banner z-slide must not lurch; the course must read steeply from
   above at 543-550). Baseline out/check-t15h1-s86-run1.log (old gates): expect place/between/horizon(S16 543/546)/size(S16 part)
   to PASS or improve; size must land >= 90% (was 87%); remaining fails = trees, snow, colour,
   S12 horizon 405-444 (T15h2), the 2 bells S10 (accepted, T15i). Watch: beanie 534 d=88px (6.9%,
   the original's beanie is clipped at the right edge - accepted, but it is the worst non-bell
   place; a THIRD >10% place anywhere would tip the place gate) and the banner2027 boxes at the
   between frames 533/536/552 (the new scaleRoot/z-slide interpolation is unsolved there - if a
   between miss appears at 533/536, add a scaleRoot/place key at that frame; if at 552, the z
   slide-back 24.82->23.6 is the suspect).
3. Done-when sheet: `compare S17` + stills f560 f600 - every thing on the map recognised at a
   glance (fronts showing, like reference/shots/S17a.jpg); the S17 banner2027 box unchanged from
   baseline (scaleRoot is 1 there). Then tick T15h1 [x].
4. T15h2 (S12 cameras 405-444 + trail/shadow) is the next task, as its own session.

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
   check is running; .ai/ files and scripts/ are safe.
5. Purity probes: snapshot scene state with COPIED values (live o.matrixWorld references alias and
   fake purity). Pixel probes: in-page same-task `canvas.toDataURL()` right after seek() works.
6. git stash / checkout one file for bisects is safe (remember to restore).
7. The fit-t16h1.mjs payload is the template for any in-page hypothesis probe: seek once, capture
   per-object standing state (base = position - lean compensation, phi = -rotation.x, ly =
   leanY*scale.y), then re-pose/project per hypothesis WITHOUT re-seeking (objects do not depend on
   the camera except through lean, a pure function of pitchDeg). Restore the typed state at the end.
   NOTE: the capture bakes in g.scale.x (root scale) AND each part's own scale via o.matrix - so a
   typed scaleRoot IS included in the capture; a re-run solves bs ~ 1 on top of it (self-correcting).

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial
labels need an emissive drive. withLabel sizes the halo from geometry.boundingBox. NOTE withLabel SETS
the material colour to the `unlit` argument at every unlit frame - to change an unlit digit/label colour
you must change the withLabel unlit argument, not just the material in the factory.

## Measured numbers
- Session-88 re-run (out/fit-t16h1-s88-run1.txt, boxes UNDER the typed state where bz/bs ~ typed):
  534 cost 91.33 (exact reproduction: bz 0 bs 1, banner d 67 x0.91, beanie d 88 x1.16); 537 cost
  49.25 (NEW camera h 8.789 dz 5.935 pitch 45.03, root 0.7245, banner d 15 x1.05, snowman x1.19,
  all d <= 43); 540 cost 30.22 (camera unchanged, root 0.7455, banner d 11 x1.00); 543 cost 27.84
  (unchanged, root 0.5795, banner d 4 x1.01); 546 cost 48.37 (h 14.23 dz 7.05, root 0.532, z 25.17,
  gift d 51, snowman x1.28, all sizes in band); 550 cost 36.9 (cx -0.07, root 0.5264, snowman x1.26,
  banner2026 d 17 x1.10). Typed-state sizes (run3 boxes + snowman correction): every box in
  [0.75,1.33] at 534-550.
- keys.json S16 keys: 526/531/534/537/540/543/546/550/554; between midpoints: 529/533/536/539/
  542/545/548/552. Original banner2027 box y: 534 934-1024, 537 1048-1099, 540 1082-1133, 543
  1103-1133, 546 1097-1124, 550 1083-1105, 554 1069-1091 (stays at the frame bottom while the
  course recedes - that is what the bz slide reproduces). banner2027 at 526 [0,51,720,358], 531
  [0,589,720,762] (full-width close-ups - unchanged mechanism at 531: root 1, cloth 1.35).
- keys.json map boxes (560/594): gift 41x52, snowman 41x63, bauble 43x54, stocking 54x63, bell 52x64,
  wreath 79x72, beanie 57x66, house 92x107, banner2026 90x24, banner2027 93x24 - both banners
  equally wide = no perspective on the map.
- banner2027 structure: 12 clothParts children of the root - cloth [0,1.36,0] (bbox x +-0.905,
  y +-0.21), gold line [0,1.563,0], bottom line [0,1.157,0], 8 corner studs at x +-0.62/+-0.85
  (y 1.19/1.53, r 0.013), face [0,1.36,0.026]. leanY 1.36, root scale normally 1. The gate's
  MEASURE walks all children (studs measured); its stride = the solver's (all these geoms are
  small, every vertex sampled).

## Rubric scores
Not reviewed (T15h1 is a camera/model task; rubric scored in T18-T22).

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
- **horizon "above"** = the gate metric is CAMERA-ONLY: is = (1 - tan(pitch)/tan(fov/2))/2 (the
  forward-horizontal ray projected), "above" needs is <= 0.02 -> pitch >= ~19.7 deg; keep >= 22 for
  margin. Visually the far scenery must also sit beyond the top ray's ground hit (near tall trees
  then read as a band CUT by the top edge - the original's S12 405-444 top band and the map tree
  rows). Sky visible at the top = pitch too shallow.
- **The compressed course (~13.5 m vs ~30 m)**: a single camera per key can match the 8-thing box
  CENTRES at 534-550 (the solve does, d <= 88 px) but NOT their sizes - the things read 1.1-1.7x
  big at the needed closer camera; the per-thing scale ramps in s16.js fix that (and the banner
  needs its own z offset + root-level shrink). Do not try to fix map sizes with camera distance alone.

## Gotchas (carry forward every one that still applies)
- **banner scale below ~x0.95 MUST go through mod.scaleRoot (root), never the clothParts scale
  track**: clothParts scales each part about its own origin, leaving the corner studs at +-0.85 -
  the measured box stays pinned by the stud span and the studs float outside the cloth. scaleRoot
  (banner/wreath root, reset every frame, default 1) scales the whole banner about its base.
- **out/s16-cams.json holds the s88 RELATIVE solve** (bz/bs relative to the typed state; the
  script's printed "scale" line assumes capS 0.82 and ignores the typed root - misleading).
  Absolute typed values: src/shots/s16.js; run3 box tables: out/fit-t16h1-s87-run3.txt.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN. (Session 87's
  handoff had the snowman fix backwards.)
- **banner2027 place y at 534 is 0.4666** (the value the solve captured from the old spline);
  changing it moves the box ~170 px per metre. The old 536 place key is gone - do not re-add it
  (z would dip between 534 and 537).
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
  out/check-t15l-s85-base.log, out/check-t15l-s85-run5.log, out/check-t15j-s86-base.log,
  out/check-t15h1-s86-run1.log (the current T15h1 baseline).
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
  re-interpolated between new fitted keys.** NOTE: track() is a Hermite spline with tangents (NOT
  linear) - values BETWEEN keys are not simple lerps; probe the page for exact captured values.
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- The map lean keeps the 3D centre, not the screen centre: the +z compensation shift moves the
  projected centre down ~8 px (snowman) to ~23 px (wreath) - inside place tolerance, but re-check
  place on S17 after any lean change.
- The original map is a tilted diorama: every front face is seen from ~25-30 deg above the face
  normal at the resting 68.8 deg camera (reference/shots/S17a.jpg); in our flat world that means each
  thing leans back 40-62 deg (lean `a` = pitch - tilt, 6-29 deg for these things).
- **The wreath root scale knob is DEAD**: main.js scales only extras.wreath (loose balls) for the
  wreath, so S17's `wreath: 1.65` never scales the measured wreath - that is why it reads x0.73 at
  560/594 (a pre-existing S17 miss). Do not "fix" the knob blindly: scaling the wreath root changes
  leanY*scale and the lean compensation -> place moves; it needs its own solve/task. (The new
  scaleRoot line sets the wreath root to 1 every frame - the same dead value as before, no change.)
- **banner2027 in S16 is special**: per-key place z (bz slide toward the camera, 24.7-26.1 at
  534-550, back to 23.6 at 554) + scaleRoot shrink (0.56-0.75, back to 1 at 554) on top of the
  clothParts 0.82. All meshes under the banner root ARE clothParts (plus the 8 studs).

## Known problems / blockers
- **T15h1 [~]**: see Next step - typing + solver verification DONE; compare S16/stills/full check +
  the compare S17 done-when sheet remain. The optional s88 improvement round is listed there.
- **T05c (pre-existing)**: colour mean 12.0, worst 24.2 - owned by T19/T20/T21 EXCEPT S02 (S02 also
  reads: rider ~1.5x too big, head turn wrong, rider too dark, sun/long shadow missing).
- **T15h2 / T15e / T15f (external)**: S12 horizon 405-444, trees shares, snow grain and spray reads.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks (the 2 bells in the
  place >10% count - the place gate cannot pass while they count; a third >10% place anywhere else
  would tip it, so keep every other place quiet - the session-88 typed state keeps the worst
  non-bell at 6.9% (beanie 534), watch it).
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