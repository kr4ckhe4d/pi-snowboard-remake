# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 89: **T15h1 [x] DONE.** The S16 map solve is typed (session 88) and now VERIFIED end to end.
Fresh full checks: out/check-t15h1-s89-base.log (pre-fix) and -run1.log (post-fix) - PASS/FAIL lines
identical between them (only the player film-time wobble differs). 10 of 36 fail: horizon (S12
405/414/426/435/444 ONLY - the S16 543/546 horizon misses are FIXED), chest, hands, neck, seen, extra,
backdrop (the NEW external gates from commit 44499de - no S16/S17 involvement, owned by T15m/T15n/
T15f; these logs ARE their baseline), trees, snow, colour (pre-existing). PASS lines: contract/cuts/
repeat/place/between/shape/size/ground/side/slope/steady/stance/posture/legs/goggles/boots/face/skin/
things/black/labels/glow/texts/player/own-work/errors. place p50 1.1 / p90 3% with only the 2 accepted
S10 bells >10%; between 6/313; size 94% (was 87%); shape 138/138. compare S16 sheets + strip S16 +
full-res stills confirm: course reads steeply from above at 543-550, all 8 things recognisable, no
lurch in the banner z-slide, no floating studs; compare S17 sheet: all 10 things present/placed/
coloured, both banners readable, labels light up. Session 89 also FIXED the S16 banner2027 bare-poles
look (posts now scale with scaleRoot - see below).

## What session 89 changed (do not revert)
- src/main.js (~line 402): the banner POSTS (`extras[name]`, unmeasured) now scale by `s * srv`
  (cloth scale x scaleRoot) instead of `s` alone. WHY: at scaleRoot 0.56-0.75 (S16 534-550) the cloth
  shrank but the posts stayed full height, so the cloth floated as a thin band between two bare
  flagpoles; scaling the posts by s*srv makes the post:cloth proportions match the resting state.
  Posts scale about their y=0 base (feet stay on the snow) and the lean lever `0.9*extras.scale.y`
  then equals the post centre height (like the cloth's `1.36*g.scale.y`), so cloth and posts stay
  joined. srv=1 everywhere else (scaleRoot only defined for s16 banner2027) and posts are in NO
  measured box, so the check is gate-identical (verified base vs run1). Do NOT revert this line.
- .ai/tasks.md: T15h1 ticked [x]; added T15h3 (resting-banner map-scale, discovered session 89).
- .ai/decisions.md: session-89 entry (tick rationale, skipped improvement round, post fix).

## Next step (session 90)
- **T15h2 The camera in S12** (the S12 half + trail/shadow polish) is the next task, as its own
  session. horizon "above" at 405-444: re-solve the five cameras steeply pitched so no sky shows,
  near-left/right trees cut by the top edge as the original's band, re-fit the rider under them,
  re-run the head solve; the lit trail a thin warm line with sparks (core ~6 px) and a few soft tree
  shadows from the left instead of hard stripes. Done when: `check` passes horizon and no line that
  passed fails; `strip S12` shows the same views as the original. NOTE: T15h [~] is SUPERSEDED - its
  remaining trail/shadow bullets are T15h2's work; tick T15h too once T15h2 lands.
- Parallel/external failing lines (do NOT chase under T15h2): chest/hands/neck = T15m; extra/
  backdrop = T15n; seen/snow = T15f; trees = T15e; colour = T05c. T15h3 = resting-banner map-scale
  (banner2027 x1.42 at S17 560/594, banner2026 x1.33 at the limit; 554 join x1.58/1.6) - optional
  polish, size gate has headroom (94% vs 90%).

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
7. The fit-t16h1.mjs payload is the template for any in-page hypothesis probe: seek once, capture
   per-object standing state, then re-pose/project per hypothesis WITHOUT re-seeking. Restore the
   typed state at the end.

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial
labels need an emissive drive. withLabel sizes the halo from geometry.boundingBox. NOTE withLabel SETS
the material colour to the `unlit` argument at every unlit frame - to change an unlit digit/label colour
you must change the withLabel unlit argument, not just the material in the factory.

## Measured numbers
- Session-89 check (out/check-t15h1-s89-run1.log): place p50 1.1 p90 3%, >10% = 2 (bell 327/333 S10);
  between 6/313; size 94%; horizon 5/108 (S12 only); shape 138/138; colour mean 11.8 worst 24.2 (f49);
  by-shot place S16 1.6 / S17 1.6. S16 size misses (3 of 60 boxes): banner2026 550 x1.35, banner2027
  554 x1.58, banner2026 554 x1.6. S17: banner2027 x1.42 at 560/594, banner2026 x1.33 (at the limit).
- keys.json S16 keys: 526/531/534/537/540/543/546/550/554; between midpoints: 529/533/536/539/
  542/545/548/552. Original banner2027 box y: 534 934-1024, 537 1048-1099, 540 1082-1133, 543
  1103-1133, 546 1097-1124, 550 1083-1105, 554 1069-1091. banner2026 box: 550 [293,83,388,106],
  554 [302,138,385,156], 560/594 [294,133,384,157]. banner2027 box: 550 [290,1083,394,1105],
  554 [302,1069,385,1091], 560/594 [293,1058,386,1082].
- keys.json map boxes (560/594): gift 41x52, snowman 41x63, bauble 43x54, stocking 54x63, bell 52x64,
  wreath 79x72, beanie 57x66, house 92x107, banner2026 90x24, banner2027 93x24 - both banners
  equally wide = no perspective on the map.
- banner2027 structure: clothParts = cloth [0,1.36,0] (bbox x +-0.905, y +-0.21), gold line, bottom
  line, 8 corner studs, face; posts+snow heaps are `extras` (makeBannerPosts, local origin y=0, posts
  0..1.78, balls 1.82). leanY 1.36 (cloth), 0.9 (posts default). The gate's MEASURE walks only
  objects[name] (the cloth), NOT extras.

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
  frames outside S16/S17; at most 12 total. check renders key frames at 4 samples.
- **horizon "above"** = CAMERA-ONLY metric: is = (1 - tan(pitch)/tan(fov/2))/2; "above" needs is <= 0.02
  -> pitch >= ~19.7 deg; keep >= 22 for margin. Visually the far scenery must also sit beyond the top
  ray's ground hit. Sky visible at the top = pitch too shallow.
- **The compressed course (~13.5 m vs ~30 m)**: a single camera per key can match the 8-thing box
  CENTRES at 534-550 but NOT their sizes - the per-thing scale ramps + banner z offset + scaleRoot fix
  that. Do not try to fix map sizes with camera distance alone.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; `still` only overwrites listed frames.
- **The face/goggles/legs/stance/posture/ground/boots/side/slope/steady gates** as in tools/film.mjs;
  the NEW external gates chest/hands/neck/seen/extra/backdrop are described in .ai/tasks.md T15m/T15n/T15f.

## Gotchas (carry forward every one that still applies)
- **banner posts (extras) scale by s*srv** (main.js ~402): if you change scaleRoot semantics or the
  cloth scale, keep the post scaling consistent or the posts tower over the shrunken cloth again.
- **banner scale below ~x0.95 MUST go through mod.scaleRoot (root), never the clothParts scale
  track**: clothParts scales each part about its own origin, leaving the corner studs at +-0.85 -
  the measured box stays pinned by the stud span and the studs float outside the cloth.
- **out/s16-cams.json holds the s88 RELATIVE solve** (bz/bs relative to the typed state; misleading).
  Absolute typed values: src/shots/s16.js; run3 box tables: out/fit-t16h1-s87-run3.txt.
- **Size ratios are remake/original** - a too-big thing needs its scale DOWN.
- **banner2027 place y at 534 is 0.4666** (the value the solve captured); changing it moves the box
  ~170 px per metre. The old 536 place key is gone - do not re-add it (z would dip 534->537).
- Head keys change the rider SILHOUETTE against every measured box it passes: after ANY head reshape/
  solve/typing, watch things and place, not just face/legs.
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
  out/check-t15h1-s86-run1.log, out/check-t15h1-s89-base.log (the T15h1 baseline),
  out/check-t15h1-s89-run1.log (post-post-fix, gate-identical).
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
  `wreath: 1.65` never scales the measured wreath (reads x0.73 - a pre-existing S17 miss). Do not
  "fix" the knob blindly; it needs its own solve/task. (scaleRoot sets the wreath root to 1 every
  frame - the same dead value as before.)
- **banner2027 in S16 is special**: per-key place z (bz slide 24.7-26.1 at 534-550, back to 23.6 at
  554) + scaleRoot shrink (0.56-0.75, back to 1 at 554) on top of the clothParts 0.82; and the posts
  (extras) now scale by s*srv so they track the cloth.

## Known problems / blockers
- **T15h2**: S12 horizon 405-444 + trail/shadow polish (next task).
- **T15h3 (new)**: resting-banner map-scale - banner2027 x1.42 at S17 560/594, banner2026 x1.33 at the
  limit, 554 join x1.58/1.6; digits smudge at the steep camera. Optional polish (size gate has headroom).
- **External failing gates** (T15m chest/hands/neck, T15n extra/backdrop, T15f seen/snow, T15e trees):
  all fail at baseline with no S16/S17 involvement; do not chase under T15h2.
- **T05c (pre-existing)**: colour mean 11.8, worst 24.2 (f49) - owned by T19/T20/T21 EXCEPT S02 (S02
  also reads: rider ~1.5x too big, head turn wrong, rider too dark, sun/long shadow missing).
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks (the 2 bells in the
  place >10% count); keep every other place quiet (worst non-bell = beanie 534 at 6.8%).
- **T15g2 residuals (accepted)**: S10 339-347 board underside (T20); S10 353 rider ~half size (T20);
  S05 upright arms-out (T19); S12 393/399 torso floats left of the boots (T19/T20).
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma at 660-674.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it.
- S06 144/150 head gaze is pre-solve on purpose (things merge) - re-test things before touching those keys.
- S12 444/450: the shaded slope band reads as a flat grey region with a straight top edge (T05c/T15e);
  the near-left dark tree row at z -40..-46 fills the top left as a mass - that is T15h2's camera/decor work.