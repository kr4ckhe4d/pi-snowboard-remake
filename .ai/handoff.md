# Handoff

## Current state (session 413 end)

**T91a is DONE (s413): check 69/69 (out/check-s413-t91a.log), no console errors. The board paint
fidelity landed: every canvas colour now goes through the T88 inversion (pc() in src/models/body2.js),
thickness .019, the three edge stripes on the whole rounded side in the order dark/cream/darkest with
the darkest 1.5x in the middle, and the flower v-mapping follows the local half width so all five
scene-1 flowers draw. board2s1/b2s2 visible only in 0-49, old slab only in 50+ (eval at 11 frames).
Residuals folded into T91d: on f24 the flower row reads ~5 px low and the front rim arc half the
original's height (scene-1 slope nuance, not paint); the near-black band under the boots at f40 is the
OLD tall boot's sole and is T91c's.**

What s413 did:
- src/models/body2.js: pc() = invert() + sRGB re-encode applied to deck/underside/stripes/flower
  colours (the table colours are SEEN picture colours; the film round reproduces them on the unlit
  material - before, raw picture colours on the canvas read a shade bright: f24 deck 132,0,25 vs the
  original's 103,0,34, f40 underside 145,3,41 vs 100,3,40; after: on the table colours).
- BOARD.thick .0125 -> .019: at f40's scale .0125 is an 8 px rim and the stripes cannot resolve
  inside the 8 px tolerance; the old board's measured full thickness is .019 and the original's f40
  rim stack measures 18-25 px. Deck top stays .047 so the boots do not move; the ground step re-sinks
  and the ground gate still passes.
- rimBand rewritten: the stripe zone is the whole rounded side (mesh j 7..11 on +z, j 18..22 on -z;
  canvas v 7/22..11/22 and 18/22..22/22), c = 1 at the deck junction; tip partition .31/.34/.35
  (dark/cream/darkest), middle .25/.22/.52 (darkest x1.5 taking the extra from the other two).
  Measured on the original f40: tip dark 3 / cream 8-9 / darkest 13+ px, middle dark 6 / cream 6 /
  darkest 17 px. The first attempt had the +z/-z yC mapping mirrored - one render to catch.
- petal() maps Z and the v-radius through halfWidth(X) (the constant 0.1161 put the outer flowers
  half a band off); all five scene-1 flowers now draw in a row at the front deck like the original.
- Verified: f24 deck colour column + flower row (column run-mask), f40 rim stacks at x 250/300/430/
  480, 4x/6x crops of both boards; visibility eval at f0/24/31/32/40/49/50/57/105/250/505; check
  69/69. Decisions in .ai/decisions.md s413.

## Next session's order

1. **T91b** (jacket + arms): reuse body2.js's exported invert/paintMat/bakedGeo/flatMul/flatMask;
   the spec is T91's shared reference text in .ai/tasks.md (jacket profile/depth/hem roll, slanted
   zip ladder with bars/seam/slider/puller, two slanted zip pockets, arms with sleeve lathe/cuff/
   mitten egg at y -.145/two white stripe rings/shoulderShift/.145 reach); the neck wears the new
   jacket's colour in 0-49.
2. Then **T91c** (trousers + boots - also replaces the near-black old sole seen at f40), **T91d**
   (per-scene colours + whole-figure verification + the s413 board residuals), then **T92**, T94,
   T95, T95b, T22.
3. Start with `node tools/film.mjs check` once before changing anything (expect 69/69).

## Carry-forward gotchas (still apply)

- **s413: board canvas colours must go through pc() (invert + sRGB encode) in body2.js; raw picture
  colours on the canvas read bright/saturated. Thickness .019, not the table's .0125. The stripe zone
  is the whole rounded side (j 7..11 / 18..22) with c = 1 at the deck junction; +z maps yC = y0+(c+1)/2*h,
  -z yC = y0+(1-c)/2*h - mirroring them cost one render.**
- **s413: the old tall boot's sole renders near-black at f40 (#1b1c22, T77c) - do not "fix" it in a
  board pass; T91c replaces the boots.**
- **s412: the new board hangs in the board group as board2s1/board2s2 (hidden by default); the OLD
  slab is board.userData.mesh and is hidden while a variant is on. The ground walk (main.js) reads
  visible meshes, so it follows the SEEN board automatically - do not re-hide the old mesh for
  tf>=50 elsewhere.**
- **s412: body2.js exports invert/paintMat/bakedGeo/flatMul/flatMask - reuse them for the T91b/c
  parts instead of copying head2.js again. The board is currently a MeshBasicMaterial first pass;
  the unlit two-tone finish is T91d.**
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

- s413: f24 flower row ~5 px low and front rim arc half the original's height (scene-1 slope nuance
  of the typed pose - T91d verifies); old boot sole near-black at f40 (T91c); board unlit two-tone
  finish (T91d).
- s411: hood top-left warm wash -28R at (120,170) f40; ear hole dark donut (geometry); goggle rim a
  shade thick at 3x; face a shade saturated + face-low (240,330) +33 at f40/42.
- s410: stem +10-12 px right; muzzle ~8 px large; face left rim covered by hood; hood top-right ~10 px
  inside; f32 head y+16; ring band a touch larger.
- s409: glint core smaller than the original's (centroid within 6 px).
- Earlier families (s407-s365) as in previous handoffs.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white; do not
"fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t91-ref-24deck6x.png / t91-rem-24deck6x.png, t91-ref-40rim4x.png / t91-rem-40rim4x.png,
  t91-*-24z4.png / t91-*-40z3.png / t91-*-40mid6x.png**: the s413 board crops (remake and original).
- **out/t91-body.json / t91-colours.json / t91-scene1.json / t91-scene2.json**: start.json parts
  dumped for transcription (s412).
- **out/check-s413-base.log / check-s413-t91a.log**: the 69/69 record runs.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (window.__dbg / window.__film; seek() is
  ASYNC, await it). `still fN --samples N`, `compare Sxx`, `object <name>`, `check` ~2 min, timeout
  240-300, write out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.