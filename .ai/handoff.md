# Handoff

## Current state (session 298 end)

**T54 is PARTIAL [~]. Session 298 landed the two biggest levers and verified them with a full check:**

1. **The per-mesh visibility toggle is IN.** `setShown(root, show)` in src/models/mapthings.js sets
   `root.visible` AND every descendant mesh's `.visible`; main.js uses it for the map children, their posts
   and the big gate in BOTH branches, and placeMapThings uses it for the per-frame show/hide of the small
   gates. The house sign dark/lit rewrite (userData.sign) and the pane material swap were MOVED TO THE END of
   placeMapThings (after the loop) so the blanket mesh-show does not clobber the sign. The sits leak is
   closed: hidden map models now carry mesh.visible=false, so the sits gate (which walks the meshes of hidden
   groups and checks only each mesh's own .visible) skips them. check 68/68 with it.
2. **The clump wreath is RE-APPLIED and passes.** From out/mapthings-wreath-s297.js (96-segment torus,
   clump/push displacement, mottled paint, top-face leaf cones for sa < -0.25) with ONE s298 change: the
   lower-arc bumps are damped - `k = (0.62+0.38*clump(a)) * (1-0.10*down)`, `push = 1.4*max(0,sin(19a+0.5))^2
   * (1-0.55*down)` with `down = max(0,-sin(a))`. Why: the shape gate's aspect floor is 1/1.45 = 0.6897 and
   HEAD's own margin is 1% (HEAD dense k=0.697 at 534); the un-damped clump torus bottom bump reached 2 px
   past HEAD's leaf-tip bottom edge (dense k=0.687, FAIL); damped it measures k=0.721 (PASS). The lower-arc
   mottle was then brightened (base 0.72->0.84, sin amplitude 0.22->0.20, down-darken 0.30->0.10) after
   eyeballing f594 (the original's lower arc is a mid-green mass, the remake read dark olive).
   check 68/68 on the FINAL state: out/check-t54-s298-final.log.

**THE SHAPE-GATE MEASUREMENT GOTCHA (cost two sessions):** the gate's MEASURE samples the merged leaf mesh
every 4 vertices; a sparse eval (every n/24) MISSES the leaf tips and reads a different box (sparse aspect
0.892-0.916 vs dense 0.818-0.831). **Use out/wreath-box-eval2.js (exact MEASURE walk) for any wreath box
work, never out/wreath-box-eval.js.** The wreath's screen box: top edge = upper leaf tips, bottom edge =
lower leaf tips (HEAD) or the torus bottom bump (clump), width = the ribbon's forked ends (model +-39), NOT
the leaves. Original aspect at 534 = 1.189, at 537 = 1.118; the remake ring faces the camera (near-circle
+ bow) while the original's ring is tilted ~33 deg (wider than tall) - that gap is why k sits near the floor.

**LEFT in T54, in order:**

1. **The bauble's mirrored map name - fault NARROWED, not fixed.** At f594: the rendered ink distribution
   (readPixels ASCII) MATCHES the bauble texture's own alpha distribution (DataTexture dump) - so the mesh
   mapping is faithful and the mirror lives in what the texture stores for this call; the model basis faces
   the camera (z dot cam 0.93, x dot cam-right 1.0) and u=0 lands screen-LEFT; the bauble map group holds
   exactly ONE textured mesh (239x47); the stocking's bent text (same bentText, same Montserrat 700) reads
   correctly at 4x, and the bell's st is `g.add()` like the bauble's and also read correctly in s297.
   10x NEAREST crop of the remake text confirms mirrored glyphs (out/t54b/s298-bauble-text10x.png, box
   [388,388,418,397]). Probes on disk: out/bauble-dump-eval.js (texture ASCII + rendered ASCII + box),
   out/tex-dump-eval.js (bauble+stocking texture ASCII), out/bauble-text-eval.js (u0/u1 screen + normal),
   out/bauble-basis-eval.js (basis dots), out/tex-count-eval.js (textured mesh count). **Next lever: flip
   the u coordinate of the bauble band** (a `flip` param on bentText used only by the bauble, or a uv edit)
   and verify on a 10x NEAREST crop of a re-rendered shots/still/0594.jpg; if it reads correctly, still
   explain why the stocking/bell differ before closing (the root cause is unknown - do not "fix" bentText
   itself, the stocking proves it works).
2. **The house reads ~100 px lower + a ~28x17 px house-corner/foot sliver at the left edge under the gate
   cloth at f528/532** (s297 diagnosis, still open): the house is gated only from f534 on (keys 534-550) and
   the S16 mid-leg cameras (526-554) were fitted to the banner widths only, so the house's screen path
   between 531 and 534 is unguided; at 553 it matches. Either retune the 531-534 camera leg or the house map
   placement/scale times; risk: moving it moves the gated 534+ boxes (house place at 534 is 5.2% dy+66, at
   537 2.5%, at 553 ~0). Same family: the wreath reads dy+63 (4.9%) at 534 and dy+46 at 537 - ungated mid-leg
   screen path.
3. House row look residuals (eave snow rolls read as pearls vs the original's continuous roll; rectangular
   vs arched windows) - ACCEPTED, do not re-open without a failing gate.

Then tick T54 (its Done-when: check passes everything it passed before - TRUE, 68/68 - and f528 f532 f544
f553 f594 f618 looked at beside the original at six times the size, every thing one after the other: the
s297 session looked at all eighteen dw rows; if you change the wreath/house/bauble again, regenerate and
re-look the affected rows with out/crop6.py + out/box-eval.js first) and hand on to T55/T56/T57.

Residual looks accepted earlier (do not re-open without a failing gate): house board unlit pale; snowman
cap taller/pinker; bell holly flat flags + forked ribbon ends as thin spikes; gift tails as sticks;
big-gate digits slightly larger/brighter; remake crisp vs the original's soft DoF map view (T57); the 2px
magenta speck at the chimney ring = JPEG chroma; the wreath lower arc's smooth silhouette (the clump+mottle
is the agreed look now - the original's leafy silhouette at map distance is not reachable without the
shape gate failing, see the measurement gotcha); the snowman's zigzag ring edge; house eave pearls and
rectangular windows (532C).

## What is done (history, newest first)

- s298: T54 partial - setShown per-mesh toggle (closes the sits leak); clump wreath re-applied with damped
  lower bumps + brightened lower-arc mottle; shape measurement gotcha documented (dense vs sparse sampling);
  bauble mirror fault narrowed to the stored texture with five probes; check 68/68 at start, after the
  toggle, and on the final state.
- s297: T54 partial - stills re-rendered + sheets regenerated + rows looked at; wreath lower-arc mechanism
  proven by raycast; clump attempt reverted after gate failures; bauble mirror + house 528/532 logged.
- s296: T54 partial - eight unopened sheets opened; big-gate digits re-lettered; wreath leaves merged;
  stocking/snowman/bell/gift tweaks; check 68/68 twice.
- s295: T54 partial - house look fixes; wreath leaves/core repaint; gift bow; BIG gate cloth; house sign
  lights at f594; six stills current.
- s294: T54 partial - the four remaining map models + the flat BIG 2027 gate + Roboto.
- s293: T54 partial - mapthings.js frame + six models wired.
- s292: T53 DONE. s291: T53 partial. s290: T53 partial. s289: T52 DONE. s288: T52 partial.
  s287: T51 DONE. s285: T46 DONE. s284: T45 DONE. s282: T50 DONE. s278: T49 DONE.

## Verification state

- check: 68/68 at session start (out/check-t54-s298-base.log), with the toggle (out/check-t54-s298-visit.log),
  with the un-damped clump FAIL shape (out/check-t54-s298-wreath.log), and 68/68 on the FINAL state
  (out/check-t54-s298-final.log).
- Stills: 0534 and 0594 CURRENT (re-rendered after the mottle brighten, 6 samples). 0537 and 0618 were
  rendered BEFORE the brighten - RE-RENDER them before any wreath look. 0528 0532 0544 0553 predate the
  wreath work - re-render before judging. 0534/0537 etc. on disk may be stale in general - re-render
  before judging (s297 gotcha).
- Sheets: out/t54b/dw{frame}{A,B,C}.png are STALE for the wreath rows (built from pre-clump stills).
  Regenerate with out/crop6.py + out/box-eval.js before judging. out/t54b/s298-*.png = this session's
  probes (wreath534/594 pairs, bauble594 pair, bauble-text10x, stock594 pair, wreath534-pair).
- out/mapthings-wreath-s297.js = the s297 attempt (superseded by the src version + the damp + the brighten).

## Carry-forward gotchas (still apply)

- **T54/s298: the shape gate's MEASURE samples merged meshes every ~4 vertices; sparse evals misread the
  wreath box. Use out/wreath-box-eval2.js. The aspect floor 0.6897 vs HEAD's 0.697 margin is 1% - any
  geometry change to the wreath needs a dense re-measure at 534 AND 537 before a full check.**
- **T54/s298: setShown must stay per-mesh in BOTH directions and the house sign/pane rewrite must stay
  AFTER the placeMapThings loop; the sits gate walks meshes of hidden groups (per-mesh .visible only).**
- **T54/s298: stills on disk can predate code changes - re-render a frame before judging it.**
- **T54/s297: wreath lower arc = core torus top face from the steep camera; leaf cones aimed out-and-down
  at the ring centreline hide behind it (raycast). The clump torus + mottle + top-face cones is the agreed
  look. Do not retry instancing, z-bias or the lift (s295/s296).**
- **T54/s298: the bauble map name mirror is in the STORED texture for that call, not in the mesh mapping,
  basis or placement (proven by texture-vs-render distribution match + basis dots + single textured mesh).
  Do not "fix" bentText or textTexture globally - the stocking and bell read correctly with them.**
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

- out/check-t54-s298-{base,visit,wreath,wreath2,final}.log (68/68 base/visit/final; wreath = the un-damped
  clump FAIL). out/t54b/: dw{frame}{A,B,C}.png sheets (STALE for wreath rows), boxes.json (CURRENT for
  528 532 544 553 594), s298-*.png probes, s297-*.png, crop6.py, box-eval.js. out/wreath-box-eval2.js =
  the dense MEASURE-exact wreath box eval (USE THIS); out/wreath-box-eval.js = sparse, MISLEADING;
  out/wreath-mesh-eval.js = per-mesh screen boxes; out/bauble-dump-eval.js, out/tex-dump-eval.js,
  out/bauble-text-eval.js, out/bauble-basis-eval.js, out/tex-count-eval.js = the bauble mirror probes;
  out/mapthings-wreath-s297.js = the superseded s297 wreath attempt.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  618/30, { samples: 1 }); const cv = document.querySelector('canvas'); const gl =
  cv.getContext('webgl2'); const px = (x,y) => { const b = new Uint8Array(4); gl.readPixels(x,
  cv.height-1-y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0],b[1],b[2]]; }; ... })()"
  --t 20.6` (ALWAYS seek first in the same eval; readPixels y flipped; THREE comes from
  window.__dbg.THREE and must be declared inside the eval; JPEG stills can differ from live reads by
  chroma artifacts).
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