# Handoff

## Current state (session 414 end)

**T91b is PARTIAL (s414): the new jacket and arms are BUILT AND WIRED and the check is 69/69 with
a clean console (out/check-s414-t91b.log), but the Done-when sheets have not been looked at one by
one yet and the small furniture (zip puller, pockets) has not been zoom-compared against the
original.** What landed: `makeJacket2` / `makeArm2` in src/models/body2.js (profile lathe with the
slanted zip furrow baked into aMul, bar ladder, two seams, end block, slider, slotted puller, two
slanted pockets with tab + bars on a dark tape; sleeve lathe with cuff bulge and groove, two white
stripe rings, egg mitten at y -.145), two colour variants each (scene 1 / scene 2) hung under the
shear; the neck tube shares its geometry under two painted meshes (`neckTube2`) for 0-49; the old
jacket parts (lathe, hem torus, hem cap, furn, collar) hide 0-49 via `body.userData.jacketOld`;
`aimHands` takes an arms map and per-arm reach (`.145` via `userData.reach`); `body.userData.hands`
is re-pointed per frame at the VISIBLE variant's mittens. f36 verified on crops: jacket, zip
ladder, pockets, hem roll and egg mittens all read like the original's, hands on target, stripe
rings visible on both sleeves. Stripe ring y moved from the table's [0.001,-0.0125] to
[-0.035,-0.0525] (the table's y hides the rings inside my jacket - measured on the original f36:
the bands cross the visible sleeve 43 px / 31 px out along the arm; decisions s414).

What s414 did:
- src/models/body2.js: JACKET / ARM tables + COLS2/COLS1 (scene1 overrides merged by colFor),
  profR/zipX/surf helpers, paintFrom/flatPrism/ribbon builders, makeJacket2(scene1),
  makeArm2(scene1), jacketPaint export. All colours through invert() (the T88 round).
- src/models/capybara.js: jacket2/arms2/neckTube2 built in makeCapybara and added to the shear
  move-loop; aMul/aMask added to neckGeo; body.userData gains jacket2/arms2/neckTube2/jacketOld/
  handsOld; the return object carries them for main.js; aimHands(rider, cam, data, armsMap).
- src/main.js: the T91b visibility block after the T91a board block (flags + hands pointer only);
  the arm channel loop copies the rotation to arms2; the T15m tuck block sets arms2 position
  (shoulder shift + tuck) and scale; the aimHands call passes arms2 while tf < 50.
- Verified: f36 crops (jacket, zip, pockets, stripes, mittens), mitten probe at f36 (mittens
  45,483 / 446,425 - on the gate's mapped targets), stripe band pixels vs the original f36,
  check 69/69.

## Next session's order

1. **Finish T91b's Done-when**: look at the sheets f1/f14/f24/f31/f36/f42/f48 (3x crops of the
   figure, `compare S01/S02 --zoom rider` or PIL crops of shots/still vs reference/frames) - zip,
   pullers, pockets and TWO stripes per sleeve at the original's places (<=8 px), no hole between
   jacket and trousers; then 4x zooms of zip/puller/pockets on f36 against the original
   (out/t91b-zoom-f36-*.png are the original's); probe the hem-bottom edge against the original
   (my cream outline at the hem reads stronger than the original's - decide whether to lower
   outlineLeast or leave it); verify f50/f57/f123/f250 pixel-unchanged; `check` 69/69.
2. Then **T91c** (trousers + boots), **T91d** (per-scene colours + whole-figure verification +
   the s413 board residuals), then T92, T94, T95, T95b, T22.
3. Start with `node tools/film.mjs check` once before changing anything (expect 69/69).
4. Known open looks on f36 (from the side-by-side out/t91b-cmp-f36.png): my zip bars read a shade
   bright/thick vs the original's fine ladder; my puller tab reads narrow and its slot does not
   show at 1x (check the 4x zoom before rebuilding); my jacket cloth reads a shade flatter than
   the original's (the original has a warmer lit side + soft rim on the right); pockets' bar rows
   read as dashes vs the original's finer texture. All paint/size nuance, not structure.

## Carry-forward gotchas (still apply)

- **s414: the stripe rings' y is NOT the table's - my jacket covers the sleeve top, so the rings
  sit at [-0.035,-0.0525] (visible sleeve, original's pixels at f36). Do not "restore" the table's
  [0.001,-0.0125]: the rings disappear into the jacket again.**
- **s414: body.userData.hands must name the VISIBLE variant's mittens (s1 <32, s2 32-49, old
  after): the tool's box walk skips invisible meshes and would feed the build gate an empty box
  if it pointed at a hidden mitten. Only visibility flags and userData pointers change per frame -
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

- s414: f36 side-by-side (out/t91b-cmp-f36.png): zip bars a shade bright/thick vs the original's
  fine ladder; puller tab narrow, slot invisible at 1x; jacket cloth flatter than the original's
  (missing warm lit side + right rim); pocket bars read as dashes; hem-bottom cream outline stronger
  than the original's plain hem. All look-pass items for the T91b finish session.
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

- **out/t91b-ref-s1-f{1,14,24,31}.png / t91b-ref-s2-f{36,42,48}.png**: the original's rider crops
  (scene 1 3x, scene 2 1.8x). out/t91b-zoom-f36-{zip,pockL,pockR,armL,armR}.png: the original's
  furniture at 4-8x. out/t91b-grid-{R,L}.png: the original's f36 stripe bands with a pixel grid
  (R bands x 352-358 / 366-372; L bands x ~113 / ~126 at y 460).
- **out/t91b-rem2-f{1,24,36,48}.png, t91b-remR-zoom.png, t91b-remL-zoom.png, t91b-cmp-f36.png**:
  my s414 renders and the f36 side-by-side.
- **out/t91-ref-*.png / t91-body.json / t91-colours.json / t91-scene1.json / t91-scene2.json /
  check-s413-*.log**: the s412-s413 board crops, start.json dumps and record runs.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (window.__film; seek() is ASYNC, await it;
  arms2/jacket2 live on the rider, reachable as window.__film.objects.body.userData.arms2).
  `still fN --samples N`, `compare Sxx`, `object <name>`, `check` ~2 min, timeout 240-300, write
  out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.