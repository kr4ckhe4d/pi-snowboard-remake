# Handoff

## Current state (session 431 end)

**T92b is [~] partial.** The scene-2 glitter is reworked as the task says and three of the four
Done-when fields pass; one number (f44 y738-750, R +16) and the verification list are left.

What is DONE and verified by eye and by numbers this session:

- `src/snow.js` grains: no longer a ground ribbon. Each grain carries a picture position
  (row 800-1280 uniform, column uniform); the vertex shader unprojects it onto the snow plane
  (y = 0.008) with a per-frame `uInvVP` (= matrixWorld * inverse(projectionMatrix)), gates it by
  light^2 of the shot's shade ovals (first 8 blobs as uniform arrays) and fades it
  smoothstep(800, 880) on picture row; strength .05 + .30 r^5 (T92b overrides the s424
  "do not restore" gotcha), radius 1.7-3.2 px, flat-top soft-rim profile, colour (1,.90,.84),
  additive, depth-tested. N = 14000 is the density dial (3600 read as sparse dots; the original
  is a broad soft field: rows 850-1050 high-pass rms 2.78 / p95 4.7 / frac>3 0.129 vs the
  original's 2.49 / 5.0 / 0.131 at f36; rows 1050-1250 1.17/2.3/0.012 vs 0.95/2.0/0.007).
  A grain whose ray meets the snow behind rider/board loses the depth test - nothing draws over
  them (2x crop out/t92b/s36-board-v4.png looked at).
- The white band along the horizon, the glow round boots and board and the foreground dots are
  GONE: out/t92b/s36-mid-v4.png and s36-board-v4.png (original above remake) show smooth snow
  with a fine warm shimmer like the original's.
- Fields (12-sample stills, shots/still/0036, 0044, 0049.jpg): f36 y738-750 (212,190,202) sd3.3
  vs (211,192,208) sd4 PASS; f36 y930-990 (223,200,209) sd3.0 vs (223,194,205) sd3 PASS;
  f44 y930-990 (218,197,208) sd3.5 vs (210,187,203) sd4 PASS (spread rule 2-5 met everywhere).
  f44 y738-750 (199,177,191) vs (183,169,192): R +16 FAIL - the open item.
- `src/shades.js`: one oval added to SHADE_BLOBS.S02, [2.0, -15.5, 0, 1.0, 5.0, 0.18], as the
  bet that the push-in moves the row-to-depth mapping ~3 m across the shot (row 745 = z -11 at
  f32 but z -14 at f44) and so darkens the field late and not early, like the original's
  tree-base bleed (its field goes 214/211/198/183/180 over f32-f49). It had ZERO effect on the
  f44 field (byte-identical) - the mapping or the ground extent is wrong; see Next step.
- check 69/69 with the current code (out/check-t92b-s431.log; session-start base
  out/check-t92b-s431-base.log, also 69/69). No page errors in any still.

## Next step

Finish T92b, in this order:

1. The f44 y738-750 field (the only open number). It is scene-own, not glitter (no grains
   above row 800): the original's dark zone under its tree line reaches those rows at f40-f49
   but not f32-f36. Diagnose WHY the shade oval did nothing, cheaply first: probe where picture
   rows 738-750 actually land on the snow (eval raycast with `window.__dbg`, or read the ground
   shader's groundCut for S02 - the far edge of the snow may discard the ground before z -10),
   then either move the oval's z / strength empirically (one still per attempt, 12 samples) or,
   if the ground is cut there, fix the read another way (a picture-space shade like the
   sunVeil trick, or accept with a measurement behind it and log it). Do NOT leave a second
   blind oval in the code.
2. The five Done-when sheets: original above remake at f32, f36, f40, f44, f49, whole picture
   AND the crop x 0-720, y 650-1000 large (recipe: out/t92-sheet.py or the PIL stacks in
   out/t92b/). Look for: no white band, no glow round boots and board, no grains over them.
3. f31, f50 and scene 1 look exactly as before: worktree identity recipe (gotcha s417/s428)
   against the commit before this session's snow.js/shades.js edits (1e7bcc4), 12 samples both
   trees, f31 + f50 + a scene-1 frame or two (f0/f14).
4. `node tools/film.mjs check` again (expect 69/69), tick T92b [x], then T95c (trousers and
   boots) is next (T96/T96b/T97/T98 all sit behind it): its block in tasks.md items 1-5; the leg/boot geometry lives in capybara.js +
   body2.js (makeLeg2/makeBoot2/trouserPaint/placeLegs2, gotcha s412) and the pose bridge in
   main.js applyShot (gotchas s416/s419/s420); f10/f20 (tf < 32) show the OLD legs, so a
   variant gate or per-frame drivers like T95a's head gate.

## Carry-forward gotchas (still apply)

- **s431: GLSL ES rejects vec4(vec2, float) - only three components; write vec4(ndc, z, 1.0).**
- **s431: inverse(projection * view) = matrixWorld * inverse(projection); the other order makes
  every unprojected ray miss and the draw call emits NOTHING with no console error. When a
  change "does nothing", prove pixels moved first: three byte-identical stills = zero draws.**
- **s431: the s424 gotcha "do not restore .05 + .30 r^5" is OVERRIDDEN by T92b (measured in the
  original: .60 + .50 was the bug). The pipeline lesson stays: per-grain strength .05-.35 reads
  +1-5/255, so DENSITY is the dial (N = 14000), not strength.**
- **s431: SHADE_BLOBS.S02 now carries 9 ovals (the 9th is the T92b tree-base bleed, zero
  measured effect so far). SHADE_MAX is 16; the grain shader in snow.js reads only the first 8
  (slice(0, 8)) - harmless today (oval at z -10.5..-20.5, grains at z -0.7..-5.5) but bump the
  shader arrays if a new oval ever sits where grains live.**
- **s431: the ~8 soft dots that stay on the snow in front of the board with grains hidden are
  the effects system (crumb/spray pools), not glitter; the clumps at the boot/sole junctions
  match the original's snow-on-deck. Do not chase them as glitter.**
- **s430: an A/B with a per-vertex shade ZEROED in the source is the cheapest way to own a dark
  band; pair it with a raycast probe that filters `h.object.isMesh` AND walks the visible chain -
  snow/glitter Points otherwise take the first hits. Reference frames are reference/frames/NNN.jpg
  (3 digits), 720x1280 like the render.**
- **s430: an outside-loop process may commit tasks.md mid-session; `git log` before trusting HEAD,
  and check `git show --stat` of your own commit before believing it contains only your work.
  T92b/T96/T96b/T97/T98 all arrived that way (fe9d196, b5ed13a, 97ab06c, 2b18210, 59c9206 -
  T98, "the board stays on the snow until frame 166" in scene 6, sits AFTER T96b and before
  T22, so it is not next).**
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
- **s424: glitter grains must hug the snow (y <= 0.016) at S02's ~4 deg elevation - the T92b
  unprojection lands them at y = 0.008 for the same reason.**
- **s424: sparkle measurement recipe**: MedianFilter(21) high-pass + components at thr 4/8/12 +
  median peaks; two FIXED +50 dots at f38 (~152,952)/(~180,973) are PRE-EXISTING.**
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

- s431 -> f44 y738-750 reads (199,177,191) vs the original's (183,169,192) (R +16): the
  original's tree-base bleed reaches those rows at f40-f49 but not f32-f36; the remake's
  background tree base sits ~10 px lower and sharper (s0102bg trees + DoF, not glitter). The
  static oval tried for it does nothing yet - see Next step 1.
- s431 -> the remake's S02 background trees read sharper than the original's "strongly blurred"
  masses (s44-band crop): model detail + DoF, colour gate passes at 6.8; not owned by T92b.
- s430 -> the dark crescent beside the muzzle on strong-yaw frames: proven to be the original's
  own muzzle-side shading + the s429 T-relief residual; left.
- s429 -> the headphone ring glows cyan at f58/f66/f125 where the original's cups read unlit
  silver; the goggle lens veil reads milky; the T relief reads crisper than the original's soft
  groove. Left (the task's numbers as given).
- s429 -> `joined` flags 2 of 257 frames under 0.6 head-widths (S07 176-200); the gate caps 5
  and PASSES.
- s428 -> the original keeps a brighter teal goggle/hood rim at f470 than the remake's spec
  .30 roll; the f458 hood rim also reads a touch weaker at 1x.
- s427 -> the old jacket keeps its two drawcords and the zip puller; the reference f129 toothed
  zip at 1x vs the task's plain band. Left.
- s426 -> the old string dots sit over the snow (original hugs dark tree edges). Accepted.
- s424 -> accepted: f38's lower glitter-crop band reads smoother than the original's; two
  pre-existing fixed bright dots at f38 (~152,952)/(~180,973).
- s423 -> accepted: the sun glow keeps +16/255 at 80-140 px over the original's profile;
  scene-1 powder fan clumpier; scene-1/2 trees darker/greener.
- s421 -> open nuance: at f42 the right gradient / hem-roll salmon reads ~1.3x stronger.
- s419/s418/s417/s415/s414/s411-s365 families as in earlier handoffs; PRE-EXISTING: the rider
  reads ~1.1-1.18x large at the S01/S02 keys; at f42 the jacket silhouette sits ~8 px right;
  banner2026 at f0 projects ~35 px higher and ~33 px taller than the original's key box.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white; do
not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **s431: out/t92b/ (s36-mid-v4.png, s36-board-v4.png, s44-band.png, o-band-frames.png,
  *-nograin.png), out/still-t92b-v1..v5-*.log, out/check-t92b-s431-base.log / -s431.log
  (69/69). The grain shader lives in src/snow.js between the "T92/T92b" comment and
  `const grains = new THREE.Points(...)`; the density dial is `const GRAINS = 14000`.**
- **s430: out/t95a-sheet.py + out/t95a-headbox.js + out/t95a-fNN.png (the 24 Done-when sheets),
  out/t95a-s430-probe.js (raycast over the visible chain), out/t95a-s430-285-crop.png.**
- **s428: out/t95-s428-hem-0399.png / -0402.png, shots/compare/b2-* b3-* b4-* a1-* S12-rider-*.jpg,
  out/t94-ball.js (pre-bloom sweep).**
- Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t f36` (seek is ASYNC, await it;
  --t takes SECONDS or fN). `still fN --samples N`, `compare Sxx`, `strip`, `object <name>`,
  `check` ~75 s, timeout 240-400, write out/check-*.log.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; keys exist only at measured key frames.
  shots/ and reference/frames NOT in git.