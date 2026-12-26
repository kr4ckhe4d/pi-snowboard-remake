# Handoff

## Current state (session 299 end)

**T54 is DONE [x] and verified: check 68/68 (out/check-t54-s299-final.log, identical to the session-start
log out/check-t54-s299-base.log - NO src/ code changed this session, only probes, stills, sheets and
boxes.json). The six done-when frames were looked at one thing at a time: all eighteen dw sheets were
REGENERATED this session from fresh 6-sample stills (0528 0532 0544 0553 0594 0618) and fresh
out/t54b/boxes.json; the six B rows (wreath - the only thing whose look changed since s297, in s298) plus
528C, 532C, 594C and the bauble/stocking/house orientation triples were opened this session; the A rows and
the other C rows are code-unchanged since their s295-s297 looks.**

**THE BAUBLE "MIRRORED NAME" IS CLOSED AS NOT A FAULT (s299, six-step evidence chain in decisions.md).**
The texture reads "Qwen3.7" left-to-right (Q bowl at columns 0-7, the 7's top bar top-right, the dot at the
baseline); an isolated render of the same geometry+material with a front camera reads correctly
(out/bauble-isolate-eval.js); st.matrixWorld is det +1 facing the camera (x dot cam-right 1.0, y dot cam-up
0.868, z dot cam-back 0.868 - out/bauble-basis2-eval.js); u=0 projects screen-LEFT (388 vs 418); the
stocking's bent text reads correctly in the same frame; and in the fresh f594 triple
(out/t54b/s299-bauble-orient.png = original | ours | ours flipped) our MIDDLE glyphs read w e n 3 . in the
CORRECT order - a u-flip would reverse that verified order into a visibly wrong mirror. The "mirror" was the
first/last glyphs compressing into the sphere's silhouette roll: the band wraps +-48.5 deg (width 34 on
R 20.1) and at 4 px/glyph with JPEG+DoF the compressed Q and 7 read as wrong-order shapes. Ink contrast and
glyph size measure EQUAL to the original (ink-minus-band ~(80,110,100) both). Do NOT re-open, do NOT flip u.
Dead-end probes kept for the record: out/bauble-{mirror-test,notch,notch2,big,corr}-eval.js (hide-tests are
INVALID because setShown resets .visible on every seek; 6x text scale and profile correlation drown in band
noise), out/bauble-{id,id2}-eval.js (id2 proves the glyphs ARE the st mesh once st is REMOVED from the graph
- the only valid hide test).

**NEW TASKS FROM THIS SESSION'S LOOKS (both added to .ai/tasks.md with Done-when):**
- **T58** the S16 mid-leg screen path: the house reads ~100 px low at f528/532 (at 528 the original's house
  is entirely behind the gate cloth while ours peeks below its bottom edge as a brown sliver, dw528C.png; at
  532 ours sits ~100-110 px below the original's, dw532C.png) and the stocking's whole cuff shows above the
  cloth at 528 where the original shows only its tag (dw528B.png row 1). The error shrinks with depth
  (dy+66 at 534, +46 at 537, ~0 at 553 and in S17) => a world-Y/depth error in the map placement or the
  ungated 526-534 camera leg. DO NOT gate the house group's show: the ORIGINAL shows the house at f532.
- **T59** the wreath at map distance reads as a thin spiky hoop with a big hole plus a detached green
  V-shaped arc below the lower bow, where the original draws a plump filled green donut with the bows ON the
  ring edge (out/t54b/dw544B/553B/594B/618B row 3); at 532/594/618 pale sky shows behind our ring's upper
  left where the original has snow/glow. The map wreath is its own model (wreathModel in
  src/models/mapthings.js), separate from the close-up src/models/wreath.js, so map-only geometry changes
  are possible - but the shape gate's aspect margin at 534 is ~1% (dense HEAD k=0.697 vs floor 0.6897,
  damped clump 0.721): ANY wreath geometry change needs a dense re-measure with out/wreath-box-eval2.js at
  534 AND 537 before a full check.

**Residual looks accepted (do not re-open without a failing gate):** house board unlit pale; snowman
cap taller/pinker; bell holly flat flags + forked ribbon ends as thin spikes + bell body paler gold than
the original's; gift tails as sticks; big-gate digits slightly larger/brighter; remake crisp vs the
original's soft DoF map view (T57); the 2px magenta speck at the chimney ring = JPEG chroma; the wreath's
shape-gate aspect gap vs the original's ~33 deg tilted ring; the snowman's zigzag ring edge; house eave
pearls and rectangular windows (532C); dw528/532 A-row digits (matched at 6x in s297, code unchanged,
swept at reduced size this session).

## What is done (history, newest first)

- s299: T54 DONE - bauble mirror closed as not-a-fault with a six-step evidence chain; house show-gate
  rejected (the original shows the house at 532); all eighteen dw sheets regenerated from fresh stills and
  boxes; six B rows + 528C/532C/594C + three orientation triples looked at; check 68/68 at start and end;
  T58 and T59 added.
- s298: T54 partial - setShown per-mesh toggle (closes the sits leak); clump wreath re-applied with damped
  lower bumps + brightened lower-arc mottle; shape measurement gotcha documented; check 68/68 final.
- s297: T54 partial - stills re-rendered + sheets regenerated + rows looked at; wreath lower-arc mechanism
  proven by raycast; bauble mirror + house 528/532 logged; check 68/68.
- s296: T54 partial - eight unopened sheets opened; big-gate digits re-lettered; wreath leaves merged;
  stocking/snowman/bell/gift tweaks; check 68/68 twice.
- s295: T54 partial - house look fixes; wreath leaves/core repaint; gift bow; BIG gate cloth; house sign
  lights at f594; six stills current.
- s294: T54 partial - the four remaining map models + the flat BIG 2027 gate + Roboto.
- s293: T54 partial - mapthings.js frame + six models wired. s292: T53 DONE. s291: T53 partial. s290: T53
  partial. s289: T52 DONE. s288: T52 partial. s287: T51 DONE. s285: T46 DONE. s284: T45 DONE. s282: T50
  DONE. s278: T49 DONE.

## Verification state

- check: 68/68 at session start (out/check-t54-s299-base.log) AND on the session-end state
  (out/check-t54-s299-final.log). No src/ change in between, so the two logs are the same state.
- Stills: 0528 0532 0544 0553 0594 0618 ALL CURRENT (re-rendered this session, 6 samples). Other frames on
  disk may be stale - re-render before judging (s297 gotcha).
- Sheets: out/t54b/dw{frame}{A,B,C}.png REGENERATED this session from current stills + current boxes.json
  (boxes.json itself was refreshed with out/box-eval.js this session). out/t54b/s299-* = this session's
  probes (bauble-orient, stock-orient, bell-orient, beanie-orient triples; 528/532 full+left pairs).
  out/t54b/s298-*.png and dw* from s298 are superseded.
- out/check-t54-s299-{base,final}.log = 68/68.

## Carry-forward gotchas (still apply)

- **T54/s299: the bauble map name is NOT mirrored - do not flip its u and do not re-open it; the six-step
  evidence chain is in decisions.md s299. The compressed end glyphs at the +-48 deg wrap are the look, not
  a fault.**
- **T54/s299: hide-tests on map children are INVALID via .visible (setShown resets it every seek); remove
  the mesh from the graph to test (out/bauble-id2-eval.js pattern).**
- **T54/s298: the shape gate's MEASURE samples merged meshes every ~4 vertices; sparse evals misread the
  wreath box. Use out/wreath-box-eval2.js. The aspect floor 0.6897 vs HEAD's 0.697 margin is ~1% - any
  wreath geometry change needs a dense re-measure at 534 AND 537 before a full check.**
- **T54/s298: setShown must stay per-mesh in BOTH directions and the house sign/pane rewrite must stay
  AFTER the placeMapThings loop; the sits gate walks meshes of hidden groups (per-mesh .visible only).**
- **T54/s297: wreath lower arc = core torus top face from the steep camera; leaf cones aimed out-and-down
  at the ring centreline hide behind it (raycast). The clump torus + mottle + top-face cones is the agreed
  look. Do not retry instancing, z-bias or the lift (s295/s296).**
- **T54/s296: SHEET COLOURS LIE for brightness - the 6x original is blurred and glowing. Trust readPixels
  probes for colour, sheets for shape/size only.**
- **T54/r187: no geometry.count getter - read geometry.attributes.position.count / index.count.**
- **T54/paint: paint() applies bg() itself - callbacks return DISPLAY rgb (0-255). Merged vertex colours
  written by hand are the same linear values setColorAt used.**
- **T54/mapthings: the group is a child of its named thing (matrix = inv(parent.matrixWorld)*M) but the gate
  posts (small and big) are SCENE children. Text DataTexture rows are written backwards. Half float.
  placeMapThings runs at the END of applyShot; it toggles the house panes AND the sign at f594
  (userData.panes / userData.sign). The big gate shows while tf < 543 (big.group child + big.posts scene
  child with thingPart, posts.matrix = banner2027.matrixWorld); the small gates from f543; banner2026 keeps
  its 3D body until f543; lips and contact spots are off on the map. bevelText with width 0 derives the
  plane from the texture aspect.**
- **T54/big gate: the cloth is 0.42 tall (Y0 1.15 Y1 1.57) - anything added must fit inside; textMat is
  transparent (a black band means an opaque plane or a black cloth).**
- **T54/map trees: the cushion shade's floors (0.46/0.66 split) and the inner ring's 0.80 mul are
  load-bearing; the spire needs 0.88 to read white; the needle fringe needs the middle length range.**
- **T53/banks: W stays CONSTANT 0.076; lumps swing 0.35..1.10 plus the 120/m term are HEIGHT-only;
  sin(pi v) profile; band at 0.006; aBase added after y *= uK; shadowSide BackSide; the banks discard
  z > uEndZ like the furrow - do not remove that clip.**
- **T53: the stand-in material writes neither colour nor depth and carries thingPart; the disc casts with
  shadowSide DoubleSide, the cone stays default. Map trees wear nosh: 1. The gates keep their own cast
  until f543. The instanceColor tint lives on the snow and fir InstancedMeshes only.**
- **T53/trail: vColor is vec4 (USE_COLOR_ALPHA) in one compiled furrow program - any fragment injection
  that touches vColor must cast vec3(vColor). The ground grain fade uses uBumpAmt, declared before the
  grain block in scene.js - keep the order.**
- **T52: s0102bg groups must hide the OTHER shot's group every applyShot. Tree sy from top y and sx from
  width are separate. The balls' emissive material is load-bearing. Hill vertex colours rewritten every
  frame in view space - out of MAT_CACHE.**
- **T52/solvers: solve-sky MUST run per shot (ONLY=Sxx); writeData's merge keeps blocks of shots NOT in
  SHOTS. ML/MR corners of S01/S02 are tree-covered -> unfitted -> ratio 1.0; do not "fix".**
- **T51: s15fx lofts' winding (a,b,c)(b,e,c); furrow band feather edges under y 0; heap rim sunk; S15
  banner albedos in main.js with userData.t51Base restore branch; edgeLine hidden in S15; trail visible
  from 526; board underside texture GLOBAL; sky-corners S15 TR hand-edited.**
- **T46: stocking boot = chord-ellipse loft; tag on `inner`; withLabel 4th arg = lit colour. T45: HEAD_LIFT
  measured at init; keep head.userData.face/goggles/spark/eyeDash/eyeArch/eyeArch; visor mat = goggleMat,
  rim = goggleRimMat.**
- **T50: boot outline table in bgOuter units; BOOT_TOP 0.125; "linear colour X" = setRGB linear; trouser
  clip plane world-space every frame; THE NECK TUBE'S MIDDLE CONTROL POINTS ARE LOAD-BEARING.**
- **T49: props NOT in window.__film.objects; scenProps Map at init; thingPart on every prop; BASE_SCALE
  {snowman 1.3}; S15's seven props carry hold: 525.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-shot while
  in frame is a miss (cap 2); skips F.objects + thingPart. S16@537 the accepted miss.**
- **Board/deck/pose math closed: board Euler YXZ; boot toes along board LOCAL Z; HIPS 0.072; board 0.27 x
  0.030, 72 tanh rings.**
- **S12 forest wall CLOSED by decision (s269); s262 shade calibration load-bearing.**
- **T42 band: tail collapse targets the HIGHEST visible row; groove darkening fades with camera distance;
  band mesh found by material.polygonOffset && side===2; eval seek = window.__film.seek; FPS 30;
  TRACK_END = table - 0.05.**
- **T41: shade edge = table edge - 1.6; ray-missing clamp 160 m; do not "fix" the homography or Matrix3
  row-major set(); FULL_TREES = the four keys; hill trees cast no shadow; u < -500 or u > 1220 culled.**
- **T47: lips ring shared; lp.scale = thing scale * min(1,10/d); vertex colour inner 0.12 -> 1 outer;
  HOUSE override s265; lips follow every visible named thing.**
- **T40: banner cloth position.y written EVERY frame by the scale loop; end-of-applyShot reset loop skips
  scen AND hill names - keep; S06 gate foot pixel at/above horizon (fy0 deviation).**
- **T39: place values functions/tracks; map block ORDER: extras copy position AFTER the lean shift, digit
  colour AFTER applyGlow(t). f530 right gate post outside frame: ACCEPTED.**
- **T38: per-shot state on the wrapper `e`, never the entry `d`. T37: fragment pixel from vClip/w;
  bandSlope difference quotient in NOISE CELLS (/0.24).**
- film.mjs lettering() crops MY frame at MY label mesh's projected box; one-change-at-a-time; a fill
  floor's HUE tints albedos on the same material; toneMapped:false decals flood cells.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.
- reference/ UNTRACKED; keys.json frames 720x1280 PORTRAIT; keys only at some frames (594/618 yes,
  528-553 NO - use out/box-eval.js screen boxes for crops); `absent` [[banner2027,488,496]]; frames
  141/378 no keys boxes; 526 only banner2027; keys f399 horizon 0.15; far boxes under `far`. Lit windows
  per thing in the old handoff - pick UNLIT frames for probes. banner2027 is LIT [508,525] - the digits
  glow in S15 from f508. map.json trail is PICTURE pixels (720x1280); unproject with unprojectSnow for
  world. S16 keys measure banner2027 only at 526/531 and the things+house from 534 on.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; GEO_CACHE keyed variant|lightsOut
  (geometry edits need reload); applyTreeShot scales the SHARED snowy/dark/glow/lit fir colours per shot
  (map look is NOT in its list). The map geometry is seeded 809/811.
- Wreath/bauble look residuals in decisions s203; greeting/stroke metric mask AREA/edges; trail lit
  ribbon narrow bright + wide DIM pair.
- LIPS/RINGS keep out of measured groups; frustumCulled=false; uShadeCol shared handle; MOUNDs (T37) same
  way; THE ALIKE GATE IS THE CONTRACT for thing albedos - one at a time.
- Vertex colours multiply into EVERY look's albedo; ExtrudeGeometry UVs world x/y; `touch` gate two clauses
  (T50 clip plane must not move the touch shade line).
- T18g: JOINED probe inks head RED/body BLUE; furn in torso-reparent list; ribbon offsets >= 0.003.
- Cord material: C.strap "#b6bcc2" RENDERS #b5bbc0; colour filters use the RENDERED hex.
- Skin gate SPOTS medians pin face #7a514c, hood #2e3362, muzzle #4a2927; S02 hood = jacket tone.
- Banner extras not measured (cloth only); carry thingPart.
- shadefill: every standard material under a root gets emissive fill (fillEm) + albedo cut; fillT 0 kills
  fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; noCut keeps albedo; fillCol
  overrides hue at fillT luminance; shadeFill runs at init AFTER makeCapybara; fillMat early-returns if
  emissive > 1e-4. NOTE: shadeFill is NOT run on the mapshadow group.
- T43 stay drift 1 miss accepted; spray gate S01 f24/28/30 + S10 f345 levers CLOSED.

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287) and
  S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks (s288).
  Corners measured at (3,3) (716,3) (512,3->716,512) with a 6 px-eroded free-sky mask; a corner under OUR
  trees/hills is skipped and takes the median ratio (1.0 in an ONLY run). S01 keys 0/9/21/31, S02 keys
  32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t54-s299-{base,final}.log = 68/68. out/t54b/: dw{frame}{A,B,C}.png sheets (CURRENT, s299),
  boxes.json (CURRENT), s299-*.png probes (orient triples, full/left pairs), crop6.py, box-eval.js,
  s298-*.png and older s297-* probes (superseded). out/wreath-box-eval2.js = the dense MEASURE-exact
  wreath box eval (USE THIS); out/wreath-box-eval.js = sparse, MISLEADING; out/wreath-mesh-eval.js =
  per-mesh screen boxes; out/bauble-*-eval.js = the s299 mirror diagnosis probes (dead ends marked in
  decisions.md); out/mapthings-wreath-s297.js = the superseded s297 wreath attempt.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  618/30, { samples: 1 }); const cv = document.querySelector('canvas'); const gl =
  cv.getContext('webgl2'); const px = (x,y) => { const b = new Uint8Array(4); gl.readPixels(x,
  cv.height-1-y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0],b[1],b[2]]; }; ... })()"
  --t 20.6` (ALWAYS seek first in the same eval; readPixels y flipped; THREE comes from
  window.__dbg.THREE and must be declared inside the eval; JPEG stills can differ from live reads by
  chroma artifacts; a SECOND WebGLRenderer inside the page works for isolated renders -
  out/bauble-isolate-eval.js).
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a single tool
  call; 4x/6x edge crops upscaled LANCZOS (NEAREST for pixel truth).
- STILL FILES ARE ZERO-PADDED (shots/still/0618.jpg) while reference/frames are NOT (618.jpg).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 240-400, write out/check-*.log;
  `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info()/camera; window.__dbg.{scene,camera,THREE}; rider root =
  scene child NOT in __film.objects; head found by userData.face && userData.goggles.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document; s15fx.js, s0102bg.js and mapshadow.js
  import three + map-trees only - no document needed at import time; trail.js imports text.js
  (FONT_SANS) - avoid importing it in node scripts. mapthings.js needs document (canvas masks) - call
  makeMapThings only from init() after loadFonts, never at import time.
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

- s299: the bauble u-flip - closed WITHOUT trying (the middle glyph order proves the texture order is right
  on screen; a flip would break it). The house show gate before f534 - closed (the original shows the house
  at 532). In-page hide-tests via .visible on map children - closed (setShown resets it every seek).
- s298: judging the wreath box with a sparse vertex eval - closed (misreads the merged leaf tips; use
  wreath-box-eval2.js). The un-damped clump torus (lower bump 2 px past the leaf-tip edge) - closed, fails
  shape at 0.687.
- s297: wreath clump/mottle/top-face-cone attempts reverted BEFORE the toggle existed (shape+sits gates
  measured the hidden map child's boxes); with the toggle in place the clump passes when damped.
- s297: judging frames from stills that predate the code change (0534.jpg) - closed.
- s296: wreath lower-half leaves - merged cones draw the top/side leaves but not the lower arc; z-bias +4 /
  D.z +0.3 fuses them end-on into a smooth mass; +6 lift floats the ring; hiding the leaf mesh or the banks
  changes nothing below y 684; vertices exist, no NaN.
- s296: sheet colour reads for brightness - closed as untrustworthy (bauble probe matched).
- s295: house board unlit colour - task-table pale kept; the original's mauve f553 read is blur + snow
  cover, not a different albedo. Sign lights at f594 (crimson + glow) - implemented.
- s295: the 2px magenta speck at the chimney ring = JPEG chroma artifact; closed.
- s294: the house lattice as one 78-long box per line flies out of the roof - chord-clip fixed; the slope
  topUp washes the roof pale - removed; do not re-add topUp to roof slopes.
- s293: the flat text plane read UPSIDE DOWN before the row-flip; the bent text uses the same data so it
  shares the fix - do not "simplify" back to FloatType or to centered canvas drawing.
- s292: the end row with look "map" reads as lumpy white columns from the side - reverted; do not retry
  without a new idea for the band (T56's lever is a per-instance tint or heavier skirt).
- s292: needle lengths at the task's 0.07-0.15 render as hard olive teeth at 4x; below 0.035 the fringe
  disappears. The middle range is the window.
- s291: the bank's W five-waves-per-metre lateral wander renders as sawtooth teeth at 4x - closed.
- s290: the furrow fragment fade must cast vec3(vColor) (USE_COLOR_ALPHA program); do not simplify.
- s289: T52 residuals ACCEPTED, do not re-open without a failing gate.
- s288: a backdrop group left visible over the next shot paints its hills as a white dome over S02 (fixed
  by hiding the other group every applyShot - do not "optimize" it away).
- s287: the s286 furrow was invisible because of the loft winding (closed); the dark wall cannot show from
  the left camera at f516 (closed, stylization); digits B +17 closed.
- s285: hex lit colours cannot reach (255,254,237) through post ACES - linear setRGB >1 is the lever; the
  T30 extruded stocking silhouette is replaced by the loft.
- s284: the task's literal visor alpha/brow hue/muzzle albedo look was rejected by gates and eye.
- s269/s268: S12 wall/colour CLOSED. T18e rim sprites, T38 map tree width/fringe, T37 glints CLOSED.
  T35 backdrop greener SPRIG_COLS/fir lift/plump cushion REVERTED.
- s235: code copied from outside taken back; every line written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split.
- T34: no more solver rounds for S08/S01 per-shot colour.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside frame: ACCEPTED. T40 ~4 px cloth-y residual + f165 sliver ACCEPTED.
- s276: the task's literal side-burst sizes render as cotton balls; tuned-down values pass.
- s277/s278: S01 spray white NOT the mist and NOT the rider; hide-via-visible probes give FALSE readings -
  capture references first, re-seek before the frame under test.
- s281: jacket slimming regression fixed via the neck tube as collar; do not widen jacket prof.
- s282: tall boot cone read accepted; do not redesign the tall boot.