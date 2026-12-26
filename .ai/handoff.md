# Handoff

## Current state (session 287 end)

**T51 (shot 15: gate, shadow, furrow, heap, powder) is DONE and ticked.** check 68/68 twice:
out/check-t51-s287.log (before the snow solver) and out/check-t51-s287-snow.log (after, the
baseline for the next session). What s286+s287 put on disk:

- `src/s15fx.js`: the furrow band (Catmull-Rom through the task's 11 points, 9-column cross-section
  PROF/COL tints: dark wall left / groove core / lit warm bank right; base rise 0.0035*max(0,24-z);
  feather edges 6 mm under the snow), one lumpy ridge per side starting at 0.9*half-width and
  growing OUTWARD (`d = d0 + v*w*side`, lump floor 0.55, amplitudes 0.15/0.09/0.06 - one soft line,
  no beads), the take-off heap (rim fades from r 0.80 and sinks 0.014 under the snow, ripples
  0.22/0.13) with 60 crumbs, and 46 clumps (thrown f504.5-506.5, land right and stay). ALL THREE
  LOFTS USE THE FLIPPED WINDING `idx.push(a, b, c, b, e, c)` - the original (a,c,b) gave DOWNWARD
  normals and the whole furrow was backface-culled from above. Dark wall COL 0.40/0.34/0.36 (the
  furrow gate's across() at f522 (310,860) reads ~52 light-to-dark vs the original's ~85).
- `src/shots/s15.js`: gate stand-still (-0.29,0,23.6), 1.26/0.054 at f498 -> 1/0 at f501, sun
  [-5.6,3.2,-3.9] 3.8 shadow 0.85 + fill (-4,1,6) 2.6 #ffe2c0, shadeCol [0.57,0.61,0.74] +
  shadeFrame oval, cloud4 track.
- `src/main.js`: T51_CLOTH #1c001a / T51_POST #262d3a albedos with userData.t51Base restore,
  edgeLine hidden in S15 (studs stay), digits 1.28 / roughness 0.8 / metalness 0, label.unlit
  #98867c; powder pool + throws in effects.js; s15snow built and updated in applyLight.
- `src/sky-corners.js`: S15 top-right [0.047,0.112,0.167] at both keys (renders (64,121,150) at
  (660,20) vs the original's (64,120,149)); `src/sky.js` uC4 uniform; `src/trail.js` visible
  f526+; `src/models/capybara.js` board underside decor (global).

### Probe results (eval readPixels at f504, samples 1) - all closed

- cloth (86,0,13) vs target (82,0,15) DONE; posts (98,51,52)/(102,58,58) vs (94,58,58) - the
  left/right split is the two posts' different light, accepted; sky TR (64,121,150) vs (64,120,149)
  DONE; unlit digits at f501 (175,141,115) vs (173,140,98) - R/G on target, B +17, accepted.

### NEXT SESSION

1. Pick the task by the file-order rule: T52 (first `[ ]`, deps `[x]`). Read its text in
   .ai/tasks.md, look at f0 f9 f21 f31 f32 f39 f49 large beside the original first.
2. Baseline to beat: out/check-t51-s287-snow.log = 68/68 (S15 colour 6.5). Run `node tools/film.mjs
   check > out/check-<tag>.log 2>&1; tail -1` in the foreground, timeout 400.
3. Watch the `track` gate: it ends at 7-8 of 22 misses (cap 8) - the s15fx furrow band covers some
   track samples. Any change near S15/S16 snow must re-run check and watch that line.

## What is done (history, newest first)

- s287: T51 DONE - winding bug found and fixed (the s286 furrow never drew), ridges/heap/tints
  reworked, posts + sky TR probed onto target, solver run, check 68/68 twice, eight done-when
  frames + f522 looked at large beside the original.
- s286: T51 partial - all systems written, smoke clean, cloth probed.
- s285: T46 DONE - stocking lofted per table, cables as ropes, fleece cuff, lit name linear>1.
- s284: T45 DONE - head rebuilt; s282: T50 DONE; s278: T49 DONE.

## Verification state

- Baseline: out/check-t51-s287-snow.log = 68/68 (post-solver). Pre-solver: out/check-t51-s287.log.
  s286 baseline: out/check-t51-s286-base.log.
- Stills on disk (final geometry): shots/still/0498 0501 0503 0504 0507 0510 0513 0516 0522.
  Sheets looked at: out/t51-s287-sheet0/1.jpg, -snow516d/522d.jpg, -powder.jpg, -final-a.jpg,
  -top498.jpg.

## Carry-forward gotchas (still apply)

- **T51: the s15fx lofts' winding is (a,b,c)(b,e,c) - computeVertexNormals on any new loft must
  come out +Y or it is invisible from above (probe: toggle visible and diff readPixels; a colour
  scan false-positives on the crimson cloth). The furrow band's feather edges sit UNDER y 0 - keep
  them there or the band floats; the heap's rim sinks under the snow. The S15 banner albedos live
  in main.js (T51_CLOTH/T51_POST) with the base saved in userData.t51Base - the per-frame branch
  must keep restoring them for every other shot. edgeLine hidden in S15, plainHide (studs) stays.
  trail visible from 526. The board underside texture is GLOBAL. sky-corners S15 TR is hand-edited.**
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
  shot while in frame is a miss (cap 2); skips F.objects + thingPart. S16@537 the accepted miss.**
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
  (geometry edits need reload); map look only for map trees.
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

## The solver - scripts/solve-snow.mjs

- Takes SNOW_ONLY=S15 (etc.) - re-solves only the listed shots, keeps the others' entries.
- The field is AT its solution for S12 (s268) and S15 (s287); do not re-run for their colour.
  scripts/solve-head.mjs deliberately NOT re-run for T49/T45/T51.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t51-s287-snow.log (68/68 baseline); out/check-t51-s287.log; out/check-t51-s286-base.log.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  504/30, { samples: 1 }); const cv = document.querySelector('canvas'); const gl =
  cv.getContext('webgl2'); const px = (x,y) => { const b = new Uint8Array(4); gl.readPixels(x,
  cv.height-1-y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0],b[1],b[2]]; }; return
  JSON.stringify({ post: px(56,560) }); })()" --t 16.8` (ALWAYS seek first in the same eval;
  readPixels y flipped). Scene root: walk up from F.objects.head until parent is null (the camera
  has NO parent). Post pixels at f504: left post x 52-68, right x 610-626 at y 560.
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs at 337x600 in one png
  read in a single tool call; snow-region crops (0,300,720,1280) at full size for furrow reads.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 400, write out/check-*.log;
  `still fN --samples N` (many frames in one call); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info(); rider root = scene child NOT in __film.objects;
  head found by userData.face && userData.goggles.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document (stocking pure helpers import
  fine); s15fx.js imports three only - no document - but main.js builds it in-page anyway.
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

- s287: the s286 furrow was invisible because of the loft winding (closed - fixed); the dark wall
  cannot show from the left camera at f516 with ridges on both sides (closed, stylization);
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