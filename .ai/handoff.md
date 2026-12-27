# Handoff

## Current state (session 423 end)

**T92 is PARTIAL ([~]) - one item left: the scene-2 glitter density.** Everything else of T92 is
coded AND verified this session:

- **Gate height question CLOSED, no code change**: the s422 "9% over" was a probe misread. The
  table's `gate` width and `clothHeight` are the cloth FACE dimensions; the original's own f0 cloth
  bbox (strict crimson mask on reference/frames/000.jpg) is x[112,572] y[450,560] = 461x111, whose
  height includes the same tilt spread (451*sin(1.07 deg) ~ 8.4 px) mine has. Full-vertex probe
  (out/t92-cloth-probe.js): face 451.2 x 102.0 vs table 451 x 101.7, centre <= 0.3 px, bbox height
  110.9 vs the original's 111; at f31 (tilt 0) the original's bbox h 75-77 matches clothHeight 76.9.
  The 8-corner bbox probe (out/t92-gate-probe.js) over-reads because of the cloth's z-curve; use the
  full-vertex one.
- **Sheets looked at**: scene 1 f0 f5 f10 f14 f20 f26 f31 (out/t92-A..E: gate place/width/height,
  shadow attached to the board, tree, powder fan, cloud all present and matching; powder reads
  clumpier and the trees darker/greener than the original's soft white - both pre-existing looks,
  not T92). Scene 2 f32 f34 f38 f42 f46 f49 (out/t92-B, G, G2, H, I): sun disc + warm glow in place,
  trees beside it keep their colours and red balls, both leg shadows to the lower left, the patch
  under the tip, glitter present. Strip f0-f31 (shots/strip/f0-f31.jpg): nothing jumps.
- **Sun glow recalibrated** (the sum of sky lobes + veil + core was +34/255 over the original at
  100 px): src/sky.js wide lobes now pow900*0.09 + pow160*0.022 (disc lobe pow6000*2.6 = the table's);
  src/opening.js core scalar = sunCoreTimes*0.35, veil material.opacity = 0.6. After: same-pixel
  diff peak +16.7 at 120 px, +6-11 at 160-320 px, centre -13..-3. Accepted as close as the table's
  decomposition allows on top of my sky + bloom; do not chase the last few points.
- **opening.js non-S01 reset NARROWED to rotation.z + mound scales**: main.js's map-lean block
  (~line 1604) writes the banner rotation.x/y absolutely every frame and updateOpening runs after it
  (~line 2097); the old quaternion.identity() erased the S16 lean (89 px at f540, proven by worktree
  diff vs 4c50f21). f50/f57/f540/f600 are now PIXEL-IDENTICAL to pre-T92 (worktree, 4 samples,
  max diff 0).
- **check 69/69** at session start (out/check-s423-base.log) and after all edits (out/check-s423-final.log).

**LEFT (the only open T92 item)**: the glitter. At 1x (out/t92-J-glitter.png, box (100,900)-(500,1200)
at f38/f46) the original's lit snow carries a fine continuous sparkle; the remake shows ~2 discrete
dots per crop although 42000 grains are coded per the table. Suspects, in order: (1) the grain
POSITIVE positions (gpos2 in src/snow.js ~lines 96-150) may not cover the foreground the crop sits
in; (2) the light^2 keep-factor (precomputed from SHADE_BLOBS.S02) may be ~0 where it should be 1;
(3) the point-size path in gmat2 (constant screen radius 1.7-3.2 px) may mis-size most grains.
Probe first: find the Points object with 42000 vertices in window.__dbg.scene, project gpos2 with
the f38 camera, count how many land in the crop and histogram gstr/grad; read the shader's point
size line. Fix only what the probe shows; the table's numbers (radius, colour, strength formula,
count) stay.

## Next session's order

1. Finish the glitter probe + fix above (one task session if needed); re-render f38/f46 stills and
   the 1x crop sheet; then a full `check` (69 lines) because snow.js is shared.
2. Then tick T92 [x] if the sheet shows the glitter, else keep [~] with a note.
3. Then T94, T95, T95b; T83 and T85 are old optional residuals that sit after T22 in the file -
   do them before T22 (the final review), not after.

## Carry-forward gotchas (still apply)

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
  `ln -s ../../reference out/wt9b/reference`, `mkdir -p out/wt9b/shots/still`, same-sample stills in
  both trees, PIL max-diff, `git worktree remove out/wt9b --force`.**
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

- s423 -> OPEN (IN T92): glitter density (see above).
- s423 -> accepted: the sun glow keeps +16/255 at 80-140 px and +6-11 at 160-320 px over the
  original's profile and the disc centre reads -13; the table's decomposition cannot be made exact
  on top of my sky+bloom without leaving its typed numbers.
- s423 -> accepted: scene-1 powder fan reads clumpier (discrete puffs) than the original's smooth
  mist, and slightly narrower at f20-f31; scene-1/2 trees read darker/greener than the original's
  soft white pillows (T06 look family).
- s422 -> in T92, now closed: gate height (probe misread).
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

- **out/t92-cloth-probe.js** (full-vertex cloth box vs table), **out/t92-cloth-why.js** (centre vs
  end columns, g0, depths), **out/t92-gate-probe.js** (8-corner, over-reads - do not trust heights),
  **out/t92-sheet.py** (original/remake sheets), **out/t92-sundir.js** (sunDir projection).
- **out/t92-A..J-*.png**: the s423 Done-when sheets (A/B full side-by-side, C/D/E gate crops,
  F shadow crops, G/G2/H sun, I legs, J glitter 1x).
- **out/check-s423-base.log / -final.log**: 69/69 at s423 start and end.
- **out/t91e-crop.py**, **out/t91d-sheet.py**: older crop/sheet helpers.
- Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t f36` (seek is ASYNC, await it;
  --t takes SECONDS or fN). window.__film.objects: head/body/board/bootL/bootR/banner2026...;
  window.__dbg: scene/camera/THREE for raycasts. `still fN --samples N`, `compare Sxx`, `strip`,
  `object <name>`, `check` ~75 s, timeout 240-400, write out/check-*.log.
- Pixel probes: classify per row over a TIGHT box; a 3x LANCZOS sheet over-reads both. For glow,
  same-pixel luma diffs along two rays from the centre (see decisions s423). For the glitter, count
  projected grains in the crop before changing anything.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.