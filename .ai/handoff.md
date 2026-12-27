# Handoff

## Current state (session 420 end)

**T91e is DONE ([x]).** The jacket/arms look polish is closed and verified; T91f was added for the
cloth-warmth residuals it could not own. What session 420 changed:
- **The missing zip slider at f36 was the neck tube, not the slider.** The tube's front ring (fitted
  to the OLD jacket's chest, 0.129 deep) sat ~2 cm in front of the new slimmer jacket; the same-colour
  painted tube (neckTube2) hid the slider behind a plain blue bulge (raycast probe: a 320-vert mesh,
  i.e. the 10x32 neckGeo, 0.0216 in front of the slider centre). Fix at the window: `unifyRider` and
  `updateNeckTube` (src/models/capybara.js) take `slimNeck`; main.js passes `tf < 50 - 1e-6`; with it
  the lower ring's front depth is 0.129 - 0.070*frL and the middle control point's radial term
  0.012 - 0.075*frC (was 0.016 / 0.030). f50+ keeps the old numbers (old jacket + old tube fit) and
  is pixel-identical.
- **Slider + puller re-anchored to the original's f36 pixels** (src/models/body2.js JACKET.zip):
  slider y 0.458 -> 0.4435 and standing 0.0035 PROUD of the cloth (sunk in the curved lathe it showed
  half its height), half [0.0098, 0.0155]; puller y 0.410, halfHeight 0.020, halfWidths
  0.008/0.0095, hole [0.0076, 0.0052, -0.0155] (the hole's absolute height is unchanged by the
  halfHeight change: hole abs = yT + hole[2] - halfHeight). f36 probes: slider centre x 251 vs the
  original's 252, slider y 426-440 vs 424-444, tab 445-460 vs 446-468, slot 458-465 vs 462-467,
  chain top 470 vs 474.
- **Chain density**: the furrow shade deepened (mul 1 - 0.28*fac -> 1 - 0.40*fac, jacket lathe) and
  COLS2.bar light/edge lifted to [206,197,204]/[232,222,228] so the teeth read bright silver in dark
  gaps (the original's chain peaks 214-240).
- Verified: the 4x zip/puller/pockets crop and the 3x sleeve crop looked at; scene-1 sheets
  f1/f14/f24/f31 (out/t91d-fig-fNN.png) keep their structure (ladder + slider at the ladder top,
  pockets, stripes, mittens, boots, board; no neck-bulge artefact); f50/f57/f123 pixel-identical to
  f986964 in a worktree (max diff 0); `check` 69/69 at start (out/check-s420-base.log) and end
  (out/check-s420-final.log).
- NOT done, owned by T91f: the jacket cloth's warm lit side and the original's soft right rim do not
  read at f36 (uSideX mixes COLS2.jacket.edge [97,72,104], a dark mauve, at edgeStrength .85 where
  the original's band is a light warm cream; the 2x torso crop out/t91e-crop-f36-330-430.png shows
  flat indigo vs the original's warm edge), and the mitten egg has none of the original's warm top
  light (flat dark indigo vs warm mauve).

## Next session's order

1. **T91f** (new): measure the original's warm lit side / right rim / egg top light at f36 and f42
   with PIL probes on the 2x torso crop box (330,430)-(560,620), then tune COLS2.jacket.edge /
   edgeStrength / sideX (or the uSideX sign term in the body2 paint shader) and COLS2.mitten;
   re-check the colour gate's rider boxes; done-when in tasks.md.
2. Then T92, T94, T95, T95b; T83 and T85 are old optional residuals that sit after T22 in the file -
   do them before T22 (the final review), not after.

## Carry-forward gotchas (still apply)

- **s420: slimNeck is a WINDOW (tf < 50) inside updateNeckTube; do not make it unconditional (f50+
  would change) and do not "restore" the 0.129/0.030 front terms in 0-49 (that bulge hid the slider).**
- **s420: a zip part on the curved lathe must stand PROUD of the cloth (~0.0035) or the curve swallows
  half its height; the s415 "keep slider.y 0.458" rule was a symptom of the neck bulge and is void.**
- **s420: the 3x LANCZOS sleeve sheet exaggerates the arm-junction wedge into an "open pipe + floating
  egg"; trust 1x silhouette run probes (bright/indigo/sky classification per row) - the arm is
  continuous at mid heights, the wedge is a 16 px sky run at y460 and 2-3 px at y425/y455.**
- **s419: aimHands puts the egg exactly at _at only when the egg offset equals the reach
  (ARM.mitten.y == -ARM.reach); raise reach without moving the egg and the egg lands short of the
  aim point by the difference.**
- **s419: the sleeve taper inside the egg span must stay under the egg's own radius (egg half
  [.0325,.037,.0325] at its centre): a fatter row shows a hard rim at the cuff (s415), a thinner one
  a sky slit (s419).**
- **s419: uSideX in the body2/head2 paint shader is a signed side-rim weight (default 0 = the old
  unsigned term); scene 1 parts must keep it 0.**
- **s419: S02 hand rows live in T91E_HANDS in scripts/make-t15m-data.mjs; regenerate riderdata.js
  with the script, never hand-edit it (s405 rule).**
- **s418: the scene-1 leg yaw turn is +turnAboutItsOwnAxis*D2R (-32 deg) - flipping it back to the
  minus sign swings the knee pads to the camera/right, away from the original's picture-left pad.
  Scene 2 must stay at yaw 0.**
- **s418: the pad patch base (0.0036) must stay above the tube fold peaks (0.0026); when changing the
  fold amplitude, re-check the pad base or the cloth swallows the pad. The pad's quilt contrast lives
  in aMul (crest 1.04 / valley 0.80 / ring 0.18), not in geometry.**
- **s417: paintMat reads the baked aMul/aMask; ANY geometry under it must go through bakedGeo/
  paintFrom - a raw primitive reads them as 0 and renders BLACK (the seat2 band under the hem).**
- **s417: ss(a, b) without its x argument returns NaN and kills the mesh silently (only a console
  error when something computes bounds); NaN geometry simply does not draw.**
- **s417: the boot collar torus sits at the shaft cross-section centre (z ~0.0415 at y 0.1245); a
  ring at z 0 protrudes behind the shaft as a tab. The shaft's inward top curl is gone - do not
  re-add it, the collar caps a neck then.**
- **s417: f50+ invariance proof recipe: `git worktree add out/wt9b <baseline>`, symlink
  `ln -s ../../reference out/wt9b/reference` (the tool refuses without reference/),
  `mkdir -p out/wt9b/shots/still`, still f50 f57 f123 --samples 4 in both trees, PIL max-diff,
  `git worktree remove out/wt9b --force`.**
- **s416: the T91c visibility block in applyShot must stay AFTER the pose block** (riderCentres
  caches the boot centres from the old boots' meshes on its first call; hide them earlier and the
  cache goes NaN and the neck tube + body matrices die for every frame).
- **s416: boots hide per MESH and per GROUP** (the tool's walks read mesh.visible only; the renderer
  honours ancestors - both flags are needed for the swap).
- **s416: the leg tube's origin is the boot point** (s=0 boot, s=1 hem, scale.y = L; pad at padS*L).
  Do not "fix" it by moving the group to the hem.
- **s415: a quick read of a downscaled 3x sheet can mislabel its grid - measure stripe bands with the
  grid crops (out/s415-f36-grid-*.png) or 4x NEAREST zooms, never by eye on a resized sheet.**
- **s414: the stripe rings' y is NOT the table's - my jacket covers the sleeve top, so the rings
  sit at [-0.026,-0.0435] (s419 shift of the s414 [-0.035,-0.0525]; visible sleeve, original's
  pixels at f36). Do not "restore" the table's [0.001,-0.0125]: the rings disappear into the
  jacket again.**
- **s414: body.userData.hands must name the VISIBLE variant's mittens (s1 <32, s2 32-49, old
  after): the tool's box walk skips invisible meshes and would feed the build gate an empty box if
  it pointed at a hidden mitten. Only visibility flags and userData pointers change per frame -
  never a material (T90/s406).**
- **s414: the old jacket's collar is hidden 0-49 (its front pokes past the slimmer new jacket);
  the painted neck tube (neckTube2, sharing neckGeo) covers the neck in the same window. The neck
  geometry carries aMul/aMask now - updateNeckTube only writes positions.**
- **s413: board canvas colours must go through pc() (invert + sRGB encode) in body2.js; raw
  picture colours on the canvas read bright/saturated. Thickness .019, not the table's .0125. The
  stripe zone is the whole rounded side (j 7..11 / 18..22) with c = 1 at the deck junction; +z
  maps yC = y0+(c+1)/2*h, -z yC = y0+(1-c)/2*h - mirroring them cost one render.**
- **s413: the old tall boot's sole renders near-black at f40 (#1b1c22, T77c) - do not "fix" it in
  a board pass; T91c replaced the boots for 0-49 (done).**
- **s412: the new board hangs in the board group as board2s1/board2s2 (hidden by default); the
  OLD slab is board.userData.mesh and is hidden while a variant is on. The ground walk (main.js)
  reads visible meshes, so it follows the SEEN board automatically - do not re-hide the old mesh
  for tf>=50 elsewhere.**
- **s412: body2.js exports invert/paintMat/bakedGeo/flatMul/flatMask/makeJacket2/makeArm2/
  jacketPaint/ARM/makeLeg2/makeBoot2/trouserPaint/placeLegs2 - reuse them instead of copying.**
- **s412: scene1 pose/hem are typed (T91_POSE in make-t49-data.mjs, hem rows in hemtrack.js);
  the generator reproduces pose.js - never hand-edit src/pose.js.**
- **s411: head2's hood edge term is driven by n.y only (uSideW=0); do not assume the spec's signed
  (x + .35 y) side factor. The top-left interior warm wash is unreachable with one light + edge.**
- **s410: the headphone shell position sign trap: HEADPH.middle[0] is SIGNED (-0.15); with a
  single near cup the shell must use -s*middle[0] + rotation -s*PI/2 while disc/ring use
  s*(abs+out).**
- **s409: the pose rows place cHeadOld; riderCentres must keep using cHeadOld for the new head too.**
- **s408: the glint place solve must use per-frame min-norm deltas averaged over f34/42/48.**
- **s407: the 3x LANCZOS sheets LIE about small parts: probe pixels with PIL at eval-projected
  coordinates before rebuilding a part.**
- **s406: head2 paint is a ShaderMaterial - shadefill.js skips it. Never assign a material per
  picture in applyShot; only visibility flags and userData pointers change per frame.**
- **s405: the tool's head-box walk skips any node with visible=false; capybara.js centreLocal/
  headVerts are ancestor-aware - keep them so.**
- **s405: T90 data lives in generator override tables (T90_POSE/T90_CALM in make-t49-data.mjs,
  T90_HANDS/T91E_HANDS in make-t15m-data.mjs) + one hem row in hemtrack.js; regenerate, never
  hand-edit.**
- **s404: per-shot track/tree overrides live in scripts/gen-background2.mjs;
  reference/background2.json is READ-ONLY. footRef/topMax are recomputed by the generator -
  never hand-edit src/background-data2.js.**
- **s399: the `stay` gate measures HORIZONTAL movement only; the tree/hill band is RIGID.**
- **s398: src/sky-corners.js exports SKY_GRID; DO NOT run scripts/solve-sky.mjs. The film's colour
  round inverts in closed form; uR is 0 for S01-S15.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4; any hard [N,N]
  window at a shot's first frame must be widened. seek() IS async: await it inside eval.**
- **s393: N/30*30 lands on N or N+4e-14 - any hard [N,N] window needs the +-1e-6 epsilon.**
- **s389: thingH measured; scale = H/thingH is exact.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first.**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the include NAME.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check.**
- **s381: a pose/occlusion flag read on a compare sheet (0.5 scale) can be false - verify full-res.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string in meshphysical.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py.**
- **s376: clouds.js scratch regions are BASE = [0,3000,6000]; cloud point sizes are PIXELS.**
- **s375: GLSL in src/*.js AND any .mjs generator lives inside JS strings - a backtick anywhere in
  a shader or comment terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter .visible
  along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare`/`still` take f-PREFIXED
  frames; still writes shots/still/NNNN.jpg. Reference frames are reference/frames/NNN.jpg
  (THREE digits), stills four. Render is 720x1280 portrait.**
- **s365: `alike` cap is 2 misses. s367: a 6 px shader feature is invisible in 360x640 JPEG sheets.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps full albedo; materials already having emissive are
  SKIPPED; MeshBasicMaterial is never touched; a mapped material's fill colour is frozen at init.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot is a miss
  (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**
- **tools/film.mjs eval takes ONE expression (it wraps the argument in parens): write probes as
  `(async () => { ... })()`, never as a statement list. window.__dbg carries scene/camera/THREE/
  renderer for raycast probes (window.__film has no scene). A Raycaster over the scene needs
  `rc.camera = camera` or Sprites throw.**

## Residuals accepted, not tasks

- s420 -> T91f (open): the jacket cloth's warm lit side + soft right rim and the mitten egg's warm
  top light do not read at f36 (flat indigo vs the original's warm cream edge and warm mauve egg;
  2x torso crop out/t91e-crop-f36-330-430.png); the mid-chain ladder sits 4-8 px right of the
  original's at f36 (xAtY slope/offset nuance, not in the done-when).
- s419 -> accepted: the arm junction keeps 5-6 px sky slits at 1x (2-3 px at y425/y455, a 16 px sky
  run at y460 at the bottom edge) where the original's soft blur is continuous; the cuff roll reads
  ~10 px left of the task's ridge numbers (mine 416-449 vs 435-460) - moving it further along the arm
  is impossible without it entering the egg span with a radius over the egg's (hard rim); the egg
  centre ~(472,437) vs the original blob's (478,440-445).
- s418 -> the scene-1 front rim arc is a distinct tan band ~7 px where the original's is ~10-12 px
  plus a crimson underside band (my flower->board-bottom stack is 16 px, the original's 37 px with
  the arc at its top): the scene-1 deck foreshortens more than the original's - a pose-slope
  re-fit, not paint; tipRise 0.018->0.034->0.045 gave no thickening (reverted). The scene-1 tip
  cream is widened (c -0.52..0.5) for this; scene 2 keeps the spec breaks.
- s417 -> unowned nuance (no task yet, candidate for a board-polish pass): the board side reads
  pale pink at f36/f42 vs the original's crimson (rim stripes thin/pale at 1x, same family as the
  nose arc); hem roll thinner than the original's round one; right boot's collar shows a small
  step at f48. None moves a gate; do not spend a session on them alone.
- PRE-EXISTING, not a rider-part fault: at the S01/S02 keys the rider reads ~1.1-1.18x large in
  frame (banner and props match; size gate 99%) - a camera/scale read of T03d2/T03d3; it bounds how
  tight any part-vs-original crop comparison can get on those frames (pad sizes at f24 are
  grazing-view compressed, cos 44 deg).
- s415: banner2026 at f0 projects ~35 px higher and ~33 px taller than the original's key box;
  the place gate's median/p90 absorbs it; pre-existing since T02, a prop polish item, NOT a
  rider part.
- s414: hem-bottom cream outline left as it is (1-2 px at 1x).
- s411: hood top-left warm wash -28R at (120,170) f40; ear hole dark donut; goggle rim a shade
  thick at 3x; face a shade saturated + face-low at f40/42.
- s410: stem +10-12 px right; muzzle ~8 px large; face left rim covered by hood; hood top-right
  ~10 px inside; f32 head y+16; ring band a touch larger.
- s409: glint core smaller than the original's (centroid within 6 px).
- Earlier families (s407-s365) as in previous handoffs.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white; do
not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t91e-crop.py**: original|remake crop sheet, `python3 out/t91e-crop.py f x0 y0 x1 y1 zoom`
  -> out/t91e-crop-fNN-x0-y0.png (LANCZOS). Crops used for T91e's done-when: 36 (225,415,290,645) 4x
  zip, (155,480,365,600) 3x pockets, (370,350,560,520) 3x sleeve, (330,430,560,620) 2x torso.
- **out/t91d-sheet.py**: whole-figure sbs sheets (scene-1 frames 3x, scene-2 1.8x) ->
  out/t91d-fig-fNN.png; needs shots/still/NNNN.jpg rendered first.
- **out/t920-slider.js**: slider-mesh raycast probe (size-filter the 0.0196x0.026 box, project,
  list visible hits with distance/chain) - `node tools/film.mjs eval "$(cat out/t920-slider.js)" --t 1.2`.
- **out/t91e-frames.js**: per-frame aim probe (sW, L, dRay, disc, egg screen, target screen).
  **out/t91e-zipmesh.js**: slider/hole screen boxes. **out/t91e-orig-egg-6x.png / -rem-egg-6x.png**.
  **out/t91e-f36-half.png** (stale, pre-s420). **out/t920-neck-6x.png**, **out/t91e-slider-8x.png**.
- **out/t91d-pad-f24.png / -f36.png**, **out/t91d-zip-f36-4x.png**, **out/t91d-board-f24-6x*.png**,
  **out/t91c-sbs-*.png**, **out/t91c-3x-036.png**, **out/t91c-legs-*.png**.
- **out/check-s420-base.log / -final.log**: 69/69 at s420 start (post-s419 edits) and end.
  **out/check-s419-start.log**: 69/69 before the T91e edits.
- Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t f36` (seek is ASYNC, await it;
  --t takes SECONDS or fN). window.__film.objects: head/body/board/bootL/bootR; window.__dbg:
  scene/camera/THREE for raycasts; body.children hold legs2 holders (userData.v1/v2 + crease),
  board.children hold the boots2 holders; jacket2/arms2 hang under torso->shear (traverse, do not
  scan body.children). `still fN --samples N`, `compare Sxx`, `object <name>`, `check` ~2 min,
  timeout 240-400, write out/check-*.log.
- Pixel probes: classify per row over a TIGHT box (arm: indigo b>r+25 & b>70, sky r>150 & g>130;
  metal: sum>430 bright / >300 mid) and print runs - the junction and the zip read exactly this way;
  a 3x LANCZOS sheet over-reads both.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.