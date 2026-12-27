# Handoff

## Current state (session 438 end)

**T96 is [x] DONE and `check` is 69/69 exit 0 with ZERO console errors** (out/check-t96-s438.log,
every gate line identical to the session-start baseline out/check-t96-wip.log). What session 438
finished of T96 (the s437 partial):

- **src/fountain.js** (new, ~230 lines): ONE THREE.Points, MAX 9000, own shader (kind 0 veil
  (1-rr)^2, kind 1 grain 1-smoothstep(.45,1,rr), gl_PointSize in px), depthTest true, depthWrite
  false, renderOrder 2, NO snow clamp (the snow in front hides a grain by depth alone). env(tf) =
  0 outside [349,360], (tf-349) for 349-350, else 1. C(x,y,tf): smoothstep-weighted bilinear over
  the FOUNTAIN_GRID cell centres (x = 20+40i, y = 60+40j), clamped at the edges, straight lines
  between the FOUNTAIN_FRAMES keys. VEIL: 13 px lattice over x -13..403 / y 27..962 (33x73 = 2409
  points), summed to .60*C^1.7*env via per-point alpha .60*C^1.7*env/1.584 at SIZE 44 px (the
  s437 "~15 px" leaves the field a dot grid - out/t96/veilcalc.mjs; decisions s438). GRAINS: six
  rotated lattices (theta = l*0.61 + l*0.83), cells 5.5/6.5/8.5/11/19/34 px, radii
  rmin+(rmax-rmin)*u*u, one grain per cell, f = min(1, .62*-ln(max(.05,1-C))) * L_FILL
  ([1,1,1,.8,.8,1.1]), presence a = smooth01((f-u2)/.12+.5) * **smooth01(C/.05)** (the C gate is
  the s438 fix: the design formula leaks a=.5 at C=0) * env; lattices precomputed at init over
  x -233..409 / y 21..978 (the sheet plus the whole drift, so the left edge stays filled as the
  pattern moves); per frame p = q + (20,1.5)*(tf-349), emitted only inside the sheet x -13..403 /
  y 27..962; colour white (2.5,2.45,2.9) linear, layers 0-2 shade 22/22/18 % at x.95/.92/1.15.
  Every point stands on its pixel ray at boardDepth + 0.35 (the clouds unproject without its snow
  clamp). Pure in tf.
- **src/main.js**: `makeFountain` imported and added after the clouds; `fountain.update({ tf, mod,
  camera, boardDepth: bd })` right after clouds.update; `o.userData.castBase = o.castShadow` saved
  for rider.root meshes at the T04 shadow init; per frame (in applyShot, right after the MAP_CAST
  block, using tf0) `rider.root.traverse(o => { if (o.isMesh) o.castShadow = o.userData.castBase
  !== false && !shadowOff })` with shadowOff = tf0 > 345.5 && tf0 < 351 - pure in tf, so a jump
  between frames is safe.
- **src/clouds.js**: the S10 "drift left" row deleted (the fountain takes its place).
- **src/shots/s10.js**: the fx.glitter array deleted. **src/shots/s14.js**: `off: [485.99,
  487.01]` added to fx.groove (the carve branch of effects.js honours G.off; it was the thin light
  blue line at 486/487).
- **Done-when sheets looked at**: out/t96/sheet-j1.jpg (f344-352) and sheet-j2.jpg (f353-361),
  3-col grid ORIGINAL left / REMAKE right (out/t96-grid.py); sheet-grooves.jpg (f364/372/384 S11,
  f393/396 S12, f464/468/472/486 S14 - grooves at the original's places, no blue line at f486);
  cmp-lip.png (the lit lip at the groove's end on f348/f350, full-res crop); cmp-352-left.png (the
  fountain column at f352). 27 stills rendered at samples 12 (shots/still/0344-0361, 0364...0486).

## Next step (in order)

1. **T95d** (the next [ ] task; the s437 note put it AFTER T96, which is now done): the strap pads
   of the short boots. In `padBand` (src/models/capybara.js) the arcs .215-.488 and .512-.785 are
   taken as RADIANS but are SHARES of the half circle over the shoe (0 one side, .5 top, 1 the
   other): multiply by pi (39-88 deg and 92-141 deg). Each strap becomes two long pads meeting
   nearly at the top with a 4-deg dark gap, three times as long as today. KEEP the s435 repair
   (the ring points stand on the surface at their own z, shortHW(z0+cz)) and the s434 width repair
   (the arcs were unitless px once = slabs). Half width .0122, .007 proud, ends round over 34 % of
   the length, straps at z .052 and .084: all as it is. Done when: sheets of the original above
   yours, the boots at least 350 pixels high, at f66, f142, f150, f225, f372, f468, f480, f496
   show two rows of two long pale ovals across the front of each shoe, as long as the shoe's half,
   none under the trouser and none sunk into the shoe; f10, f20, f36, f44 look exactly as before;
   `check` passes all 69. (The s435 gotcha below about the arcs being radians is OVERRIDDEN by
   this task - do the fix when you reach it.)
2. **Then T96b** (every plume one shaded cloud; it also owns the s438 fountain-softness residual
   below - the take-off plume at f350-352).
3. If you touch any shared system (light, camera, snow), compare two or three other shots and
   finish with a full `node tools/film.mjs check` (~90 s, timeout 400), write out/check-*.log.

## Carry-forward gotchas (still apply)

- **s438: out/t96-grid.py OUT SCALE [Y0 Y1] f1 f2 ... = 3-column grid, ORIGINAL left / REMAKE
  right per panel, frames row-major; remake read from shots/still/NNNN.jpg (re-render first).
  t92-sheet.py stacks only two frames per panel - use the grid for 9+ frames.**
- **s438: the fountain's veil/grain counts: veil 2409 slots first, grains after, MAX 9000 caps
  the grains (peak emission ~5k). The grains' q lattice must extend 220 px LEFT of the sheet or
  the left edge empties as the pattern drifts right; the region check on p (not q) drops the
  grains that drift off the right edge.**
- **s437: __dbg carries scene/camera/THREE/renderer/film handles - JSON.stringify of its entries
  hangs the page ("no answer from the page within 180 s"). Read named fields only. And a cold
  Chrome can take > 120 s: give eval calls timeout 240.**
- **s437: the `stay` trap is about visible MESHES > 0.8 m; Points never entered it - the
  fountain's veil and grains are Points for that reason (clouds precedent).**
- **s436: bridgeLegs3's rim tuck is min(0.02, max(0.008, L*0.25)) - NOT s434's .06 sink: the sink
  lifted the rim above the collar on carved/airborne frames and opened a hem-to-collar gap the
  feet gate counts as no trouser. widthF base .98 (puffier than the spec table on purpose).**
- **s435: a standalone FEET-mimicking probe (out/t95c-probe-feet2/3.js) reported DIFFERENT
  trousers numbers from the check's own FEET (cause never found). Trust `check`'s feet line, and
  for what the gate sees use the shot-3 pixel capture (out/t95c-probe-feet5.js).**
- **s435: the legs sheets read out/t95c-legbox.json (full-res boxes); the probe projects with
  (s.x+1)*360 / (1-s.y)*640 which IS full 720x1280 - do not double it.**
- **s434: padBand's section multiplies shortArc's px by hw and runs in reverse
  (ph = (1 - j/10)*2pi); tubeRings' `closed` flag wraps the section - only the pads pass it.
  Probe winding with out/t95c-padprobe.mjs (signed volume), never by eye.**
- **s434: the old lathes (rider.legs.legL/R) are hidden in BOTH windows; legs2 = tf<50, legs3 =
  tf>=50. If a trouser-area gate ever reads nothing, check which variant is visible first.**
- **s434: bridgeLegs3's L2 (tucked rim) is what the tube rows, the hip cap window and the ball
  use; stretch/widthF/seat still use the spec's L. The FEET gate's trousers area = legs3 pixels
  not covered by body/boots: the tuck and any width change move it directly.**
- **s434: soleDarkMat needs noCut + fillT 0 or the shade fill turns the brown-black into a brown
  slab. It STILL renders browner than the original's sole - open residual.**
- **s434: the ankle pad rides the shaft group (local y .088) with tapered arc ends; static rings
  at the spec's .082 are inside the shoe's loft and end balls knob out of the shoe's side.**
- **s433: bridgeLegs3 replaces bridgeLegs at tf>=50 for BOTH calls; the old bridge's tuck (body
  position.y) must NOT run at tf>=50 - it is gated in main.js. Frames 0-49 keep the old path.**
- **s433: the legs3 tube geometry is rewritten per frame (positions + computeVertexNormals); keep
  frustumCulled = false and remember paintMat is NOT the material here - pantsMat (clipped in
  body space above y .185 inside |x|<.15,|z|<.128).**
- **s433: the FEET gate traverses body.userData.legs - the new tubes must stay in that list or the
  gate measures nothing.**
- **s432: degenerating the S02 bleed band (scale 1e-6) while its ramp is 0 makes `stay` count its
  first full-size frame (f37) as a mid-shot appearance - stay FAILED. Keep the plane at full size
  from the shot's first frame with its neutral M = 1 canvas; it passes.**
- **s432: the S02 field x 560-700 y 738-750 at f40-f49 is the sun veil's tail over the defocused
  white tree skirt (38-42 m), not the snow plane - probe with a visible-chain raycast filtering
  isMesh before blaming the ground shader or the shade ovals.**
- **s432: a worktree for the identity recipe needs `ln -s ../../reference reference` inside it,
  and run the worktree's OWN tools/film.mjs (ROOT = tool's parent dir).**
- **s431: GLSL ES rejects vec4(vec2, float) - only three components; write vec4(ndc, z, 1.0).**
- **s431: inverse(projection * view) = matrixWorld * inverse(projection); the other order makes
  every unprojected ray miss and the draw call emits NOTHING with no console error. When a
  change "does nothing", prove pixels moved first: three byte-identical stills = zero draws.**
- **s431: the s424 gotcha "do not restore .05 + .30 r^5" is OVERRIDDEN by T92b (measured in the
  original: .60 + .50 was the bug). The pipeline lesson stays: per-grain strength .05-.35 reads
  +1-5/255, so DENSITY is the dial (N = 14000), not strength.**
- **s431: SHADE_BLOBS.S02 carries 8 ovals; SHADE_MAX is 16 and the grain shader in snow.js reads
  only the first 8 - bump the shader arrays if a new oval ever sits where grains live (grains at
  z -0.7..-5.5).**
- **s431: the ~8 soft dots that stay on the snow in front of the board with grains hidden are
  the effects system (crumb/spray pools), not glitter; the clumps at the boot/sole junctions
  match the original's snow-on-deck. Do not chase them as glitter.**
- **s430: an A/B with a per-vertex shade ZEROED in the source is the cheapest way to own a dark
  band; pair it with a raycast probe that filters `h.object.isMesh` AND walks the visible chain -
  snow/glitter Points otherwise take the first hits. Reference frames are reference/frames/NNN.jpg
  (3 digits), 720x1280 like the render.**
- **s430: an outside-loop process may commit tasks.md mid-session; `git log` before trusting HEAD,
  and check `git show --stat` of your own commit before believing it contains only your work.**
- **s429: three r187's `Box3.setFromObject`/`expandByObject` does NOT skip invisible nodes - any
  new head geometry must be added after the HEAD_LIFT box measurement (or hung outside headIn);
  the custom walks (centreLocal, headVerts, the tool's MEASURE) DO skip invisible chains.**
- **s429: head-box probes: `window.__rig = { modules, rider }`, `window.__dbg.THREE` exists
  (`__dbg` is also the error-log array - but it is an OBJECT, not an array, s433: use
  JSON.stringify(Object.entries(...)) or the tool's own error report). Project with view-space
  first: skip `v.z > -cam.near` and non-finite results, else a vertex at the camera plane yields
  +-Infinity and JSON null.**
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
- **s425: the T42 band's tail collapse makes zero-area triangles; the card interpolates the
  varyings BEYOND their corners - every corner input must be clamped in the fragment (main.js T94
  block). The pre-bloom sweep probe is out/t94-ball.js (film.accum exposed, half-float decoded;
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
  coordinates before rebuilding a part (s436: the f354/360/372 "white band" was this lie).**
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
  window.__film has seek/objects/rings; window.__rig carries {modules, rider}; window.__fountain
  and window.__clouds / __furrows are debug handles. A Raycaster over the scene needs
  `rc.camera = camera`. To get a PNG out of an eval: OffscreenCanvas + convertToBlob + btoa, then
  `base64 -d` outside.**
- **out/t92-sheet.py: `python3 out/t92-sheet.py OUT stack|side SCALE [X0 Y0 X1 Y1] f1 f2 ...` -
  original above/left, remake below/right; remake read from shots/still/NNNN.jpg (re-render
  first).**

## Residuals accepted, not tasks

- s438 -> at f350-352 the original's fountain column is soft out-of-focus blobs (the take-off
  plume still hanging) while the remake's grains read sharper, and the remake's column at f352
  reaches ~100 px lower; the plume bodies are T96b's. At f348 the furrows shadow wedge starts
  ~20-70 px right of the original's (row's first point x 548 vs ~525). The veil reads smoother
  than the original's blobbier wash.
- s436 -> the S12 (<418) boots read saturated navy where the original's read grey-blue (T74
  fitted factors + scene light); the remake's S12 pull-back from the beanie close view starts
  ~4 frames later than the original's; the remake's board shows crisp snowflake/pinstripe
  pattern where the original's reads plainer at some angles (f404/468/480/496).
- s435 -> the strap pads read as small pale dots/claws where the reference shows clean flat
  ovals/tabs (T95d owns the fix: arcs are shares of the half circle); the soleDarkMat #241a1a
  renders a mid-brown slab where the original's sole reads near-black; at some angles the
  trouser reads as one fused mass instead of two legs with a gap (f84/142); the trouser bulge
  reads rounder/larger than the original's compressed trousers at f441/496.
- s435 -> the feet gate passes with ZERO margin (7 bad of 88, limit 7.04): 211, 339, 426, 435,
  444, 483, 516. All seven failed at base except 211/516's trouser half; do not add jacket
  coverage over the boots without re-checking. If a change flips it to 8, the cheapest dials are
  widthF's base (.98) and the rim tuck (.02) in bridgeLegs3.
- s434 -> the ankle pad's 2.1-rad arc is centred on the toe, so from the rear-side frames only
  its rounded ends read (the reference's cuff wraps more); the spec's arc is kept.
- s432 -> the f44 y738-750 field's spread reads sd 18.9 against the wanted 10: the field
  straddles the hard fir-to-skirt edge at row ~738. The Done-when gates the FRONT spread only.
- s431 -> the remake's S02 background trees read sharper than the original's "strongly blurred"
  masses; the tree foot line sits ~10 px lower than the original's.
- s430 -> the dark crescent beside the muzzle on strong-yaw frames: the original's own
  muzzle-side shading + the s429 T-relief residual.
- s429 -> the headphone ring glows cyan at f58/f66/f125 where the original's cups read unlit
  silver; the goggle lens veil reads milky; the T relief reads crisper than the original's.
- s429 -> `joined` flags 2 of 257 frames under 0.6 head-widths (S07 176-200); the gate caps 5.
- s428 -> the original keeps a brighter teal goggle/hood rim at f470 than the remake's spec .30.
- s427 -> the old jacket keeps its two drawcords and the zip puller; the f129 toothed zip at 1x
  vs the task's plain band.
- s426 -> the old string dots sit over the snow (original hugs dark tree edges).
- s424 -> accepted: f38's lower glitter-crop band reads smoother than the original's; two
  pre-existing fixed bright dots at f38 (~152,952)/(~180,973).
- s423 -> accepted: the sun glow keeps +16/255 at 80-140 px over the original's profile;
  scene-1 powder fan clumpier; scene-1/2 trees darker/greener.
- s421 -> open nuance: at f42 the right gradient / hem-roll salmon reads ~1.3x stronger.
- PRE-EXISTING: the rider reads ~1.1-1.18x large at the S01/S02 keys; at f42 the jacket silhouette
  sits ~8 px right; banner2026 at f0 projects ~35 px higher and ~33 px taller than the original's;
  S12 393-397 the rider reads larger/closer than the original's mid-pull-back; S10 by-shot place
  3.6% (bell out of picture at 327/333).

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white; do
not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **s438: out/t96-grid.py (the 3-col ORIGINAL-left/REMAKE-right grid), out/t96/sheet-j1.jpg,
  sheet-j2.jpg, sheet-grooves.jpg, cmp-lip.png, cmp-352-left.png, veilcalc.mjs (the veil lattice
  smoothing numbers), check-t96-s438.log (69/69).**
- **s437: out/t96/ref-full-344-361.jpg (the jump montage), ref-348-groove.jpg (the dark groove +
  lit lip + the shadow wedge at 1.4x), ref-346-shadow.jpg, ref-350/357-fountain.jpg (the grain
  column + veil), check-t96-base.log and check-t96-wip.log (69/69).**
- **s436: out/t95c/jump-340-361.jpg + jump-392-418.jpg (the nothing-jumps grids), cut-393-400.jpg,
  rm-354/360/372/381.jpg (full-res leg crops), check-t95c-s436.log (69/69).**
- **s435: out/t95c-legbox.js + .json (hem/boot projection boxes, full-res), out/t95c-legs-sheet.py
  OUT fNN... (the 31 Done-when legs sheets), out/t95c-probe-feet5.js (shot-3 pixel capture),
  check-t95c-s435b/c/s436.log.**
- **s434: out/t95c-padprobe.mjs, out/t95c-probe-legs.js, out/t95c-probe-hem.js, out/t95c/ref-*.jpg.**
- **Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t 2.8` (seek is ASYNC; --t takes
  SECONDS or fN; timeout 240 - cold Chrome can be slow). `still fN --samples N` (several frames
  in ONE call), `compare Sxx`, `strip`, `object <name>`, `check` ~90 s, timeout 400, write
  out/check-*.log.**
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; keys exist only at measured key frames.
  shots/ and reference/frames NOT in git.