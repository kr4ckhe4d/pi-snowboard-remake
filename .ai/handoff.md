# Handoff

## Current state (session 297 end)

**T54 is PARTIAL [~]. Session 297: re-rendered the five stale stills (528 532 544 553 594 at 6 samples),
regenerated out/t54b/boxes.json (box-eval.js) and all eighteen dw sheets (crop6.py), and looked at the
changed rows: the big-gate digits at 528 match the original's ink width (556 vs 559 px) and the 532 gate
matches in size and post place; 594B/618B/553B (stocking, bell, wreath, beanie), 594A (gates, gift,
snowman, bauble), 528B and 532C looked at. Three findings, all left open and logged:**

1. **The wreath lower arc mechanism is PROVEN and the fix is BLOCKED by the gates.** Raycast through
   the lower-arc pixels at f594 hits ONLY the core torus (front+back faces), never a leaf cone, while
   the top-arc rays hit the merged cone mesh: from the steep map camera the lower leaves (aimed
   out-and-down in the ring plane) hide BEHIND the tube's own top face; the smooth green arch on the
   lower half IS the core torus seen from above. The original's lower arc is a smooth-silhouetted,
   mottled darker-green mass (internal texture, not silhouette spikes). Four attempts were made and
   REVERTED (radial spike displacement of the torus; per-vertex mottle paint; lower-arc leaf cones
   sitting on the tube top face; knobbly clump tube k=0.62+0.38*|sin(19a+0.5)|^0.6 with push
   1.4*sin^2): the clump version visibly improved the lower arc to a leafy ring (series
   out/t54b/s297-wreath594.png) BUT `check` then failed shape (wreath at 534 x0.69 = a 3rd miss,
   the gate allows 2) and sits (wreath 24% at 315-477). Cause: the map child's meshes are
   per-mesh .visible inside a group-hidden group, and the sits/shape gates traverse meshes of
   HIDDEN groups, so ANY change of the wreath map geometry changes boxes in unrelated shots.
   The attempt is saved at **out/mapthings-wreath-s297.js**; src/models/mapthings.js is reverted to
   the proven HEAD state and check is 68/68 again (out/check-t54-s297-revert.log).
   **Next unlock, in this order: (a) make placeMapThings hide/show the map child per-MESH
   (mesh.visible = false on every mesh when the group is hidden in non-map shots, true in S16/S17),
   so shape/sits stop measuring it outside the map; (b) then re-apply the clump wreath from
   out/mapthings-wreath-s297.js (keep the mottle, drop or keep the top-face cones by eye), and only
   then look at the sheets again.**
2. **The bauble's name is MIRRORED in the remake at map view** (out/t54b/s297-bauble594.png, 4x:
   "Qwen3.7" reads backwards; the stocking's bent text on the same bentText() reads fine, so the bug
   is in the bauble's bentText use or its placement, not in bentText itself). Untouched this session.
3. **The house reads ~100 px lower and smaller than the original at f528/532** (dw532C, s297-house-grid.png:
   original sign band at y ~393, remake at ~515), and the remake shows a ~28x17 px house-corner + foot
   sliver at the left edge under the gate cloth at f528 where the original has clean snow. The house is
   gated only from f534 on (keys 534-550), and the S16 mid-leg cameras (526-554) were fitted to the
   banner widths only, so the house's screen path between 531 and 534 is unguided; at 553 the house
   matches (dw553C). Diagnosed, NOT fixed: either retune the 531-534 camera leg or the house map
   placement/scale times; risk: moving it moves the gated 534+ boxes.

Also established: **shots/still/0534.jpg on disk PREDATED the map house** (it showed the close-up
house in S16) - the visibility toggle is correct (probe: at 530-540 only the mapThing child is
visible under every named thing). Re-render any frame before judging it.

RESIDUALS / LEFT in T54 (in order): (1) the per-mesh visibility toggle + wreath clump re-apply above;
(2) bauble mirrored name; (3) house position/sliver at 528/532; (4) house row look: eave snow rolls
read as pearls vs the original's continuous roll and the windows read rectangular vs the original's
arched (532C, accepted look residual until now); then tick T54 and hand on to T55/T56/T57.

Residual looks accepted earlier (do not re-open without a failing gate): house board unlit pale;
snowman cap taller/pinker; bell holly flat flags + forked ribbon ends as thin spikes; gift tails
as sticks; big-gate digits slightly larger/brighter than the original's; remake crisp vs the
original's soft DoF map view (T57); the 2px magenta speck at the chimney ring = JPEG chroma; the
wreath lower arc (until the lever above lands); the snowman's zigzag ring edge (bent text over the
ring); house eave pearls and rectangular windows (532C).

## What is done (history, newest first)

- s297: T54 partial - stills re-rendered + sheets regenerated + rows looked at; wreath lower-arc
  mechanism proven by raycast/ASCII map; clump-wreath attempt reverted after shape/sits failures
  (map-child box leak through hidden-group meshes); bauble mirror text and house 528/532 offset
  found and logged; check 68/68 at start and after the revert.
- s296: T54 partial - sheets opened, digits/wreath/stars/scarf/bell/bow fixes; check 68/68 twice;
  wreath lower-arc levers tried and reverted with probes logged in decisions.
- s295: T54 partial - house/wreath/gift/big-gate/sign fixes; six stills; check 68/68 at start.
- s294: T54 partial - the four remaining map models + the flat BIG 2027 gate + Roboto.
- s293: T54 partial - mapthings.js frame + gate2026/gate2027/gift/snowman/bauble/stocking wired.
- s292: T53 DONE. s291: T53 partial. s290: T53 partial. s289: T52 DONE. s288: T52 partial.
  s287: T51 DONE. s285: T46 DONE. s284: T45 DONE. s282: T50 DONE. s278: T49 DONE.

## Verification state

- check: 68/68 PASS at session start (out/check-t54-s297-base.log), FAIL shape+sits with the wreath
  attempt (out/check-t54-s297.log), 68/68 after the revert (out/check-t54-s297-revert.log).
- Stills: 0528 0532 0544 0553 0594 0618 all CURRENT (re-rendered at 6 samples on the reverted code,
  except they were rendered while the wreath attempt was in for 594/618 - the revert does not change
  those frames' wreath? it DOES: re-render 594/618 before any wreath look). 0534/0537/0540 etc. on
  disk may be stale - re-render before judging.
- Sheets: out/t54b/dw{frame}{A,B,C}.png regenerated from the re-rendered stills + new boxes.json;
  out/t54b/s297-*.png = this session's probes/crops (digits528/532, full528/532, band528, leftedge528,
  left528-pair, house532-pair, house532-534, house-grid, 534-zoom-pair, wreath594 x3, bauble594,
  bauble618, baubletext); out/mapthings-wreath-s297.js = the reverted wreath attempt;
  out/t54-s297-probe*.js = the raycast/ASCII/visibility probes.

## Carry-forward gotchas (still apply)

- **T54/s297: the sits and shape gates traverse the meshes of HIDDEN groups (per-mesh .visible), so a
  mapThing child whose GROUP is hidden still contributes its boxes in every shot: changing any map
  model's geometry can fail gates in unrelated shots (s297: shape 3rd miss + sits 14 wreath rows).
  Fix the toggle to per-mesh visibility BEFORE touching map geometry.**
- **T54/s297: stills on disk can predate code changes (0534.jpg showed the close-up house in S16);
  re-render a frame before judging it.**
- **T54/s297: wreath lower arc = core torus top face from the steep camera; leaf cones there are
  occluded by the tube body (raycast proof). The original's lower arc is smooth-silhouetted with
  internal mottle, not spikes.**
- **T54/s297: the bauble map name renders mirrored at map view while the stocking's bent text does
  not - look at the bauble's bentText call/placement, not at bentText.**
- **T54/s296: SHEET COLOURS LIE for brightness - the 6x original is blurred and glowing. Trust
  readPixels probes for colour, sheets for shape/size only.**
- **T54/s296: r187 has NO geometry.count getter (undefined -> empty Float32Arrays and a
  never-running loop). Read counts off geometry.attributes.position.count / index.count.**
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
- **T54/wreath: do not retry instancing, z-bias or the lift (s295/s296); the merged-cone lower arc
  is occluded by the tube top (s297 raycast).**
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
  unproject with unprojectSnow for world. S16 keys measure banner2027 only at 526/531 and the
  things+house from 534 on.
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

- out/check-t54-s297-{base,log,revert}.log (68/68 at start, shape+sits FAIL with the wreath attempt,
  68/68 after revert). out/t54b/: dw{frame}{A,B,C}..png sheets (CURRENT for the six frames),
  boxes.json (CURRENT), s297-*.png probes/crops listed under Verification state, s296-*.png,
  boxes.err; out/crop6.py (sheet builder, args = frame), out/box-eval.js (screen boxes eval);
  out/t54/ = s293 sheets. out/mapthings-wreath-s297.js = the reverted clump-wreath attempt.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  618/30, { samples: 1 }); const cv = document.querySelector('canvas'); const gl =
  cv.getContext('webgl2'); const px = (x,y) => { const b = new Uint8Array(4); gl.readPixels(x,
  cv.height-1-y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0],b[1],b[2]]; }; ... })()"
  --t 20.6` (ALWAYS seek first in the same eval; readPixels y flipped; THREE comes from
  window.__dbg.THREE and must be declared inside the eval; JPEG stills can differ from live
  reads by chroma artifacts). ASCII pixel maps of a box (classes by hue) found the wreath lower-arc
  mechanism; raycast with a mesh-only list (filter isMesh, recursive=false) tells WHAT draws where -
  but it hits colorWrite:false stand-ins too, so ignore first hits with ud=thingPart.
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

- s297: wreath clump/mottle/top-face-cone attempts - reverted: shape+sits gates measure the hidden
  map child's boxes in every shot (per-mesh visible leak). Fix the toggle first, then re-apply from
  out/mapthings-wreath-s297.js.
- s297: judging frames from stills that predate the code change (0534.jpg) - closed.
- s296: wreath lower-half leaves - merged cones draw the top/side leaves but not the lower arc;
  z-bias +4 / D.z +0.3 fuses them end-on into a smooth mass; +6 lift floats the ring; hiding the
  leaf mesh or the banks changes nothing below y 684; vertices exist, no NaN.
- s296: sheet colour reads for brightness - closed as untrustworthy (bauble probe matched).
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