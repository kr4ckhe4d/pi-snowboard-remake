# Handoff

## Current state (session 341 end)

**T19 is [x] DONE (this session, s341). The first `[ ]` is T20 (review S07 to S11). No `[~]` remains.**

What happened this session (s341):
- Session-start check out/check-s341-t19-base.log: 69 PASS / 0 FAIL, exit 0 (code as s340 left it).
- Reviewed S01-S06 shot by shot with `compare` (sheets regenerated), `still f24` and `strip` (all six).
  External flags re-checked and mostly already resolved: S01 f24 the banner is ABOVE the head now (not
  covering it); S04 the background is already a full wall of snow-laden spruces; S05/S06 pose + pop read
  close to the original and every pose/timing/ground/steady gate passes, so their fitted tracks were left
  untouched (re-touching them risks place/size/ground/steady for a nuance).
- One live defect fixed: S02's under-lit rider (camera-side jacket near-black vs the original's warm-lit
  blue). Scoped lift in src/shots/s02.js ONLY (skyInt 0.95->1.05, fillInt 0.9->1.02, ambInt 0.32->0.36).
  Measured S02 colour 6.5/7.7/7.9 -> 6.3/7.5/7.7 (all PASS), worst cell unchanged (the jacket shadow),
  no blow-out on the snow. Full check out/check-s341-t19-s02.log: 69 PASS / 0 FAIL, exit 0. KEPT.
- The rider's shadow side still reads a few points darker than the original (backlit + dark jacket albedo;
  three.js has no per-object light masking so a rider-only fill is not available) - ACCEPTED as the S02
  residual, it keeps "light and colour" at 4 not 5.

## Rubric review S01-S06 (T19, scored on the sheets beside the original)

- Capybara: 4. The character (face, carved T, goggles, hood, ears, headphones, clay look) reads from every
  side in all six shots; joints/clothes stay whole. Below 5: S05's head tilts back a touch more than the
  original's level face and S02's jacket shadow side stays dark.
- Things: 4. Gift/snowman/bauble/banner all present with correct texts, colours and ribbon/bow; the gift
  ribbon reads flatter and the bauble band plainer than the original's at close range. Below 5: that detail.
- Snow and landscape: 4. Spruce walls, round hills, snow lumps, shade bands and the S04 background wall are
  all present and at the right size. Below 5: tree silhouettes read a little more moulded than the
  original's lumpy ones.
- Light and colour: 4. S02's pink/purple sunset with sun disc and warm rim is present; the other five match
  light, contrast and DoF. Below 5: the S02 rider's camera side stays darker than the original's.
- Motion and camera: 4. Strips and key frames move alike (carves, leans, the S06 pop, camera drift); no
  jitter or board-through-snow. Below 5: S05 lean/arms and S06 pop are a few frames/degrees nuance.
- Effects: 4. Spray, glints, groove and label glow land where the original's are. Below 5: spray at S03/S04
  is a touch softer/taller than the original's.

Every line >= 4 for S01-S06.

## NEXT STEP (session 342)

1. Start **T20** (review S07 to S11). Its text carries outside-view flags (S09 forest wall + things 2-3x
   too big at f258; S10 333 lean + spin board dark middle 345-351; S10 348-352 body hangs beside boots,
   original shows the back of the hood). Read it and .ai/project.md's rubric first. T21/T22 follow later.
2. Do NOT re-open the S02 light lift or the S01/S04/S05/S06 residuals without a new measurement showing a
   gate actually at risk; they are reviewed and accepted at 4.
3. The S15 powder traps in the gotchas still apply for any S15 edit (spray gate at its 3-frame cap, plume n
   FINAL at 700, full check after every S15 powder edit).

## Verification state

- out/check-s341-t19-s02.log = CURRENT code (with the S02 lift), 69 PASS / 0 FAIL, exit 0.
  out/check-s341-t19-base.log = session start (no lift), also 69 PASS.
- shots/compare/S01-1..S06-*.jpg, shots/strip/S01..S06.jpg, shots/still/0021.jpg 0024.jpg = current code.

## Carry-forward gotchas (still apply)

- **s341: S02's rider shadow side is darker than the original by design (backlit + dark albedo, no
  per-object light masking in r187); the s02.js fill/sky/amb lift is the ceiling. Do not chase it further
  or raise rimInt toward 2.4 (that cost the gate before).**
- **s340: the spray gate is at its 3-frame cap (f345, f512, f514) and the plume n is FINAL at 700. Any S15
  powder edit that adds white below the horizon in f512-516 fails spray; thickening the plume re-closes the
  f522 furrow dip. Full check after every S15 powder edit.**
- **s340: at map distance (f540-594) the post mound is ~3 px of same-coloured snow and the post tip reads a
  touch exposed vs the original's ~8 px bulge - ACCEPTED; do not grow the mound (the f504 close read needs
  the flat cap).**
- **s339: in the powder pools the per-sprite op is DEAD once n saturates alpha; the COUNT is the lever.**
- **s339: s15 group (window.__film s15snow, position.count === 45451) children are [0] band, [1] patch,
  [2] apron, [3] clumps. Hide-test: seek samples 2, hide, re-seek, drawImage the region.**
- **s338: T64's levers live in src/trail.js update() behind kb (0 until f634); uOffK is DEAD for far grains.**
- **s337: the defocus disc is ~15 px; do NOT grow spark sprites under kb; fix grain by strength/density.**
- **s337: `flat` is a reserved GLSL keyword - the PT_FRAG falloff variable is `disc`.**
- **s332: paint() applies bg() itself - paint callbacks return DISPLAY 0-255. Double-bg() turns things black.**
- **s330: bell bow = flat extruded plates, holly IN FRONT of the bow at z 8; cone top 36.5. House porch block
  12.6x23x7 at y 11.5, posts z 31.6 IN FRONT of the block front face z 30.7.**
- **s329: redFix() is per call site, not in bg(). Gift bow final geometry 150/30 deg, 0.5L middles, knot
  (0,34.6,7); gift card at z 19.**
- **s324: the map light line lives in s16 AND s17 - keep identical. The map gate measures trail/groove/gold/
  names/blur at 560/618/660, NOT trees; the colour gate has NO colour cells at S16/S17.**
- **s315: on the map the gates cast NO shadow of their own; the upright stand-ins cast until f542, the old
  small ones from f543 (SHADOW_S in S16, 1 in S17). T66a's camera table/fov/mapSize are TYPED and verified.**
- **s312: patch mesh = position.count === 45451; the powder throws MUST stay above the draw-range/
  needsUpdate loop in effects.js update().**
- **s309: the rightside rule flags FrontSide shapes with negative signed volume AND DoubleSide shapes whose
  stored normals point against the winding.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills fill;
  userData.nofill skips; idempotent; MeshBasicMaterial not filled; shadeFill runs at init AFTER makeCapybara.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-shot while in
  frame is a miss (cap 2); skips F.objects + thingPart.**
- **S12 forest wall CLOSED by decision (s269); s262 shade calibration load-bearing.**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287) and S01/S02
  (s289) - do not re-run for their colour. solve-sky: ONLY=Sxx ROUNDS=n; S01 keys 0/9/21/31, S02 keys 32/49
  are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t, {samples:4});
  ... })()" --t T` (ALWAYS seek first; THREE from window.__dbg.THREE; window.__dbg.{scene,camera,film};
  window.__fx.dbg = the point pools; window.__trail.path is the UNEXTENDED trail). F.objects.<name> = wrapper.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `strip Sxx`; `object <name>`;
  `check` authoritative ~2 min, timeout 240-400, write out/check-*.log.
- reference/keys.json is ONE huge line - never grep raw; use python json. shots/ and reference/frames/ are NOT
  in git; compare sheets on disk can be stale - check mtimes before trusting one.

## Residuals accepted, not tasks

- S02 rider shadow side a few points darker (s341); S05 head tilts back a touch; S06 pop a few frames nuance.
- the dark-band value floor (+14..+23 B, s327); the R p50-70 lobe-tint + wedge-penumbra gap (s328/s334);
  the cap/widened scallops read smoother/more moulded than the original's lumpy ones; the bloom spike at the
  bell's gold at f582; the gate-stand-in shadow's blue slab left of the groove at f526-540; the 2027 gate's
  shadow reads fainter at sunWobble 0.18; the gift bow is a compact two-lobe mass; the house reads a few
  percent larger at 6x; the map wreath's band reads ~+15% brighter; T64's far grains read 0 in ours (CLOSED);
  s339/s340: the S15 band's dark wall ~20 px left of the original's, the patch bank shade edge, the apron
  skirt a touch flatter/whiter, the plume bank ~15-30 brighter in column means though its character matches,
  the f540 post-tip exposure and ~3 px map-distance mound.