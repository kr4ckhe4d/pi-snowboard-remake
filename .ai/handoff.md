# Handoff

## Current state (session 300 end)

**T58 is PARTIAL [~]: the diagnosis is done and the correct lever is identified, but NO fix is in
yet and no check has been run on this session's edits.** Baseline check at session start: 68/68
(out/check-t58-s300-base.log). The only src/ change this session is the (INERT, see below) place
tracks for house/stocking in src/shots/s16.js plus probes/crops under out/t58/.

**WHAT T58 IS AND WHAT WAS MEASURED.** At f528 the original's house is entirely behind the big
gate cloth while ours peeks below its bottom edge (brown sliver x 3-48, y 542-556 vs cloth bottom
555); at f532 our house sits ~64-88 px below the original's (ref house wall mask 0,353,56,506 vs
ours 0,413,71,589); the error decays: house foot dy +64 (532), +45 (534 vs keys [0,360,92,579]),
+8 (537), +7 (540), -6 (546), ~0 at 553/554; stocking foot +26 at 534; our house box is ~20%
shorter than keys at 534-540 and ~7% at 546-554 (gable reads flatter than the original's at low
camera - a model/projection residual, NOT placement: ridge raises of 39 vs 13 model units would be
needed for the two ends, inconsistent). The banner2027 gate matches keys at 526/534/537/540/546/
550/554 within 11 px (probe2), so the climb camera is gate-consistent; only the presents are off.
Numbers in out/t58/probe2.json (before) and probe3.json (after the inert edit - identical, see
below); crops out/t58/house-{526,528,530,532,534,537}.png (ref left, ours right, x 0-300 y 250-750
at 2x); probes out/t58/probe1.js (BAD: traverse ignores ancestor visibility), probe2.js (GOOD:
visibility-respecting walk - USE IT), probe3.json = probe2 run after the inert edit.

**WHY THE FIRST LEVER DID NOTHING (the s300 discovery).** src/shots/s16.js now carries place
TRACKS for house and stocking (decaying -z offsets 0.95..0.06 and 1.73..0.26 with x scaled by the
depth ratio, -> the constant place by 546). They are INERT on the map: placeMapThings
(src/models/mapthings.js ~1205) rebuilds every map model's matrix EVERY frame from th.P (the foot
unprojected at init from FEET) conjugated by inv(group.matrixWorld), so the group's position /
rotation / scale never reach the map model - only the hidden close-up parts move. The tracks are
left in place (inert and harmless: house/stocking close-up parts and extras are hidden on the map;
sits/stay skip hidden meshes) - delete them or fold them into the new hook, your call.

**THE EXACT NEXT STEP (T58).** Add a per-frame foot offset into th.P: (1) in main.js init, after
makeMapThings, keep `const baseP = {}` with baseP[name] = things[name].P.clone(); (2) in applyShot
just BEFORE the placeMapThings call: for each name in mod.mapOff (a new s16.js table of tracks,
world units) do things[name].P.copy(baseP[name]).add(off(tf0)) and reset to baseP in shots without
the table (S17 must stay constant); (3) type the offsets already computed in the s16 place tracks
(house: 526 [-2.331,0,19.50] ... 532 [-2.300,0,19.60] 534 [-2.210,0,19.95] 537 [-2.107,0,20.36]
540 [-2.095,0,20.39] 543 [-2.090,0,20.42] 546+ constant; stocking: 526 [-1.570,0,13.69] 528
[-1.541,0,13.83] 530 [-1.560,0,13.75] 532 [-1.472,0,14.60] 534 [-1.448,0,14.82] 537 [-1.427,0,
15.02] 540 [-1.413,0,15.16] 543 [-1.398,0,15.30] 546+ constant) as P offsets (x,y,z absolute or
delta from baseP, your choice - delta is easier: subtract baseP); (4) re-still 528/530/532/534/537
(--samples 6), re-probe with probe2.js, compare foot/top dy vs ref masks (house 532 (0,353,56,506),
534 (0,383,88,566), 537 (0,503,127,666)) and keys, iterate the magnitudes once (they are first
guesses from depression-angle maths); (5) make sure the house/stocking boxes at 534-550 do not get
worse (the -z move shrinks screen size ~9%: size gate x0.75-1.33 absorbs it, place centre moves up
by the same dy the crop needed - check house 534 top d goes +87 -> ~+40 and foot +45 -> ~0);
(6) full check 68/68; (7) regenerate and LOOK at the dw528/dw532 B+C rows (or out/t58 crops)
beside the original; (8) tick, handoff, commit. Residual to accept and log if it stays: the house
ridge ~30-40 px low at 532-534 after the foot lands (gable projection) and the stocking's cuff cup
vs the original's tag card above the cloth at 528 (map stocking orientation, T54 family).
If the P-offset route misbehaves, the fallback that still meets the done-when is to shrink the
scope to f532 only and accept 528 as-is with a written note - do NOT spend a second session on
camera retunes (rejected levers in decisions.md s300).

**Also still open from s299 (unchanged):** T59 the wreath at map distance (thin spiky hoop +
detached lower fragment vs the original's plump donut; GOTCHA: shape-gate aspect margin ~1% at 534
- dense re-measure with out/wreath-box-eval2.js at 534 AND 537 before any full check). Note
probe2 now also shows the wreath box bottom d +83/+61/+54/+34/+29 at 534-550 (the detached
fragment stretching the measured box) - T59's target.

## What is done (history, newest first)

- s300: T58 partial - diagnosis only: visibility-respecting probe (probe2.js), gate-vs-presents
  separation, ref house masks by PIL, lever survey (decisions.md s300: camera retune, world -Y,
  ridge raise, groove fiducial, show-gate all rejected with numbers), placeMapThings th.P
  discovery, inert s16 place tracks typed, mapOff hook recipe written. check 68/68 at start only.
- s299: T54 DONE - bauble mirror closed as not-a-fault (six-step evidence chain); house show-gate
  rejected (the original shows the house at 532); all eighteen dw sheets regenerated from fresh
  stills + boxes; six B rows + 528C/532C/594C + orient triples looked at; check 68/68 start and
  end; T58 and T59 added.
- s298: T54 partial - per-mesh setShown toggle (closes the sits leak); clump wreath re-applied with
  damped lower bumps + brightened lower-arc mottle; shape measurement gotcha documented; 68/68.
- s297: T54 partial - stills + sheets regenerated, rows looked at; wreath lower-arc mechanism
  proven by raycast; bauble mirror + house 528/532 logged; 68/68. s296: T54 partial - eight
  unopened sheets opened; big-gate digits re-lettered; wreath leaves merged; stocking/snowman/
  bell/gift tweaks; 68/68 twice. s295: T54 partial - house look fixes; wreath repaint; gift bow;
  BIG gate cloth; house sign lights at f594. s294: T54 partial - four remaining map models + the
  flat BIG 2027 gate + Roboto. s293: T54 partial - mapthings.js frame + six models wired.
  s292: T53 DONE. s291: T53 partial. s290: T53 partial. s289: T52 DONE. s288: T52 partial.
  s287: T51 DONE. s285: T46 DONE. s284: T45 DONE. s282: T50 DONE. s278: T49 DONE.

## Verification state

- check: 68/68 at session start (out/check-t58-s300-base.log). NOT re-run after the inert s16
  place tracks - the next session's first action should be a check or at least an eval smoke at
  526/532/554 (the tracks move hidden close-up parts only; expect no change in any gate).
- Stills: 0528 0530 0532 0534 0537 re-rendered this session at 6 samples (03:24); 0544 0553 0594
  0618 current from s299 (03:15-03:16). Other frames on disk may be stale - re-render before
  judging. out/t54b/full528.png and full532.png (02:28) are STALE (pre-digit-fix look: digits read
  2x too big there) - do not judge from them; use out/t58/house-*.png instead.
- out/t54b/dw*.png sheets and boxes.json = s299 state (code unchanged since). out/t58/ = this
  session's probes and crops.

## Carry-forward gotchas (still apply)

- **T58/s300: placeMapThings rebuilds every map model from th.P each frame - a place track on a map
  thing moves ONLY the hidden close-up parts; the foot lever is th.P (baseP + mod.mapOff hook
  before the placeMapThings call in main.js). th.u (size) stays at the init depth.**
- **T58/s300: an in-page box probe MUST respect ancestor visibility (walk and return on !o.visible
  like film.mjs MEASURE); THREE traverse() ignores it and measures hidden close-up parts
  (out/t58/probe1.js is the bad pattern, probe2.js the good one).**
- **T54/s299: the bauble map name is NOT mirrored - do not flip its u; the compressed end glyphs at
  the +-48 deg wrap are the look (decisions.md s299).**
- **T54/s299: hide-tests on map children are INVALID via .visible (setShown resets it every seek);
  remove the mesh from the graph to test (out/bauble-id2-eval.js pattern).**
- **T54/s298: the shape gate's MEASURE samples merged meshes every ~4 vertices; sparse evals
  misread the wreath box. Use out/wreath-box-eval2.js. The aspect floor 0.6897 vs HEAD's 0.697
  margin is ~1% - any wreath geometry change needs a dense re-measure at 534 AND 537 before a
  full check.**
- **T54/s298: setShown must stay per-mesh in BOTH directions and the house sign/pane rewrite must
  stay AFTER the placeMapThings loop; the sits gate walks meshes of hidden groups (per-mesh
  .visible only).**
- **T54/s297: wreath lower arc = core torus top face from the steep camera; leaf cones aimed
  out-and-down at the ring centreline hide behind it (raycast). The clump torus + mottle +
  top-face cones is the agreed look. Do not retry instancing, z-bias or the lift.**
- **T54/s296: SHEET COLOURS LIE for brightness - the 6x original is blurred and glowing. Trust
  readPixels probes for colour, sheets for shape/size only.**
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
  NOT in SHOTS. ML/MR corners of S01/S02 are tree-covered -> unfitted -> ratio 1.0; do not
  "fix".**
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
- film.mjs lettering() crops MY frame at MY label mesh's projected box; one-change-at-a-time; a
  fill floor's HUE tints albedos on the same material; toneMapped:false decals flood cells.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.
- reference/ UNTRACKED; keys.json frames 720x1280 PORTRAIT; keys only at some frames (594/618 yes,
  528-553 NO - use out/box-eval.js screen boxes or out/t58/probe2.js for crops); `absent`
  [[banner2027,488,496]]; frames 141/378 no keys boxes; 526 only banner2027; keys f399 horizon
  0.15; far boxes under `far`. Lit windows per thing in the old handoff - pick UNLIT frames for
  probes. banner2027 is LIT [508,525] - the digits glow in S15 from f508. map.json trail is
  PICTURE pixels (720x1280); unproject with unprojectSnow for world. S16 keys measure banner2027
  only at 526/531 and the things+house from 534 on; S17 house/stocking/wreath keys exist at 560/
  594 ([154,756,246,863] / [236,431,290,494] / [183,608,262,680]).
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; GEO_CACHE keyed variant|lightsOut
  (geometry edits need reload); applyTreeShot scales the SHARED snowy/dark/glow/lit fir colours per
  shot (map look is NOT in its list). The map geometry is seeded 809/811.
- Wreath/bauble look residuals in decisions s203; greeting/stroke metric mask AREA/edges; trail lit
  ribbon narrow bright + wide DIM pair.
- LIPS/RINGS keep out of measured groups; frustumCulled=false; uShadeCol shared handle; MOUNDs
  (T37) same way; THE ALIKE GATE IS THE CONTRACT for thing albedos - one at a time.
- Vertex colours multiply into EVERY look's albedo; ExtrudeGeometry UVs world x/y; `touch` gate two
  clauses (T50 clip plane must not move the touch shade line).
- T18g: JOINED probe inks head RED/body BLUE; furn in torso-reparent list; ribbon offsets >= 0.003.
- Cord material: C.strap "#b6bcc2" RENDERS #b5bbc0; colour filters use the RENDERED hex.
- Skin gate SPOTS medians pin face #7a514c, hood #2e3362, muzzle #4a2927; S02 hood = jacket tone.
- Banner extras not measured (cloth only); carry thingPart.
- shadefill: every standard material under a root gets emissive fill (fillEm) + albedo cut; fillT 0
  kills fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; noCut keeps albedo;
  fillCol overrides hue at fillT luminance; shadeFill runs at init AFTER makeCapybara; fillMat
  early-returns if emissive > 1e-4. NOTE: shadeFill is NOT run on the mapshadow group.
- T43 stay drift 1 miss accepted; spray gate S01 f24/28/30 + S10 f345 levers CLOSED.

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287)
  and S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks
  (s288). Corners measured at (3,3) (716,3) (512,3->716,512) with a 6 px-eroded free-sky mask; a
  corner under OUR trees/hills is skipped and takes the median ratio (1.0 in an ONLY run). S01
  keys 0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t58-s300-base.log = 68/68 (session start). out/check-t54-s299-{base,final}.log = 68/68.
- out/t58/: probe1.js (BAD traverse probe), probe2.js (GOOD visibility-respecting box probe - use),
  probe2.json/probe3.json (house/wreath/stocking/banner2027 boxes at 526-554), house-{f}.png
  (ref|ours crops x 0-300 y 250-750 at 2x for 526-537). out/t54b/: dw{frame}{A,B,C}.png sheets
  (s299), boxes.json (s299), s299-* probes; full528/full532.png STALE (see Verification state).
- out/wreath-box-eval2.js = the dense MEASURE-exact wreath box eval (USE THIS);
  out/wreath-box-eval.js = sparse, MISLEADING; out/wreath-mesh-eval.js = per-mesh screen boxes;
  out/bauble-*-eval.js = the s299 mirror diagnosis probes (dead ends marked in decisions.md);
  out/mapthings-wreath-s297.js = the superseded s297 wreath attempt.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  618/30, { samples: 1 }); const cv = document.querySelector('canvas'); const gl =
  cv.getContext('webgl2'); const px = (x,y) => { const b = new Uint8Array(4); gl.readPixels(x,
  cv.height-1-y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0],b[1],b[2]]; }; ... })()"
  --t 20.6` (ALWAYS seek first in the same eval; readPixels y flipped; THREE comes from
  window.__dbg.THREE and must be declared inside the eval; JPEG stills can differ from live reads
  by chroma artifacts; a SECOND WebGLRenderer inside the page works for isolated renders -
  out/bauble-isolate-eval.js).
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

- s300 (T58): camera pos/look retune at 526-540 - the gate boxes at 526/531/534+ constrain it and a
  height error moves the near gate ~12x more than the presents (decisions s300 maths); world -Y
  offset on the presents - lifts them off the snow (sits/touch); uniform ridge raise in the house
  map model - 534 and rest shortfalls imply 39 vs 13 model units, inconsistent; the groove as a
  camera fiducial - the shadow mask is too noisy; gating the house show before 534 - closed s299.
- s299: the bauble u-flip - closed WITHOUT trying; the house show gate - closed; in-page
  hide-tests via .visible on map children - closed (setShown resets every seek).
- s298: judging the wreath box with a sparse vertex eval - closed; the un-damped clump torus -
  closed, fails shape at 0.687.
- s297: wreath clump/mottle/top-face-cone attempts reverted BEFORE the toggle existed; judging
  frames from stills that predate the code change - closed.
- s296: wreath lower-half leaves; z-bias +4 / D.z +0.3 / +6 lift - all closed. s296: sheet colour
  reads for brightness - closed.
- s295: house board unlit colour - task-table pale kept; the 2px magenta speck at the chimney ring
  = JPEG chroma; closed.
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