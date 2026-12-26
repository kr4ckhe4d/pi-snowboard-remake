# Handoff

## Current state (session 288 end)

**T52 (the opening: S01/S02 get the original's trees, hills, red balls, sky and blue shade) is
PARTIAL - all the code is on disk and `check` is 68/68 (out/check-t52-s1.log), but the two
solvers and the done-when frames are NOT run yet.** What is on disk (commit 0fb1456):

- `src/s0102bg.js` (NEW, the task's "new file, called for these two shots only"): per-frame
  placement of everything from the task's picture tables (720x1280 px, straight lines between
  the frames): trees hung at a FIXED distance from the camera (S01 29/27/31 m, S02 38/41/40/44)
  in the direction of the foot's picture x, upright on y 0, sy solved closed-form from the given
  top y (`heightFor`), sx from the given skirt width (model 0.96 wide); the model's spruce via
  treeGeometry with bauble+light meshes hidden, no cast shadows, plus the snow cap lathe (the
  task's radius table) and the table's red balls (sphere + gold cap cylinder) one metre in front
  of their tree; hills as ellipsoids (middle on y 0, rz = 0.6 rx) with vertex colours REWRITTEN
  every frame in view space (n = the unit-ball vertex, L per the task, k smoothstep, linear
  colour lerp, MeshBasicMaterial fog:false). S01 shade: line mask via the new scene handle,
  his broad shadow oval laid on TWICE + one oval under each tree (1.25/0.95 half skirts, middle
  a quarter half skirt toward the camera, strength .85) through `setShadeOvals`. S02: no shade of
  its own (SHADE_BLOBS S02 leg shadows stay).
- `src/scene.js`: uniform uShadeLine vec4 (z, half softness, strength, side; side -1 shades
  everything farther than the line) in the ground shader's shade block, before the oval melt;
  `setShadeOvals(list)` / `setShadeLine(z,soft,strength,side)` exported from buildScene.
- `src/main.js`: `updateS0102(mod.id, camera, tf0, scene, {setShadeOvals,setShadeLine})` right
  after `decorGroup(mod)` in applyShot (it hides the OTHER shot's group - that bug cost a
  session: a group left visible painted a white dome over S02); digit scale now
  `tk(s15 ? 1.28 : mod.digitScale, 1)`.
- `src/shots/s01.js`: decor [] (old trees/hills gone), `shadeCol: [0.155,0.3,0.46]`,
  `digitScale: 1.18`. `src/shots/s02.js`: decor [], `lens: 0.03`, sunCol #ffb487.
- `src/sky.js`: sun term now 2.5 pow1500 + 0.40 pow420 + 0.05 pow90 (only S02 has sunAmt > 0).
- `src/shades.js`: the S01 fitted blob is OUT (the task's (a)+(b)+(c) replace it).
- `scripts/solve-sky.mjs`: TARGETS S01 = the task's four frames (0/9/21/31), S02 = two (32/49);
  writeData now MERGES: a run over some shots keeps every other shot's block from disk.
  **THESE EDITS ARE UNTESTED - run `ONLY=S01 ROUNDS=1 node scripts/solve-sky.mjs` first.**

### Check state

- out/check-t52-s1.log = 68/68 with the new backdrop, BEFORE the solvers. S01 colour 8.3,
  S02 9.3 (mean, cap 10). Backdrop misses to fix via the solvers: S01 snow far at 9/21 (left
  mid snow too dark), S01 sky high at 21/31 and sky low at 21 (too pale), S02 sky high at 32/39
  (too blue), S02 snow far at 49 x152 y964 (#545d91 vs #7b7ea5 - leg-shadow region).
  `black`: S02 32/39/49 at 6-10% near-black vs the original's 1-2% (cap 4 frames, PASS but
  watch). `streaks`: S02 0.95 vs cap 1.25 (the stretched trees read spiky).

### NEXT SESSION, in this order

1. `ONLY=S01 ROUNDS=1 node scripts/solve-sky.mjs` (smoke, ~2 min) then `ONLY=S01 ROUNDS=4`,
   then `ONLY=S02 ROUNDS=4`; verify src/sky-corners.js kept the other shots' blocks (git diff).
2. `SNOW_ONLY=S01,S02 node scripts/solve-snow.mjs` (10 s a shot; only these two entries change).
3. `node tools/film.mjs check > out/check-t52-s2.log 2>&1; tail -1` (timeout 400) - must stay
   68/68; the backdrop misses above should shrink.
4. Done-when: f0 f9 f21 f31 f32 f39 f49 `still --samples 24`, looked at LARGE beside
   reference/frames (PIL side-by-side, read the png). Then tick T52, handoff, commit.
5. If S02 `black` or `streaks` worsen after the solvers, look at the S02 trees' snow look
   (currently the shared `snowy`; the task says `snowy` in S02) before anything else.

## What is done (history, newest first)

- s288: T52 partial - s0102bg.js written and debugged (the visible-group bug, the ball material),
  scene/main/shots/sky/shades edits, solve-sky targets + merge, check 68/68.
- s287: T51 DONE - s15fx loft winding fixed, ridges/heap/tints, posts + sky TR probed, solver,
  check 68/68 twice. s285: T46 DONE. s284: T45 DONE. s282: T50 DONE. s278: T49 DONE.

## Verification state

- Baseline: out/check-t52-s1.log = 68/68 (post-rebuild, pre-solver). Previous: out/check-t51-s287-snow.log.
- Stills on disk: shots/still/0000 0032 0049 (post-fix); out/t52/ holds the seven original frames
  and crops (crop32.png etc.).

## Carry-forward gotchas (still apply)

- **T52: s0102bg groups must hide the OTHER shot's group every applyShot (done in
  updateS0102). The shade line's side -1 = FAR shaded (task's words); the foreground blue band
  is the snow field's job (solver last). Tree sy from top y and sx from width are separate
  (non-uniform). The balls' own emissive material is load-bearing (dark wine smears). The
  hill vertex colours are rewritten every frame in view space - keep them out of MAT_CACHE.**
- **T51: the s15fx lofts' winding is (a,b,c)(b,e,c) - computeVertexNormals on any new loft must
  come out +Y or it is invisible from above. The furrow band's feather edges sit UNDER y 0; the
  heap's rim sinks under the snow. The S15 banner albedos live in main.js (T51_CLOTH/T51_POST)
  with the base saved in userData.t51Base - the per-frame branch must keep restoring them for
  every other shot. edgeLine hidden in S15, plainHide (studs) stays. trail visible from 526.
  The board underside texture is GLOBAL. sky-corners S15 TR is hand-edited.**
- **T46: the stocking's boot is the chord-ellipse loft (bootRings/ringPoint/ringNormal exported
  from stocking.js); the tag rides on `inner` (x+0.057); withLabel's 4th arg is the lit colour
  (stocking linear >1). Cables ride 0.004 proud. Wool #2e001a fill #66002e, cuff #c6b6bc fill
  0.012 load-bearing for labels/things.**
- **T45: HEAD_LIFT measured at init (0.0045) - never hardcode; keep head.userData.face/goggles/
  spark/eyeDash/eyeArch; visor mat = goggleMat, rim = goggleRimMat (goggles gate).**
- **T50: boot outline table in bgOuter units; BOOT_TOP 0.125; "linear colour X" = setRGB linear;
  trouser clip plane world-space every frame after the ground trick; boot type/knee pads/leg
  thickness switch by frame; THE NECK TUBE'S MIDDLE CONTROL POINTS ARE LOAD-BEARING.**
- **T49: props NOT in window.__film.objects; scenProps Map at init; every prop group thingPart;
  the scenery block hides ALL props at the start of every frame (keep); BASE_SCALE {snowman 1.3};
  S15's seven props carry hold: 525.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-
  shot while in frame is a miss (cap 2); skips F.objects + thingPart. S16@537 the accepted miss.
  The T52 backdrop passes it by construction (fixed picture place = turn about the camera).**
- **Board/deck/pose math closed: board Euler YXZ; boot toes along board LOCAL Z; HIPS 0.072;
  board 0.27 x 0.030, 72 tanh rings. T50/T45/T46 changed clothes/head/stocking ONLY.**
- **S12 forest wall CLOSED by decision (s269); s262 shade calibration (edge -1.6, multiplier
  (0.32 0.42 0.58)) load-bearing.**
- **T42 band: tail collapse targets the HIGHEST visible row; groove darkening fades with camera
  distance; crumb fa/fc relative to centreline; band mesh found by material.polygonOffset &&
  side===2; eval seek = window.__film.seek; FPS 30; TRACK_END = table - 0.05.**
- **T41: shade edge = table edge - 1.6; ray-missing clamp 160 m; do not "fix" the homography or
  Matrix3 row-major set(); FULL_TREES = the four keys; hill trees cast no shadow; u < -500 or
  u > 1220 culled.**
- **T47: lips ring shared; lp.scale = thing scale * min(1,10/d); vertex colour inner 0.12 -> 1
  outer; HOUSE override (cx 0, cz 0.005, rx 0.28, rz 0.24) s265; lips follow every visible named
  thing.**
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
  LIT [508,525] (keys.json) - the digits glow in S15 from f508.
- Tree model: spruce firTip/quarter/notch pin the CLOSE model; GEO_CACHE keyed variant|lightsOut
  (geometry edits need reload); map look only for map trees. applyTreeShot scales the SHARED
  snowy/dark/glow/lit fir colours per shot - the T52 S01 copies are outside it (by design).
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
  keeps albedo; fillCol overrides hue at fillT luminance; shadeFill runs at init AFTER
  makeCapybara; fillMat early-returns if emissive > 1e-4; mapped material's emissiveMap multiplies
  the fill per texel.
- T43 stay drift 1 miss accepted; spray gate S01 f24/28/30 + S10 f345 levers CLOSED.

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268) and S15
  (s287) - do not re-run for their colour. T52 must run it for S01,S02 (task: last).
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks
  (s288). Corners measured at (3,3) (716,3) (3,512) (716,512) with a 6 px-eroded free-sky mask;
  a corner under OUR trees/hills is skipped and takes the median ratio.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t52-s1.log (68/68 baseline now); out/check-t51-s287-snow.log (old baseline).
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  504/30, { samples: 1 }); const cv = document.querySelector('canvas'); const gl =
  cv.getContext('webgl2'); const px = (x,y) => { const b = new Uint8Array(4); gl.readPixels(x,
  cv.height-1-y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0],b[1],b[2]]; }; return
  JSON.stringify({ post: px(56,560) }); })()" --t 16.8` (ALWAYS seek first in the same eval;
  readPixels y flipped). Scene root: walk up from F.objects.head until parent is null (the
  camera has NO parent). The s0102 groups are scene children named s0102-S01 / s0102-S02 with
  11 children each (4/4 trees, 6/5 balls, 2 hills for S01/S02).
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a
  single tool call; snow-region crops (0,300,720,1280) at full size for furrow reads.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 400, write out/check-*.log;
  `still fN --samples N` (many frames in one call); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info(); rider root = scene child NOT in __film.objects;
  head found by userData.face && userData.goggles.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document (stocking pure helpers import
  fine); s15fx.js and s0102bg.js import three + tree/shadefill only - no document needed at
  import time; main.js builds them in-page.
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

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
- T34: no more solver rounds for S08/S01 per-shot colour. (S01's SKY is re-solved by T52's own
  table - that is this task's contract, not a retry of T34.)
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside frame: ACCEPTED. T40 ~4 px cloth-y residual + f165 sliver ACCEPTED.
- s276: the task's literal side-burst sizes render as cotton balls; tuned-down values pass.
- s277/s278: S01 spray white NOT the mist and NOT the rider; hide-via-visible probes give FALSE
  readings - capture references first, re-seek before the frame under test.
- s281: jacket slimming regression fixed via the neck tube as collar; do not widen jacket prof.
- s282: tall boot cone read accepted; do not redesign the tall boot.