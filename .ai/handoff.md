# Handoff

## Current state (session 307 end)

**T57 is [x] CLOSED. The closing map's lens is now the original's out-of-focus map: s16.js racks
focus NEAR (4 m at 526 -> 12 m at 554) while the aperture grows (lens 0.004 -> 0.028 world units),
s17.js holds focus 12 and lens 0.028 from 555 to 634 and hands over to T55's disc over 634-638.
The disc radius reads ~0.6 px at 526 (gate sharp), ~1 px at 534-540, ~1.3-1.7 at 546-550 and ~2.0 px
over the whole resting map (22-28 m all sit far outside a 12 m focus, so the blur is uniform).
The f553/f594/f618 6x house pairs (out/t57/house-*-6x-b.png) and the 594 things 4x
(out/t57/things-594-4x.png) read like the original's; the 554/555 seam carries 0.028 on both sides
(out/t57/seam-554-555.png, no pop). check (out/check-t57-r1.log): the 68-gate pass set identical to
out/check-t57-base.log, rightside still the only fail (T60-T62 own it); `sharp` PASSES with 2 of its
4 allowed misses (house 550 x0.52, 554 x0.46 - the cost of a 2 px disc at the S16 tail; the 0.024
variant that zeroes them was rendered as a 3-way sheet and rejected as crisper than the original's
smear, out/t57/house-594-3way.png). T65 added for the crisp snow/star sprites; decisions s307 has
the whole recipe and the residuals.**

NEXT SESSION: **T60** (the s306 handoff ordered T60-T63 before T64; the `rightside` rule T60-T62
own names board/body/s0102 lathes/scenery windings - fix those first, then T61 head, T62/T63 shot
15, then T64 S17 grain/band, then T65 map sprites). Do NOT pick T64 first just because the file
lists it before T60: the measured-numbers tasks from outside the loop come first.

## What T57 LANDED THIS SESSION (src/shots/s16.js, src/shots/s17.js)

- s16.js: `lens: track([[526,0.004],[531,0.005],[534,0.008],[540,0.011],[546,0.017],[550,0.023],
  [554,0.028]])`, `focus: track([[526,4],[531,5],[534,7],[540,8.5],[546,10],[550,11],[554,12]])`.
- s17.js: `focus: 12`, `lens: track([[555,0.028],[634,0.028],[636,0.010],[638,0.005]])`.
- The lens CoC the page produces is ~ f_px * A * |1/fd - 1/z| with f_px = 640/tan(fov/2) = 1718 at
  fov 40.85: a NEAR focus makes the blur uniform across the map (every z sits far outside it), a
  focus at the map centre would leave the centre razor sharp - that is why focus 12, not 24.
- Measured targets (reference/frames, house silhouettes): the original's 10-90 gradient is ~4-5 px
  at f553/594/618 and its climb is soft from ~534 while the 2027 gate (2.9-7 m from the climbing
  camera) stays sharp; ours read 2-3 px crisp before. A ~2 px disc closes the gap; disc R2 costs the
  sharp gate x0.63 of edge energy (measured by disc-convolving the 554 house region), R2.5 x0.55 -
  so 0.028 at 554 (R~1.9-2.0) is the ceiling the sharp gate leaves at S16's tail.

## Residuals (logged, not chased)

- Crisp sprites at the resting map: falling snow carries hard 4-6 px dots and the star glints keep
  spiked rays where the original shows only soft 8-12 px grains (sprites at the 12 m focus plane are
  unblurred; additive stars keep a hot core through the disc). **T65 owns it** (snow.js / trail.js
  sprite look, NOT the lens). Sheets: out/t57/things-594-4x.png, house-594-6x-b.png.
- The map's blue-violet cast vs the original's warm rose haze at 553-618 (s305's note, now seen
  outside 645-674 too): the shared S16/S17 light line is the lever, the colour gate has no cells
  there; verify backdrop + map + black if touched.
- The lit trail's glow band reads narrower than the original's at 4x (the map gate's `wide` passes
  at <=14 px; widening it further would spend the sharp gate's miss budget - rejected).
- T64's list still stands: spark grain at k>0 brighter/larger/scattered, the band centre clipping
  to white (636-674).

## What is done (history, newest first)

- s307: T57 closed [x] (lens recipe above, check + six frames + seam looked at); T65 added.
- s306: T55 closed [x]; T64 added. s305: T18 closed; T55 partial. s304: T56 DONE; s302: T59 DONE;
  s301: T58 DONE; s299: T54 DONE; s292: T53 DONE; s289: T52 DONE.

## Verification state

- check: out/check-t57-r1.log - 68 old gates PASS (names diffed identical to out/check-t57-base.log)
  + rightside FAIL (T60-T62 own it). sharp reports its 2 misses inside the 4 allowed.
- Stills on disk, CURRENT code: 0534, 0546 (8 samples), 0553, 0554, 0555, 0594, 0618 (16 samples).
  Stills 0633/0636/0638/0639 PREDATE the lens taper - re-render before judging them. 0640+ are
  untouched by the taper (lens back to 0.005 at 638) and still current.
- Sheets on disk: out/t57/ (house-{553,594,618}-6x-b.png ref left / ours right, house-594-3way.png
  ref | 0.028 | 0.024, things-594-4x.png, sbs-{534,546}-half.png, seam-554-555.png, full-594.png,
  ref-{526,534}-half.png, ref-{537,546,550}-house-4x.png); out/t57/s16.js.bak + s17.js.bak are the
  FINAL 0.028 versions (the 0.024 experiment is reverted).

## Carry-forward gotchas (still apply)

- **s307: the sharp gate measures S16 house/wreath/bell/banner2027 at its keys 534-550 through OUR
  projected boxes (the 554 key carries no house box in keys.json but MEASURE supplies it), 8 samples
  vs 1; a 2 px disc costs house x0.46-0.52 there (2 of the 4 allowed misses are SPENT). S17 is
  excluded from sharp entirely and the labels gate frames are all <=522 - S16's tail is the only
  sharpness budget left; any aperture change there needs a check run.**
- **s307: lens CoC_px ~ 1718 * A * |1/fd - 1/z| (f_px = 640/tan(fov/2)); mod.lens/mod.focus take
  numbers or tracks (film.js lens()). The 554/555 seam must carry the SAME lens and focus on both
  shots or the map pops at the (cutless) join.**
- **s306: COMP_FRAG ends `c = srgb(max(c,0)); c = pow(c, 1 + (uR/7.5)*(-.20,-.16,-.26));` - the srgb
  line IS the tone output; deleting it darkens the whole film (s306's bug). After ANY post-chain edit
  run still f9 + a pixel probe against reference/frames/009.jpg (bright build ~147,157,184 /
  197,187,196 / 154,179,199 at (200,1120)/(44,700)/(584,24)) before trusting a handoff claim.**
- **s306: reference/frames IS zero-padded to three digits (009.jpg, 660.jpg); shots/still too
  (0618.jpg). `still fN` takes the unpadded number.**
- **s306: film.js compose() runs the disc chain ONLY when uR > 0.001; uR = 0 (every shot <= 634) is
  the old pipeline. pfA/pfB are full-res no-depth RTs; the disc writes pfA AFTER pfB holds the
  blurred picture; bloom reads `base` (the disc picture when uR > 0).**
- **s306: trail.js update() has TWO k's: `k` = the banks' (tf >= 543 ? 0.42 : 1) and `kb` = the blur
  rise (634-640). Name any new one a third thing or the page dies with "already declared".**
- **s306: greeting.js subCanvas(): SUB.box is PICTURE px (the plane); the crop is CANVAS px (S=4).
  greetCanvas likewise draws at S=4 on the (690-30)x(680-540) box.**
- **s305: the fps gate plays only the first ~4 s (frames 0-120), so the 160-tap disc at 635+ never
  touches it; but a check/compare/strip seek at 635+ pays 147M taps per compose - stills at 6-8
  samples took seconds, fine.**
- **s305: the colour gate has NO colour cells at S16/S17 (keys.json 560-674 carry boxes only) - the
  shared S16/S17 light line (s16.js/s17.js `light`, ONE constant line, no tracks) can be warmed or
  lightened without the colour gate; verify with backdrop (cap 20%) + map + black.**
- **s306: greeting.js parses in node (imports three only; document used inside build()); the stroke
  canvas is built lazily on the first update() - a render error shows as a console error in `still`,
  not in a node import. A bisect checkout that reverts a file MUST be restored before the next
  render - s306 left greeting.js at 981f198 for two renders and judged the old typed font.**
- **s303/s304: treeGeometry's cache key is `variant|lightsOut|skirt`; mapTreeGeometry's inner-ring
  radius clamped at Math.max(0, edgeR - 2A), crown (0.7, 0, 1.30, 0.20, 0.20, 0.22); the map tree's
  native height is 1.52, width 1.07; NO placement formula reads the height. The 0.55*T.r cushion cap
  is CLOSED (ring opens, cherry crown).**
- **s303: the eow coat lathe and garland rings exist ONLY for skirt > 1; lookMaterials("eow") firIn is
  a LIT std material with vertexColors true. The trees/forest/pines/skyline gates SKIP S16/S17; the
  `map` gate measures trail/groove/gold/names/blur, not trees.**
- **s303: the giant pillow stack at the f528/f532 top-left is a MAP-look left-column tree close to
  the camera, not the end row. Hue-class probing over a region is the fast way to compare tree tone/area.**
- **s302: THREE.TorusGeometry is centred on the ORIGIN - ring-angle deformations must use the SOURCE
  vertex angle. The steep map camera magnifies +z radially outward: sit map details at z just above
  their local face. The wreath shape-gate margin is wide (k 1.06-1.18); out/wreath-box-eval.js sparse
  MISLEADING, out/wreath-box-eval2.js dense is the one. dw sheets come from out/crop6.py <frame> over
  out/t54b/boxes.json - patch the box before cropping after a geometry change.**
- **T58/s301: baseP is NOT the S17 place constant; mapOff deltas die to EXACTLY 0 by 546; the per-key
  x compensation is an exact screen-x bisection. placeMapThings rebuilds every map model from th.P
  each frame - a place track on a map thing moves ONLY the hidden close-up parts; th.u stays at init.
  An in-page box probe MUST respect ancestor visibility (walk and return on !o.visible).**
- **T54/s299: the bauble map name is NOT mirrored; Hide-tests on map children via .visible are INVALID
  (setShown resets it); remove the mesh from the graph to test. Text DataTexture rows are written
  backwards. placeMapThings runs at the END of applyShot; the big gate shows while tf < 543; banner2026
  keeps its 3D body until f543; lips and contact spots are off on the map.**
- **T54/s296: SHEET COLOURS LIE for brightness - trust readPixels probes for colour, sheets for
  shape/size only. r187: no geometry.count getter.**
- **T54/paint: paint() applies bg() itself - callbacks return DISPLAY rgb (0-255). T54/mapthings: the
  group is a child of its named thing but the gate posts are SCENE children; bevelText with width 0
  derives the plane from the texture aspect. T54/big gate: cloth 0.42 tall; textMat transparent.**
- **T54/map trees: the cushion shade's floors (0.46/0.66 split) and the inner ring's 0.80 mul are
  load-bearing; the needle fringe's middle length range matters; s303 added the carpet and crown,
  s304 clamped the inner ring's cr and sunk the crown.**
- **T53/banks: W stays CONSTANT 0.076; lumps swing 0.35..1.10 plus the 120/m term are HEIGHT-only;
  sin(pi v) profile; band at 0.006; aBase added after y *= uK; shadowSide BackSide; the banks discard
  z > uEndZ like the furrow. T53: the stand-in material writes neither colour nor depth and carries
  thingPart; the disc casts with shadowSide DoubleSide. Map trees wear nosh: 1. The gates keep their
  own cast until f543. The instanceColor tint lives on the snow and fir InstancedMeshes of the map
  look only.**
- **T53/trail: vColor is vec4 (USE_COLOR_ALPHA) in one compiled furrow program - any fragment
  injection that touches vColor must cast vec3(vColor). The ground grain fade uses uBumpAmt, declared
  before the grain block in scene.js - keep the order.**
- **T52: s0102bg groups must hide the OTHER shot's group every applyShot. Tree sy from top y and sx
  from width are separate. The balls' emissive material is load-bearing. Hill vertex colours rewritten
  every frame in view space - out of MAT_CACHE.**
- **T52/solvers: solve-sky MUST run per shot (ONLY=Sxx); writeData's merge keeps blocks of shots NOT
  in SHOTS. ML/MR corners of S01/S02 are tree-covered -> unfitted -> ratio 1.0; do not "fix".**
- **T51: s15fx lofts' winding (a,b,c)(b,e,c); furrow band feather edges under y 0; heap rim sunk;
  S15 banner albedos in main.js with userData.t51Base restore branch; edgeLine hidden in S15; trail
  visible from 526; board underside texture GLOBAL; sky-corners S15 TR hand-edited.**
- **T46: stocking boot = chord-ellipse loft; tag on `inner`; withLabel 4th arg = lit colour. T45:
  HEAD_LIFT measured at init; keep head.userData.face/goggles/spark/eyeDash/eyeArch/eyeArch; visor mat
  = goggleMat, rim = goggleRimMat.**
- **T50: boot outline table in bgOuter units; BOOT_TOP 0.125; "linear colour X" = setRGB linear;
  trouser clip plane world-space every frame; THE NECK TUBE'S MIDDLE CONTROL POINTS ARE LOAD-BEARING.**
- **T49: props NOT in window.__film.objects; scenProps Map at init; thingPart on every prop; BASE_SCALE
  {snowman 1.3}; S15's seven props carry hold: 525.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-shot
  while in frame is a miss (cap 2); skips F.objects + thingPart. S16@537 the accepted miss.**
- **Board/deck/pose math closed: board Euler YXZ; boot toes along board LOCAL Z; HIPS 0.072; board
  0.27 x 0.030, 72 tanh rings.**
- **S12 forest wall CLOSED by decision (s269); s262 shade calibration load-bearing.**
- **T42 band: tail collapse targets the HIGHEST visible row; groove darkening fades with camera
  distance; band mesh found by material.polygonOffset && side===2; eval seek = window.__film.seek;
  FPS 30; TRACK_END = table - 0.05.**
- **T41: shade edge = table edge - 1.6; ray-missing clamp 160 m; do not "fix" the homography or
  Matrix3 row-major set(); FULL_TREES = the four keys; hill trees cast no shadow; u < -500 or u > 1220
  culled.**
- **T47: lips ring shared; lp.scale = thing scale * min(1,10/d); vertex colour inner 0.12 -> 1 outer;
  HOUSE override s265; lips follow every visible named thing.**
- **T40: banner cloth position.y written EVERY frame by the scale loop; end-of-applyShot reset loop
  skips scen AND hill names - keep; S06 gate foot pixel at/above horizon (fy0 deviation).**
- **T39: place values functions/tracks; map block ORDER: extras copy position AFTER the lean shift,
  digit colour AFTER applyGlow(t). f530 right gate post outside frame: ACCEPTED.**
- **T38: per-shot state on the wrapper `e`, never the entry `d`. T37: fragment pixel from vClip/w;
  bandSlope difference quotient in NOISE CELLS (/0.24).**
- **film.mjs lettering() crops MY frame at MY label mesh's projected box; one-change-at-a-time; a fill
  floor's HUE tints albedos on the same material; toneMapped:false decals flood cells.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **reference/ UNTRACKED; keys.json frames 720x1280 PORTRAIT; keys only at some frames (594/618 yes,
  528-553 NO - use out/box-eval.js screen boxes or out/t58/probe2.js for crops); `absent`
  [[banner2027,488,496]]; frames 141/378 no keys boxes; 526 only banner2027; keys f399 horizon 0.15;
  far boxes under `far`. Lit windows per thing in the old handoff - pick UNLIT frames for probes.
  banner2027 is LIT [508,525] - the digits glow in S15 from f508. map.json trail is PICTURE pixels
  (720x1280); unproject with unprojectSnow for world. S16 keys measure banner2027 only at 526/531 and
  the things+house from 534 on; S17 house/stocking/wreath keys exist at 560/594; the wreath keys stop
  at 594. S16/S17 key frames carry NO `colours` cell (s305).**
- **Tree model: spruce firTip/quarter/notch pin the CLOSE model; GEO_CACHE keyed variant|lightsOut
  (|skirt; geometry edits need reload); applyTreeShot scales the SHARED snowy/dark/glow/lit fir colours
  per shot (map AND eow are NOT in its list). The map geometry is seeded 809/811.**
- **Wreath/bauble look residuals in decisions s203; the T55 stroke gate is NOT in the current check
  tool (no greet/stroke line in out/check-*.log); trail lit ribbon narrow bright + wide DIM pair.**
- **LIPS/RINGS keep out of measured groups; frustumCulled=false; uShadeCol shared handle; MOUNDs (T37)
  same way; THE ALIKE GATE IS THE CONTRACT for thing albedos - one at a time.**
- **Vertex colours multiply into EVERY look's albedo; ExtrudeGeometry UVs world x/y; `touch` gate two
  clauses (T50 clip plane must not move the touch shade line).**
- **T18g: JOINED probe inks head RED/body BLUE; furn in torso-reparent list; ribbon offsets >= 0.003.**
- **Cord material: C.strap "#b6bcc2" RENDERS #b5bbc0; colour filters use the RENDERED hex.**
- **Skin gate SPOTS medians pin face #7a514c, hood #2e3362, muzzle #4a2927; S02 hood = jacket tone.**
- **Banner extras not measured (cloth only); carry thingPart.**
- **shadefill: every standard material under a root gets emissive fill (fillEm) + albedo cut; fillT 0
  kills fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; noCut keeps albedo;
  fillCol overrides hue at fillT luminance; shadeFill runs at init AFTER makeCapybara; fillMat
  early-returns if emissive > 1e-4. shadeFill is NOT run on the mapshadow group.**
- **T43 stay drift 1 miss accepted; spray gate S01 f24/28/30 + S10 f345 levers CLOSED.**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287) and
  S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks (s288).
  Corners measured at (3,3) (716,3) (512,3->716,512) with a 6 px-eroded free-sky mask; a corner under
  OUR trees/hills is skipped and takes the median ratio (1.0 in an ONLY run). S01 keys 0/9/21/31, S02
  keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t57-r1.log = the 68 gates + rightside of this session's final code;
  out/check-t57-base.log = session start; out/check-s306-t55.log = s306's;
  out/check-s305-base.log = 68/68 pre-T55.
- out/t57/: the sheets listed in Verification state + s16.js.bak/s17.js.bak (final versions).
  out/t55/: s306's frames and sheets. out/crop6.py <frame> = rebuilds out/t54b/dw{frame}{A,B,C}.png
  from shots/still/0{frame}.jpg + reference/frames/{frame}.jpg + out/t54b/boxes.json.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  618/30, { samples: 1 }); ... })()" --t 20.6` (ALWAYS seek first in the same eval; readPixels y
  flipped; THREE from window.__dbg.THREE; film handles via window.__dbg.film).
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a single
  tool call; 4x/6x edge crops upscaled LANCZOS (NEAREST for pixel truth). WATCH THE PASTE WIDTH
  (s307 clipped a side-by-side to the ref panel with (w+8) instead of (2w+8)).
- STILL FILES ARE ZERO-PADDED (shots/still/0618.jpg) and so is reference/frames (009.jpg).
  `still fN --samples N` takes the unpadded number.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 240-400, write out/check-*.log;
  `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info()/camera; window.__dbg.{scene,camera,THREE,film}; rider root
  = scene child NOT in __film.objects; head found by userData.face && userData.goggles.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document; s15fx.js, s0102bg.js, mapshadow.js,
  film.js, greeting.js (s305) and shots/s17.js import fine in node; trail.js imports text.js
  (FONT_SANS) - avoid importing it in node scripts; tree.js runs in node as-is. mapthings.js needs
  document - call makeMapThings only from init() after loadFonts.
- check's colour grid replicated in python (out/s268 cell maps).
- s307's edge-softness recipe: PIL 10-90 width of the luminance step across a house silhouette at
  y 772-784, x 185-215 (chimney right edge) plus the 6x LANCZOS pairs; box-wide edge energy LIES
  (content differs - our lattice/snowflakes carry their own energy).

## Failed / closed levers (do not retry blind)

- s307 (T57): focus at the map centre (24) with a wide aperture - CLOSED (the centre would stay
  razor sharp; the original's whole map is soft); lens 0.024 at the seam - rendered, rejected on the
  3-way sheet (crisper than the original's smear); widening the lit trail's glow band to match the
  original's 4x width - CLOSED (spends the sharp gate's miss budget; the map gate's wide passes).
- s306 (T55): the "uR=0 is bit-identical" claim was false once (the dropped srgb line) - re-verify
  with the f9 tripwire after every post-chain edit; judging a render while a bisect checkout left an
  old file in place (greeting.js sat at 981f198 for two renders); the spark grain at the recipe's
  literal numbers (T64 owns any change).
- s305 (T55): none - the disc lens and the stroke greeting both landed and were judged this session.
- s304 (T56 tip): the per-tier cushion cap A <= 0.55*T.r - CLOSED (rings open, plates flatten, the
  crown reads as a cherry); the crown at 1.40/0.22/0.20H - CLOSED; the inner ring's negative cr on the
  top tiers - CLOSED; the paraboloid dome tip - CLOSED (s303); the lathe spire knob - CLOSED (s303).
- s303 (T56): per-instance tint alone for the end row - closed WITHOUT trying; the map look for the
  end row - closed at s291; the firIn lathe as coat at 0.70*rad - closed.
- s302 (T59): the torus clump deform with the CY-shifted ring angle - CLOSED; bows at z 7.5-9 or at
  the band centreline - CLOSED; long outward cones - CLOSED; judging the wreath from sheets whose
  boxes.json entry predates the geometry - re-patch first.
- s301 (T58): the linear depth-ratio x compensation - closed, replaced by exact screen-x bisection;
  anchoring mapOff on the S17 place constants - closed (0.2 m seam jump).
- s300 (T58): camera pos/look retune at 526-540; world -Y offset on the presents; uniform ridge raise
  in the house map model; the groove as a camera fiducial; gating the house show before 534.
- s299: the bauble u-flip - closed WITHOUT trying; the house show gate - closed; in-page hide-tests
  via .visible on map children - closed. s298: the shape gate box with a sparse vertex eval - closed;
  the un-damped clump torus - closed. s297: wreath clump/mottle/top-face-cone attempts - the REAL fix
  was the deform bug; judging frames from stills that predate the code change - closed. s296: wreath
  lower-half leaves; z-bias +4 / D.z +0.3 / +6 lift - closed. s295: house board unlit colour -
  task-table pale kept; the 2px magenta speck = JPEG chroma. s294: the house lattice as one 78-long
  box per line; the slope topUp - closed. s293: the flat text plane upside down before the row-flip -
  closed. s292: the end row with look "map" - reverted; needle lengths outside 0.035-0.15 - closed.
  s291: the bank's W five-waves-per-metre lateral wander - closed. s290: vec3(vColor) cast -
  mandatory. s289: T52 residuals ACCEPTED.
- s288: a backdrop group left visible over the next shot - fixed by hiding the other group every
  applyShot; do not optimize it away. s287: the s286 furrow invisible from loft winding - closed.
- s285: hex lit colours cannot reach (255,254,237) through post ACES; the T30 extruded stocking
  silhouette is replaced by the loft. s284: the task's literal visor/brow/muzzle values rejected.
- s269/s268: S12 wall/colour CLOSED. T18e rim sprites, T38 map tree width/fringe, T37 glints CLOSED.
  T35 backdrop greener SPRIG_COLS/fir lift/plump cushion REVERTED.
- s235: code copied from outside taken back; every line written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split. T34: no more solver rounds for
  S08/S01 per-shot colour.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside frame: ACCEPTED. T40 ~4 px cloth-y residual + f165 sliver ACCEPTED.
- s276: the task's literal side-burst sizes render as cotton balls. s277/s278: S01 spray white NOT the
  mist and NOT the rider; hide-via-visible probes give FALSE readings - capture references first,
  re-seek before the frame under test.
- s281: jacket slimming regression fixed via the neck tube as collar; do not widen jacket prof.
- s282: tall boot cone read accepted; do not redesign the tall boot.