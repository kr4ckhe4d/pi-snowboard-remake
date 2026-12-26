# Handoff

## Current state (session 289 end)

**T52 (the opening: S01/S02 get the original's trees, hills, red balls, sky and blue shade) is
DONE.** All code was on disk since s288 (commit 0fb1456); this session ran the solvers and the
done-when frames:

- Sky solver, per shot (a full run would rewrite every block from the raw targets; ONLY + the
  merge keeps the rest): `ONLY=S01 ROUNDS=1` smoke, `ONLY=S01 ROUNDS=4` (corner Lab 10.26 -> 1.86),
  `ONLY=S02 ROUNDS=4` (13.59 -> 1.46). `git diff` verified: only the S01/S02 blocks of
  `src/sky-corners.js` changed (S01 now keys 0/9/21/31, S02 keys 32/49). ML/MR corners sit under
  OUR trees by construction and stay unfitted -> median ratio 1.0 in an ONLY run (raw target
  linear below y 512); accepted, the backdrop gate passes.
- Snow solver: `SNOW_ONLY=S01,S02 node scripts/solve-snow.mjs` (12 s; only those two entries of
  `src/snow-field.js` changed; S01 mean Lab 3.72, S02 4.19).
- `node tools/film.mjs check > out/check-t52-s2.log`: **68/68, exit 0**. Backdrop misses 32 -> 27
  (all S01/S02 sky misses gone), colour mean 6.3, S01 7.7 / S02 7.9 (was 8.3 / 9.3). `black`
  S02 32/39/49 at 6-10% vs 1-2% (PASS, unchanged), `streaks` S02 0.94 (was 0.95, PASS), `touch`
  gained f31 in the missing-line list (PASS either way).
- Done-when: f0 f9 f21 f31 f32 f39 f49 rendered `still --samples 24`, PIL side-by-sides with
  reference/frames in `out/t52/s2/pair-*.png`, all seven looked at LARGE. Structure matches the
  task tables (three trees + two domes + balls + shade band in S01; sun glow + snowy trees +
  balls + shadow wedge in S02). Residuals accepted (decisions s289): S01 trees render paler/
  grayer than the original's deep green spruce - the task's exact numbers (#58665d needles,
  #767a8e snow) are grayer than the original's render; S01 snow far at 9/21 and S02 snow far at
  49 single cells (the shade line is the task's horizontal z table); S02 rider jacket darkness /
  pose = T09/T10 domain (place 0.7%).

**NEXT SESSION: T53** (the closing map's trees, shadows and track, S16/S17) - the first `[ ]`
task. Read its task text in `.ai/tasks.md` and look at f532 f544 f553 f618 large first, as it
says. T54 (ten presents from above) and T55 (the end: lens blur, greeting) follow in file order.

## What is done (history, newest first)

- s289: T52 DONE - solvers run (sky per shot, snow S01/S02), check 68/68 (backdrop 32->27,
  colour S01 7.7 S02 7.9), seven done-when frames looked at large beside the original.
- s288: T52 partial - s0102bg.js written and debugged (the visible-group bug, the ball material),
  scene/main/shots/sky/shades edits, solve-sky targets + merge, check 68/68.
- s287: T51 DONE. s285: T46 DONE. s284: T45 DONE. s282: T50 DONE. s278: T49 DONE.

## Verification state

- Baseline: out/check-t52-s2.log = 68/68 (post-solver, post-T52). Previous: out/check-t52-s1.log.
- Stills on disk: shots/still/0000 0009 0021 0031 0032 0039 0049 (post-solver, 24 samples);
  out/t52/s2/pair-*.png the seven side-by-sides; out/t52/ holds the older crops.

## Carry-forward gotchas (still apply)

- **T52: s0102bg groups must hide the OTHER shot's group every applyShot (done in
  updateS0102). The shade line's side -1 = FAR shaded (task's words); the foreground blue band
  is the snow field's job (solver done). Tree sy from top y and sx from width are separate
  (non-uniform). The balls' own emissive material is load-bearing (dark wine smears). The
  hill vertex colours are rewritten every frame in view space - keep them out of MAT_CACHE.**
- **T52/solvers: solve-sky MUST run per shot (ONLY=Sxx) - a full run rewrites every shot's block
  from the raw targets; writeData's merge keeps blocks of shots NOT in SHOTS. ML/MR corners of
  S01/S02 are tree-covered -> unfitted -> ratio 1.0; do not "fix" that by masking trees.**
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
  The T52 backdrop passes it by construction (fixed picture place = turn about the camera).
  T53's shadow stand-ins must carry thingPart too (the task says so).**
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

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287)
  and now S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks
  (s288). Corners measured at (3,3) (716,3) (3,512) (716,512) with a 6 px-eroded free-sky mask;
  a corner under OUR trees/hills is skipped and takes the median ratio (1.0 in an ONLY run).
  S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t52-s2.log (68/68 baseline now); out/check-t52-s1.log (pre-solver); out/check-t51-s287-snow.log (older).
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

- s289: T52 residuals ACCEPTED, do not re-open without a failing gate: S01 tree pillow/needle
  paleness (task's exact numbers), S01 snow far 9/21 + S02 snow far 49 cells, S02 black/streaks,
  ML/MR sky corners unfitted.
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