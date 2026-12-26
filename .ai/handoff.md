# Handoff

## Current state (session 304 end)

**T56 is [x] DONE. T18 sits [~] as a VERIFIED stale parent (every split T18a-i [x], T18d's points live in
T18f, the s208 rubric preserved in its note) - the harness refuses two ticked tasks in one session, so
CLOSING T18 IS THE NEXT SESSION'S FIRST TASK (re-verify the gates, tick [x]); after it, T55 (first [ ] with
dependencies [x]): the end of the film (S17) - true lens blur, the lights, "Happy Holidays!" as the
original writes it. T57 (S16/S17 lens softness) overlaps T55's blur clause - read both before choosing
the lever. check 68/68 (out/check-t56-s304.log).**

**WHAT T56 LANDED THIS SESSION (the tip, the last open residual of the map trees):**
- The per-tier cushion-width cap `A <= 0.55*T.r` (the handoff's option (a)) was TRIED and REVERTED:
  it shrank tiers 3-5's cushions so the rings opened (olive speckle between pillows, flat scalloped
  plates) and the 0.22 crown then read as a smooth cherry ball on top. The cap conflated the
  cushion's tangential width (ring closure) with its radial extent (the silhouette bulge).
- THE FIX (src/models/tree.js, mapTreeGeometry): (1) the inner ring's radius is clamped
  `Math.max(0, T.edgeR(ai) - 2 * A)` - edgeR-2A goes NEGATIVE on the top tiers (0.27/0.195 vs
  2A ~0.44) and parked those cushions |cr| out on the far side, bulging the tip past the shoulders
  (measured maxR 0.44-0.48 at y 1.2-1.5 vs 0.40 at y 1.0); on the axis they fill the cone interior
  instead. On tiers 0-2 the clamp is inert. (2) The crown sunk from (0.7, 0, 1.40, 0.22, 0.22, 0.20)
  to (0.7, 0, 1.30, 0.20, 0.20, 0.22) so it hides inside the top tier's inner ball instead of
  capping the cone apex. The tip now reads as a rounded domed cone like the original
  (out/t56/r553-4x.png and r618-3x.png looked at at 3x); residual: faint seam rings on the dome at
  3x, ACCEPTED (the trees are ~60 px tall at 1x; the done-when asks "no beige knob", met).
- Measurement that found it: out/t56/tip-measure.mjs (node, imports ../../src/models/tree.js - tree.js
  imports only three + rng.js so it runs in node without a document) bands the snow vertices by y and
  prints maxR per band; the tip profile is now 0.41/0.36/0.34/0.27/0.23/0.22 at y 0.9..1.5, bbox
  height 1.52, width unchanged (-0.53..0.54).

## What is done (history, newest first)

- s304: T56 DONE (tip: inner-ring cr clamp + sunk crown; 0.55 cap tried and reverted); T18 verified stale
  but left [~] for s305 to close (one tick per session); decisions s304; check 68/68; stills 0528 0532
  0553 0618 re-rendered at 6 samples and the four look sheets rebuilt and looked at.
- s303: T56 partial - eow look + map-tree cushion/carpet/crown changes; T15n2 closed [x]; check 68/68.
- s302: T59 DONE - torus collapse bug fixed, wreath retuned; s301: T58 DONE - mapOff hook;
  s299: T54 DONE; s292: T53 DONE; s289: T52 DONE.

## Verification state

- check: 68/68 at out/check-t56-s304.log (this session, with all T56 edits). Earlier this-task logs:
  out/check-t56-s303-{base,mid}.log also 68/68. No FAIL lines in any.
- Stills re-rendered THIS session at 6 samples: 0528 0532 0553 0618 (current state). Everything else
  on disk (0534-0537, 0538+, ...) PREDATES the s303/s304 tree edits - re-render before judging trees
  there. The dw sheets out/t54b/dw* are s302-state (pre-s303 trees; thing boxes unaffected).
- Look sheets rebuilt and looked at this session: out/t56/band-528.png band-532.png (ref above /
  ours below, 2x, crop = full width y 20-280), r553-4x.png (ref left / ours right, 3x, crop
  x 560-720 y 40-520; the pre-cap state is kept as r553-4x-pre.png), r618-3x.png (same crop of 618).

## Carry-forward gotchas (still apply)

- **s304: mapTreeGeometry's inner-ring radius is clamped at Math.max(0, edgeR - 2A) and the crown is
  (0.7, 0, 1.30, 0.20, 0.20, 0.22); the map tree's native height is 1.52 and its width 1.07. NO
  placement formula reads the height (map trees: s = W/1.02 width-based, sy a fixed 0.84; the
  h/(1.78*s) formula in the map-trees.js:153 comment belongs to no live code path) - do not "fix"
  1.78 without re-looking the sheets. The 0.55*T.r cushion cap is CLOSED (ring opens, cherry crown).**
- **s303: treeGeometry's cache key is `variant|lightsOut|skirt`; the eow coat lathe and its garland
  vertex rings exist ONLY for skirt > 1 - the map look and snowy keep the 0.70*rad interior body.
  lookMaterials("eow") firIn is a LIT std material with vertexColors true (the other looks' firIn
  are unlit MeshBasic without colours).**
- **s303: the trees/forest/pines/skyline gates SKIP S16/S17 (tools/film.mjs lines ~572/576/586),
  so end-row and map-tree look changes are watched only by colour/black/backdrop/map and the
  done-when looks. The `map` gate measures trail/groove/gold/names/blur, not trees.**
- **s303: the giant pillow stack at the f528/f532 top-left is a MAP-look left-column tree close to
  the camera (side view), not the end row; its lumpy side view is the s292 map-look complaint and
  is NOT in T56's scope.**
- **s303: hue-class probing over a region (white = min channel > 175, olive = g>=r-8 & g>b+2 &
  50<L<175, sky = b>r+22) is the fast way to compare tree tone/area against the original.**
- **s302: THREE.TorusGeometry (and any primitive) is centred on the ORIGIN - a deform that wants
  ring/sector angles must use the SOURCE vertex angle (atan2(V.y, V.x)) and add the offset only in
  the output. Per-mesh screen boxes (out/t59/mesh-eval-594.js pattern) find this class of bug.**
- **s302: the steep map camera magnifies +z radially outward from the screen centre (perspective):
  sit map details at z just above their local face and on the VISIBLE half of a fat band.**
- **s302: the wreath shape-gate margin is wide (k 1.06-1.18); still re-measure dense (out/t59/
  box-eval-many.js) before ANY wreath geometry change; out/wreath-box-eval.js is sparse, MISLEADING.**
- **s302: dw sheets come from out/crop6.py <frame> over out/t54b/boxes.json; patch that frame's
  wreath box from the dense eval after a geometry change or the crop window goes stale.**
- **T58/s301: baseP is NOT the S17 place constant; mapOff deltas die to EXACTLY 0 by 546; the
  per-key x compensation is an exact screen-x bisection (the linear depth-ratio guess is ~40% off).
  Screen rise per m of -z: house 40..101 px, stocking 16..68 px over 526..546.**
- **T58/s300: placeMapThings rebuilds every map model from th.P each frame - a place track on a map
  thing moves ONLY the hidden close-up parts; the foot lever is th.P (the mapOff hook in main.js).
  th.u (size) stays at the init depth.**
- **T58/s300: an in-page box probe MUST respect ancestor visibility (walk and return on !o.visible
  like film.mjs MEASURE); THREE traverse() ignores it (out/t58/probe1.js bad, probe2.js good).**
- **T54/s299: the bauble map name is NOT mirrored; the compressed end glyphs at the +-48 deg wrap
  are the look. Hide-tests on map children are INVALID via .visible (setShown resets it); remove
  the mesh from the graph to test.**
- **T54/s298: setShown stays per-mesh in BOTH directions; the house sign/pane rewrite stays AFTER
  the placeMapThings loop; the sits gate walks meshes of hidden groups.**
- **T54/s296: SHEET COLOURS LIE for brightness (the 6x original is blurred and glowing) - trust
  readPixels probes for colour, sheets for shape/size only.**
- **T54/r187: no geometry.count getter - read geometry.attributes.position.count / index.count.**
- **T54/paint: paint() applies bg() itself - callbacks return DISPLAY rgb (0-255). Merged vertex
  colours written by hand are the same linear values setColorAt used.**
- **T54/mapthings: the group is a child of its named thing but the gate posts (small and big) are
  SCENE children. Text DataTexture rows are written backwards. placeMapThings runs at the END of
  applyShot; it toggles house panes AND the sign at f594. The big gate shows while tf < 543; the
  small gates from f543; banner2026 keeps its 3D body until f543; lips and contact spots are off
  on the map. bevelText with width 0 derives the plane from the texture aspect.**
- **T54/big gate: the cloth is 0.42 tall (Y0 1.15 Y1 1.57); textMat is transparent.**
- **T54/map trees: the cushion shade's floors (0.46/0.66 split) and the inner ring's 0.80 mul are
  load-bearing; the needle fringe's middle length range matters; s303 added the carpet and the
  crown on top of them; s304 clamped the inner ring's cr and sunk the crown.**
- **T53/banks: W stays CONSTANT 0.076; lumps swing 0.35..1.10 plus the 120/m term are HEIGHT-only;
  sin(pi v) profile; band at 0.006; aBase added after y *= uK; shadowSide BackSide; the banks
  discard z > uEndZ like the furrow - do not remove that clip.**
- **T53: the stand-in material writes neither colour nor depth and carries thingPart; the disc
  casts with shadowSide DoubleSide. Map trees wear nosh: 1. The gates keep their own cast until
  f543. The instanceColor tint lives on the snow and fir InstancedMeshes of the map look only.**
- **T53/trail: vColor is vec4 (USE_COLOR_ALPHA) in one compiled furrow program - any fragment
  injection that touches vColor must cast vec3(vColor). The ground grain fade uses uBumpAmt,
  declared before the grain block in scene.js - keep the order.**
- **T52: s0102bg groups must hide the OTHER shot's group every applyShot. Tree sy from top y and
  sx from width are separate. The balls' emissive material is load-bearing. Hill vertex colours
  rewritten every frame in view space - out of MAT_CACHE.**
- **T52/solvers: solve-sky MUST run per shot (ONLY=Sxx); writeData's merge keeps blocks of shots
  NOT in SHOTS. ML/MR corners of S01/S02 are tree-covered -> unfitted -> ratio 1.0; do not "fix".**
- **T51: s15fx lofts' winding (a,b,c)(b,e,c); furrow band feather edges under y 0; heap rim sunk;
  S15 banner albedos in main.js with userData.t51Base restore branch; edgeLine hidden in S15;
  trail visible from 526; board underside texture GLOBAL; sky-corners S15 TR hand-edited.**
- **T46: stocking boot = chord-ellipse loft; tag on `inner`; withLabel 4th arg = lit colour.
  T45: HEAD_LIFT measured at init; keep head.userData.face/goggles/spark/eyeDash/eyeArch/eyeArch;
  visor mat = goggleMat, rim = goggleRimMat.**
- **T50: boot outline table in bgOuter units; BOOT_TOP 0.125; "linear colour X" = setRGB linear;
  trouser clip plane world-space every frame; THE NECK TUBE'S MIDDLE CONTROL POINTS ARE
  LOAD-BEARING.**
- **T49: props NOT in window.__film.objects; scenProps Map at init; thingPart on every prop;
  BASE_SCALE {snowman 1.3}; S15's seven props carry hold: 525.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-shot
  while in frame is a miss (cap 2); skips F.objects + thingPart. S16@537 the accepted miss.**
- **Board/deck/pose math closed: board Euler YXZ; boot toes along board LOCAL Z; HIPS 0.072; board
  0.27 x 0.030, 72 tanh rings.**
- **S12 forest wall CLOSED by decision (s269); s262 shade calibration load-bearing.**
- **T42 band: tail collapse targets the HIGHEST visible row; groove darkening fades with camera
  distance; band mesh found by material.polygonOffset && side===2; eval seek = window.__film.seek;
  FPS 30; TRACK_END = table - 0.05.**
- **T41: shade edge = table edge - 1.6; ray-missing clamp 160 m; do not "fix" the homography or
  Matrix3 row-major set(); FULL_TREES = the four keys; hill trees cast no shadow; u < -500 or
  u > 1220 culled.**
- **T47: lips ring shared; lp.scale = thing scale * min(1,10/d); vertex colour inner 0.12 -> 1
  outer; HOUSE override s265; lips follow every visible named thing.**
- **T40: banner cloth position.y written EVERY frame by the scale loop; end-of-applyShot reset loop
  skips scen AND hill names - keep; S06 gate foot pixel at/above horizon (fy0 deviation).**
- **T39: place values functions/tracks; map block ORDER: extras copy position AFTER the lean shift,
  digit colour AFTER applyGlow(t). f530 right gate post outside frame: ACCEPTED.**
- **T38: per-shot state on the wrapper `e`, never the entry `d`. T37: fragment pixel from vClip/w;
  bandSlope difference quotient in NOISE CELLS (/0.24).**
- **film.mjs lettering() crops MY frame at MY label mesh's projected box; one-change-at-a-time; a
  fill floor's HUE tints albedos on the same material; toneMapped:false decals flood cells.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **reference/ UNTRACKED; keys.json frames 720x1280 PORTRAIT; keys only at some frames (594/618 yes,
  528-553 NO - use out/box-eval.js screen boxes or out/t58/probe2.js for crops); `absent`
  [[banner2027,488,496]]; frames 141/378 no keys boxes; 526 only banner2027; keys f399 horizon
  0.15; far boxes under `far`. Lit windows per thing in the old handoff - pick UNLIT frames for
  probes. banner2027 is LIT [508,525] - the digits glow in S15 from f508. map.json trail is
  PICTURE pixels (720x1280); unproject with unprojectSnow for world. S16 keys measure banner2027
  only at 526/531 and the things+house from 534 on; S17 house/stocking/wreath keys exist at 560/
  594 ([154,756,246,863] / [236,431,290,494] / [183,608,262,680]); the wreath keys stop at 594.**
- **Tree model: spruce firTip/quarter/notch pin the CLOSE model; GEO_CACHE keyed variant|lightsOut
  (|skirt since s303; geometry edits need reload); applyTreeShot scales the SHARED snowy/dark/glow/
  lit fir colours per shot (map AND eow are NOT in its list). The map geometry is seeded 809/811.**
- **Wreath/bauble look residuals in decisions s203; greeting/stroke metric mask AREA/edges; trail lit
  ribbon narrow bright + wide DIM pair.**
- **LIPS/RINGS keep out of measured groups; frustumCulled=false; uShadeCol shared handle; MOUNDs
  (T37) same way; THE ALIKE GATE IS THE CONTRACT for thing albedos - one at a time.**
- **Vertex colours multiply into EVERY look's albedo; ExtrudeGeometry UVs world x/y; `touch` gate
  two clauses (T50 clip plane must not move the touch shade line).**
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

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287)
  and S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks
  (s288). Corners measured at (3,3) (716,3) (512,3->716,512) with a 6 px-eroded free-sky mask;
  a corner under OUR trees/hills is skipped and takes the median ratio (1.0 in an ONLY run). S01
  keys 0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t56-s304.log = 68/68 (s304). out/t56/: band-528.png band-532.png (ref above / ours below
  2x, crop full width y 20-280), r553-4x.png (ref left / ours right 3x, crop x 560-720 y 40-520;
  pre-cap state in r553-4x-pre.png), r618-3x.png (same crop of 618), tip-measure.mjs (node: snow
  vertex maxR per y band of mapTreeGeometry).
- The band crop box was recovered by template matching the old sheet's bottom half against the
  still (row-search y0 with mean abs diff); the crop is full width, y 20-280, 2x.
- out/t59/: mesh-eval-594.js (PER-MESH screen boxes - the collapse-finding probe), box-eval-many.js
  / box-eval-dw.js (dense wreath box + aspect at 534..618); out/wreath-box-eval2.js = the dense
  MEASURE-exact wreath box eval (USE THIS); out/wreath-box-eval.js sparse, MISLEADING.
- out/crop6.py <frame> = rebuilds out/t54b/dw{frame}{A,B,C}.png from shots/still/0{frame}.jpg +
  reference/frames/{frame}.jpg + out/t54b/boxes.json (patch the box first if geometry moved).
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  618/30, { samples: 1 }); ... })()" --t 20.6` (ALWAYS seek first in the same eval; readPixels y
  flipped; THREE from window.__dbg.THREE declared inside the eval; JPEG stills differ from live
  reads by chroma artifacts; a SECOND WebGLRenderer inside the page works for isolated renders).
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a
  single tool call; 4x/6x edge crops upscaled LANCZOS (NEAREST for pixel truth).
- STILL FILES ARE ZERO-PADDED (shots/still/0618.jpg) while reference/frames are NOT (618.jpg).
  `still fN --samples N` takes the unpadded number (f528, not f0528).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 240-400, write out/check-*.log;
  `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info()/camera; window.__dbg.{scene,camera,THREE}; rider
  root = scene child NOT in __film.objects; head found by userData.face && userData.goggles.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document; s15fx.js, s0102bg.js and
  mapshadow.js import three + map-trees only - no document needed at import time; trail.js imports
  text.js (FONT_SANS) - avoid importing it in node scripts; tree.js (with mapTreeGeometry) runs in
  node as-is. mapthings.js needs document (canvas masks) - call makeMapThings only from init()
  after loadFonts, never at import time.
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

- s304 (T56 tip): the per-tier cushion cap A <= 0.55*T.r - CLOSED (rings open, plates flatten, the
  crown reads as a cherry); the crown at 1.40/0.22/0.20H - CLOSED (cherry on the cone apex); the
  inner ring's negative cr on the top tiers - CLOSED (tip bulge past the shoulders); the paraboloid
  dome tip - CLOSED (s303); the lathe spire knob - CLOSED (s303).
- s303 (T56): per-instance tint alone for the end row - closed WITHOUT trying (a tint cannot cut
  the fir AREA, probed 3x); the map look for the end row - closed at s291 (loses the cone
  silhouette from the side); the firIn lathe as coat at 0.70*rad - closed (hidden behind the fir
  roofs from the side; the coat only works at 1.02*rad).
- s302 (T59): the torus clump deform with the CY-shifted ring angle - CLOSED (collapse bug);
  bows at z 7.5-9 or at the band centreline - CLOSED; long outward cones - CLOSED (spiky fringe);
  judging the wreath from sheets whose boxes.json entry predates the geometry - re-patch first.
- s301 (T58): the linear depth-ratio x compensation - closed, replaced by exact screen-x bisection;
  anchoring mapOff on the S17 place constants - closed (0.2 m seam jump).
- s300 (T58): camera pos/look retune at 526-540; world -Y offset on the presents; uniform ridge
  raise in the house map model; the groove as a camera fiducial; gating the house show before 534.
- s299: the bauble u-flip - closed WITHOUT trying; the house show gate - closed; in-page hide-tests
  via .visible on map children - closed. s298: the shape gate box with a sparse vertex eval -
  closed; the un-damped clump torus - closed. s297: wreath clump/mottle/top-face-cone attempts as a
  look fix - the REAL fix was the deform bug; judging frames from stills that predate the code
  change - closed. s296: wreath lower-half leaves; z-bias +4 / D.z +0.3 / +6 lift - closed.
  s295: house board unlit colour - task-table pale kept; the 2px magenta speck = JPEG chroma.
  s294: the house lattice as one 78-long box per line; the slope topUp - closed. s293: the flat text
  plane upside down before the row-flip - closed. s292: the end row with look "map" - reverted;
  needle lengths outside 0.035-0.15 - closed. s291: the bank's W five-waves-per-metre lateral
  wander - closed. s290: vec3(vColor) cast - mandatory. s289: T52 residuals ACCEPTED.
- s288: a backdrop group left visible over the next shot - fixed by hiding the other group every
  applyShot; do not optimize it away. s287: the s286 furrow invisible from loft winding - closed.
- s285: hex lit colours cannot reach (255,254,237) through post ACES; the T30 extruded stocking
  silhouette is replaced by the loft. s284: the task's literal visor/brow/muzzle values rejected.
- s269/s268: S12 wall/colour CLOSED. T18e rim sprites, T38 map tree width/fringe, T37 glints
  CLOSED. T35 backdrop greener SPRIG_COLS/fir lift/plump cushion REVERTED.
- s235: code copied from outside taken back; every line written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split. T34: no more solver rounds
  for S08/S01 per-shot colour.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside frame: ACCEPTED. T40 ~4 px cloth-y residual + f165 sliver ACCEPTED.
- s276: the task's literal side-burst sizes render as cotton balls. s277/s278: S01 spray white NOT
  the mist and NOT the rider; hide-via-visible probes give FALSE readings - capture references
  first, re-seek before the frame under test.
- s281: jacket slimming regression fixed via the neck tube as collar; do not widen jacket prof.
- s282: tall boot cone read accepted; do not redesign the tall boot.