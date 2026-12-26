# Handoff

## Current state (session 302 end)

**T59 is DONE [x]. The map wreath is a plump filled donut with the bows on the ring edge at
f544/553/594/618; check 68/68 at session start AND end (out/check-t59-s302-base.log / -final.log).**

**THE ROOT BUG (found by a per-mesh screen-box probe, out/t59/mesh-eval-594.js):** the clump deform
in wreathModel (src/models/mapthings.js) computed the ring angle as `atan2(V.y - CY, V.x)` on a
THREE.TorusGeometry that is centred on the ORIGIN. Every vertex therefore took a near -pi/2 angle
and the whole tube collapsed into a blob under the ring centre - that blob was the "detached lower
fragment" of every sheet since s294, and the ring that appeared on the sheets was ALWAYS only the
merged leaf cones (missing side bands, thin top band, sky through the "hoop"). Fixed to
`atan2(V.y, V.x)` with CY applied only in the output y. The s297 "raycast proved the lower arc is
the tube top face" story was describing the blob; do not trust it any more.

**WHAT LANDED (src/models/mapthings.js wreathModel, all s302):** R 23.6->22.25, T 8.6->19.5 with the
OUTER radius held at 27.9 (the sash-bound place/size boxes do not move; hole/outer ~0.42 vs the
original's ~0.39, probed); clump k (0.90+0.10 clump)*(1-0.06 down), push 0.55 (pleats damped);
900 cones (was 520) base radius 1.15 (was 0.8), length 2.4-4.0 (was 4.2-7.4), upper-arc rr = R +-
0.275 T with tips inside the silhouette, lower-arc cones are top-face tufts (base R+1..2.2, z
T*0.26+, D (0.72ca, 0.72sa, 0.68), tips inside the outer radius) - no detached fragment; mottle
base (1.0+0.45 spike)*(0.90+0.16 sin43+0.14 sin2.9)*(1-0.08 down) and cone k (0.62+0.34 rnd) after
probing the original's band mean (ref 81-85,103-104,59-65 at 544/594; ours now 79-89,102-109,57-63);
lights at R+1.4, z 7.5; bows: loops scale (7.5,5.6,1.8)*k at z 8.2, knot 2.4k at z 8.8, tails
(3.8,7,1.2)*k at z 8.4 hanging to ~3 px below the ring edge, top bow at (-2.5, 53.2), bottom at
(1.5, 15.8) - i.e. y 3.5 INSIDE the band centreline: the steep camera magnifies z radially outward
(z 8-9 floats the bows off the ring) while the fat tube's front face (z ~8.8) swallows anything
below it.

**MEASURED RESULT:** dense wreath aspects 1.24-1.27 at 534-618 vs the original's 1.08-1.19 -> shape
k 1.06-1.18 (the old "1% margin / 0.697" was an artefact of the collapsed blob stretching the box
down); boxes 594 [183,613,262,676] vs original [183,608,262,680] (w identical, h 67 vs 72); place
median improved 0.6 -> 0.5; shape/sits/things/size/ground/slope/side/boots/glow/labels lines
IDENTICAL base vs final; colour PASS 6.4/13.5. dw544/553/594/618 B rows regenerated from fresh
6-sample stills + patched out/t54b/boxes.json wreath boxes (out/crop6.py) and all four looked at:
filled donut, bows on the edge, sprig texture, no fragment.

**NEXT TASK:** per the loop rule the first `[~]` is **T15n2** (session 156 partial) - BUT it is
stale: its done-when waited on the colour gate ("Done-when needs colour, which needs T15r") and
colour now PASSES (6.4 mean / 13.5 worst); its levers (sky reach per shot, S02 sunset, pine tones)
landed in s165/T05b/tree tasks. Verify that in one look and close it [x] with a note; then the open
`[ ]` chain: **T56** (map end-row/trees polish) and **T57** (map lens softness) are the closest
family to what this session touched, then T55, T19-T22, T47, T18 (stale partial: its rubric scores
and ten-difference list lived in the session-208 handoff and were never carried forward - the
reviews T19-T22 supersede them; close or re-score in that session's judgement).

## What is done (history, newest first)

- s302: T59 DONE - torus collapse bug fixed (ring angle vs origin-centred TorusGeometry), wreath
  retuned in five measured steps (band thickness at constant outer radius, cone density/length,
  top-face tufts, bows on the visible band half at z ~8.2, mottle to the probed original); dw B
  rows regenerated and looked at; check 68/68 both ends; decisions s302.
- s301: T58 DONE - mapOff hook (mapBaseP + per-frame delta before placeMapThings), s16 mapOff
  tracks with exact per-key x solves, inert place tracks deleted; residuals closed with no second
  iteration; check 68/68 both ends. s300: T58 partial - diagnosis only (th.P lever, mapOff recipe).
- s299: T54 DONE - bauble mirror closed as not-a-fault; house show-gate rejected; eighteen dw
  sheets regenerated; check 68/68. s298: per-mesh setShown toggle; clump wreath re-applied.
  s297: wreath lower-arc raycast (NOW KNOWN TO DESCRIBE THE BLOB); s296/s295/s294/s293: the ten
  map models and the flat BIG 2027 gate. s292: T53 DONE. s289: T52 DONE. s287: T51 DONE.

## Verification state

- check: 68/68 at session start AND end (out/check-t59-s302-base.log / -final.log). Residual lines
  identical except place improved (0.6 -> 0.5 median, p90 2%); the informational bell 327/333 and
  gift 51 lines pre-existing.
- Stills re-rendered THIS session at 6 samples: 0544 0553 0594 0618 (the wreath frames). 0528-0537
  on disk are s301-state (house path correct, wreath STALE - re-render before judging the wreath
  there). out/t54b/boxes.json wreath boxes patched for 544/553/594/618; the other entries are s299.
- out/t59/: wreath-{553,594}.png crops (mid-session states, pre-final-bows), box-eval-many.js /
  box-eval-dw.js (dense wreath box at several frames), mesh-eval-594.js (per-mesh screen boxes -
  the probe that found the collapse). out/t54b/: dw*B.png rows for 544/553/594/618 regenerated and
  looked at; dw528/532 B rows are s299-state (stale wreath).

## Carry-forward gotchas (still apply)

- **s302: THREE.TorusGeometry (and any primitive) is centred on the ORIGIN - a deform that wants
  ring/sector angles must use the SOURCE vertex angle (atan2(V.y, V.x)) and add the offset only in
  the output. Per-mesh screen boxes (out/t59/mesh-eval-594.js pattern) find this class of bug in
  one probe; a whole mesh spanning only part of the expected screen region is the tell.**
- **s302: the steep map camera magnifies +z radially outward from the screen centre (perspective):
  anything at z 8-9 on the map models floats off its surface on screen; sit map details at z just
  above their local face (fat tube front ~8.8) and on the VISIBLE half of the band (a fat tube
  hides anything below its centreline on the top arc, on its top face on the bottom arc).**
- **s302: the wreath shape-gate margin is now wide (k 1.06-1.18); the old "dense re-measure at 534
  AND 537 before any change" caution still applies to ANY wreath geometry change (use
  out/wreath-box-eval2.js / out/t59/box-eval-many.js; a sparse eval misreads merged leaf tips), but
  the 0.6897 floor is no longer close.**
- **s302: dw sheets come from out/crop6.py <frame> over out/t54b/boxes.json; after a geometry change
  patch that frame's wreath box from the dense eval or the crop window goes stale.**
- **T58/s301: baseP (unprojectSnow of the FEET pixels) is NOT the S17 place constant (house z
  20.6533 vs 20.449, stocking 15.5937 vs 15.423). mapOff deltas are anchored on mapBaseP and must
  die to EXACTLY 0 by 546 or the 554->555 seam jumps. The per-key x compensation must be solved
  exactly (bisection on the foot's screen x); the linear depth-ratio guess is ~40% off. Screen
  rise per m of -z: house 40/53/60/79/88/98/101/94/88 px at 526/528/530/532/534/537/540/543/546,
  stocking 16/25/26/36/44/55/63/68/68.**
- **T58/s300: placeMapThings rebuilds every map model from th.P each frame - a place track on a map
  thing moves ONLY the hidden close-up parts; the foot lever is th.P (the mapOff hook in main.js,
  before the placeMapThings call). th.u (size) stays at the init depth: moving P shrinks the screen
  size ~1/d (house 534 -5.6%, inside the size gate at 99%).**
- **T58/s300: an in-page box probe MUST respect ancestor visibility (walk and return on !o.visible
  like film.mjs MEASURE); THREE traverse() ignores it and measures hidden close-up parts
  (out/t58/probe1.js is the bad pattern, probe2.js the good one).**
- **T54/s299: the bauble map name is NOT mirrored - do not flip its u; the compressed end glyphs at
  the +-48 deg wrap are the look (decisions.md s299).**
- **T54/s299: hide-tests on map children are INVALID via .visible (setShown resets it every seek);
  remove the mesh from the graph to test (out/bauble-id2-eval.js pattern).**
- **T54/s298: setShown must stay per-mesh in BOTH directions and the house sign/pane rewrite must
  stay AFTER the placeMapThings loop; the sits gate walks meshes of hidden groups (per-mesh
  .visible only).**
- **T54/s296: SHEET COLOURS LIE for brightness - the 6x original is blurred and glowing. Trust
  readPixels probes for colour, sheets for shape/size only (the green-pixel mean probe over the
  band region, as in s302, is the colour lever; the blurred sheet mean is not).**
- **T54/r187: no geometry.count getter - read geometry.attributes.position.count / index.count.**
- **T54/paint: paint() applies bg() itself - callbacks return DISPLAY rgb (0-255). Merged vertex
  colours written by hand are the same linear values setColorAt used.**
- **T54/mapthings: the group is a child of its named thing (matrix = inv(parent.matrixWorld)*M) but
  the gate posts (small and big) are SCENE children. Text DataTexture rows are written backwards.
  Half float. placeMapThings runs at the END of applyShot; it toggles the house panes AND the sign
  at f594 (userData.panes / userData.sign). The big gate shows while tf < 543 (big.group child +
  big.posts scene child with thingPart, posts.matrix = banner2027.matrixWorld); the small gates
  from f543; banner2026 keeps its 3D body until f543; lips and contact spots are off on the map.
  bevelText with width 0 derives the plane from the texture aspect.**
- **T54/big gate: the cloth is 0.42 tall (Y0 1.15 Y1 1.57) - anything added must fit inside;
  textMat is transparent (a black band means an opaque plane or a black cloth).**
- **T54/map trees: the cushion shade's floors (0.46/0.66 split) and the inner ring's 0.80 mul are
  load-bearing; the spire needs 0.88 to read white; the needle fringe needs the middle length
  range.**
- **T53/banks: W stays CONSTANT 0.076; lumps swing 0.35..1.10 plus the 120/m term are HEIGHT-only;
  sin(pi v) profile; band at 0.006; aBase added after y *= uK; shadowSide BackSide; the banks
  discard z > uEndZ like the furrow - do not remove that clip.**
- **T53: the stand-in material writes neither colour nor depth and carries thingPart; the disc
  casts with shadowSide DoubleSide, the cone stays default. Map trees wear nosh: 1. The gates keep
  their own cast until f543. The instanceColor tint lives on the snow and fir InstancedMeshes
  only.**
- **T53/trail: vColor is vec4 (USE_COLOR_ALPHA) in one compiled furrow program - any fragment
  injection that touches vColor must cast vec3(vColor). The ground grain fade uses uBumpAmt,
  declared before the grain block in scene.js - keep the order.**
- **T52: s0102bg groups must hide the OTHER shot's group every applyShot. Tree sy from top y and sx
  from width are separate. The balls' emissive material is load-bearing. Hill vertex colours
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
  (geometry edits need reload); applyTreeShot scales the SHARED snowy/dark/glow/lit fir colours per
  shot (map look is NOT in its list). The map geometry is seeded 809/811.**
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
  early-returns if emissive > 1e-4. NOTE: shadeFill is NOT run on the mapshadow group.**
- **T43 stay drift 1 miss accepted; spray gate S01 f24/28/30 + S10 f345 levers CLOSED.**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287)
  and S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks
  (s288). Corners measured at (3,3) (716,3) (512,3->716,512) with a 6 px-eroded free-sky mask;
  a corner under OUR trees/hills is skipped and takes the median ratio (1.0 in an ONLY run). S01
  keys 0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t59-s302-{base,final}.log = 68/68 (s302). out/check-t58-s301-{base,final}.log = 68/68.
- out/t59/: mesh-eval-594.js (PER-MESH screen boxes of the wreath - the collapse-finding probe),
  box-eval-many.js / box-eval-dw.js (dense wreath box + aspect at 534..618), wreath-{553,594}.png
  (mid-session ref|ours crops, pre-final-bows - stale for the bows, fine for the ring bug history).
- out/wreath-box-eval2.js = the dense MEASURE-exact wreath box eval (USE THIS);
  out/wreath-box-eval.js = sparse, MISLEADING; out/wreath-mesh-eval.js = per-mesh screen boxes at 534;
  out/bauble-*-eval.js = the s299 mirror diagnosis probes (dead ends marked in decisions.md);
  out/mapthings-wreath-s297.js = the superseded s297 wreath attempt.
- out/crop6.py <frame> = rebuilds out/t54b/dw{frame}{A,B,C}.png from shots/still/0{frame}.jpg +
  reference/frames/{frame}.jpg + out/t54b/boxes.json (patch the box first if geometry moved).
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  618/30, { samples: 1 }); ... })()" --t 20.6` (ALWAYS seek first in the same eval; readPixels y
  flipped; THREE comes from window.__dbg.THREE and must be declared inside the eval; JPEG stills can
  differ from live reads by chroma artifacts; a SECOND WebGLRenderer inside the page works for
  isolated renders - out/bauble-isolate-eval.js).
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
  text.js (FONT_SANS) - avoid importing it in node scripts. mapthings.js needs document (canvas
  masks) - call makeMapThings only from init() after loadFonts, never at import time.
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

- s302 (T59): the torus clump deform with the CY-shifted ring angle - CLOSED (the collapse bug);
  bows at z 7.5-9 or at the band centreline - CLOSED (float off the ring / swallowed by the face);
  long outward cones - CLOSED (spiky fringe with sky gaps); judging the wreath from sheets whose
  boxes.json entry predates the geometry - re-patch and re-sheet first.
- s301 (T58): the linear depth-ratio x compensation - closed, replaced by the exact screen-x
  bisection per key; anchoring mapOff on the S17 place constants - closed (0.2 m seam jump);
  a second magnitude iteration - not needed.
- s300 (T58): camera pos/look retune at 526-540; world -Y offset on the presents; uniform ridge
  raise in the house map model; the groove as a camera fiducial; gating the house show before 534.
- s299: the bauble u-flip - closed WITHOUT trying; the house show gate - closed; in-page hide-tests
  via .visible on map children - closed.
- s298: the shape gate box with a sparse vertex eval - closed; the un-damped clump torus - closed.
- s297: wreath clump/mottle/top-face-cone attempts as a look fix - the REAL fix was the deform bug;
  judging frames from stills that predate the code change - closed.
- s296: wreath lower-half leaves; z-bias +4 / D.z +0.3 / +6 lift - closed. s296: sheet colour reads
  for brightness - closed.
- s295: house board unlit colour - task-table pale kept; the 2px magenta speck = JPEG chroma; closed.
- s294: the house lattice as one 78-long box per line; the slope topUp - closed.
- s293: the flat text plane upside down before the row-flip - closed; do not simplify back.
- s292: the end row with look "map" - reverted; the needle lengths outside 0.035-0.15 - closed.
- s291: the bank's W five-waves-per-metre lateral wander - closed. s290: vec3(vColor) cast -
  mandatory. s289: T52 residuals ACCEPTED.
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