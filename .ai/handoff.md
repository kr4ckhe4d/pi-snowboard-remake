# Handoff

## Current state (session 434 end)

**T95c is [~] PARTIAL.** The s433 code plus this session's debug round is IN the tree and `check`
runs **68/69** (out/check-t95c-s434.log): only **feet** fails (19 of 88 key frames, base 7). The
three s433 fails (place, size, rightside) are FIXED and pass again. What this session changed
(all in the model of frames 50 to 525 only; frames 0-49 untouched):

- **src/models/capybara.js**
  - `padBand`: the section point was `px + nx*cn` with shortArc's UNITLESS px - every strap pad was
    a 0.74-wide slab (the rightside gate's eight "board BufferGeometry 0.742 x 0.025/0.020 x
    0.024 #85889a", and the place/size regression: the slabs inflated every body box). Now
    `px * hw`; the section also ran the wrong way round (signed volume -0.067, measured with
    out/t95c-padprobe.mjs) so `ph = (1 - j/10) * 2pi`; `tubeRings(rings, m, closed)` gained a
    third flag - padBands pass `true` so the oval section has no seam slit; boot lofts keep the
    open strip and are byte-identical.
  - `soleDarkMat`: added `userData.noCut = true; userData.fillT = 0` - the shade fill's albedo cut
    erased the brown-black (darker than the fill) and left the warm fill alone: the sole read as a
    brown slab. applyRiderT74's x.35 in S13/S15 still works off the saved base.
  - `bridgeLegs3`: the tube's open rim + ball at the spec's aim height sat half a ball ABOVE the
    collar top (measured f84: ball .1486 vs collar .1248; f396: .168 vs .147) = the cream mass on
    the instep. Now `L2 = L - min(0.06, max(0.02, L*0.75))`, rows/cap/ball all use L2 (hip cap
    window `capW = min(0.05, L2*0.5)` so short legs do not spike to zero). The aim formula, the
    stretch and widthF still use the spec's L.
  - the ankle pad `gPad`: was a static group under `bs` at y .082 - inside the shoe's loft (only a
    dot showed at f396). Now parented to `bgOuter.userData.shaft` (the shaft group) with the tilt
    at local y .088: it rides the shaft (collar cuff at shaftK 1/.78, sunk into the shoe at .55
    instead of floating). Its two round end BALLS were replaced by a section taper over the first
    and last quarter of the arc (`taper = ss01(min(u,1-u)/0.25)`, floor 0.02) - the balls stood out
    of the shoe's side as white knobs at f507. NOT yet re-rendered since this edit.
- **src/main.js**
  - the T91c block's `for (const o of [rider.legs.legL, rider.legs.legR]) o.visible = !j2on;` is
    now `= false`: the old lathes stayed visible at tf>=50 while bridgeLegs stopped being called,
    so they sat in their BUILD pose in front of the boots (the cream mass at f84) and inflated
    every measured body box. legs2 wears tf<50, legs3 tf>=50.

Verified this session: page clean (eval, no console errors); stills f84/f142/f396/f507 rendered at
12 samples and looked at as A/B crops (out/t95c/s434-*-ab.jpg): the droop is gone, boots read as
boots, the sole is dark, the trouser enters the collar; f507's white knobs and f396's cuff are the
two things the last edit (gPad taper) should have fixed but were NOT re-rendered after it.

## Next step (in order)

1. **The feet gate (the only fail).** 19 of 88 frames fail; base failed 7 (204, 339, 426, 435,
   444, 483, 516 - of which 204 and 483 now PASS). The gate: >=92% of 88 key frames must show >=65%
   of both boots AND trousers of >=0.12 of the boots' area between hem and boots (no trousers
   wanted at 198 201 204 208 333 336 339). Fails now: marginal 12 (78, 119, 120, 186, 239, 240,
   291, 393, 399, 454, 459, 477 - trousers 0.06-0.12) plus 211 (0.06) and 315 (0.02); 339, 426,
   435, 444, 516 also failed at base and may stay failing (5 fails + 211 + 315 = 7 -> 81/88 =
   92.05% >= 92% PASSES only if the marginals flip). MEASURED cause (out/t95c-probe-hem.js): at
   f78/211/315 the leg length L is TINY (0.027-0.126: hips nearly at the boots in carve/crouch) so
   the tube is a stub/spike while the old lathes were puffy stubs under the hem; the sink also
   removed the trouser band between collar top and aim that base's lathes counted. Candidates, in
   order of trust: (a) raise widthF's base from .88 to ~1.06 (+18% radius, +40% area - the
   reference's trousers ARE puffier than the spec table at these frames, compare
   out/t95c/s434-084-ab.jpg); (b) make the short-L stub puffy: the ball at the rim is the stub at
   small L - enlarge the stub (ball r or a min-radius floor on the tube) so a crouch reads as a
   trouser bulge under the hem; (c) re-check the sink: the ball/rim could sit ~.02 lower instead of
   .06 so a little trouser dome stays above the collar. After any change re-run `check` and read
   the feet line against 81/88.
2. Re-render stills f84/f142/f396/f507 (12 samples) and confirm: f507's white side knobs gone,
   f396's ankle cuff reads as a band, sole dark, no droop. Crops recipe: box per frame from the
   half-scale view (f84 (260,560,500,800), f142 (280,620,520,860), f396 (440,600,600,800), f507
   (300,680,540,880)), original left remake right, LANCZOS to >=480 tall.
3. The Done-when sheets: 31 frames (f57, f66, f84, f111, f118, f127, f142, f150, f178, f192, f204,
   f225, f236, f264, f285, f312, f334, f341, f347, f354, f360, f372, f381, f396, f404, f441, f458,
   f468, f480, f496, f507) hem-to-board crops >=400 px, original above remake (write a small legs
   sheet script like out/t95a-sheet.py but for legs; boxes from the half-scale views); every frame
   of f340-f361 and f392-f418 as small pictures (nothing jumps); f10/f20/f36/f44 pixel-identical
   to 8cd250a (worktree recipe, needs `ln -s ../../reference reference` inside the worktree);
   then the full check 69/69.
4. Tick T95c, rewrite this handoff, commit, task_complete.

Reference pictures on disk: out/t95c/ref-084-legs2.jpg (design target), ref-347/396/441/480/507-
legs.jpg, ref-full-*.jpg, s434-*-ab.jpg (this session's A/B crops), s434-four-half.jpg.
Remake stills: shots/still/NNNN.jpg (4-digit), reference frames NNN.jpg (3-digit).

## Carry-forward gotchas (still apply)

- **s434: padBand's section must multiply shortArc's px by hw (unitless otherwise) and run the
  section in reverse (ph = (1 - j/10)*2pi); tubeRings' `closed` flag wraps the section - only the
  pads pass it. Probe winding with out/t95c-padprobe.mjs (signed volume), never by eye.**
- **s434: the old lathes (rider.legs.legL/R) are hidden in BOTH windows now; legs2 = tf<50, legs3 =
  tf>=50. If a trouser-area gate ever reads nothing, check which variant is visible first.**
- **s434: bridgeLegs3's L2 (sunk rim) is what the tube rows, the hip cap window and the ball use;
  stretch/widthF/seat still use the spec's L. The FEET gate's trousers area = legs3 pixels not
  covered by body/boots: the sink and any width change move it directly.**
- **s434: soleDarkMat needs noCut + fillT 0 or the shade fill turns the brown-black into a brown
  slab (a material darker than the fill loses its whole albedo to the cut).**
- **s434: the ankle pad rides the shaft group (local y .088) with tapered arc ends; static rings at
  the spec's .082 are inside the shoe's loft and end balls knob out of the shoe's side.**
- **s433: bridgeLegs3 replaces bridgeLegs at tf>=50 for BOTH calls; the old bridge's tuck (body
  position.y) must NOT run at tf>=50 - it is gated in main.js. Frames 0-49 keep the old path.**
- **s433: the legs3 tube geometry is rewritten per frame (positions + computeVertexNormals); keep
  frustumCulled = false and remember paintMat is NOT the material here - pantsMat (clipped in
  body space above y .185 inside |x|<.15,|z|<.128).**
- **s433: the FEET gate traverses body.userData.legs - the new tubes must stay in that list or the
  gate measures nothing.**
- **s432: degenerating the S02 bleed band (scale 1e-6) while its ramp is 0 makes `stay` count its
  first full-size frame (f37) as a mid-shot appearance - stay FAILED. Keep the plane at full size
  from the shot's first frame with its neutral M = 1 canvas; it passes.**
- **s432: the S02 field x 560-700 y 738-750 at f40-f49 is the sun veil's tail over the defocused
  white tree skirt (38-42 m), not the snow plane - probe with a visible-chain raycast filtering
  isMesh before blaming the ground shader or the shade ovals.**
- **s432: a worktree for the identity recipe needs `ln -s ../../reference reference` inside it.**
- **s431: GLSL ES rejects vec4(vec2, float) - only three components; write vec4(ndc, z, 1.0).**
- **s431: inverse(projection * view) = matrixWorld * inverse(projection); the other order makes
  every unprojected ray miss and the draw call emits NOTHING with no console error. When a
  change "does nothing", prove pixels moved first: three byte-identical stills = zero draws.**
- **s431: the s424 gotcha "do not restore .05 + .30 r^5" is OVERRIDDEN by T92b (measured in the
  original: .60 + .50 was the bug). The pipeline lesson stays: per-grain strength .05-.35 reads
  +1-5/255, so DENSITY is the dial (N = 14000), not strength.**
- **s431: SHADE_BLOBS.S02 carries 8 ovals; SHADE_MAX is 16 and the grain shader in snow.js reads
  only the first 8 - bump the shader arrays if a new oval ever sits where grains live (grains at
  z -0.7..-5.5).**
- **s431: the ~8 soft dots that stay on the snow in front of the board with grains hidden are
  the effects system (crumb/spray pools), not glitter; the clumps at the boot/sole junctions
  match the original's snow-on-deck. Do not chase them as glitter.**
- **s430: an A/B with a per-vertex shade ZEROED in the source is the cheapest way to own a dark
  band; pair it with a raycast probe that filters `h.object.isMesh` AND walks the visible chain -
  snow/glitter Points otherwise take the first hits. Reference frames are reference/frames/NNN.jpg
  (3 digits), 720x1280 like the render.**
- **s430: an outside-loop process may commit tasks.md mid-session; `git log` before trusting HEAD,
  and check `git show --stat` of your own commit before believing it contains only your work.**
- **s429: three r187's `Box3.setFromObject`/`expandByObject` does NOT skip invisible nodes - any
  new head geometry must be added after the HEAD_LIFT box measurement (or hung outside headIn);
  the custom walks (centreLocal, headVerts, the tool's MEASURE) DO skip invisible chains.**
- **s429: head-box probes: `window.__rig = { modules, rider }`, `window.__dbg.THREE` exists
  (`__dbg` is also the error-log array - but it is an OBJECT, not an array, s433: use
  JSON.stringify(Object.entries(...)) or the tool's own error report). Project with view-space
  first: skip `v.z > -cam.near` and non-finite results, else a vertex at the camera plane yields
  +-Infinity and JSON null.**
- **s429: T95a sheets: out/t95a-sheet.py OUT fNN [fNN] reads the head boxes typed in BOXES (from
  out/t95a-headbox.js); head >= 500 px; original above remake. Still images 12 samples.**
- **s428: `compare <frames> --zoom rider` writes shots/compare/Sxx-rider-N.jpg (or
  moments-rider-N.jpg) and OVERWRITES it on every run - rename after each batch (a1-* on disk).**
- **s428: the worktree identity recipe works with IDENTICAL --samples in both trees (JPEG encode
  is deterministic, max diff 0); the original keeps a teal goggle/hood rim at f470 although
  T73_ROLL is .30 there - the table is the spec, do not raise the glow beyond it.**
- **s427: the old rider BODY parts (jacketOld, arms, old board slab) are hidden at tf<50; the HEAD
  (headIn) IS visible at tf<32 and again at tf>=50 - head changes need the t95a variant gate.
  Sheen on hoodMat/hoodRollMat/jacketMat is written per frame in applyLight, 0 below f50.**
- **s427: the old board canvas is flipY=false (canvas row = v*H, v = strip/22); the wall material
  shares the deck canvas (userData.wall) so both maps are set together in setBoardStyle; the hem
  roll front stands at z .1234+.0146 over y .175-.209 - the zip rides it via rollZ.**
- **s426: the old strings' uColor is (1,.68,.46)x2.4 (warm gold); do not revert to the x3.0
  (1,.84,.80) white - it sat on the ACES shoulder. Stills are 4-digit shots/still/NNNN.jpg,
  reference frames 3-digit NNN.jpg; out/t92-sheet.py wants f-PREFIXED frame args.**
- **s425: the T42 band's tail collapse makes zero-area triangles; the card interpolates the
  varyings BEYOND their corners - every corner input must be clamped in the fragment (main.js T94
  block). The pre-bloom sweep probe is out/t94-ball.js (film.accum exposed, half-float decoded;
  y from the BOTTOM).**
- **s425: the lights-list flag-0 lights sit on the 79 string points (+2 px y); flag-1 = 115 new
  blur-only lights. k = (tf-634)/4 for the handover; the ribbons/beads keep kb = (tf-634)/6.**
- **s425: film.js DISC zone y's are BOTTOM-up; the task's zone numbers are TOP-down - convert.**
- **s424: glitter grains must hug the snow (y <= 0.016) at S02's ~4 deg elevation - the T92b
  unprojection lands them at y = 0.008 for the same reason.**
- **s424: sparkle measurement recipe**: MedianFilter(21) high-pass + components at thr 4/8/12 +
  median peaks; two FIXED +50 dots at f38 (~152,952)/(~180,973) are PRE-EXISTING.**
- **s423: the gate table's width/clothHeight are FACE dims; measure the cloth with a FULL-VERTEX
  projection, never the 8 bbox corners.**
- **s423: main.js's map-lean block owns banner rotation.x/y absolutely every frame; anything that
  resets the banner quaternion must run BEFORE it or only touch rotation.z.**
- **s423: the sun's three layers SUM; calibrate the combined radial profile against the reference
  with same-pixel luma diffs along two rays.**
- **s422: the probe trap: Box3.setFromObject(cloth) INCLUDES the label halo sprite.**
- **s422: paintMat's VSH reads aMul/aMask; ANY geometry under it must carry them or renders
  BLACK.**
- **s422: the gate's posts carry the vertical stretch; clothHeight is the cloth's natural picture
  height.**
- **s421: COLS1.jacket/COLS1.mitten must keep topW 0, edgeStrength2 0, rimStrength 0.**
- **s421: COLS2.mitten `from: 0` keeps the egg front indigo.**
- **s420: slimNeck is a WINDOW (tf < 50) inside updateNeckTube.**
- **s420: a zip part on the curved lathe must stand PROUD of the cloth (~0.0035).**
- **s419: aimHands puts the egg exactly at _at only when the egg offset equals the reach.**
- **s419: uSideX in the body2/head2 paint shader is a signed side-rim weight (default 0).**
- **s419: S02 hand rows live in T91E_HANDS in scripts/make-t15m-data.mjs; regenerate
  riderdata.js.**
- **s418: the scene-1 leg yaw turn is +turnAboutItsOwnAxis*D2R; scene 2 must stay at yaw 0.**
- **s418: the pad patch base (0.0036) must stay above the tube fold peaks (0.0026).**
- **s417: paintMat reads baked aMul/aMask; raw primitives render BLACK. ss(a,b) without x returns
  NaN and kills the mesh silently.**
- **s416: the T91c visibility block in applyShot must stay AFTER the pose block; boots hide per
  MESH and per GROUP; the leg tube's origin is the boot point.**
- **s414: body.userData.hands must name the VISIBLE variant's mittens; never a material per
  frame.**
- **s414: the old jacket's collar is hidden 0-49; neckTube2 covers the neck in the same window.**
- **s413: board canvas colours must go through pc() in body2.js; thickness .019.**
- **s412: the new board hangs as board2s1/board2s2; the OLD slab is board.userData.mesh.**
- **s412: body2.js exports invert/paintMat/bakedGeo/flatMul/flatMask/makeJacket2/makeArm2/
  jacketPaint/ARM/makeLeg2/makeBoot2/trouserPaint/placeLegs2 - reuse them.**
- **s411: head2's hood edge term is driven by n.y only (uSideW=0).**
- **s410: HEADPH.middle[0] is SIGNED (-0.15).**
- **s409: riderCentres must keep using cHeadOld for the new head too.**
- **s408: the glint place solve must use per-frame min-norm deltas averaged over f34/42/48.**
- **s407: the 3x LANCZOS sheets LIE about small parts: probe pixels with PIL at eval-projected
  coordinates before rebuilding a part.**
- **s406: head2 paint is a ShaderMaterial - shadefill.js skips it; never assign a material per
  picture in applyShot.**
- **s405: the tool's head-box walk skips visible=false nodes; capybara.js centreLocal/headVerts
  are ancestor-aware.**
- **s405: T90 data lives in generator override tables; regenerate, never hand-edit.**
- **s404: per-shot track/tree overrides live in scripts/gen-background2.mjs;
  reference/background2.json is READ-ONLY.**
- **s399: the `stay` gate measures HORIZONTAL movement only; the tree/hill band is RIGID.**
- **s398: src/sky-corners.js exports SKY_GRID; DO NOT run scripts/solve-sky.mjs.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4; seek() IS async.**
- **s393: N/30*30 lands on N or N+4e-14 - hard [N,N] windows need +-1e-6 epsilon.**
- **s389: thingH measured; scale = H/thingH is exact.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first.**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the include NAME.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check.**
- **s381: a pose/occlusion flag read on a compare sheet (0.5 scale) can be false - verify
  full-res.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string in
  meshphysical.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping.**
- **s376: clouds.js scratch regions are BASE = [0,3000,6000]; cloud point sizes are PIXELS.**
- **s375: GLSL in src/*.js AND any .mjs generator lives inside JS strings - a backtick anywhere
  in a shader or comment terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter
  .visible along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare`/`still` take f-PREFIXED
  frames; still writes shots/still/NNNN.jpg. Reference frames are reference/frames/NNN.jpg
  (THREE digits). Render is 720x1280 portrait.**
- **s365: `alike` cap is 2 misses. s367: a 6 px shader feature is invisible in 360x640 JPEG
  sheets.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles
  GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0
  kills fill; userData.nofill skips; noCut keeps full albedo; materials already having emissive
  are SKIPPED; MeshBasicMaterial is never touched; a mapped material's fill colour is frozen at
  init.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot is a miss
  (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**
- **tools/film.mjs eval takes ONE expression (it wraps the argument in parens): write probes as
  `(async () => { ... })()`. window.__dbg carries scene/camera/THREE/renderer/film for probes;
  window.__film has seek/objects/rings; window.__rig carries {modules, rider}. A Raycaster over
  the scene needs `rc.camera = camera`.**
- **out/t92-sheet.py: `python3 out/t92-sheet.py OUT stack|side SCALE [X0 Y0 X1 Y1] f1 f2 ...` -
  original above/left, remake below/right; remake read from shots/still/NNNN.jpg (re-render
  first).**

## Residuals accepted, not tasks

- s434 -> the ankle pad's 2.1-rad arc is centred on the toe, so from the rear-side frames only its
  rounded ends read (the reference's cuff wraps more); the spec's arc is kept. The pad is not in
  the Done-when sheet criteria.
- s434 -> f396's crouch leg reads stubbier than the reference's (hip nearly at the boot at L
  0.068); owned by the feet-gate fix above, not by a separate pose task.
- s432 -> the f44 y738-750 field's spread reads sd 18.9 against the wanted 10: the field straddles
  the hard fir-to-skirt edge at row ~738 (the original's own edge is blurred). The Done-when
  gates the FRONT spread only (3.1-4.0, pass); fixing the edge is the s431 tree-sharpness/DoF
  residual below.
- s431 -> the remake's S02 background trees read sharper than the original's "strongly blurred"
  masses (s44-band crop): model detail + DoF, colour gate passes at 6.8; the tree foot line sits
  ~10 px lower than the original's; not owned by T92b.
- s430 -> the dark crescent beside the muzzle on strong-yaw frames: proven to be the original's
  own muzzle-side shading + the s429 T-relief residual; left.
- s429 -> the headphone ring glows cyan at f58/f66/f125 where the original's cups read unlit
  silver; the goggle lens veil reads milky; the T relief reads crisper than the original's soft
  groove. Left (the task's numbers as given).
- s429 -> `joined` flags 2 of 257 frames under 0.6 head-widths (S07 176-200); the gate caps 5
  and PASSES.
- s428 -> the original keeps a brighter teal goggle/hood rim at f470 than the remake's spec
  .30 roll; the f458 hood rim also reads a touch weaker at 1x.
- s427 -> the old jacket keeps its two drawcords and the zip puller; the reference f129 toothed
  zip at 1x vs the task's plain band. Left.
- s426 -> the old string dots sit over the snow (original hugs dark tree edges). Accepted.
- s424 -> accepted: f38's lower glitter-crop band reads smoother than the original's; two
  pre-existing fixed bright dots at f38 (~152,952)/(~180,973).
- s423 -> accepted: the sun glow keeps +16/255 at 80-140 px over the original's profile;
  scene-1 powder fan clumpier; scene-1/2 trees darker/greener.
- s421 -> open nuance: at f42 the right gradient / hem-roll salmon reads ~1.3x stronger.
- s419/s418/s417/s415/s414/s411-s365 families as in earlier handoffs; PRE-EXISTING: the rider
  reads ~1.1-1.18x large at the S01/S02 keys; at f42 the jacket silhouette sits ~8 px right;
  banner2026 at f0 projects ~35 px higher and ~33 px taller than the original's key box.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white; do
not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **s434: out/t95c-padprobe.mjs (pad winding/volume replica), out/t95c-probe-legs.js (ball vs
  collar in boot-local), out/t95c-probe-ray.js / -ray2.js (mesh identity at pixels),
  out/t95c-probe-hem.js (hip/ball/L at f78/211/315), out/t95c/s434-*-ab.jpg (A/B crops),
  out/t95c/s434-four-half.jpg, out/check-t95c-s434.log (68/69), out/check-t95c-base.log (69/69
  base).**
- **s433: out/t95c/ref-*.jpg (the original's legs/boots crops: 084 the design target, 347, 396,
  441, 480, 507, 111, 057), new-*.jpg (the remake's first stills, FAULTY - keep for the A/B),
  ref-full-*.jpg, ref-084-grid.jpg.**
- **s432: out/t92b-probe1..6.js, out/t92b/final-full.jpg + final-crop-1/2.jpg, out/check-t92b-s432-final2.log.**
- **s431: out/t92b/ (s36-mid-v4.png, s44-band.png, *-nograin.png), out/check-t92b-s431-base.log.**
- **s430: out/t95a-sheet.py + out/t95a-headbox.js + out/t95a-fNN.png (the 24 head sheets).**
- **s428: out/t95-s428-hem-0399.png / -0402.png, shots/compare/b2-* b3-* b4-* a1-* S12-rider-*.jpg,
  out/t94-ball.js (pre-bloom sweep).**
- Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t f36` (seek is ASYNC, await it;
  --t takes SECONDS or fN). `still fN --samples N`, `compare Sxx`, `strip`, `object <name>`,
  `check` ~75 s, timeout 240-400, write out/check-*.log.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; keys exist only at measured key frames.
  shots/ and reference/frames NOT in git.