# Handoff

## Current state (session 424 end)

**T92 is DONE ([x]).** The last open item - the scene-2 glitter - was fixed and verified this session:

- **Positions were the first fault**: the 42000 grains sat in a +-55 m box (~3.5 grains/m^2) while
  the S02 camera (y 0.2, moves 0.45 m over f32-f49) sees a 236 m^2 ribbon of snow. Footprint
  measured by unprojecting every 8th pixel of f32-f49 onto y=0 (out/t92-glitter-foot.js, rays
  0.25-60 m), merged into 21 rectangles typed as GLITTER_RECTS in scripts/make-t92-data.mjs and
  read as T92.glitterRects by src/snow.js. 42000/236 = ~178/m^2 -> ~75-90 grains in the 1x crop
  (the probe before the fix counted 2).
- **Amplitude/profile were the second fault**: the table's .05 + .30 r^5 is an additive in linear
  light on ~0.44-linear snow; in our ACES pipeline it reads +1-2/255 (invisible) and its tail
  saturates to +50 dots. The original's crop carries 114/33/14 components at thr 4/8/12 with median
  peaks 6/11/15, max 20. Kept the formula's SHAPE: strength band 0.60 + 0.50 r^5, flat-top profile
  smoothstep(0.5, 0.28, d) (a cone left 1-2 px pinpoints; the original's are ~4 px soft discs).
  After: f38 116/15/7 peaks 5/9/15, f46 131/35/12 peaks 6/10/17 - on the original's curve.
- **Grains hug the snow** (y 0.006-0.016, was 0.02-0.05): at the ~4 deg camera elevation a grain
  3 cm up projects onto snow a metre behind it, so grains over lit snow sparkled on the leg-shadow
  band where the table says nothing in shade (out/t92-glitter-band.js). Hugging fixes the gate.
- **Verified**: 1x crop sheet out/t92-P-glitter.png and half-size stacks out/t92-O1/O2/O3
  (f32 f34 f38 f42 f46 f49) looked at: fine warm sparkle on the lit snow, shade band clean, sun disc
  + glow, tree colours, leg shadows and tip patch untouched. check 69/69 exit 0
  (out/check-s424-final.log). Snow is shared but the grains only draw in S02 (grains.visible = s2).

**Next in order**: T94 (white balls in scene 12; lights/letters/gates/shadows of the closing
picture), then T95, T95b. T83 and T85 are old optional residuals that sit after T22 in the file -
do them before T22 (the final review), not after.

## Carry-forward gotchas (still apply)

- **s424: glitter grains must hug the snow (y <= 0.016)**: at S02's ~4 deg elevation a grain 3 cm up
  projects onto snow a metre behind it and the light^2 shade gate then misses the shadow band.
- **s424: sparkle measurement recipe**: MedianFilter(21) high-pass + connected components at thr
  4/8/12 + median peaks (python, out/ scripts inline); shots/still/*.jpg is JPEG and DOES keep +4/
  255 dots. Two FIXED +50 dots at f38 (~152,952) and (~180,973) are PRE-EXISTING, not glitter -
  prove any dot question with a grains.visible=false render before chasing it.
- **s424: the table's glitter strength values do not survive our pipeline** (ACES on 0.44 linear
  snow): the band 0.60 + 0.50 r^5 + flat-top profile in src/snow.js is calibrated against the
  reference crop; do not "restore" .05 + .30 r^5 without re-measuring the crop components.
- **s423: the gate table's width/clothHeight are FACE dims; measure the cloth with a FULL-VERTEX
  projection (out/t92-cloth-probe.js), never the 8 bbox corners (the z-curved ends over-read) and
  never compare a bbox height against clothHeight.**
- **s423: main.js's map-lean block owns banner rotation.x/y absolutely every frame; anything that
  resets the banner quaternion must run BEFORE it or only touch rotation.z.**
- **s423: the sun's three layers (sky lobes, veil, core) SUM; calibrate their combined radial
  profile against the reference with same-pixel luma diffs along two rays (out/t92-J style python),
  not by eye on a 0.5 sheet.**
- **s422: the probe trap: Box3.setFromObject(cloth) INCLUDES the label halo sprite; measure the
  cloth MESH's geometry box transformed by matrixWorld, and trust compare/check for the contract's
  numbers.**
- **s422: paintMat's VSH reads aMul/aMask; ANY geometry under it must carry them or renders BLACK.**
- **s422: the gate's posts carry the vertical stretch; do not "fix" the cloth's proportions -
  clothHeight is the cloth's natural picture height and the original's cloth centre sits at 0.58 of
  its width above the feet, the model's at 0.75.**
- **s421: the body2 paint shader's edge block is two coloured bands + rim; COLS1.jacket/COLS1.mitten
  must keep topW 0, edgeStrength2 0, rimStrength 0 or the warm bands leak into frames 0-31.**
- **s421: COLS2.mitten `from: 0` keeps the egg front indigo; restoring -0.6 turns the whole egg warm.**
- **s420: slimNeck is a WINDOW (tf < 50) inside updateNeckTube; do not make it unconditional.**
- **s420: a zip part on the curved lathe must stand PROUD of the cloth (~0.0035).**
- **s419: aimHands puts the egg exactly at _at only when the egg offset equals the reach.**
- **s419: uSideX in the body2/head2 paint shader is a signed side-rim weight (default 0); scene 1
  parts must keep it 0.**
- **s419: S02 hand rows live in T91E_HANDS in scripts/make-t15m-data.mjs; regenerate riderdata.js.**
- **s418: the scene-1 leg yaw turn is +turnAboutItsOwnAxis*D2R; scene 2 must stay at yaw 0.**
- **s418: the pad patch base (0.0036) must stay above the tube fold peaks (0.0026).**
- **s417: paintMat reads baked aMul/aMask; raw primitives render BLACK. ss(a,b) without x returns
  NaN and kills the mesh silently. The boot collar torus sits at the shaft cross-section centre.**
- **s417: f50+ invariance proof recipe: `git worktree add out/wt9b <baseline>`, symlink
  `ln -s ../../reference out/wt9b/reference`, `mkdir -p out/wt9b/shots/still`, same-sample stills
  in both trees, PIL max-diff, `git worktree remove out/wt9b --force`.**
- **s416: the T91c visibility block in applyShot must stay AFTER the pose block; boots hide per MESH
  and per GROUP; the leg tube's origin is the boot point.**
- **s414: body.userData.hands must name the VISIBLE variant's mittens; only visibility flags and
  userData pointers change per frame - never a material.**
- **s414: the old jacket's collar is hidden 0-49; neckTube2 covers the neck in the same window.**
- **s413: board canvas colours must go through pc() in body2.js; thickness .019.**
- **s412: the new board hangs as board2s1/board2s2; the OLD slab is board.userData.mesh, hidden while
  a variant is on; the ground walk follows the SEEN board automatically.**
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
- **s405: the tool's head-box walk skips visible=false nodes; capybara.js centreLocal/headVerts are
  ancestor-aware - keep them.**
- **s405: T90 data lives in generator override tables; regenerate, never hand-edit.**
- **s404: per-shot track/tree overrides live in scripts/gen-background2.mjs; reference/background2.json
  is READ-ONLY; footRef/topMax recomputed by the generator.**
- **s399: the `stay` gate measures HORIZONTAL movement only; the tree/hill band is RIGID.**
- **s398: src/sky-corners.js exports SKY_GRID; DO NOT run scripts/solve-sky.mjs.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4; seek() IS async.**
- **s393: N/30*30 lands on N or N+4e-14 - hard [N,N] windows need +-1e-6 epsilon.**
- **s389: thingH measured; scale = H/thingH is exact.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first.**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the include NAME.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check.**
- **s381: a pose/occlusion flag read on a compare sheet (0.5 scale) can be false - verify full-res.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string in meshphysical.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping.**
- **s376: clouds.js scratch regions are BASE = [0,3000,6000]; cloud point sizes are PIXELS.**
- **s375: GLSL in src/*.js AND any .mjs generator lives inside JS strings - a backtick anywhere in a
  shader or comment terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter .visible
  along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare`/`still` take f-PREFIXED frames;
  still writes shots/still/NNNN.jpg. Reference frames are reference/frames/NNN.jpg (THREE digits).
  Render is 720x1280 portrait.**
- **s365: `alike` cap is 2 misses. s367: a 6 px shader feature is invisible in 360x640 JPEG sheets.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps full albedo; materials already having emissive are SKIPPED;
  MeshBasicMaterial is never touched; a mapped material's fill colour is frozen at init.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot is a miss
  (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**
- **tools/film.mjs eval takes ONE expression (it wraps the argument in parens): write probes as
  `(async () => { ... })()`. window.__dbg carries scene/camera/THREE/renderer for raycast probes;
  window.__film has no scene. A Raycaster over the scene needs `rc.camera = camera` or Sprites throw.**
- **out/t92-sheet.py: `python3 out/t92-sheet.py OUT stack|side SCALE [X0 Y0 X1 Y1] f1 f2 ...` -
  original above/left, remake below/right; remake read from shots/still/NNNN.jpg (re-render first).**

## Residuals accepted, not tasks

- s424 -> accepted: f38's lower glitter-crop band (z -1.2..-2, inside the wide faint shade ellipse,
  keep 0.4 -> keep^2 0.16) reads smoother than the original's faint +3-6 sparkle there; f46 matches.
  f38's thr8 component count 15 vs the original's 33 (f46's 35 is on it).
- s424 -> PRE-EXISTING, unowned: two fixed bright dots at ~(152,952) and ~(180,973) at f38 (present
  with grains.visible=false; +44-51/255). Not glitter; not chased this session.
- s423 -> accepted: the sun glow keeps +16/255 at 80-140 px and +6-11 at 160-320 px over the
  original's profile and the disc centre reads -13; the table's decomposition cannot be made exact
  on top of my sky+bloom without leaving its typed numbers.
- s423 -> accepted: scene-1 powder fan reads clumpier (discrete puffs) than the original's smooth
  mist, and slightly narrower at f20-f31; scene-1/2 trees read darker/greener than the original's
  soft white pillows (T06 look family).
- s422 -> closed (gate height was a probe misread; face dims, full-vertex probe).
- s421 -> open nuance (no task): at f42 the right gradient / hem-roll salmon reads ~1.3x stronger
  and ~12 px wide where the original's is ~8 px; the egg centre stays ~6 px left (known).
- s420: the mid-chain ladder sits 4-8 px right of the original's at f36.
- s419 -> accepted: arm junction keeps 5-6 px sky slits at 1x; the cuff roll reads ~10 px left of
  the task's ridge numbers; the egg centre ~(472,437) vs the original's (478,440-445).
- s418 -> the scene-1 front rim arc is a distinct tan band ~7 px vs the original's ~10-12 px.
- s417 -> unowned nuance (no task): the board side reads pale pink at f36/f42 vs crimson; hem roll
  thinner; right boot's collar step at f48.
- PRE-EXISTING, not a rider-part fault: at the S01/S02 keys the rider reads ~1.1-1.18x large in
  frame (banner and props match; size gate 99%). At f42 the remake's jacket silhouette sits ~8 px
  right of the original's: compare warm bands by SHAPE, not by x.
- s415: banner2026 at f0 projects ~35 px higher and ~33 px taller than the original's key box;
  pre-existing since T02 (T92 re-places the gate per frame in S01 to the table, which matches).
- s414: hem-bottom cream outline left as it is (1-2 px at 1x).
- s411: hood top-left warm wash -28R at (120,170) f40; ear hole dark donut; goggle rim a shade thick.
- s410: stem +10-12 px right; muzzle ~8 px large; face left rim covered by hood; hood top-right
  ~10 px inside; f32 head y+16; ring band a touch larger.
- s409: glint core smaller than the original's (centroid within 6 px).
- Earlier families (s407-s365) as in previous handoffs.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white; do
not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t92-glitter-probe.js** (project the grains with the frame camera, count in the crop,
  histogram aStr), **out/t92-glitter-foot.js** (the visible-snow footprint + greedy rectangles),
  **out/t92-glitter-band.js** (which grains land on the shadow-band pixels),
  **out/t92-cloth-probe.js**, **out/t92-cloth-why.js**, **out/t92-gate-probe.js** (over-reads),
  **out/t92-sheet.py** (original/remake sheets), **out/t92-sundir.js**.
- **out/t92-P-glitter.png** (1x glitter crops f38/f46), **out/t92-O1/O2/O3.png** (half-size stacks
  f32-f49), **out/t92-N38-3x.png** (3x remake crop), **out/t92-g38-near/mid.png** (original crops).
- **out/check-s424-final.log**: 69/69 at session end; **out/check-s423-base.log / -final.log**: 69/69.
- **out/t91e-crop.py**, **out/t91d-sheet.py**: older crop/sheet helpers.
- Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t f36` (seek is ASYNC, await it;
  --t takes SECONDS or fN). window.__film.objects: head/body/board/bootL/bootR/banner2026...;
  window.__dbg: scene/camera/THREE for raycasts. `still fN --samples N`, `compare Sxx`, `strip`,
  `object <name>`, `check` ~75 s, timeout 240-400, write out/check-*.log.
- Pixel probes: classify per row over a TIGHT box; a 3x LANCZOS sheet over-reads both. For glow,
  same-pixel luma diffs along two rays from the centre. For sparkle, the component recipe above.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.