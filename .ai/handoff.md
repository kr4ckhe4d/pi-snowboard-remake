# Handoff

## Current state (session 286 end)

**T51 (shot 15: gate, shadow, furrow, heap, powder) is PARTIAL - every system is written and the
page is smoke-clean (eval seeks f498/504/510/516/522, zero console errors), but the colour probes
are half-finished and NO full check has been run since the changes.** What is on disk:

- `src/s15fx.js` (NEW): the furrow band (Catmull-Rom through the task's 11 points, 9-column
  cross-section, vertex tints: dark wall left / groove core / lit warm bank right; base rise
  0.0035*max(0,24-z); feather edges 6 mm under the snow), one lumpy ridge per side (0.030 height
  x 1.5 near / 0.45 far, three sine lumps, width 0.10-0.20, #d8cccc nofill, casts shadows), the
  take-off heap (1.3 x 0.62 round (-0.22,23.52), 0.07 high ripples, grows f502.5-505) with 60
  crumbs, and 46 clumps (thrown f504.5-506.5, 9-15 frames, 0.06-0.30 high, land 0.10-1.05 right
  and stay). All thingPart-tagged, frustumCulled false, pure function of tf via update(tf).
- `src/shots/s15.js`: old groove/crumbs/spray REMOVED; fx.powder = the three throws (1500/1100/
  800); place constant (-0.29,0,23.6) with y 0.054 at f498; scale 1.26 at f498 -> 1 at f501;
  light sunPos [-5.6,3.2,-3.9] sunInt 3.8 sunShadow 0.85 + fill (-4,1,6) 2.6 #ffe2c0; shadeCol
  [0.57,0.61,0.74] + shadeFrame (SH_* tracks at the top of the file); sky cloud4 track.
- `src/effects.js`: powder pool (3400 soft puffs) + the throw loop + draw-range list.
- `src/main.js`: setShade third arg (animated oval); S15 banner branch in the map block
  (T51_CLOTH / T51_POST albedos with userData.t51Base restore, edgeLine hide, digits 1.28 /
  roughness 0.8 / metalness 0, label.unlit #98867c); s15snow created + updated in applyLight.
- `src/scene.js`: setShade(id, col, anim) writes anim into the first free slot.
- `src/models/banner.js`: edge lines tagged userData.edgeLine (studs stay plainHide-only).
- `src/trail.js`: group.visible tf >= 526 (was 507).
- `src/models/capybara.js`: boardTexture underside - white-pink flakes at x +-0.35 and a cream
  line at canvas rows botH-6..botH-2 (GLOBAL, not gated).
- `src/sky.js`: uC4 uniform + the upper-left c4 puff; setShot reads s.cloud4.
- `src/sky-corners.js`: S15 top-right hand-edited (see decisions s286).
- `scripts/solve-snow.mjs`: SNOW_ONLY env filter + writer fallback to the imported SNOW_FIELD.

### Probes so far (eval readPixels at f504, samples 1)

- cloth #1c001a renders (86,0,13) vs target (82,0,15) - DONE, leave it.
- posts: #4a2b27 rendered (130,57,41); #352b4e rendered (112,55,79); now #282b37 set, NOT yet
  probed (target (94,58,58); linear interpolation between the two probes is the estimate).
- sky top-right at y 20: input 0.0365 rendered (34,93,138); 0.13 rendered (123,137,152); now
  [0.069,0.127,0.175] set, NOT yet probed (target (65,120,151)).

### NEXT SESSION - exact order

1. Probe post + sky TR at f504 (recipe below); tune T51_POST and the two S15 SKY_CORNERS TR
   entries to land (94,58,58) and (65,120,151). One probe round each is enough.
2. Look at the eight done-when frames LARGE beside the original (stills on disk from s286 are
   PRE-tune for post/sky but the geometry is current): `node tools/film.mjs still f498 f501 f503
   f504 f507 f510 f513 f516 --samples 8` + PIL pairs (out/t51-sheet0/1.jpg pattern). Check: the
   blue shadow oval lies to the lower right at f503-510; the furrow + ridge + heap read at
   f516/f522 (render f522 too - the furrow gate's sample); powder puffs at f504-507 are faint
   (not cotton balls); the cream line on the board underside is on the edge the original shows
   (flip the rows to botH*0..4 if it reads on the wrong edge); the upper-left cloud from f501.
3. Full `node tools/film.mjs check > out/check-t51-s286.log` (baseline out/check-t51-s286-base.log
   = 68/68). Watch: track (f504 (560,712)/(660,708) now carried by the new furrow), furrow (f522
   (310,860)), spray (f512/514 powder), colour/backdrop (new sun), alike/portrait (cloth digits),
   stay (s15fx meshes are thingPart but <0.8 m high), size/place (1.26 at f498).
4. `SNOW_ONLY=S15 node scripts/solve-snow.mjs` (~10-20 s a shot), then check again.
5. Tick T51, rewrite handoff, commit.

## What is done (history, newest first)

- s286: T51 partial - all systems written (above), smoke clean, cloth probed, post/sky set.
- s285: T46 DONE - stocking lofted per table, cables as ropes, fleece cuff, lit name linear>1.
- s284: T45 DONE - head rebuilt; s282: T50 DONE; s278: T49 DONE.

## Verification state

- Baseline: out/check-t51-s286-base.log = 68/68 (s286 session start, post-T46).
- Stills on disk: shots/still/0498 0501 0503 0504 0507 0510 0513 0516 (s286, samples 8, PRE the
  post/sky tune). out/t51-sheet0/1.jpg = the pairs looked at. Older stills PRE-T45/T46.

## Carry-forward gotchas (still apply)

- **T51 (this task): the furrow band's feather edges sit UNDER y 0 - keep them there or the band
  floats; the ridge heights are 0.030 x lerp(1.5,0.45,along); the heap/clumps/crumbs are pure
  functions of tf (clumpState). The S15 banner albedos live in main.js (T51_CLOTH/T51_POST) with
  the base saved in userData.t51Base - the per-frame branch must keep restoring them for every
  other shot. edgeLine (lines) is hidden in S15 but plainHide (studs) stays. trail visible from
  526. The board underside texture is GLOBAL. sky-corners S15 TR is hand-edited (decisions s286).**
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
  `far`. Lit windows per thing in the old handoff - pick UNLIT frames for probes.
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

- Now takes SNOW_ONLY=S15 (etc.) - re-solves only the listed shots, keeps the others' entries.
- The field is AT its solution for S12 (s268); do not run it for S12's colour. scripts/solve-head.
  mjs deliberately NOT re-run for T49/T45/T51. T51 ends with SNOW_ONLY=S15.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t51-s286-base.log (68/68 baseline); out/t51-sheet0/1.jpg (done-when pairs, s286).
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  504/30, { samples: 1 }); const cv = document.querySelector('canvas'); const gl =
  cv.getContext('webgl2'); const px = (x,y) => { const b = new Uint8Array(4); gl.readPixels(x,
  cv.height-1-y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0],b[1],b[2]]; }; return
  JSON.stringify({ cloth: px(300,420), post: px(56,560) }); })()" --t 16.8` (ALWAYS seek first in
  the same eval; readPixels y flipped).
- Post pixels at f504: left post x 52-68, right x 610-626 at y 560; cloth y 343-493 x 18-661.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 300-400, write out/check-*.log;
  `still fN --samples N` (many frames in one call); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info(); rider root = scene child NOT in __film.objects;
  head found by userData.face && userData.goggles.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document (stocking pure helpers import
  fine); s15fx.js imports three only - no document - but main.js builds it in-page anyway.
- Side-by-side composites: PIL paste original (0,0) + still (w,0); five half-size pairs in ONE
  png reads in a single tool call.
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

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