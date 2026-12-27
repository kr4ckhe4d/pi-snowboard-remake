# Handoff

## Current state (session 430 end)

**T95a is DONE ([x]).** All 24 Done-when sheets have been looked at: s429 looked at f58, f66, f84,
f104 (+ the f125 crop); s430 looked at the 20 left over (f118, f127, f142, f150, f166, f178, f225,
f236, f285, f312, f334, f354, f372, f396, f458, f468, f480, f496, f507, f516) and named the three
most visible differences per sheet in decisions.md s430. Every sheet shows the smaller higher
muzzle with the T right under the goggles and the eyes whole on the face; the differences that
remain are the accepted residuals below, other tasks' owners (pose, rider scale, glow tracks,
colour) or pre-existing hood/tuft parts.

The one recurring remake-side read, a dark crescent hugging one side of the muzzle, was chased
this session and is NOT a fault: a raycast probe (out/t95a-s430-probe.js) put the band's pixels on
face2 + muzzle2, and an A/B render at f285 with the contact shade zeroed moved at most 16/255 on
row y620 - the near-black stem groove (47,5,15) is there with the shade off too, and the ORIGINAL
darkens at the muzzle silhouette as well (reference/frames/285.jpg y620 x310-360:
(101,42,44)(109,53,54)(106,51,57)(100,47,57)(131,73,71)(121,58,49)). Verdict: the original's own
muzzle-side shading + the accepted s429 T-relief residual. A 1.85x widening of the contact-shade
fade was tried and REVERTED (it moves <= 16/255; the task's 1.34x stands).

**Code is byte-identical to the s429 state** (git diff empty after the revert), so s429's proofs
carry over unchanged: f10/f20/f36/f44 pixel-identical to e97d23b (worktree recipe, max diff 0) and
check 69/69 (session-start base out/check-t95a-s430-base.log, end out/check-t95a-s430.log).
shots/still/0285.jpg, 0312.jpg, 0225.jpg were re-rendered with the spec code at 12 samples.

The head itself: `src/models/capybara.js` headNew group under headIn (muzzle2 squared egg +
1024x768 front-half picture with the raised-bar/pressed-stem T, face2 96x72 with the contact shade
and the .001-.014 visor line, thin goggle rim + round spark2, egg-laid eye dashes + fat arches,
lathe ear cup + hollow disc, thinner headphone ring), gated on/off per frame in main.js applyShot
at tf >= 50; applyRiderT73 drives face2's vertex colours from `face2Geo.userData {wb, ws, cm}`
(recomputed from scratch every frame, NOT multiplied into existing colours).

**Outside the loop, a process committed T96 and T96b into .ai/tasks.md mid-session** (b5ed13a,
97ab06c; tasks.md only): the grooves and fountain of the big jump, and every plume one shaded
cloud. They sit AFTER T95c and before T22. My commit e7d1a38 landed on top of them and contains
only my decisions + tasks tick.

## Next step

T95c (trousers and boots) is the next [ ] task whose dependencies are done (T95a/T95b are [x];
T96/T96b wait behind it). Read its block in `.ai/tasks.md` (items 1-5: hips inside the jacket hem,
puffy down-trouser outline by true distance with the ball at the lower end undone by the stretching,
one blue for shaft+collar+shoe with the oval pads and no buckles, shaft height factors, the white
toe and ankle pad windows, the sole factors per shot). Its Done-when names 31 sheets (hem-to-board
>= 400 px) plus every frame of f340-361 and f392-418, the f10/f20/f36/44 identity, and check 69/69
("above all feet, joined, build and rightside"). Start with `node tools/film.mjs check` (69/69 at
this writing), then build the Done-when sheets the way T95a did (probe the boxes, a sheet script in
out/, original above remake). The leg/boot geometry lives in capybara.js + body2.js (makeLeg2/
makeBoot2/trouserPaint/placeLegs2, gotcha s412) and the pose bridge in main.js applyShot (gotchas
s416/s419/s420); the old trousers/boots are hidden at tf < 50 like the old head - a variant gate
the same way may be needed, or per-frame drivers, since f10/f20 (tf < 32) show the old legs.

## Carry-forward gotchas (still apply)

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
  (`__dbg` is also the error-log array). Project with view-space first: skip `v.z > -cam.near`
  and non-finite results, else a vertex at the camera plane yields +-Infinity and JSON null.**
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
- **s425: the T42 band's tail collapse makes zero-area triangles; the card interpolates the varyings
  BEYOND their corners - every corner input must be clamped in the fragment (main.js T94 block).
  The pre-bloom sweep probe is out/t94-ball.js (film.accum exposed, half-float decoded;
  y from the BOTTOM).**
- **s425: the lights-list flag-0 lights sit on the 79 string points (+2 px y); flag-1 = 115 new
  blur-only lights. k = (tf-634)/4 for the handover; the ribbons/beads keep kb = (tf-634)/6.**
- **s425: film.js DISC zone y's are BOTTOM-up; the task's zone numbers are TOP-down - convert.**
- **s424: glitter grains must hug the snow (y <= 0.016)** at S02's ~4 deg elevation.
- **s424: sparkle measurement recipe**: MedianFilter(21) high-pass + components at thr 4/8/12 +
  median peaks; two FIXED +50 dots at f38 (~152,952)/(~180,973) are PRE-EXISTING.
- **s424: the table's glitter strength values do not survive our pipeline** (band 0.60 + 0.50 r^5
  + flat-top profile in src/snow.js is calibrated; do not "restore" .05 + .30 r^5).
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
- **s417: f50+ invariance proof recipe: `git worktree add out/wtXX <baseline>`, symlink
  `ln -s ../../reference out/wtXX/reference`, `mkdir -p out/wtXX/shots/still`, same-sample stills
  in both trees, PIL max-diff, `git worktree remove out/wtXX --force`. (out/wt95a was removed in
  s430; a stray /tmp/wt-pre worktree exists in `git worktree list` - NOT ours, never read it.)**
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

- s430 -> the dark crescent beside the muzzle on strong-yaw frames: proven to be the original's own
  muzzle-side shading + the s429 T-relief residual (the pressed stem's groove walls read near-black
  at full res, e.g. (49,3,16) at f285 (320,620)); the original's cheek zone is wider and more
  uniform than ours. Left (the spec's .30-at-outline shade and the .0022 press stand).
- s430 -> f480's hood-top seam line and the tuft reading as 2 thick prongs vs the original's 3 fine
  (f225): old hood/tuft geometry from T07, not in the six items. f507's happy arches read fatter
  than the original's: spec item 4's numbers as given. The ear hollow disc reads flatter/darker
  than the original's soft interior: spec item 5's #2c1815 as given.
- s429 -> the headphone ring glows cyan at f58/f66/f125 where the original's cups read unlit
  silver (ringMat base emissive .25 + the glow track). The goggle lens veil reads milky against the
  original's near-clear lens and the rim + additive glow band reads wider than the original's thin
  line (lens alpha .105+.18t is T45/T73). The T relief and its outline line read crisper/stronger
  than the original's soft groove (the task's numbers implemented as given). Left.
- s429 -> `joined` flags 2 of 257 frames under 0.6 head-widths (S07 176-200, 0.59 at f176; the
  gate caps 5 and PASSES) - the new head box narrowed the margin; watch it if the head moves again.
- s429 -> f516: the head is out of picture in BOTH films (the original's key 516 carries no
  head/body box, board only); f496: the remake's head clips the left edge. The Done-when's
  "head >= 500 px" cannot apply at f516; its sheet shows the right-edge strip.
- s428 -> the original keeps a brighter teal goggle/hood rim at f470 than the remake's spec
  .30 roll; the f458 hood rim also reads a touch weaker at 1x.
- s427 -> the old jacket keeps its two drawcords and the zip puller (the task names neither; only
  teeth and the pocket pullers go). The reference f129 shows a toothed zip chain at 1x but the
  task text is the spec: plain band, no teeth.
- s426 -> the old string dots sit over the snow (original's hug the dark tree edges) so they read
  a touch softer/paler even when warm; the 3 px points take over from f638. Accepted.
- s424 -> accepted: f38's lower glitter-crop band reads smoother than the original's faint
  sparkle there; f38's thr8 component count 15 vs the original's 33.
- s424 -> PRE-EXISTING, unowned: two fixed bright dots at ~(152,952) and ~(180,973) at f38.
- s423 -> accepted: the sun glow keeps +16/255 at 80-140 px over the original's profile.
- s423 -> accepted: scene-1 powder fan reads clumpier; scene-1/2 trees read darker/greener.
- s421 -> open nuance: at f42 the right gradient / hem-roll salmon reads ~1.3x stronger.
- s420: the mid-chain ladder sits 4-8 px right of the original's at f36.
- s419 -> accepted: arm junction keeps 5-6 px sky slits at 1x; egg centre ~(472,437).
- s418 -> the scene-1 front rim arc is a distinct tan band ~7 px vs ~10-12 px.
- s417 -> unowned nuance: the board side reads pale pink at f36/f42 vs crimson; hem roll thinner.
- PRE-EXISTING, not a rider-part fault: at the S01/S02 keys the rider reads ~1.1-1.18x large in
  frame; at f42 the jacket silhouette sits ~8 px right.
- s415: banner2026 at f0 projects ~35 px higher and ~33 px taller than the original's key box.
- s414: hem-bottom cream outline left as it is. s411/s410/s409/s407-s365 families as before.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white; do
not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t95a-sheet.py + out/t95a-headbox.js + out/t95a-fNN.png** (the 24 Done-when sheets, head
  boxes typed in BOXES), **out/t95a-h125.png / -h84.png** (2x head side-by-sides),
  **out/t95a-516.png**, **out/check-t95a-s429-base.log / out/check-t95a-s429.log** (69/69),
  **out/check-t95a-s430-base.log / out/check-t95a-s430.log** (69/69),
  **out/t95a-s430-probe.js** (raycast over the visible chain), **out/t95a-s430-285-crop.png /
  -285-ref-crop.png** (remake and original muzzle crops at f285), **out/still-t95a-*.log**.
- **out/t95-s428-hem-0399.png / -0402.png**, **out/check-t95-s428*.log**, shots/compare/b2-* b3-*
  b4-* a1-* S12-rider-* .jpg, **out/t95-s427-cuff.png**, **out/t94-ball.js**,
  **out/t92-glitter-*.js, out/t92-cloth-*.js, out/t92-gate-probe.js, out/t92-sheet.py,
  out/t92-sundir.js.**
- Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t f36` (seek is ASYNC, await it;
  --t takes SECONDS or fN). `still fN --samples N`, `compare Sxx`, `strip`, `object <name>`,
  `check` ~75 s, timeout 240-400, write out/check-*.log.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; keys exist only at measured key frames
  (58/104/... are NOT keys - probe head boxes instead). shots/ and reference/frames NOT in git.