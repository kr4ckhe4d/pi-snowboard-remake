# Handoff

## Current state (session 290 end)

**T53 (the closing map from above: S16/S17 trees, shadows, track) is PARTIAL - half the work is on
disk and the page loads clean (smoke `still f553 --samples 2`, no console errors), but the done-when
is NOT met and no full check has run since the edits.**

DONE this session (commit follows):
- `src/models/tree.js`: `mapTreeGeometry` REWRITTEN to the task's table - six tiers
  (.15 .50 11 | .40 .475 11 | .64 .42 9 | .87 .35 8 | 1.08 .275 7 | 1.27 .195 5), tier edge
  r*(.94+.04 sin2a'+.03 sin3a') with a per-tier phase, loose squashed-sphere snow cushions at uneven
  steps (.72-1.28 of even), half lengths A=pi r/n*(.98-1.36), B=A*(.92-1.22), half height .60 A,
  middle .62 B inside the edge, +- .035 y, tilted out .36, 7% uneven surface (3 seeded sine modes),
  painted shade ((.10+.90u)(.22+.78i))^1.55 * (.90-1) with u=sstep(-.12,.83,y), o the outward
  coordinate of the UNIT direction; a smaller inner ring (2A inside, .08 higher, random angles,
  half lengths x(.7-1), shade x.60); single-triangle needles (half width .008) under every tier
  (2000 lowest, 1500*r/.5 others, root .84-1.0 of edge and .045 below, +- .8 rad, +14..-34 deg,
  lengths .07-.15 / .05-.12, vertex colour (.40,.43,.38) root -> (1.1,1.12,.95)*(.7-1.35) tip);
  spire lathe 1.36-1.78 radius (.125+.012 sin9u)(1-u)^.60; closed inner body = cone(.42,1.5)@.05 +
  cone(.24,.7)@.95 (#262b26) + hidden wood stub; b trees: six balls r .057 at .98 edge, .045 above
  tier height, 2.4 rad apart, + the old eight-lamp chain (radiusAtY now from the new tiers).
  Counts: fir 21435 verts (7145 tris), snow 38400 (12800 tris) per tree. Map LOOK materials:
  fir #474b3f fillT .014 fillCol #8a9078 DoubleSide, snow #d8d1cb fillT .016 fillCol #8c93ac,
  firIn #262b26, bauble #4c0820 rough .4.
- `src/shots/map-trees.js`: map tree decor entries carry `nosh: 1` (trees cast none); the S16 end
  row is now look `snowy` with s = w/.96, sy = h/(2*s) and nosh: 1; NEW export `mapShadowFeet()` -
  one {x,z,W} per LIST entry plus the three outside cones (-70,1035,140) (-75,900,130) (30,-70,120)
  unprojected with the resting camera.
- `src/mapshadow.js` NEW: the invisible stand-ins. Material MeshBasicMaterial colorWrite:false
  depthWrite:false (disc clone gets shadowSide DoubleSide; cone default = back faces only);
  every mesh castShadow, userData.thingPart, frustumCulled false. Tree cones radius .55 W height
  2.3 W upright at the foot + flat disc radius .55 W at y .15. Ten things as upright solids at the
  task's metres (gift box .56x.60x.50 turned -.5; snowman cone .26->.10 h.87; bauble ball .31;
  stocking box .34x.84x.22; bell cone .35->.12 h.87; wreath torus .36/.13 middle .49; hat cone
  .36->.16 h.85; house box .92x.62x.80 turned .6 + four-sided roof r.68 h.53), each in a sub-group
  at its foot so the flight factor scales from the ground. Gates (posts r .024 .80 high at x -.747/
  .226 z 24.03 and .92 high at x -.959/.294 z 10.10; cloth strips .036 high at y .54/.60/.66/.72/
  .78 between the 2027 posts and one at y .80 between the 2026 posts) in sub-groups, visible from
  f543. `update(id, tf0)`: group visible only S16/S17; thing scale min(1, .58+.024*(f-526)) in S16.
- `src/main.js`: imports and adds mapShadows; MAP_CAST_NAMES base cast saved at init; applyShot
  switches the ten things' castShadow off on S16/S17 (banners off only from f543 - decision in
  .ai/decisions.md) and calls mapShadows.update; decorGroup sets instanceColor per tree on the
  snow and fir parts of the map look (left of middle x<0: snow x(.78 .755 .74) needles x(.80 .82
  .84); right: snow x(1 .97 .93) needles x(1 1 .95)).
- `src/trail.js`: SECT replaced by SECT_STRAIGHT (20 pts) / SECT_WIND (9 pts) from the task, strip
  built with SECT_P = -1.9..1.9 step .1 (39 columns), sections mixed with the old sb blend, the
  `along` effect REMOVED; lateral direction flipped so .6x+.8z is the plus side; furrow material
  colour #cfc3c1; shader gains a .16 m near-end fade (mix the factors back to 1 - note vColor is
  vec4 in one of the compiled programs, cast with vec3(vColor)); FURROW_END = 507 28.4 | 537 28.4 |
  541 25.3 | 544 24.2 | 547 24.05 | 550 23.98 | 674 23.95; LIGHT_END = 23.72 constant ADDED but
  NOT WIYET into update().

NEXT SESSION, in this order (the task text in .ai/tasks.md is the contract; re-read it):
1. **BANKS** (trail.js): replace buildRim's rim+crumbs (DELETE both - "off from f526 on" and the
   trail group is only visible from f526 anyway) with one low lumpy ridge mesh per side of the
   furrow: point every .02 m along, 16 across per side, #e2d8d6, no shade fill (userData.nofill),
   castShadow + receiveShadow, userData.thingPart. Across v 0..1: distance from furrow middle =
   .90*HW + v*1.9*W(s), W wandering .046-.106 about five waves a metre; height = .036 *
   sin(pi v^.62)^1.3 * lumps, lumps = .30 + .75 n(9) + .55 (n(26)-.4) + .30 (n(62)-.5) never under
   .05, n(k) soft value noise with k steps a metre; weight fades 1->0 over the 3 m behind the
   straight piece (none on the windings - collapse the lateral offset with the weight so the
   winding rows are degenerate); from f543 the same ridge at .42 of width and height - do it with
   a uK uniform in onBeforeCompile (attributes aOff = lateral*(v*1.9*W*weight), position holds the
   k=1 shape, transformed += aOff*(uK-1), transformed.y *= uK) so no geometry is rebuilt per frame.
   Remove the rim/crumbs lines from makeTrail/update.
2. Wire LIGHT_END: in trail update() the three ribbons and the sparks take uEndZ = tf >= 550 ?
   LIGHT_END : furrowEnd(tf) (the furrow band keeps furrowEnd).
3. s16.js snowTint ramp end and s17.js snowTint -> "#cfc3c1" (decision s290; keeps the 554/555
   seam smooth).
4. The spire reads GREY in the first pair (out/t53/pair-553-mid.png right side): the tip lathe's
   shade starts at 0.35 - lift it (e.g. 0.55 + 0.45*sstep) or paint it like a cushion so the top
   reads as a white ball like the original's.
5. Look at the shadow wedges again at f553/f618 edges 4x: they are pointier/harder than the
   original's; only touch them if a gate or the eyes say so (the cone numbers are the task's).
6. Full `node tools/film.mjs check` (timeout 400, out/check-t53-s291.log) - baseline was 68/68
   (out/check-t53-base.log); then the done-when: f528 f532 f538 f544 f553 f560 f618 large beside
   the original and the left/right edges of f553 f618 at 4x (crops recipe in out/t53/).

## What is done (history, newest first)

- s290: T53 partial - new map tree geometry/materials/tint, shadow stand-ins wired, end row snowy,
  trail sections/lateral/furrow colour/fade/end table; smoke clean; no check run yet.
- s289: T52 DONE. s288: T52 partial. s287: T51 DONE. s285: T46 DONE. s284: T45 DONE. s282: T50 DONE. s278: T49 DONE.

## Verification state

- Baseline: out/check-t53-base.log = 68/68 (pre-T53 edits). NO check run since the T53 edits -
  the first session must run it before judging anything.
- Stills on disk: shots/still/0532 0544 0553 0618 (12 samples, PRE-tree-rewrite for 532/544/618?
  no - all four were rendered before the edits; 0553 was re-rendered at 2 samples AFTER them);
  out/t53/pair-553.png (pre-rewrite), out/t53/pair-553-mid.png (post-rewrite, 2 samples),
  out/t53/ref-*.png the original crops.

## Carry-forward gotchas (still apply)

- **T53: the stand-in material writes neither colour nor depth (colorWrite/depthWrite false) and
  carries thingPart; the disc casts with shadowSide DoubleSide, the cone stays default (back
  faces) or it shades the tree inside it. Map trees wear nosh: 1 so the instanced draw casts none.
  The gates keep their own cast until f543 (decision s290). The instanceColor tint lives on the
  snow and fir InstancedMeshes only - keep it out of MAT_CACHE (per look) and out of userData
  (per tree).**
- **T53/trail: vColor is vec4 (USE_COLOR_ALPHA) in one compiled furrow program - any fragment
  injection that touches vColor must cast vec3(vColor). The banks' uK trick: position holds the
  k=1 shape; aOff holds the variable lateral part; y scales with uK.**
- **T52: s0102bg groups must hide the OTHER shot's group every applyShot. The shade line's side
  -1 = FAR shaded. Tree sy from top y and sx from width are separate. The balls' emissive material
  is load-bearing. Hill vertex colours rewritten every frame in view space - out of MAT_CACHE.**
- **T52/solvers: solve-sky MUST run per shot (ONLY=Sxx); writeData's merge keeps blocks of shots
  NOT in SHOTS. ML/MR corners of S01/S02 are tree-covered -> unfitted -> ratio 1.0; do not "fix".**
- **T51: s15fx lofts' winding (a,b,c)(b,e,c); furrow band feather edges under y 0; heap rim sunk;
  S15 banner albedos in main.js (T51_CLOTH/T51_POST) with userData.t51Base restore branch;
  edgeLine hidden in S15; trail visible from 526; board underside texture GLOBAL; sky-corners
  S15 TR hand-edited.**
- **T46: stocking boot = chord-ellipse loft (bootRings/ringPoint/ringNormal); tag on `inner`
  (x+0.057); withLabel 4th arg = lit colour. Cables 0.004 proud. Wool #2e001a fill #66002e, cuff
  #c6b6bc fill 0.012.**
- **T45: HEAD_LIFT measured at init; keep head.userData.face/goggles/spark/eyeDash/eyeArch; visor
  mat = goggleMat, rim = goggleRimMat.**
- **T50: boot outline table in bgOuter units; BOOT_TOP 0.125; "linear colour X" = setRGB linear;
  trouser clip plane world-space every frame; boot type/knee pads/leg thickness switch by frame;
  THE NECK TUBE'S MIDDLE CONTROL POINTS ARE LOAD-BEARING.**
- **T49: props NOT in window.__film.objects; scenProps Map at init; thingPart on every prop;
  scenery block hides ALL props at the start of every frame; BASE_SCALE {snowman 1.3}; S15's seven
  props carry hold: 525.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-
  shot while in frame is a miss (cap 2); skips F.objects + thingPart. S16@537 the accepted miss.
  T53's shadow stand-ins carry thingPart (they would fail otherwise).**
- **Board/deck/pose math closed: board Euler YXZ; boot toes along board LOCAL Z; HIPS 0.072;
  board 0.27 x 0.030, 72 tanh rings.**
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
  fillMat early-returns if emissive > 1e-4; mapped material's emissiveMap multiplies the fill per
  texel. NOTE: shadeFill is NOT run on the mapshadow group (added straight to the scene) - its
  MeshBasicMaterial would be skipped anyway.
- T43 stay drift 1 miss accepted; spray gate S01 f24/28/30 + S10 f345 levers CLOSED.

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287)
  and S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks
  (s288). Corners measured at (3,3) (716,3) (3,512) (716,512) with a 6 px-eroded free-sky mask;
  a corner under OUR trees/hills is skipped and takes the median ratio (1.0 in an ONLY run).
  S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t53-base.log (68/68 baseline), out/check-t52-s2.log (older), out/check-t52-s1.log.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  504/30, { samples: 1 }); const cv = document.querySelector('canvas'); const gl =
  cv.getContext('webgl2'); const px = (x,y) => { const b = new Uint8Array(4); gl.readPixels(x,
  cv.height-1-y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return [b[0],b[1],b[2]]; }; return
  JSON.stringify({ post: px(56,560) }); })()" --t 16.8` (ALWAYS seek first in the same eval;
  readPixels y flipped). Scene root: walk up from F.objects.head until parent is null. The s0102
  groups are scene children named s0102-S01 / s0102-S02. The map shadow group is a scene child
  (makeMapShadows) - find it by visible=false outside S16/S17 or add a handle if needed.
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a
  single tool call; 4x edge crops: crop((0,300,180,650)) style boxes upscaled LANCZOS (recipe in
  out/t53/ generation one-liners).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 400, write out/check-*.log;
  `still fN --samples N` (many frames in one call); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info(); rider root = scene child NOT in __film.objects;
  head found by userData.face && userData.goggles; window.__trail = trail (furrow/banks handles).
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document (stocking pure helpers import
  fine); s15fx.js, s0102bg.js and mapshadow.js import three + map-trees only - no document needed
  at import time; main.js builds them in-page.
- check's colour grid replicated in python (out/s268 cell maps).

## Failed / closed levers (do not retry blind)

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
- T34: no more solver rounds for S08/S01 per-shot colour. (S01's SKY is re-solved by T52's own
  table - that is this task's contract, not a retry of T34.)
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside frame: ACCEPTED. T40 ~4 px cloth-y residual + f165 sliver ACCEPTED.
- s276: the task's literal side-burst sizes render as cotton balls; tuned-down values pass.
- s277/s278: S01 spray white NOT the mist and NOT the rider; hide-via-visible probes give FALSE
  readings - capture references first, re-seek before the frame under test.
- s281: jacket slimming regression fixed via the neck tube as collar; do not widen jacket prof.
- s282: tall boot cone read accepted; do not redesign the tall boot.