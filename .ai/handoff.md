# Handoff

## Current state (session 416 end)

**T91c is PARTIAL (s416).** The new trousers and boots are BUILT and WIRED and render in frames
0-49 (commit 9b4d016): `makeLeg2/makeBoot2/placeLegs2/trouserPaint` in src/models/body2.js,
`legs2/boots2/seat2` holders in capybara.js (body.userData.legs names old+new legs from the
start), main.js switches visibility in a block AFTER the pose block, sets `bootPtr` for
`__film.objects.bootL/bootR`, mirrors the old boots' turn onto boots2 and mirrors the old seat
into seat2. Stills f24/f36 show the cream legs and the blue two-strap boots on the board.
The look is NOT yet at the original: pads, leg thickness, the hem gap and the boot shafts are
listed below. `check` has NOT been re-run since any T91c code (session start was 69/69, log
out/check-s416-t91c-start.log).

What s416 learned (all in .ai/decisions.md):
- The leg tube's group origin is the BOOT point: placeLegs2 puts v at bootPoint (body space),
  aims +y at hemPoint, scaleN.scale = (1, L, 1); padH.position.y = padS * L.
- centreLocal caches cBL/cBR ONCE at the first riderCentres call: the old boots' meshes must
  still be visible then, or the cache goes NaN and every frame dies (neck tube NaN first).
  The T91c visibility block therefore sits AFTER the pose block in applyShot - do not move it.
- The tool's contact/build walks read each MESH's own visible flag and descend through hidden
  groups: boots hide per mesh AND their variant groups need visible flags (renderer honours
  ancestors). First pass set only mesh flags and the boots never drew.

## Next session's order

1. **Finish T91c look polish**, biggest first, re-stilling after each:
   a. **Knee pads**: at f24/f36 the pads read as floating white rung bars - the pad plate is
      sunk inside the tube and only the ridge capsules poke out, mis-oriented. Re-seat: pad
      base at tube radius + 0.0022 (makePad's dome is 0.0032 high and sunk 0.001 - check the
      sign), ridges lie ACROSS the pad (capsule along the pad's local x, which is what the
      code does - but the pad group's z offset uses profR(P, padS) of the UNSCALED radius while
      the tube's folds add +-0.0009; more likely the pad's rotation.z tilt or the padH yaw puts
      it edge-on). Probe with a 4x crop of f36 before rebuilding (out/t91c-legs-036.png is the
      ORIGINAL's 2x crop for comparison; out/t91c-new-0036.png / out/t91c-full36.png are ours).
   b. **Black band between jacket hem and tube tops** at f36: the tube's top (s=1.5) ends below
      the hem roll or the dark lining cap (jacket2's cap at y .176, mul .45) shows through the
      gap between the two tubes. Raise the tube's top extension or shrink the cap; verify no
      hole at the crotch either (the tubes overlap at the top by design).
   c. **Leg thickness/length**: the original's trousers are baggy (at f36 each leg reads ~55 px
      wide at 1x where mine read ~35); compare 3x crops and scale the profile radii or the
      fold amplitude if needed - but the build gate's legHw [0.6,0.85] reads hem-to-soles, not
      width, so radii are free.
   d. **Boot shafts small under the collar**: the collar torus (R .0645 tube .0145 at y .1125)
      reads proud of a shaft that stops too low; the original's shaft is tall and the collar
      hugs its top. Compare out/t91c-legs-036.png (original) with a 2x crop of ours.
   e. Then the Done-when: 3x leg/boot crops at f24/f31/f36/f42/f48 vs the original (knee pads
      with ridges, two buckled straps, notched sole at the original's places <=8 px), no hole
      trousers/boots/board, f50+ unchanged (still f50/f57/f123/f250 vs 9b4d016), check 69/69.
2. Then T91d, T91e, T92, T94, T95, T95b, T22.

## Carry-forward gotchas (still apply)

- **s416: the T91c visibility block in applyShot must stay AFTER the pose block** (riderCentres
  caches the boot centres from the old boots' meshes on its first call; hide them earlier and
  the cache goes NaN and the neck tube + body matrices die for every frame).
- **s416: boots hide per MESH and per GROUP** (the tool's walks read mesh.visible only; the
  renderer honours ancestors - both flags are needed for the swap).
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
  a board pass; T91c replaces the boots (done for 0-49 now).**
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
  `(async () => { ... })()`, never as a statement list.**

## Residuals accepted, not tasks

- s416 -> T91c (this task, open): pads read as floating rungs; black band at the hem; legs thin;
  boot shafts small under the collar; see Next session's order above.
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

- **out/s415-sheet-f{1,14,24,31,36,42,48}.png**: absolute-coordinate side-by-side rider sheets
  (out/s415-sheet.py). **out/s415-rblend{,2,3,4}-f*.png**: 50% blends original+remake.
- **out/t91c-legs-{024,031,036,042,048}.png**: the ORIGINAL's leg/boot crops at 2x (crop
  (100,520,560,880)) - the T91c comparison target. **out/t91c-full{24,36}.png /
  out/t91c-full-036.png**: our whole frames at f24/f36 after s416's wiring.
  **out/t91c-new-0036.png**: our leg crop (stale - predates the boot-point fix; re-render).
- **out/check-s416-t91c-start.log**: 69/69 at session start (before any T91c code).
- Probe recipe: `node tools/film.mjs eval "(async () => { ... })()" --t 1.2` (seek is ASYNC,
  await it; --t takes SECONDS or fN). window.__film.objects: head/body/board/bootL/bootR; the
  new parts: body.children hold legs2 holders (userData.v1/v2) and body.children[13] is the
  torso; board.children hold the boots2 holders. `still fN --samples N`, `compare Sxx`,
  `object <name>`, `check` ~2 min, timeout 240-400, write out/check-*.log.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.