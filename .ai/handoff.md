# Handoff

## Current state (session 417 end)

**T91c is DONE (s417).** The new trousers and boots of frames 0-49 are built, wired AND polished:
`makeLeg2/makeBoot2/placeLegs2/trouserPaint` in src/models/body2.js, holders in capybara.js,
visibility + bootPtr + seat2 mirror in main.js (the visibility block stays AFTER the pose block).
s417's polish: knee pads rebuilt as a patch warped ONTO the tube (stitched outline + four cross
ridges as bumps of the same mesh, tilt folded in-plane, base 0.0036 above the nominal radius so the
0.0026 folds never swallow it); the black band under the hem was **seat2** - a raw SphereGeometry
under paintMat reads aMul/aMask as 0 and renders black - baked now and shrunk to 0.7/0.8 inside the
baggier tubes, and the jacket's lining cap shrank (its old front z 0.1075 poked through the crotch
as a dark wedge); tube radii at 1.22x with 0.0026 folds + a feathered dark thigh-crease ribbon
aimed at the other leg every frame by placeLegs2; the boot shaft keeps full width to its top and
the collar roll sits at the shaft cross-section centre (z 0.0415 - the ring at z 0 stuck out behind
as a tab); straps thinner with a square buckle and one prong; left pad raised to 0.5.
Verified: 2x sbs sheets at f24/f31/f36/f42/f48 (out/t91c-sbs-*.png) + a 3x pair at f36
(out/t91c-3x-036.png): pads with ridges, two buckled straps, notched sole at the original's places
(landmark-relative ~5 px at 1x); no hole trousers/boots/board; f50/f57/f123 pixel-identical to
9b4d016 (worktree diff, max 0); `check` 69/69 twice (out/check-s417.log, out/check-s417-final.log),
feet/joined/legs/boots/build/cloth pass, errors none, player 60.

## Next session's order

1. **T91d** (per-scene colours + whole-figure verification) - now the first open task. Its list:
   colours.scene2 for every part + colours.scene1 overrides; the whole Done-when sheets of T91
   (figure at 3x at f1/f6/f14/f24/f31, whole figure f32/f36/f42/f48, zip at 4x, legs/boots/board at
   3x); the s413 board residuals (scene-1 flower row ~5 px low, front rim arc half the original's
   height on f24) and the s417 residuals (pad channels fainter than the original's lit quilt -
   unlit paint has no AO, so a mul contrast per channel is the only lever; board side pale pink at
   f36/f42 vs the original's crimson; hem roll thinner than the original's round one).
2. Then T91e, T92, T94, T95, T95b, T22.

## Carry-forward gotchas (still apply)

- **s417: paintMat reads the baked aMul/aMask; ANY geometry under it must go through bakedGeo/
  paintFrom - a raw primitive reads them as 0 and renders BLACK (the seat2 band under the hem).**
- **s417: the pad patch base (0.0036) must stay above the tube fold peaks (0.0026); when changing
  the fold amplitude, re-check the pad base or the cloth swallows the pad.**
- **s417: ss(a, b) without its x argument returns NaN and kills the mesh silently (only a console
  error when something computes bounds); NaN geometry simply does not draw.**
- **s417: the boot collar torus sits at the shaft cross-section centre (z ~0.0415 at y 0.1245); a
  ring at z 0 protrudes behind the shaft as a tab. The shaft's inward top curl is gone - do not
  re-add it, the collar caps a neck then.**
- **s417: f50+ invariance proof recipe: `git worktree add out/wt9b 9b4d016`, symlink
  `ln -s ../../reference out/wt9b/reference` (the tool refuses without reference/), still f50 f57
  f123 --samples 4 in both trees, PIL max-diff, `git worktree remove out/wt9b --force`.**
- **s416: the T91c visibility block in applyShot must stay AFTER the pose block** (riderCentres
  caches the boot centres from the old boots' meshes on its first call; hide them earlier and the
  cache goes NaN and the neck tube + body matrices die for every frame).
- **s416: boots hide per MESH and per GROUP** (the tool's walks read mesh.visible only; the renderer
  honours ancestors - both flags are needed for the swap).
- **s416: the leg tube's origin is the boot point** (s=0 boot, s=1 hem, scale.y = L; pad at
  padS*L). Do not "fix" it by moving the group to the hem.
- **s415: JACKET.zip.slider.y does not follow the ladder's linear y map - raising it buries the
  slider in the neck curve (visible body moves DOWN). Keep 0.458; only barsTo was fixable.**
- **s415: the sleeve lathe end must end INSIDE the mitten egg (profile [0.02,-0.15] start); a
  fatter end shows a hard rim ~25 px before the cuff.**
- **s415: a quick read of a downscaled 3x sheet can mislabel its grid - measure stripe bands with
  the grid crops (out/s415-f36-grid-*.png) or 4x NEAREST zooms, never by eye on a resized sheet.**
- **s415: the puller tab renders dark (downward face unlit); its place is right. Brightness is
  T91e, do not move it.**
- **s414: the stripe rings' y is NOT the table's - my jacket covers the sleeve top, so the rings
  sit at [-0.035,-0.0525] (visible sleeve, original's pixels at f36). Do not "restore" the table's
  [0.001,-0.0125]: the rings disappear into the jacket again.**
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
  T90_HANDS in make-t15m-data.mjs) + one hem row in hemtrack.js; regenerate, never hand-edit.**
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
  renderer for raycast probes (window.__film has no scene).**

## Residuals accepted, not tasks

- s417 -> T91d: pad channels read fainter than the original's lit quilt (unlit paint: mul contrast
  per channel is the only lever); board side pale pink at f36/f42 vs the original's crimson; hem
  roll thinner than the original's round roll; right boot's collar shows a small step at f48.
- PRE-EXISTING, not a rider-part fault: at the S01/S02 keys the rider reads ~1.1-1.18x large in
  frame (banner and props match; size gate 99%) - a camera/scale read of T03d2/T03d3; it bounds how
  tight any part-vs-original crop comparison can get on those frames.
- s416 -> T91c (closed): pads/legs/boots polished as above.
- s415 -> T91e: puller tab dark at f36 (place right); scene-2 cuff ridge + mitten egg ~25 px
  towards the shoulder; zip bars a shade bright/thick; pocket bar rows read as dashes; jacket
  cloth lacks the original's warm lit side + soft right rim; stripe band tops 8 px low at f36.
- s415: banner2026 at f0 projects ~35 px higher and ~33 px taller than the original's key box;
  the place gate's median/p90 absorbs it; pre-existing since T02, a prop polish item, NOT a
  rider part.
- s414: hem-bottom cream outline left as it is (1-2 px at 1x).
- s413: f24 flower row ~5 px low and front rim arc half the original's height (T91d verifies);
  board unlit two-tone finish (T91d).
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

- **out/t91c-sbs-{0024,0031,0036,0042,0048}.png**: original 2x leg crop (top) over my 2x crop of
  the same box (100,520,560,880) (bottom). **out/t91c-3x-036.png**: 3x pair (box 150,560,410,740).
  **out/t91c-legs-{024,031,036,042,048}.png**: the ORIGINAL's 2x crops (the comparison target).
- **out/check-s417.log / out/check-s417-final.log**: 69/69 after the s417 polish (the start log of
  s416 was out/check-s416-t91c-start.log, also 69/69).
- Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t f36` (seek is ASYNC, await it;
  --t takes SECONDS or fN). window.__film.objects: head/body/board/bootL/bootR; window.__dbg:
  scene/camera/THREE for raycasts; body.children hold legs2 holders (userData.v1/v2 + crease),
  board.children hold the boots2 holders. `still fN --samples N`, `compare Sxx`, `object <name>`,
  `check` ~2 min, timeout 240-400, write out/check-*.log.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.