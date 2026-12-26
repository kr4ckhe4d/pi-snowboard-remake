# Handoff

## Current state (session 305 end)

**T18 is [x] CLOSED (commit 981f198). T55 is [~] PARTIAL - the lens (LENS bullet) is landed and looked
at; the greeting (GREETING bullet) is rewritten and PARSES but has never been rendered; the LIGHT /
SPARKS / STARS / NAMES / beads / string-lights bullets (trail.js) are NOT started; the full check has
NOT been re-run since the film.js change. NEXT SESSION, IN ORDER: (1) render `still f645 f660 --samples
8` and look at the greeting against the original at 3x (the done-when sheet) - fix what the render
shows (the stroke canvas math is unverified); (2) trail.js retune per the recipe numbers below; (3)
full check; (4) the seven done-when frames large beside the original.**

WHAT T55 STEP A LANDED (src/film.js, src/main.js, src/shots/s17.js):
- film.js: BOKEH_FRAG + the T16 blur-mix (uBlur/tBlur) and bokeh-add (uBokeh/tBokeh) and the d1/d2
  quarter-res pair are GONE. New DISC_FRAG: 160 taps on a golden spiral (angle 2.39996 i, distance
  R sqrt((i+.5)/160)), each sample min(value, 60), mean; the two gate-cloth rects (x 298-383 with
  y 1067-1079 and y 139.5-151.5, 4 px smooth edges) take R/3; COMP_FRAG takes uR and after sRGB does
  pow(c, 1 + (R/7.5)*(-.20,-.16,-.26)). compose(): when uR > 0.001 it runs blur(accum,pfA,.35,0),
  blur(pfA,pfB,0,.35), disc(pfB -> pfA), base = pfA, and the BRIGHT pass reads base (bloom from the
  blurred picture); when uR = 0 base = accum and the pipeline is bit-identical to before (every shot
  <= 634 unchanged). New full-res RTs pfA/pfB.
- main.js seek(): `film.compMat.uniforms.uR.value = mod.bokeh ? mod.bokeh(t * FPS) : 0;` replaces the
  uBlur line. The init compose (line ~1847) leaves uR 0.
- s17.js: `bloom: [0.07, 0.03]`, `bokeh: track([[634,0],[635,1],[636,2],[637,4],[638,6],[639,6.6],
  [640,7.2],[642,7.5]])`, the old `blur` track deleted.
- Verified: stills f640/f652/f670 at 8 samples render without errors; out/t55/blur-652.png (reference
  left, ours right) shows the disc defocus, soft tree blobs and a soft trail like the original's.
  Residuals visible there, NOT yet owned: our trail is still a white tube (step C fixes it), our map
  shadows read purple-dark vs the original's light warm haze (see decisions s305: the colour gate has
  no colour cells at S16/S17, the shared S16/S17 light line is the lever, verify with backdrop+map),
  and the greeting font is still the old typed one in those stills (they predate greeting.js).

WHAT T55 STEP B IS (src/greeting.js, rewritten, UNTESTED): 29 pen strokes copied from
reference/greeting-strokes.txt into STROKES (name, points, then optional flatStart/flatEnd flags:
p1 and q1 flat at BOTH ends, e1 flat at its start); samples() = Catmull-Rom 14 steps/segment with the
width interpolated; the canvas is (690-30)x(680-540) at S=4; per stroke: tangent per sample, satin
wave wv = .5+.5 sin(2 pi i/57 + si*2.39996), base lerp (107,0,26)-(126,0,34) by wv, up-right 40 deg
bell over 25 deg blends (0.45+0.40 wv) toward (196,0,78); shadow = the stroke shape at scale 1 in
(52,0,10) on a temp canvas, g.filter blur(7px), drawn at (2,5) with globalAlpha .55 and
globalCompositeOperation "source-atop" (only over existing ink); then three passes (width 1.0 x .72,
0.82 x .90, 0.62 x 1.0) as per-quad linear gradients; two gradient dots (480,591,r6.3) (645.5,630.5,
r7.3). Subtitle: Roboto 700 #1f6848 cropped to its ink box, plane x 174-543 y 679-707. Glow: analytic
canvas 0.96 exp(-((x-352)/318)^4) exp(-((y-640)/72)^2) in (241,236,237), plane x 10-700 y 500-764.
Three planes in the ortho pixel camera (0,720,0,1280, rotation.x = PI), renderOrder 8/9/10, opacity
ramps RAMP_GLOW/RAMP_GREET/RAMP_SUB, group.visible from tf >= 636. makeGreeting() keeps the old API
{scene, cam, group, update}; main.js is unchanged for it.

## What is done (history, newest first)

- s305: T18 closed [x] (stale parent verified, rubric + ten-difference list preserved in tasks.md);
  T55 partial: LENS landed + looked at, GREETING rewritten unrendered; decisions s305 (bead colour
  reading, string-light growth reading, shadow-tone scope note); check 68/68 at session start only.
- s304: T56 DONE (tip: inner-ring cr clamp + sunk crown); s303: T56 partial; s302: T59 DONE;
  s301: T58 DONE; s299: T54 DONE; s292: T53 DONE; s289: T52 DONE.

## Verification state

- check: 68/68 at out/check-s305-base.log - SESSION START ONLY, before any T55 edit. The film.js +
  s17.js + main.js + greeting.js edits have NOT been through a check; only three 8-sample stills
  (640/652/670) proved the page loads and the disc renders. RUN THE CHECK EARLY NEXT SESSION.
- Stills on disk: 0640/0652/0670 re-rendered this session at 8 samples WITH the bokeh but WITHOUT the
  new greeting.js (rendered before it was written). Everything else on disk PREDATES the s303/s304
  tree edits - re-render before judging trees.

## Carry-forward gotchas (still apply)

- **s305: film.js compose() runs the disc chain ONLY when uR > 0.001; uR = 0 (every shot <= 634) is
  bit-identical to the old pipeline. blurMat is reused for the .35 px touch blur (its taps at a 0.35 px
  step); pfA/pfB are full-res no-depth RTs; the disc writes pfA AFTER pfB holds the blurred picture.
  compMat no longer has tBlur/tBokeh/uBlur/uBokeh - any code still setting them is dead.**
- **s305: the fps gate plays only the first ~4 s (frames 0-120), so the 160-tap disc at 635+ never
  touches it; but a check/compare/strip seek at 635+ pays 147M taps per compose - stills at 8 samples
  took seconds, fine.**
- **s305: the colour gate has NO colour cells at S16/S17 (keys.json 560-674 carry boxes only) - the
  shared S16/S17 light line (s16.js/s17.js `light`, ONE constant line, no tracks) can be warmed or
  lightened without the colour gate; verify with backdrop (27/359 misses now, cap 20%) + map + black.**
- **s305: greeting.js parses in node (imports three only; document used inside build()); the stroke
  canvas is built lazily on the first update() - a render error would show as a console error in
  `still`, not in a node import.**
- **s303/s304: treeGeometry's cache key is `variant|lightsOut|skirt`; mapTreeGeometry's inner-ring
  radius clamped at Math.max(0, edgeR - 2A), crown (0.7, 0, 1.30, 0.20, 0.20, 0.22); the map tree's
  native height is 1.52, width 1.07; NO placement formula reads the height. The 0.55*T.r cushion cap
  is CLOSED (ring opens, cherry crown).**
- **s303: the eow coat lathe and garland rings exist ONLY for skirt > 1; lookMaterials("eow") firIn is
  a LIT std material with vertexColors true. The trees/forest/pines/skyline gates SKIP S16/S17; the
  `map` gate measures trail/groove/gold/names/blur, not trees.**
- **s303: the giant pillow stack at the f528/f532 top-left is a MAP-look left-column tree close to the
  camera, not the end row. Hue-class probing over a region is the fast way to compare tree tone/area.**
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
- **Wreath/bauble look residuals in decisions s203; greeting/stroke metric mask AREA/edges (the T55
  stroke gate measures ink n/(0.395 e) per greeting line at 660, line 1 red b*<-9 a*<62, line 2 green
  g*>28 a*<48, cap x1.25 the original's); trail lit ribbon narrow bright + wide DIM pair.**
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

## The T55 recipe left to do (trail.js + looks) - the numbers, from the task text

- LIGHT: wide outer ribbon .36 wide on each side, colour (1,.52,.17) x .55, falloff power 1.4
  (currently 0.28 / x.42 / 1.7). Ribbon direction from the points FOUR steps before and after
  (litRibbon currently uses +-1). Core colour animates with k = clamp((tf-634)/6,0,1) from
  (1.6,1.25,.8) to (1.04,.75,.40); glow to .8 of itself (x (1-0.2k)); core/glow base widths and
  colours otherwise as now (core 0.045 (1.6,1.25,.8) fall .7; glow 0.12 (1.3,.806,.286) fall 3.2).
  150 beads on the line from its beginning to the gate (z <= LIGHT_END 23.72), even distances a
  little shaken, size .035-.08 m mostly small, colour (2.6,1.7,.85) x k (decisions s305).
- SPARKS: 1950 (now 2100). 64/100 at .05-.25 m from the line EVENLY, size .030-.052; the rest at
  .25 + .95 r^1.1 m, size .036-.062. Per-spark strength .25 + .75 r^1.6 (replaces the sin-twinkle).
  Colour (2.7,1.9,1.25) x (1,.88,.68) under 0.35 m, x (1,1.15,1.5) from 0.35 m on (per-spark tint
  attribute). In the blur x (1+3.4k, 1+2.4k, 1+1.3k) as a uniform.
- STARS: colour (1.9,1.75,.5) flat (no centre-to-edge mix); depthTest FALSE (the snow cuts their
  lower half now); strength r 0 at centre to 1 at 32 px = .4 x (1.5 exp(-9r) + .55 exp(-9 r^2)) +
  .5 exp(-9r) + .8 x rays, each ray .55 exp(-420 q^2) exp(-4.2 a/l), a along, q across, l = 1 for the
  upright/level rays (i even) and .5 for the slanting (i odd); 8 rays; keep appear/fade/breath.
- NAMES: letters alone (no glow) fill: Qwen3.5 211 205 308 224 | Qwen3.6 416 290 512 309 | Qwen3.7
  181 370 276 388 | Qwen3.8-Max 416 452 567 470 | Qwen3.8-27B 129 542 278 561 | Qwen3.8-Flash 413
  636 578 654 | Qwen4-Max 131 727 267 745 | Qwen4-35B-A3B 412 813 585 831; colour factor (1.62,1.36,
  .86) (now 1.55,1.38,.84). Ramps/FADE_OUT 628-634 unchanged.
- STRING LIGHTS (new): groups ramping in over 558-565 / 566-572 / 574-581 / 587-594 at picture x,y
  (lists in the task text), bright core ~5 px + faint glow 9 px, colour (1,.58,.24) x 2.6, growth
  (1 + 1.3 k u_i), u_i = 2.6 about every third, .22-.72 others (decisions s305); in the scene with
  depthTest false (over everything, and blurred by the disc - "single warm discs stand out of the
  blur"); unproject with restCamera/unprojectSnow like the stars.
- MAP SHADOW TONE (not in the recipe, decisions s305): our map shadows purple-dark vs the original's
  light warm haze at 645-674; lever = the shared S16/S17 light line; colour gate blind there.

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287) and
  S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks (s288).
  Corners measured at (3,3) (716,3) (512,3->716,512) with a 6 px-eroded free-sky mask; a corner under
  OUR trees/hills is skipped and takes the median ratio (1.0 in an ONLY run). S01 keys 0/9/21/31, S02
  keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-s305-base.log = 68/68 (session start). out/t55/: sbs-618/645/660/674.png (reference left /
  ours right, half scale), blur-640/652/670.png (same, WITH the new bokeh), ref-652-trail.png (3x crop
  of the original's lit trail - the bead/disc target), ref-618-trail.png.
- out/check-t56-s304.log = 68/68 (s304). out/t56/: band-528.png band-532.png, r553-4x.png, r618-3x.png,
  tip-measure.mjs. out/t59/: mesh-eval-594.js, box-eval-many.js; out/wreath-box-eval2.js dense.
- out/crop6.py <frame> = rebuilds out/t54b/dw{frame}{A,B,C}.png from shots/still/0{frame}.jpg +
  reference/frames/{frame}.jpg + out/t54b/boxes.json.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  618/30, { samples: 1 }); ... })()" --t 20.6` (ALWAYS seek first in the same eval; readPixels y
  flipped; THREE from window.__dbg.THREE declared inside the eval).
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a single
  tool call; 4x/6x edge crops upscaled LANCZOS (NEAREST for pixel truth).
- STILL FILES ARE ZERO-PADDED (shots/still/0618.jpg) while reference/frames are NOT (618.jpg).
  `still fN --samples N` takes the unpadded number.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 240-400, write out/check-*.log;
  `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info()/camera; window.__dbg.{scene,camera,THREE}; rider root =
  scene child NOT in __film.objects; head found by userData.face && userData.goggles.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document; s15fx.js, s0102bg.js, mapshadow.js,
  film.js, greeting.js (s305) and shots/s17.js import fine in node; trail.js imports text.js
  (FONT_SANS) - avoid importing it in node scripts; tree.js runs in node as-is. mapthings.js needs
  document - call makeMapThings only from init() after loadFonts.
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

- s305 (T55): none yet - the disc lens and the stroke greeting are new, unjudged.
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