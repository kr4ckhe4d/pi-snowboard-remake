# Handoff

## Current state (session 291 end)

**T53 is PARTIAL. All the code work of the s290 list is now on disk and the track teeth are FIXED,
but NO full `check` has been run since the s291 edits and the done-when frames have NOT been
looked at. Next session: run the check, then the done-when frames, then judge the spire and the
shadow wedges by eye.**

DONE this session (on top of the s290 state):
- `src/trail.js`: buildRim (rim + crumbs) DELETED. New `buildBanks(path)` + `softNoise(seed,k)`:
  two ridge meshes (one per side), rows every 0.02 m along the whole extended path, 16 columns
  across; #e2d8d6, roughness 1, DoubleSide, shadowSide BackSide, material userData.nofill, mesh
  userData.thingPart, castShadow + receiveShadow, frustumCulled false. Per row: wgt =
  smooth01((s-(sStraight-3))/3) (0 on windings, fade over the 3 m behind the straight piece);
  W CONSTANT 0.076 (deviation, see decisions s291 - the task's 5-waves/m lateral wander made
  sawtooth teeth); lumps = remap of the task's formula onto 0.5..1; h = .036*sin(pi v)^1.3*lumps
  (sin(pi v), not v^.62); y = h*wgt - sink(v) - .008*(1-wgt), sink = .006*smooth01((v-.65)/.35);
  base aBase = wgt*.008*(1-v^3) added in the shader AFTER `transformed.y *= uK` (holds the ridge
  over the painted band); aOff = lateral*(v*1.9*W*wgt) with `transformed += aOff*(uK-1)`; uK
  = 1 until f543 then 0.42 (set per frame through mesh.userData.setK).
- `src/trail.js` furrow band: y 0.012 -> 0.006 (banks' crests stay above the sheet).
- `src/trail.js` update(): rim/crumbs opacity lines gone; `lightEnd = tf >= 550 ? LIGHT_END :
  endZ` now feeds the three ribbons and the sparks (the furrow band keeps furrowEnd); banks uK.
- `src/shots/s16.js`: snowTint ramp end (217,213,211) -> (207,195,193) = #cfc3c1 by f550.
  `src/shots/s17.js`: snowTint "#cfc3c1".
- `src/models/tree.js`: spire lathe shade floor 0.35 -> 0.55 (`0.55 + 0.45*sstep(-0.2,0.9,yn)`)
  - NOT yet re-verified by eye (the s290 pair showed grey spikes).
- Verified by render: f537/f553 track crops clean (out/t53/s291p-track-*.png); uK shader live
  (k=0.05 test collapsed the ridge); page loads clean at 4 samples on f537/546/553/618.

NEXT SESSION, in this order:
1. Full `node tools/film.mjs check` (timeout 400, `> out/check-t53-s292.log 2>&1; tail -1`);
   baseline out/check-t53-base.log = 68/68. Fix anything that fails before judging.
2. Done-when: stills f528 f532 f538 f544 f553 f560 f618 at samples >= 4, each beside the original
   (PIL paste recipe in out/t53/), and the left/right edges of f553 f618 at 4x (crops like
   `r.crop((0,300,180,650))` upscaled LANCZOS). Look at the sheets and name the three biggest
   differences; fix the biggest.
3. Spire: crop a tree top at f553 (e.g. still 0553 crop (0,0,200,200) x4) beside the original -
   the tip must read as a white ball; if still grey lift the floor more (0.65) or paint it like a
   cushion.
4. Shadow wedges at f553/f618 edges 4x: pointier/harder than the original's? Only touch if the
   eyes or a gate say so (the cone numbers are the task's).
5. The bank's lumps now read as faint mottle at f537 - if the done-when sheets want more visible
   lumps, raise the lumps swing (remap range) or re-add a LOW-frequency width wander (e.g.
   .076 + .012*sin(2pi*1.2*s)) and re-render f537 to confirm no teeth; do NOT restore the 5/m
   sine (teeth, decisions s291).
6. If everything passes and the sheets look right: tick T53 [x] and continue.

## What is done (history, newest first)

- s291: T53 partial - banks built and teeth eliminated (isolation renders out/t53/s291*.png),
  LIGHT_END wired, snowTints #cfc3c1, spire floor lifted; no check run.
- s290: T53 partial - new map tree geometry/materials/tint + nosh, shadow stand-ins module wired,
  end row snowy, trail section tables/lateral flip/#cfc3c1/end fade/FURROW_END.
- s289: T52 DONE. s288: T52 partial. s287: T51 DONE. s285: T46 DONE. s284: T45 DONE. s282: T50 DONE. s278: T49 DONE.

## Verification state

- Baseline: out/check-t53-base.log = 68/68 (pre-T53). NO check since the s290/s291 edits - the
  next session MUST run it before judging anything.
- Stills on disk (4 samples, s291): shots/still/0537 0546 0553 0618 (0553/0618 with the final
  banks). Pairs: out/t53/pair-553-s291.png, pair-618-s291.png (BEFORE the teeth fix - do not use
  for judging the track). Track crops: s291p-* are the final state.

## Carry-forward gotchas (still apply)

- **T53/banks: the ridge's W must stay near-constant (lateral wander -> sawtooth teeth); the
  lumps remap 0.5..1 and sin(pi v) profile are load-bearing for a clean ridge; the band at 0.006
  and the aBase/sink keep the ridge off the ground and band planes; shadowSide BackSide or the
  ridge self-shades. The uK trick: position holds the k=1 shape, aOff the variable lateral part,
  aBase added after y *= uK.**
- **T53: the stand-in material writes neither colour nor depth (colorWrite/depthWrite false) and
  carries thingPart; the disc casts with shadowSide DoubleSide, the cone stays default (back
  faces). Map trees wear nosh: 1. The gates keep their own cast until f543 (decision s290). The
  instanceColor tint lives on the snow and fir InstancedMeshes only.**
- **T53/trail: vColor is vec4 (USE_COLOR_ALPHA) in one compiled furrow program - any fragment
  injection that touches vColor must cast vec3(vColor).**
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
  LIT [508,525] - the digits glow in S15 from f508.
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

- out/check-t53-base.log (68/68 baseline). out/t53/ has the pair/edge recipes and the s291
  isolation renders (s291n-smooth.png = clean, s291o-W.png = teeth from W sine - the evidence).
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  504/30, { samples: 1 }); const cv = document.querySelector('canvas'); const gl =
  cv.getContext('webgl2'); const px = (x,y) => { const b = new Uint8Array(4); gl.readPixels(x,
  cv.height-1-y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0],b[1],b[2]]; }; return
  JSON.stringify({ post: px(56,560) }); })()" --t 16.8` (ALWAYS seek first in the same eval;
  readPixels y flipped). The map shadow group is a scene child (makeMapShadows). window.__trail
  = trail handles.
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a
  single tool call; 4x edge crops: crop((0,300,180,650)) style boxes upscaled LANCZOS.
- STILL FILES ARE ZERO-PADDED (shots/still/0553.jpg) while reference/frames are NOT (553.jpg).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 400, write out/check-*.log;
  `still fN --samples N` (many frames in one call); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info(); rider root = scene child NOT in __film.objects;
  head found by userData.face && userData.goggles.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document; s15fx.js, s0102bg.js and
  mapshadow.js import three + map-trees only - no document needed at import time; trail.js imports
  text.js (FONT_SANS) - avoid importing it in node scripts (out/t53/geo-dump.mjs and proj.mjs
  replicate the math instead).
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

- s291: the bank's W five-waves-per-metre lateral wander renders as sawtooth teeth at 4x - closed,
  W stays constant unless a LOW-frequency wander is re-verified with an f537 render. The teeth
  were NOT shadows, NOT the band, NOT the ground lumps, NOT z-fighting with the snow plane (all
  isolated: out/t53/s291d/h/j/k). Do not re-open without a failing gate.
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