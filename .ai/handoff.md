# Handoff

## Current state (session 415 end)

**T91b is DONE (s415).** The new jacket + arms (s414) passed their Done-when this session: the
sheets f1/f14/f24/f31 (50% blends of original+remake, rider region), f36 (4x/6x crops: zip stack,
pockets, sleeves) and f42/f48 (1x blends) were looked at one by one. Zip slider body top 6 px from
the original, ladder top 3 px (barsTo 0.404->0.388), puller tab at the original's place (450-470 vs
448-465, but it renders DARK - T91e), pockets +-5 px, two stripe bands per sleeve with x columns
within 3 px and tops within 8 px; no hole between jacket and trousers on any sheet; f50/f57/f123/
f250 pixel-identical to 696c4b1 (max diff 0, rendered at the detached commit and diffed); check
69/69 (out/check-s415-t91b.log).

What s415 changed (all in src/models/body2.js, committed c4c3f58):
- ARM.profile radii x1.25 (the original's sleeve reads ~72-77 px thick at f36 where mine read ~53)
  and the sleeve end tapered to [0.02,-0.15],[0.03,-0.14],[0.042,-0.125] so it sinks INSIDE the
  mitten egg (the old -0.128 end was fatter than the egg and showed a hard rim). Mittens NOT
  scaled (build gate mittHw at f12 is zero-tolerance).
- ARM.stripes.width 0.0088->0.0062 (the original's bands are 6-7 px fine at 1x, mine read 10).
- JACKET.zip barsTo 0.404->0.388 (ladder top 462->470, the original's 467).
- JACKET.zip slider/puller RESTORED to s414's y (0.458/0.4215/0.023) with a comment: raising
  slider.y buries the body in the neck curve (two renders: +0.02 and +0.028 both moved the visible
  body DOWN). Do not "fix" the slider by y again.

## Next session's order

1. **T91c** (trousers + boots), then **T91d** (per-scene colours + whole-figure verification + the
   s413 board residuals), then **T91e** (the look polish this session's residuals moved to), T92,
   T94, T95, T95b, T22.
2. Start with `node tools/film.mjs check` once before changing anything (expect 69/69).
3. T91c spec: one-tube legs (profileLeft/Right, bootPoint/hemPoint, scene2 parallel-to-picture
   rule, scene1 32-deg turn, soft folds, knee pads with stitched outline + cross ridges, darker at
   boot/hem) and boots (shaft rows, collar roll, higher heel, notched sole, two buckled straps,
   scene2 crumbs, scene1 scale/back) in body.userData.legs/hands from the start. The CURRENT
   trousers/boots at f24-f48 are the old ones: cream legs with a high knee pad on the left leg and
   blue boots with grey straps; the original's knee pads sit ~20-30 px lower and its boot shafts
   carry two buckled straps each (reference/frames/036.jpg crop (60,520,380,720) shows both).

## Carry-forward gotchas (still apply)

- **s415: JACKET.zip.slider.y does not follow the ladder's linear y map - raising it buries the
  slider in the neck curve (visible body moves DOWN). Keep 0.458; only barsTo was fixable.**
- **s415: the sleeve lathe end must end INSIDE the mitten egg (profile [0.02,-0.15] start); a fatter
  end shows a hard rim ~25 px before the cuff.**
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
- **s413: board canvas colours must go through pc() (invert + sRGB encode) in body2.js; raw picture
  colours on the canvas read bright/saturated. Thickness .019, not the table's .0125. The stripe
  zone is the whole rounded side (j 7..11 / 18..22) with c = 1 at the deck junction; +z maps
  yC = y0+(c+1)/2*h, -z yC = y0+(1-c)/2*h - mirroring them cost one render.**
- **s413: the old tall boot's sole renders near-black at f40 (#1b1c22, T77c) - do not "fix" it in a
  board pass; T91c replaces the boots.**
- **s412: the new board hangs in the board group as board2s1/board2s2 (hidden by default); the OLD
  slab is board.userData.mesh and is hidden while a variant is on. The ground walk (main.js) reads
  visible meshes, so it follows the SEEN board automatically - do not re-hide the old mesh for
  tf>=50 elsewhere.**
- **s412: body2.js exports invert/paintMat/bakedGeo/flatMul/flatMask/makeJacket2/makeArm2/
  jacketPaint/ARM - reuse them instead of copying head2.js again. The board is a MeshBasicMaterial
  first pass; the unlit two-tone finish is T91d.**
- **s412: scene1 pose/hem are typed (T91_POSE in make-t49-data.mjs, hem rows in hemtrack.js); the
  generator reproduces pose.js - never hand-edit src/pose.js.**
- **s411: head2's hood edge term is driven by n.y only (uSideW=0); do not assume the spec's signed
  (x + .35 y) side factor. The top-left interior warm wash is unreachable with one light + edge.**
- **s410: the headphone shell position sign trap: HEADPH.middle[0] is SIGNED (-0.15); with a single
  near cup the shell must use -s*middle[0] + rotation -s*PI/2 while disc/ring use s*(abs+out).**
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
- **s404: per-shot track/tree overrides live in scripts/gen-background2.mjs; reference/background2.json
  is READ-ONLY. footRef/topMax are recomputed by the generator - never hand-edit src/background-data2.js.**
- **s399: the `stay` gate measures HORIZONTAL movement only; the tree/hill band is RIGID.**
- **s398: src/sky-corners.js exports SKY_GRID; DO NOT run scripts/solve-sky.mjs. The film's colour
  round inverts in closed form; uR is 0 for S01-S15.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4; any hard [N,N] window
  at a shot's first frame must be widened. seek() IS async: await it inside eval.**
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
- **s375: GLSL in src/*.js AND any .mjs generator lives inside JS strings - a backtick anywhere in a
  shader or comment terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter .visible
  along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare`/`still` take f-PREFIXED frames;
  still writes shots/still/NNNN.jpg. Reference frames are reference/frames/NNN.jpg (THREE digits),
  stills four. Render is 720x1280 portrait.**
- **s365: `alike` cap is 2 misses. s367: a 6 px shader feature is invisible in 360x640 JPEG sheets.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps full albedo; materials already having emissive are SKIPPED;
  MeshBasicMaterial is never touched; a mapped material's fill colour is frozen at init.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot is a miss
  (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**

## Residuals accepted, not tasks

- s415 -> T91e: puller tab dark at f36 (place right); scene-2 cuff ridge + mitten egg ~25 px
  towards the shoulder (mine cuff 410-442 + egg 442-475, original ridge 435-460 + egg 465-495);
  zip bars a shade bright/thick; pocket bar rows read as dashes; jacket cloth lacks the original's
  warm lit side + soft right rim; stripe band tops 8 px low at f36.
- s415: banner2026 at f0 projects ~35 px higher and ~33 px taller than the original's key box
  ([117,390,586,531] vs [110,451,575,559]); the place gate's median/p90 absorbs it; pre-existing
  since T02, a prop polish item, NOT a rider part.
- s414: hem-bottom cream outline left as it is (1-2 px at 1x; the original has a warm rim on the
  same side; lowering outlineLeast would kill rims the original shows elsewhere).
- s413: f24 flower row ~5 px low and front rim arc half the original's height (scene-1 slope nuance
  of the typed pose - T91d verifies); old boot sole near-black at f40 (T91c); board unlit two-tone
  finish (T91d).
- s411: hood top-left warm wash -28R at (120,170) f40; ear hole dark donut (geometry); goggle rim a
  shade thick at 3x; face a shade saturated + face-low (240,330) +33 at f40/42.
- s410: stem +10-12 px right; muzzle ~8 px large; face left rim covered by hood; hood top-right ~10
  px inside; f32 head y+16; ring band a touch larger.
- s409: glint core smaller than the original's (centroid within 6 px).
- Earlier families (s407-s365) as in previous handoffs.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white; do not
"fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/s415-sheet-f{1,14,24,31,36,42,48}.png**: absolute-coordinate side-by-side rider sheets
  (out/s415-sheet.py; scene 1 3x, scene 2 1.8x, box from keys.json bracketing boxes).
- **out/s415-rblend{,2,3,4}-f{1,14,24,31,42,48}.png**: 50% blends original+remake (the alignment
  truth - side-by-sides lie about size), out/s415-rblend-f{42,48}.png at 1x.
- **out/s415-f36-grid-{ref,rem}.png** (50 px grid), **out/s415-z4-{R,L}-{ref,rem}.png** (4x 10 px
  grid), **out/s415-jkt{,2}-{ref,rem}.png** (3x jacket front with 10 px grid), **out/s415-zip6-*.png**
  (6x zip stack), **out/s415-sleeve{,2}-{ref,rem}.png** (4x sleeve), **out/s415-hem3-{ref,rem}.png**
  (3x hem), **out/s415-banner-{ref,rem}-f0.png** (2x banner).
- **out/s415-pre/ vs out/s415-post/**: f50/f57/f123/f250 rendered at 696c4b1 and at HEAD (max diff 0).
- **out/check-s415-t91b.log**: 69/69 after the s415 edits (the session-start check wrote the same
  filename and was also 69/69; the file on disk is the final one).
- **out/t91b-ref-s1-f{1,14,24,31}.png / t91b-ref-s2-f{36,42,48}.png**: the original's rider crops;
  out/t91b-zoom-f36-{zip,pockL,pockR,armL,armR}.png: the original's furniture at 4-8x;
  out/t91b-grid-{R,L}.png: the original's f36 stripe bands with a pixel grid (R bands x 352-358 /
  366-372; L bands x ~113 / ~126 at y 460).
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (window.__film; seek() is ASYNC, await it;
  arms2/jacket2 live on the rider, reachable as window.__film.objects.body.userData.arms2; project a
  mesh with `new V(...).applyMatrix4(m.matrixWorld).project(F.camera)`, V = m.position.constructor).
  `still fN --samples N`, `compare Sxx`, `object <name>`, `check` ~2 min, timeout 240-400, write
  out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.