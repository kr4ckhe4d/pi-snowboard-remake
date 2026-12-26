# Handoff

## Current state (session 308 end)

**T60 is [x] CLOSED. The clothes' inside-out winding, the boots' turn and the cloth itself are
repaired. `rightside` went 19 -> 3 shapes: every boot sole/sole-line/strap, both trouser legs and
the S01/S02 tree snow caps are gone from the list. The 3 that remain (2x `scenery` furrow at f505
#d8cccc, 1x `head` hood roll #292d58 "light and shade swapped") are T62/T63's and T61's, NOT T60's -
the T60 done-when only demands the boots/straps/legs/tree caps go. `check`: 68 gates IDENTICAL to
baseline (out/check-t60-base.log vs out/check-t60-r1.log, diffed gate-by-gate), rightside still the
only fail with 3 shapes. The seven done-when frames (f84 f126 f180 f222 f327 f372 f507) were rendered
at 8 samples and looked at large beside the original (out/t60/sbs-*.png): a fat trouser roll on each
boot, dark soles + light straps visible, two white stripes on each sleeve, no dark rings on the
jacket, the zip in view up to the collar.**

NEXT SESSION: **T61** (the head: hood roll winding, ribbon, face-behind-roll, skin #8e6863, brow,
muzzle pear, nose T, goggles rim .0015, eyes, ears). T61 owns the remaining `rightside` "light and
shade swapped" hood-roll entry. After T61: T62/T63 (shot 15, owns the 2 scenery furrow rightside
entries), then T64 (S17 grain/band), then T65 (map sprites). Do NOT pick T64/T65 first.

## What T60 LANDED THIS SESSION

- src/models/capybara.js:
  - `tubeRings` triangle order reversed (`idx.push(a, c, b, b, c, d)`) - the swept strap tubes were
    wound inward; this fixes the short boot's two instep straps (strapMat is FrontSide).
  - `soleWall` band order reversed (`idx.push(a, a+2, a+1, a, a+3, a+2)`) - both boots' sole walls
    (dark band + light line band) were inside out. The bottom fan was already correct (normal down);
    left alone.
  - tall boot's hand-made straps: order reversed (`idx.push(a, a+2, a+1, a, a+3, a+2)`).
  - boot position `s * 0.16` -> `s * 0.12` (the boots stand .12 each side of the middle).
  - NEW module helper `smoothCurve(pts, n, y0, y1)` (Catmull-Rom tangents, cubic Hermite, sampled
    uniform in y) and `ss01` (smoothstep). Used by the jacket and trouser lathes.
  - TROUSERS: one closed lathe per leg, `smoothCurve` through the task's (radius,height) table
    (bottom -0.425 to top 0), 48 rows, 28 around; the old `legProf` (top-to-bottom, inside out) and
    the separate `inner` cylinder are GONE.
  - JACKET: ONE smooth lathe, `smoothCurve(prof, 131, 0.186, 0.4995)`, radius +0.0010, minus five
    Gaussian grooves (y .262/.310/.358/.404 depth .0008 width .0085; y .217 depth .0050 width
    .0055), 72 around. The four seam tori + seam2 + `seamMat` + `jacketR` are GONE. Hem torus now
    16 x 72. `hemCap`, `hemMark`, collar kept.
  - `sleeveR` searched a RISING table as if falling (never matched, always returned 0.041, hiding
    the white stripes + folds). Fixed to search the rising table.
  - ZIP teeth: `BoxGeometry(0.0060, 0.0030, 0.003)` at x `s*0.0022`, lifted `surf + 0.0048`, right
    row (s=+1) offset +0.0036 in y so the rows mesh.
  - BLUE: `fillT 0.030` + `fillCol "#46466c"` on jacketMat (was fillT 0.02, no fillCol), hoodMat and
    neckMat (one cloth). Albedos unchanged.
  - `updateNeckTube`: lower ring half axes `(0.159 - 0.020*front)` / `(0.137 - 0.024*front)`, middle
    control point outward offset `0.012 - 0.030*front`, where `front = ss01((cos(a) - 0.55)/0.35)`
    (c = cos of the angle round the neck, 1 in front) - the tube's front clears the zip/puller/cords.
- src/s0102bg.js: `CAP` reversed to bottom-to-top (the tree snow cap lathe was inside out).
- src/main.js: boot turn block - `TOE_OUT = 0.16`; bootL.rotation.y = -TOE_OUT, bootR = +TOE_OUT
  ALWAYS, and the turn-towards-the-legs is ADDED (`s*TOE_OUT + turn`); the weight cosine is now
  `Math.cos(ps[6] * DEG)` (pose turn ALONE - the board half-turn stays in the angle via the board
  matrix, removed from the cosine).

## Residuals (logged, not chased)

- The remaining `rightside` entries are T61's (hood roll) and T62/T63's (scenery furrow). T60 is done.
- The jacket reads a touch lighter/more violet than the original's deep blue after the fill change;
  the cloth gate passes and the done-when does not require the exact blue numbers (task's "my try"
  row). Verify with a pixel probe if a later task touches the cloth.
- The head/face (muzzle too prominent, skin tone) is T61, seen clearly in out/t60/zip-sbs.png.

## What is done (history, newest first)

- s308: T60 closed [x]. s307: T57 closed [x]; T65 added. s306: T55 closed [x]; T64 added.
  s305: T18 closed; T55 partial. s304: T56 DONE. s302: T59 DONE. s301: T58 DONE. s299: T54 DONE.

## Verification state

- check: out/check-t60-r1.log - 68 gates PASS + rightside FAIL (3 shapes: 2 scenery T62/T63, 1 head
  T61). out/check-t60-base.log = session start (rightside 19 shapes). Gate status diffed IDENTICAL.
- Stills on disk, CURRENT code (8 samples): 0084, 0126, 0180, 0222, 0327, 0372, 0507.
- Sheets on disk: out/t60/ (ref-{39,84,126,180,222,327,372,507}.png, sbs-{84,126,180,222,327,372,507}
  b.png = original left / remake right, zip-sbs.png = f126 chest crop).

## Carry-forward gotchas (still apply)

- **s308: a LatheGeometry's profile MUST run bottom-to-top for outward faces; hand-made triangle
  strips fix by swapping two corners (a,b,c)->(a,c,b). The rightside rule flags FrontSide (side 0)
  shapes with negative signed volume, and DoubleSide shapes whose normals point against the faces
  ("light and shade swapped"). It dedupes by geometry and only checks frames 15/40/100/150/230/300/
  380/430/470/505/545/600; meshes with <36 indices or <8 positions are skipped.**
- **s308: the boot's turn-towards-the-legs weight cosine is the pose turn ps[6] ALONE; the board
  half-turn (flip) is already in the angle because the chest direction is measured against the
  (flipped) board matrix. The bridgeLegs anchor (0, BOOT_TOP, 0) is invariant under a boot turn
  about its own y. Boots stand s*0.12 with toes out s*0.16 rad always.**
- **s307: the sharp gate measures S16 house/wreath/bell/banner2027 at keys 534-550 through OUR
  projected boxes, 8 samples vs 1; a 2 px disc costs house x0.46-0.52 there (2 of 4 allowed misses
  SPENT). S17 excluded from sharp; labels gate frames all <=522. Any aperture change needs a check.**
- **s307: lens CoC_px ~ 1718 * A * |1/fd - 1/z| (f_px = 640/tan(fov/2)); mod.lens/mod.focus take
  numbers or tracks. The 554/555 seam must carry the SAME lens and focus on both shots or the map
  pops at the (cutless) join.**
- **s306: COMP_FRAG ends `c = srgb(max(c,0)); c = pow(c, 1 + (uR/7.5)*(-.20,-.16,-.26));` - the
  srgb line IS the tone output; deleting it darkens the whole film. After ANY post-chain edit run
  still f9 + a pixel probe against reference/frames/009.jpg before trusting a handoff claim.**
- **s306: reference/frames IS zero-padded to three digits (009.jpg); shots/still too (0618.jpg).
  `still fN` takes the unpadded number.**
- **s306: film.js compose() runs the disc chain ONLY when uR > 0.001; uR = 0 (every shot <= 634) is
  the old pipeline.**
- **s306: trail.js update() has TWO k's (`k` banks, `kb` blur rise). Name any new one a third thing.**
- **s306: greeting.js subCanvas(): SUB.box is PICTURE px; the crop is CANVAS px (S=4).**
- **s305: the fps gate plays only the first ~4 s; a check/compare/strip seek at 635+ pays 147M taps.**
- **s305: the colour gate has NO colour cells at S16/S17; the shared S16/S17 light line is the lever.**
- **s306: greeting.js parses in node; the stroke canvas is built lazily on first update(). A bisect
  checkout that reverts a file MUST be restored before the next render.**
- **s303/s304: treeGeometry cache key `variant|lightsOut|skirt`; mapTreeGeometry inner-ring radius
  clamped at max(0, edgeR - 2A); the 0.55*T.r cushion cap is CLOSED.**
- **s303: the eow coat lathe and garland rings exist ONLY for skirt > 1. The trees/forest/pines/
  skyline gates SKIP S16/S17; the `map` gate measures trail/groove/gold/names/blur, not trees.**
- **s302: THREE.TorusGeometry is centred on the ORIGIN - ring-angle deformations must use the SOURCE
  vertex angle. The wreath shape-gate margin is wide; out/wreath-box-eval2.js dense is the one.**
- **T58/s301: baseP is NOT the S17 place constant; mapOff deltas die to EXACTLY 0 by 546; the
  per-key x compensation is an exact screen-x bisection. An in-page box probe MUST respect ancestor
  visibility.**
- **T54/s299: the bauble map name is NOT mirrored; Hide-tests on map children via .visible are
  INVALID; Text DataTexture rows are written backwards. placeMapThings runs at the END of
  applyShot; the big gate shows while tf < 543; banner2026 keeps its 3D body until f543.**
- **T54/s296: SHEET COLOURS LIE for brightness - trust readPixels probes for colour, sheets for
  shape/size only. r187: no geometry.count getter.**
- **T54/paint: paint() applies bg() itself - callbacks return DISPLAY rgb (0-255). T54/big gate:
  cloth 0.42 tall; textMat transparent.**
- **T54/map trees: the cushion shade's floors and the inner ring's 0.80 mul are load-bearing.**
- **T53/banks: W stays CONSTANT 0.076; lumps swing 0.35..1.10 plus the 120/m term are HEIGHT-only;
  the banks discard z > uEndZ like the furrow. The gates keep their own cast until f543.**
- **T53/trail: vColor is vec4 (USE_COLOR_ALPHA) - any fragment injection touching vColor must cast
  vec3(vColor). The ground grain fade uses uBumpAmt, declared before the grain block in scene.js.**
- **T52: s0102bg groups must hide the OTHER shot's group every applyShot. The balls' emissive
  material is load-bearing. Hill vertex colours rewritten every frame in view space.**
- **T52/solvers: solve-sky MUST run per shot (ONLY=Sxx); writeData's merge keeps blocks of shots NOT
  in SHOTS. ML/MR corners of S01/S02 are tree-covered -> ratio 1.0; do not "fix".**
- **T51: s15fx lofts' winding (a,b,c)(b,e,c); furrow band feather edges under y 0; heap rim sunk;
  S15 banner albedos in main.js with userData.t51Base restore branch; edgeLine hidden in S15; trail
  visible from 526; board underside texture GLOBAL; sky-corners S15 TR hand-edited.**
- **T46: stocking boot = chord-ellipse loft; tag on `inner`; withLabel 4th arg = lit colour. T45:
  HEAD_LIFT measured at init; keep head.userData.face/goggles/spark/eyeDash/eyeArch/eyeArch; visor
  mat = goggleMat, rim = goggleRimMat.**
- **T50: boot outline table in bgOuter units; BOOT_TOP 0.125; trouser clip plane world-space every
  frame; THE NECK TUBE'S MIDDLE CONTROL POINTS ARE LOAD-BEARING.**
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
  Matrix3 row-major set(); FULL_TREES = the four keys; hill trees cast no shadow.**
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
  528-553 NO); `absent` [[banner2027,488,496]]; frames 141/378 no keys boxes; 526 only banner2027;
  keys f399 horizon 0.15; far boxes under `far`. Lit windows per thing in the old handoff - pick
  UNLIT frames for probes. banner2027 is LIT [508,525]. map.json trail is PICTURE pixels (720x1280);
  unproject with unprojectSnow for world. S16 keys measure banner2027 only at 526/531 and the things+
  house from 534 on; S17 house/stocking/wreath keys exist at 560/594; the wreath keys stop at 594.
  S16/S17 key frames carry NO `colours` cell (s305).**
- **Tree model: spruce firTip/quarter/notch pin the CLOSE model; GEO_CACHE keyed variant|lightsOut
  (|skirt; geometry edits need reload); applyTreeShot scales the SHARED snowy/dark/glow/lit fir
  colours per shot (map AND eow are NOT in its list). The map geometry is seeded 809/811.**
- **Wreath/bauble look residuals in decisions s203; the T55 stroke gate is NOT in the current check
  tool; trail lit ribbon narrow bright + wide DIM pair.**
- **LIPS/RINGS keep out of measured groups; frustumCulled=false; uShadeCol shared handle; MOUNDs
  (T37) same way; THE ALIKE GATE IS THE CONTRACT for thing albedos - one at a time.**
- **Vertex colours multiply into EVERY look's albedo; ExtrudeGeometry UVs world x/y; `touch` gate two
  clauses (T50 clip plane must not move the touch shade line).**
- **T18g: JOINED probe inks head RED/body BLUE; furn in torso-reparent list; ribbon offsets >= 0.003.**
- **Cord material: C.strap "#b6bcc2" RENDERS #b5bbc0; colour filters use the RENDERED hex.**
- **Skin gate SPOTS medians pin face #7a514c, hood #2e3362, muzzle #4a2927; S02 hood = jacket tone.
  (T61 will move the skin to #8e6863 - re-pin after.)**
- **Banner extras not measured (cloth only); carry thingPart.**
- **shadefill: every standard material under a root gets emissive fill (fillEm) + albedo cut; fillT
  0 kills fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; noCut keeps albedo;
  fillCol overrides hue at fillT luminance; shadeFill runs at init AFTER makeCapybara; fillMat
  early-returns if emissive > 1e-4. shadeFill is NOT run on the mapshadow group.**
- **T43 stay drift 1 miss accepted; spray gate S01 f24/28/30 + S10 f345 levers CLOSED.**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287) and
  S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks (s288).
  S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t60-r1.log = this session's final check; out/check-t60-base.log = session start.
- out/t60/: ref-*.png + sbs-*-b.png (original left / remake right) + zip-sbs.png.
- out/crop6.py <frame> = rebuilds out/t54b/dw{frame}{A,B,C}.png from shots/still + reference + boxes.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  618/30, { samples: 1 }); ... })()" --t 20.6` (ALWAYS seek first; readPixels y flipped; THREE from
  window.__dbg.THREE; film handles via window.__dbg.film).
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a single
  tool call; 4x/6x edge crops upscaled LANCZOS. WATCH THE PASTE WIDTH.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 240-400, write out/check-*.log;
  `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info()/camera; window.__dbg.{scene,camera,THREE,film}; rider
  root = scene child NOT in __film.objects; head found by userData.face && userData.goggles.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document; s15fx.js, s0102bg.js, mapshadow.js,
  film.js, greeting.js and shots/s17.js import fine in node; trail.js imports text.js - avoid it in
  node scripts; tree.js runs in node as-is. mapthings.js needs document.
- check's colour grid replicated in python (out/s268 cell maps).
- s307's edge-softness recipe: PIL 10-90 width of the luminance step across a house silhouette.

## Failed / closed levers (do not retry blind)

- s308 (T60): none new - all the task's numbers landed and the check held.
- s307 (T57): focus at the map centre (24) with a wide aperture - CLOSED; lens 0.024 at the seam -
  rendered, rejected on the 3-way sheet; widening the lit trail's glow band - CLOSED.
- s306 (T55): the "uR=0 is bit-identical" claim was false once (the dropped srgb line) - re-verify
  with the f9 tripwire; judging a render while a bisect checkout left an old file in place.
- s304 (T56 tip): the per-tier cushion cap A <= 0.55*T.r - CLOSED; the crown at 1.40/0.22/0.20H -
  CLOSED; the inner ring's negative cr on the top tiers - CLOSED; the paraboloid dome tip - CLOSED.
- s303 (T56): per-instance tint alone for the end row - closed WITHOUT trying; the map look for the
  end row - closed at s291; the firIn lathe as coat at 0.70*rad - closed.
- s302 (T59): the torus clump deform with the CY-shifted ring angle - CLOSED; bows at z 7.5-9 or at
  the band centreline - CLOSED; long outward cones - CLOSED.
- s301 (T58): the linear depth-ratio x compensation - closed; anchoring mapOff on the S17 place
  constants - closed (0.2 m seam jump).
- s300 (T58): camera pos/look retune at 526-540; world -Y offset on the presents; uniform ridge
  raise in the house map model; the groove as a camera fiducial; gating the house show before 534.
- s299: the bauble u-flip - closed WITHOUT trying; the house show gate - closed; in-page hide-tests
  via .visible on map children - closed. s298: the shape gate box with a sparse vertex eval - closed.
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
  mist and NOT the rider; hide-via-visible probes give FALSE readings - capture references first.
- s281: jacket slimming regression fixed via the neck tube as collar; do not widen jacket prof.
- s282: tall boot cone read accepted; do not redesign the tall boot.