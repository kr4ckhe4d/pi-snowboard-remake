# Handoff

## Current state (session 293 end)

**T54 is PARTIAL [~]: the frame + six of the ten models are built and wired (gate2026, gate2027,
gift, snowman, bauble, stocking). check NOT re-run since the last edit batch (page smoke-passes at
f560, still f560 rendered and looked at: out/t54/p3-560-all.png). Bell, wreath, hat (beanie),
house and the BIG 2027 gate (f526-542 look) are NOT built - they keep their old close-up models on
the map. Next session: finish T54.**

DONE this session (on top of the s292 state):
- NEW `src/models/mapthings.js`: the closing map's own small models, drawn the way the original
  draws them from above. One unit = one pixel of the resting picture; foot + tilt table, the
  resting-camera unproject, the flight table, `backgrade()` (the compose chain backwards: sRGB
  decode, sat 1.05, con 1.02, ACES inverted by bisection, /1.1) feeding a vertex-coloured
  MeshBasicMaterial (no lights/fog, DoubleSide); half-float DataTexture texts (canvas mask rows
  written BACKWARDS - the first row is sampled at v 0 - tight bbox, Montserrat 600/700); flat and
  bent (cylinder-section) text. Models: gateModel(year, cfg) (curved cloth = cylinder section
  R 400 with the half-width lerp, posts + balls as a SEPARATE scene group with thingPart),
  giftModel, snowmanModel, baubleModel, stockingModel. `makeMapThings(scene, objects)` adds each
  group as a child of its named thing (matrixAutoUpdate false) and returns {P, depth, e, u,
  group, posts}; `placeMapThings(things, tf, camera, objects)` rebuilds every frame: basis from
  the CURRENT camera (w = P->camera, c = camUp _|_ w, up = c cos e + w sin e, right = camRight
  _|_ up, z = right x up), e = min(given, asin(w.y)), scale u * flight(tf); the GROUP's matrix =
  inv(parent.matrixWorld) * M but the posts group is a SCENE child so its matrix = M directly
  (that was a bug, fixed).
- `src/main.js`: import + `let mapThings`/`mapBase` before init(); init() calls makeMapThings
  after loadFonts and records each named thing's children visibility; applyShot block after the
  contact spots: on mod.map the close-up children hide (banner 3D gate stays until tf < 543, its
  extras with it), placeMapThings runs; off-map the base visibility is restored and the small
  groups hide. Lips (`lp.visible ... && !mod.map`) and contact spots (`|| mod.map`) are off on the
  map per the task.
- Look fixes after the first 4x pairs (p2-560-*): digits were vertically flipped (texture rows),
  posts invisible (matrix bug), cloth now curved with left/right tints (112 0 32 / 114 0 24 /
  110 0 18, nx * 2.5), bow loops crimson (178 16 52 / 150 4 34 / 118 0 26 at nx*0.5), snowman cap
  shortened (top 58.1 + pompom 58.6) and scarf ring 7.6 high, bauble lower band darkened
  (150 96 88 / 108 62 58 / 92 50 60), cap 4.6 at CY+22.6, dots r 0.6, stocking stars 6 long, ring
  re-seated at (20.5, 55.5).

RESIDUALS SEEN at f560 (out/t54/p3-560-all.png), for the finishing pass:
- gift: the bow reads as a flat four-leaf flower (loops too flat/too high above the lid, and the
  gold lid edges still read as a floating V); the two pale ribbon ends sit too high on the right.
- snowman: the scarf still reads as a wide drum swallowing the chin - the head ball is too small
  under it (original shows face between brim and scarf); buttons fine; hat now close.
- bauble: lower band still lighter than the original's dark crimson-brown underside; the pale
  dots read too bright; the bent name wraps a little high.
- stocking: close; cuff text faint (its colour 92 68 62 is dark on cream - original reads darker
  still), stars still a touch large.
- gates: digits bolder than the original's thin marker digits (task says Montserrat 600 - keep,
  note only); cloth colour now matches within a few units.
- NOT built: bell, wreath, beanie(hat), house small models; the BIG 2027 gate look for f526-542
  (task spec: cloth 97 0 30 with +/-7% folds and a .03 m sag, sleeve ends r .036, posts r
  .028-.033 in 112 56 68 / 79 40 48 / 94 56 62, balls r .054 in 214 190 146 / 146 114 82 /
  108 80 62 - decide: retint the existing 3D gate in that range or swap in a flat model; the
  current postThick/digitScale tracks are the cheap levers for "posts thicker, digits 20% bigger"
  residuals the s292 handoff folded into T54).

NEXT SESSION, in order:
1. `node tools/film.mjs check` once before changing anything (baseline out/check-t54-s293-base.log
   = 68/68; the new block must not break any line - watch `place`/`size` at 560/594 (the small
   models now define those boxes), `stay` at f543 (3D gate -> small gate swap), `shape`).
2. Finish T54: the four remaining models (bell, wreath, hat, house - specs are in the task text
   at line ~3380 of .ai/tasks.md) + the big 2027 gate decision; then the residual look pass
   above; then the Done-when: f528 f532 f544 f553 f594 f618 at six times beside the original,
   every thing one after the other.

## What is done (history, newest first)

- s293: T54 partial - mapthings.js frame + six models wired into S16/S17, lips/contact off on the
  map, first look fixes; page smoke-passes, still f560 looked at; check NOT run since.
- s292: T53 DONE. s291: T53 partial. s290: T53 partial. s289: T52 DONE. s288: T52 partial.
  s287: T51 DONE. s285: T46 DONE. s284: T45 DONE. s282: T50 DONE. s278: T49 DONE.

## Verification state

- Baseline: 68/68 (out/check-t54-s293-base.log at session start; out/check-t53-s292c.log).
  S16 colour 6.0, S17 6.5.
- Stills on disk: shots/still/0544 0553 0560 (4 samples, CURRENT code except the very last edit
  batch - 0560.jpg IS current). Pairs: out/t54/p2-560-*.png, out/t54/p3-560-all.png (sheet of all
  five things, original left / remake right), out/t54/ref553-*-6x.png (originals at 6x).

## Carry-forward gotchas (still apply)

- **T54/mapthings: the group is a child of its named thing (matrix = inv(parent.matrixWorld)*M)
  but the gate posts group is a SCENE child (matrix = M directly). Text DataTexture rows are
  written backwards (canvas top row -> texture last row) or everything reads upside down. Half
  float, not float: WebGL2 filters half-float linearly without an extension. placeMapThings must
  run at the END of applyShot (after sink/lean/place), which is where the T54 block sits.**
- **T54: on mod.map the close-up children hide and the banner 3D gate + its extras stay until
  tf < 543; lips and contact spots are off on the map. If `stay` trips at f543, the cap is the
  swap itself - check before redesigning.**
- **T53/map trees: the cushion shade's floors (0.46/0.66 split) and the inner ring's 0.80 mul are
  load-bearing - the raw task power renders grey chrome domes; the spire needs 0.88 to read
  white; the needle fringe needs the middle length range. The olive MASS between the cushions is
  still sparse vs the original (T56).**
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
  T45: HEAD_LIFT measured at init; keep head.userData.face/goggles/spark/eyeDash/eyeArch; visor
  mat = goggleMat, rim = goggleRimMat.**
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
- reference/ UNTRACKED; keys.json frames 720x1280 PORTRAIT; `absent` [[banner2027,488,496]];
  frames 141/378 no keys boxes; 526 only banner2027; keys f399 horizon 0.15; far boxes under
  `far`. Lit windows per thing in the old handoff - pick UNLIT frames for probes. banner2027 is
  LIT [508,525] - the digits glow in S15 from f508. map.json trail is PICTURE pixels (720x1280);
  unproject with unprojectSnow for world. keys boxes at 560/594 are the place/size targets the
  small models must land on (they do, within a few px).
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
  (s288). Corners measured at (3,3) (716,3) (3,512) (716,512) with a 6 px-eroded free-sky mask;
  a corner under OUR trees/hills is skipped and takes the median ratio (1.0 in an ONLY run).
  S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t54-s293-base.log (68/68 at session start). out/t54/: ref553-*-6x.png (originals at
  6x), p2-553-*/p2-560-* (4x pairs), p3-560-all.png (five-thing sheet, current code).
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  560/30, { samples: 1 }); const cv = document.querySelector('canvas'); const gl =
  cv.getContext('webgl2'); const px = (x,y) => { const b = new Uint8Array(4); gl.readPixels(x,
  cv.height-1-y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0],b[1],b[2]]; }; return
  JSON.stringify({ post: px(56,560) }); })()" --t 18.67` (ALWAYS seek first in the same eval;
  readPixels y flipped). The map shadow group is a scene child (makeMapShadows). window.__trail
  = trail handles.
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a
  single tool call; 4x/6x edge crops: crop((0,300,180,650)) style boxes upscaled LANCZOS.
- STILL FILES ARE ZERO-PADDED (shots/still/0553.jpg) while reference/frames are NOT (553.jpg).
- Colour probes of the small models: cloth L/M/R of gate2026 at (315/338/362, 145), digits mask
  R>190 & G<190 in y 130..160 x 300..380, post = darkest in x 295..305 y 155..175.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 240-400, write out/check-*.log;
  `still fN --samples N` (f-prefix REQUIRED: `still 553` errors "not a moment of the film");
  `compare Sxx [--zoom rider]`; `strip Sxx`; `object <name>`; `eval "<js>" --t 2.0` ONE expression
  async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info(); rider root = scene child NOT in __film.objects;
  head found by userData.face && userData.goggles.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document; s15fx.js, s0102bg.js and
  mapshadow.js import three + map-trees only - no document needed at import time; trail.js imports
  text.js (FONT_SANS) - avoid importing it in node scripts. mapthings.js needs document (canvas
  masks) - call makeMapThings only from init() after loadFonts, never at import time.
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

- s293: the flat text plane read UPSIDE DOWN before the row-flip; the bent text uses the same
  data so it shares the fix - do not "simplify" back to FloatType (linear filtering of 32F needs
  an extension) or to centered canvas drawing (tight bbox is what makes "30 wide 9.6 high" true).
- s292: the end row with look "map" reads as lumpy white columns from the side - no cone, no
  olive tier bands; reverted. Do not retry without a new idea for the band (T56's lever is a
  per-instance tint or heavier skirt on the snowy look, not the look swap).
- s292: needle lengths at the task's 0.07-0.15 render as hard olive teeth at 4x; below 0.035 the
  fringe disappears. The middle range is the window.
- s291: the bank's W five-waves-per-metre lateral wander renders as sawtooth teeth at 4x - closed,
  W stays constant unless a LOW-frequency wander is re-verified with an f537 render.
- s290: the furrow fragment fade must cast vec3(vColor) (USE_COLOR_ALPHA program); do not "simplify".
- s289: T52 residuals ACCEPTED, do not re-open without a failing gate: S01 tree pillow/needle
  paleness, S01 snow far 9/21 + S02 snow far 49 cells, S02 black/streaks, ML/MR sky corners unfitted.
- s288: a backdrop group left visible over the next shot paints its hills as a white dome over
  S02 (fixed by hiding the other group every applyShot - do not "optimize" it away).
- s287: the s286 furrow was invisible because of the loft winding (closed - fixed); the dark
  wall cannot show from the left camera at f516 with ridges on both sides (closed, stylization);
  digits B +17 closed; post/sky probe rounds closed.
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