# Handoff

## Current state (session 412 end)

**T91 is split and T91a is [~] PARTIAL (s412): check 69/69 (out/check-t91a-board.log), no console
errors. The new board of frames 0-49 (src/models/body2.js makeBoard2) renders in scene 1 (seen from
above, sloping ~15 deg) and scene 2 (side), in the snow, with deck colours + 3 rim stripes +
flowers; the old slab is hidden while a variant is on so the ground step reads the SEEN board; the
scene1 pose (T91_POSE) + scene1 hem rows are typed; f50+ unchanged by construction.**

What s412 did:
- Split T91 into T91a (paint scaffold + board + scene1 data + ground-walk), T91b (jacket+arms),
  T91c (trousers+boots), T91d (per-scene colours + whole-figure verification) in .ai/tasks.md.
- scene1.pose typed as T91_POSE override in scripts/make-t49-data.mjs (applied AFTER TYPED_POSE so a
  re-run reproduces src/pose.js); scene1.hem typed directly in src/hemtrack.js (the S01 hem rows are
  hand-typed there; the generator only patches the S10 block). Board turn ~-17, boardY lower.
- src/models/body2.js: the T88 invert + paintMat + bakedGeo scaffold (copied from head2.js, EXPORTED
  for T91b/c) + BOARD/DECK2/DECK1 tables + makeBoard2(scene1). The board is a lofted slab (as the
  old makeBoard) with the new rise (flatTo .25, tipRise .082, power 1.6; scene1 front tip .018),
  thickness .0125, deck top at .047 (mesh y = .047 - .00625) so the boots at .044 still sit on it.
  Canvas texture: deck gradient along x, underside, 3 rim stripes (dark/cream/darkest, lower 1.5x in
  the middle), six-petal flowers. MeshBasicMaterial (unlit) first pass.
- capybara.js: makeBoard2 imported; board2s1/board2s2 added to the board group, hidden by default,
  exposed as board.userData.b2s1/b2s2.
- main.js applyShot: b2 toggle next to setBoardStyle - b2s1 for tf<32, b2s2 for 32<=tf<50, old mesh
  (board.userData.mesh) visible only for tf>=50.

## Next session's order

1. **Finish T91a** (the [~] part): paint fidelity - deck gradient reads a shade bright/saturated vs
   the original's deeper crimson; scene1 deck should be dark crimson with FIVE flowers (only some
   read); the 3-stripe rim is a thin first pass; measure the flower/stripe placement on 3x/4x board
   crops (<=8 px). Then tick T91a.
2. **T91b** (jacket + arms), then **T91c** (trousers + boots), then **T91d** (colours + verify), then
   **T92**, T94, T95, T95b, T22.
3. Start with `node tools/film.mjs check` once before changing anything (expect 69/69).

## Carry-forward gotchas (still apply)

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

- s412: board deck reads a shade bright/saturated; scene1 deck not yet dark-crimson-with-five-
  flowers; rim stripes a thin first pass; flower/stripe 8 px placement not measured.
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

- **out/t91-body.json / t91-colours.json / t91-scene1.json / t91-scene2.json**: start.json parts
  dumped for transcription (s412).
- **out/t91-board-0024.png / -0040.png + t91-ref-024.png / -040.png**: the board crops (remake and
  original) from the s412 stills.
- **out/check-t91a-*.log**: the 69/69 record runs (data, board).
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (window.__dbg / window.__film; seek() is
  ASYNC, await it). `still fN --samples N`, `compare Sxx`, `object <name>`, `check` ~2 min, timeout
  240-300, write out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.