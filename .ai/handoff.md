# Handoff

## Current state (session 296 end)

**T54 is PARTIAL [~]. Session 296 opened all eight unopened 6x sheets (dw528B/C, dw532B/C,
dw594A/B, dw618A/B), listed the per-row differences, and fixed the biggest ones in
src/models/mapthings.js: the BIG gate digits (Liberation Sans 800 instead of Montserrat 800,
plane width DERIVED from the texture aspect instead of a fixed 1.55 that stretched the ink 1.3x,
height 0.295 fitted to the original's 196 px of 1280 at f528, 0.07em letter spacing, y 1.391),
the wreath leaves (merged out of the InstancedMesh into ONE non-indexed geometry - the
instanced mesh and the first merge both drew nothing at first because r187 has no geometry.count
getter; deeper green k=(0.46+0.30rnd), cones 4.2-7.4 long), stocking stars (8.6 whole span),
snowman (scarf end moved out of the scarf group to hang in front of the body at model
(5,13.2,15.4) - it had been at face height; eyes r1.6, nose r1.3, smile r0.7), bell body deepened
to the probed original ([238,210,152]/[176,124,88]/[150,104,70] for y<9.6), gift bow loops pushed
off the knot (offset 0.78*hl, folds 0.55*hl). check 68/68 at session start AND after all edits
(out/check-t54-s296-base.log, out/check-t54-s296.log). shots/still/0618.jpg is CURRENT code;
shots/still/0528 0532 0544 0553 0594 on disk PREDATE the wreath revert (they were rendered with
the lifted + z-biased leaves) - RE-RENDER those five before the next look.**

The wreath lower arc is STILL the bare core at map view. This session's attempts, all reverted:
a +4 z-bias on the leaf bases with D.z + 0.3 (the lower leaves went end-on and fused into one
smooth mass with rounded ends - worse), and a +6 lift of the whole model (the ring floated above
the snow with a visible gap - worse). Probes this session: hiding the leaf mesh changes nothing
below y 684; a red material draws at the top/side leaves but not below; the lower-half vertices
exist (5440 below local y 20, no NaN); hiding the trail banks changes nothing. The ASCII map of
the wreath box (out/ probe recipe in Diagnostic tools) shows leaf spikes at the top and sides,
bare core from y ~656 down. UNTESTED levers for next time: aim the lower leaves up-and-out
instead of out-and-down (D.y sign flip for sa < -0.3), or give the core torus a canvas alpha
texture of leaf spikes so the silhouette is spiky everywhere, or displace torus vertices per
leaf angle. Do NOT retry instancing, z-bias or the lift.

RESIDUALS / LEFT in T54 (in order):
1. Re-render stills 528 532 544 553 594 (6 samples), regenerate out/t54b/dw* sheets with
   out/crop6.py, look at the changed rows: digits at 528/532 (full-width stacks
   out/t54b/s296-digits528.png shows the fitted digits), wreath at 594/618, snowman/gift/bell/
   stocking at 594/618, and the house row (532C: eave snow rolls read as pearls vs the
   original's continuous roll; windows read rectangular vs the original's arched - NOT touched
   this session).
2. Wreath lower arc lever (above).
3. Then tick T54 and hand on to T55/T56/T57.

Residual looks accepted earlier (do not re-open without a failing gate): house board unlit pale;
snowman cap taller/pinker; bell holly flat flags + forked ribbon ends as thin spikes; gift tails
as sticks; big-gate digits slightly larger/brighter than the original's; remake crisp vs the
original's soft DoF map view (T57); the 2px magenta speck at the chimney ring = JPEG chroma.
NEW accepted this session: the wreath lower arc (until the lever above lands); the snowman's
zigzag ring edge (bent text over the ring); house eave pearls and rectangular windows (532C).

## What is done (history, newest first)

- s296: T54 partial - sheets opened, digits/wreath/stars/scarf/bell/bow fixes above; check 68/68
  twice; wreath lower arc levers tried and reverted with probes logged in decisions.
- s295: T54 partial - house/wreath/gift/big-gate/sign fixes; six stills; check 68/68 at start.
- s294: T54 partial - the four remaining map models + the flat BIG 2027 gate + Roboto.
- s293: T54 partial - mapthings.js frame + gate2026/gate2027/gift/snowman/bauble/stocking wired.
- s292: T53 DONE. s291: T53 partial. s290: T53 partial. s289: T52 DONE. s288: T52 partial.
  s287: T51 DONE. s285: T46 DONE. s284: T45 DONE. s282: T50 DONE. s278: T49 DONE.

## Verification state

- check: 68/68 PASS at session start (out/check-t54-s296-base.log) and after all edits
  (out/check-t54-s296.log).
- Stills: shots/still/0618.jpg current; 0528 0532 0544 0553 0594 STALE (pre-wreath-revert) -
  re-render before looking.
- Sheets: out/t54b/dw{frame}{A,B,C}.png (original left / remake right per row, up to 6x) made
  from the stills on disk - regenerate after re-rendering; boxes.json = screen boxes from
  out/box-eval.js (regenerate after geometry moves); out/t54b/s296-*.png = this session's
  probes/stacks (digits528, z618-snowman, z618-wreath); out/t54/ = s293 sheets.

## Carry-forward gotchas (still apply)

- **T54/s296: SHEET COLOURS LIE for brightness - the 6x original is blurred and glowing: the
  bauble probe matched within a few points per band while the sheet read "much darker". Trust
  readPixels probes for colour, sheets for shape/size only.**
- **T54/s296: r187 has NO geometry.count getter (undefined -> empty Float32Arrays and a
  never-running loop). Read counts off geometry.attributes.position.count / index.count. The
  wreath leaf merge hit this; every other .count in src/ is attribute-level and fine.**
- **T54/paint: paint() applies bg() (the backwards grading) itself - every paint callback returns
  DISPLAY rgb (0-255). A callback that returns bg(...) double-darkens to near-black. Merged
  vertex colours written by hand (the wreath leaves) are the same linear values setColorAt used.**
- **T54/sits: the sits gate traverses meshes of HIDDEN groups (per-mesh .visible), so every small
  model keeps its foot at local y 0; hidden spare meshes (the unlit sign board/text) must stay
  visible=false. place/size/shape DO respect group visibility.**
- **T54/mapthings: the group is a child of its named thing (matrix = inv(parent.matrixWorld)*M)
  but the gate posts groups (small and big) are SCENE children (matrix = M / parent.matrixWorld
  directly). Text DataTexture rows are written backwards. Half float, not float. placeMapThings
  runs at the END of applyShot; it toggles the house panes AND the sign at f594 (userData.panes /
  userData.sign). The big gate shows while tf < 543 (big.group child + big.posts scene child with
  thingPart, posts.matrix = banner2027.matrixWorld); the small gates from f543; banner2026 keeps
  its 3D body until f543; lips and contact spots are off on the map. bevelText with width 0
  derives the plane from the texture aspect (never pass a stretched width/height pair).**
- **T54/big gate: the cloth is 0.42 tall (Y0 1.15 Y1 1.57) - anything added to it (digits plane)
  must fit inside; textMat is transparent (a black band means an opaque plane or a black cloth).**
- **T54/wreath: the lower-half leaves do not draw at map view with merged cones either (probes in
  decisions s296); the core is repainted leaf green as the seen-colour lever. Do not darken it
  again; do not retry instancing, z-bias or the lift.**
- **T54/map trees: the cushion shade's floors (0.46/0.66 split) and the inner ring's 0.80 mul are
  load-bearing; the spire needs 0.88 to read white; the needle fringe needs the middle length
  range. The olive MASS between the cushions is still sparse vs the original (T56).**
- **T53/banks: W stays CONSTANT 0.076; lumps swing 0.35..1.10 plus the 120/m term are HEIGHT-only;
  sin(pi v) profile; band at 0.006; aBase added after y *= uK; shadowSide BackSide; the banks
  discard z > uEndZ like the furrow - do not remove that clip.**
- **T53: the stand-in material writes neither colour nor depth and carries thingPart; the disc
  casts with shadowSide DoubleSide, the cone stays default. Map trees wear nosh: 1. The gates
  keep their own cast until f543. The instanceColor tint lives on the snow and fir InstancedMeshes
  only.**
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
  T45: HEAD_LIFT measured at init; keep head.userData.face/goggles/spark/eyeDash/eyeArch/
  eyeArch; visor mat = goggleMat, rim = goggleRimMat.**
- **T50: boot outline table in bgOuter units; BOOT_TOP 0.125; "linear colour X" = setRGB linear;
  trouser clip plane world-space every frame; THE NECK TUBE'S MIDDLE CONTROL POINTS ARE
  LOAD-BEARING.**
- **T49: props NOT in window.__film.objects; scenProps Map at init; thingPart on every prop;
  BASE_SCALE {snowman 1.3}; S15's seven props carry hold: 525.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-
  shot while in frame is a miss (cap 2); skips F.objects + thingPart. S16@537 the accepted miss.**
- **Board/deck/pose math closed: board Euler YXZ; boot toes along board LOCAL Z; HIPS 0.072;
  board 0.27 x 0.030, 72 tanh rings.**
- **S12 forest wall CLOSED by decision (s269); s262 shade calibration load-bearing.**
- **T42 band: tail collapse targets the HIGHEST visible row; groove darkening fades with camera
  distance; band mesh found by material.polygonOffset && side===2; eval seek = window.__film.seek;
  FPS 30; TRACK_END = table - 0.05.**
- **T41: shade edge = table edge - 1.6; ray-missing clamp 160 m; do not "fix" the homography or
  Matrix3 row-major set(); FULL_TREES = the four keys; hill trees cast no shadow; u < -500 or
  u > 1220 culled.**
- **T47: lips ring shared; lp.scale = thing scale * min(1,10/d); vertex colour inner 0.12 -> 1
  outer; HOUSE override s265; lips follow every visible named thing.**
- **T40: banner cloth position.y written EVERY frame by the scale loop; end-of-applyShot reset
  loop skips scen AND hill names - keep; S06 gate foot pixel at/above horizon (fy0 deviation).**
- **T39: place values functions/tracks; map block ORDER: extras copy position AFTER the lean
  shift, digit colour AFTER applyGlow(t). f530 right gate post outside frame: ACCEPTED.**
- **T38: per-shot state on the wrapper `e`, never the entry `d`. T37: fragment pixel from
  vClip/w; bandSlope difference quotient in NOISE CELLS (/0.24).**
- film.mjs lettering() crops MY frame at MY label mesh's projected box; one-change-at-a-time;
  a fill floor's HUE tints albedos on the same material; toneMapped:false decals flood cells.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.
- reference/ UNTRACKED; keys.json frames 720x1280 PORTRAIT; keys only at some frames (594/618 yes,
  528-553 NO - use out/box-eval.js screen boxes for crops); `absent` [[banner2027,488,496]];
  frames 141/378 no keys boxes; 526 only banner2027; keys f399 horizon 0.15; far boxes under
  `far`. Lit windows per thing in the old handoff - pick UNLIT frames for probes. banner2027 is
  LIT [508,525] - the digits glow in S15 from f508. map.json trail is PICTURE pixels (720x1280);
  unproject with unprojectSnow for world.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; GEO_CACHE keyed variant|lightsOut
  (geometry edits need reload); applyTreeShot scales the SHARED snowy/dark/glow/lit fir colours
  per shot (map look is NOT in its list). The map geometry is seeded 809/811.
- Wreath/bauble look residuals in decisions s203; greeting/stroke metric mask AREA/edges; trail
  lit ribbon narrow bright + wide DIM pair.
- LIPS/RINGS keep out of measured groups; frustumCulled=false; uShadeCol shared handle; MOUNDs
  (T37) same way; THE ALIKE GATE IS THE CONTRACT for thing albedos - one at a time.
- Vertex colours multiply into EVERY look's albedo; ExtrudeGeometry UVs world x/y; `touch` gate
  two clauses (T50 clip plane must not move the touch shade line).
- T18g: JOINED probe inks head RED/body BLUE; furn in torso-reparent list; ribbon offsets >= 0.003.
- Cord material: C.strap "#b6bcc2" RENDERS #b5bbc0; colour filters use the RENDERED hex.
- Skin gate SPOTS medians pin face #7a514c, hood #2e3362, muzzle #4a2927; S02 hood = jacket tone.
- Banner extras not measured (cloth only); carry thingPart.
- shadefill: every standard material under a root gets emissive fill (fillEm) + albedo cut;
  fillT 0 kills fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; noCut
  keeps albedo; fillCol overrides hue at fillT luminance; shadeFill runs at init AFTER makeCapybara;
  fillMat early-returns if emissive > 1e-4. NOTE: shadeFill is NOT run on the mapshadow group.
- T43 stay drift 1 miss accepted; spray gate S01 f24/28/30 + S10 f345 levers CLOSED.

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287)
  and S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks
  (s288). Corners measured at (3,3) (716,3) (512,3->716,512) with a 6 px-eroded free-sky mask;
  a corner under OUR trees/hills is skipped and takes the median ratio (1.0 in an ONLY run).
  S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t54-s296-base.log and out/check-t54-s296.log (68/68 both ends of s296).
  out/t54b/: dw{frame}{A,B,C}.png sheets (STALE for the five re-render-pending frames),
  boxes.json, s296-digits528.png (original/remake digit stacks), s296-z618-snowman.png,
  s296-z618-wreath.png, cmp*/ref*/z553-*; out/crop6.py (sheet builder, args = frame),
  out/box-eval.js (screen boxes eval); out/t54/ = s293 sheets.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  618/30, { samples: 1 }); const cv = document.querySelector('canvas'); const gl =
  cv.getContext('webgl2'); const px = (x,y) => { const b = new Uint8Array(4); gl.readPixels(x,
  cv.height-1-y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0],b[1],b[2]]; }; ... })()"
  --t 20.6` (ALWAYS seek first in the same eval; readPixels y flipped; THREE comes from
  window.__dbg.THREE and must be declared inside the eval; JPEG stills can differ from live
  reads by chroma artifacts). ASCII pixel maps of a box (G/R/./- classes) found the wreath
  lower-arc missing faster than any sheet. Toggling visibility or swapping material inside eval
  + re-seek works for locating what paints a pixel; hiding via visible=false can give FALSE
  readings for additive things - capture references first.
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a
  single tool call; 4x/6x edge crops upscaled LANCZOS (NEAREST for pixel truth).
- STILL FILES ARE ZERO-PADDED (shots/still/0618.jpg) while reference/frames are NOT (618.jpg).
- Colour probes of the small models: cloth L/M/R of gate2026 at (315/338/362, 145), digits mask
  R>190 & G<190 in y 130..160 x 300..380, post = darkest in x 295..305 y 155..175.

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

- s296: wreath lower-half leaves - merged cones draw the top/side leaves but not the lower arc;
  z-bias +4 / D.z +0.3 fuses them end-on into a smooth mass; +6 lift floats the ring; hiding the
  leaf mesh or the banks changes nothing below y 684; vertices exist, no NaN. Next levers: aim
  lower leaves up-and-out, or canvas alpha spike texture on the core, or vertex-displace the torus.
- s296: sheet colour reads for brightness - closed as untrustworthy (bauble probe matched).
- s295: wreath lower-half instanced leaves - three probe attempts exhausted before the merge.
- s295: house board unlit colour - task-table pale kept; the original's mauve f553 read is blur +
  snow cover, not a different albedo. Sign lights at f594 (crimson + glow) - implemented.
- s295: the 2px magenta speck at the chimney ring = JPEG chroma artifact; closed.
- s294: the house lattice as one 78-long box per line flies out of the roof - chord-clip fixed;
  the slope topUp washes the roof pale - removed; do not re-add topUp to roof slopes.
- s293: the flat text plane read UPSIDE DOWN before the row-flip; the bent text uses the same
  data so it shares the fix - do not "simplify" back to FloatType or to centered canvas drawing.
- s292: the end row with look "map" reads as lumpy white columns from the side - reverted; do not
  retry without a new idea for the band (T56's lever is a per-instance tint or heavier skirt).
- s292: needle lengths at the task's 0.07-0.15 render as hard olive teeth at 4x; below 0.035 the
  fringe disappears. The middle range is the window.
- s291: the bank's W five-waves-per-metre lateral wander renders as sawtooth teeth at 4x - closed.
- s290: the furrow fragment fade must cast vec3(vColor) (USE_COLOR_ALPHA program); do not simplify.
- s289: T52 residuals ACCEPTED, do not re-open without a failing gate.
- s288: a backdrop group left visible over the next shot paints its hills as a white dome over
  S02 (fixed by hiding the other group every applyShot - do not "optimize" it away).
- s287: the s286 furrow was invisible because of the loft winding (closed); the dark wall cannot
  show from the left camera at f516 (closed, stylization); digits B +17 closed.
- s285: hex lit colours cannot reach (255,254,237) through post ACES - linear setRGB >1 is the
  lever; the T30 extruded stocking silhouette is replaced by the loft.
- s284: the task's literal visor alpha/brow hue/muzzle albedo look was rejected by gates and eye.
- s269/s268: S12 wall/colour CLOSED. T18e rim sprites, T38 map tree width/fringe, T37 glints
  CLOSED. T35 backdrop greener SPRIG_COLS/fir lift/plump cushion REVERTED.
- s235: code copied from outside taken back; every line written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split.
- T34: no more solver rounds for S08/S01 per-shot colour.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside frame: ACCEPTED. T40 ~4 px cloth-y residual + f165 sliver ACCEPTED.
- s276: the task's literal side-burst sizes render as cotton balls; tuned-down values pass.
- s277/s278: S01 spray white NOT the mist and NOT the rider; hide-via-visible probes give FALSE
  readings - capture references first, re-seek before the frame under test.
- s281: jacket slimming regression fixed via the neck tube as collar; do not widen jacket prof.
- s282: tall boot cone read accepted; do not redesign the tall boot.