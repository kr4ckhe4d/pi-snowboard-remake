# Handoff

## Current state (session 294 end)

**T54 is PARTIAL [~]: ALL TEN small models are built and wired (gate2026, gate2027, gift,
snowman, bauble, stocking from s293; bell, wreath, hat(beanie), house added this session), plus
the flat unlit BIG 2027 gate for f526-542 (bigGateModel). The page renders clean at f528 (eval
smoke) and the stills f528/532/544/553/594/618 were drawn AFTER all edits; the f553 full-frame
pair (out/t54b/full553.png) was looked at: all ten things land in their places. `check` has NOT
been run since the s294 edits (the session-start baseline out/check-t54-s294-base.log = 3 fails:
place/between (bell/wreath/beanie/house "not in the picture" at 534-545, because they were hidden
on the map with no small model) and sits (gift 30% under the snow at S03 f51-77). Both causes are
addressed by the s294 code (models exist; gift foot at 0) but UNVERIFIED.**

DONE this session (on top of the s293 state):
- `src/models/mapthings.js`: gift box translated +15.25 (foot at y 0 - the sits gate counts meshes
  of HIDDEN groups via per-mesh .visible, so every small model must keep its foot at local 0);
  gift bow rebuilt as an upright fan of four flattened balls in the x-y plane (rotation.z = the
  angle, long axis along it, dark fold in front at +z), knot at z 1; the two pale ribbon ends are
  now children of the turned box at local x 0.6..-5.9 / 10.3..0.6, y 0..13.5, z 14.8 (picture
  offsets mapped through the 39.8 deg turn); snowman bent text z-offset removed (was floating 14
  in front of the scarf); bauble lower band darkened to [136,82,74]/[94,52,48]/[78,42,50], dots
  [182,176,130], name baseline CY-5.6; stocking cuff text [70,46,42], stars 4.6 long.
- NEW models: bellModel (lathe body two colour zones, bright rim torus, crimson band cylinder
  r 22.4->20 at y 9.2-19.2, forked flags, square bow two loops + tails + knot, two three-tooth
  holly leaves, bent name at y 13.9); wreathModel (dark torus core R 23.6 + 520-leaf InstancedMesh
  of cones, golden-angle spread, three greens x .5-1 lighter upper-left via setColorAt with
  backgraded colours, nine light spheres, sagging ribbon strip y = 33.5 + 10*((x+1)/38)^2 with
  forked tips to +-39, sagText helper for the name, two bows); hatModel (red dome lathe + white
  brim lathe + pompom + bent Roboto 800 name); houseModel (walls box + gable prism + 3 light
  corner edges + two roof slope groups with +-45 deg lattice + snow-roll sphere chains on eaves/
  ridge/front/back + dark red fascia + chimney with snow ring and hole + five arched windows
  (frame, bars, sill, panes swap dark/lit at f594 via g.userData.panes, toggled in
  placeMapThings) + porch with door/arch/posts/hemisphere snow roof + name board with snow edge +
  foot snow strip with dark line). All under a turn group rotated 35.3 deg.
- bigGateModel + bevelText (digit mask with a baked bevel: dark copy offset (1.5,2) behind a
  gradient-filled glyph, half-float rows backwards): cloth grid 48x6 with +-7% fold colour and
  0.03 m sag on the upper edge, sleeve cylinders r 0.036, tapered posts 0.028-0.033 to y 1.62,
  balls r 0.054 at 1.66, digits plane 1.7x0.5 at z 0.045. Posts group is a SCENE child with
  thingPart (matrix = banner2027.matrixWorld, set in the main.js map block); the cloth group is a
  mapThing child of the named gate.
- `src/main.js` map block: gateOld now only for banner2026 && tf0 < 543; for th.big (banner2027):
  big.group/big.posts visible while tf0 < 543, posts.matrix = g.matrixWorld; off-map all big parts
  hidden. (S15 never enters mod.map, so the lit 3D gate there is untouched.)
- Roboto: @font-face in index.html + 500/700/800 Roboto loads in text.js loadFonts (the task names
  Roboto for the wreath name, hat name and house sign).

RESIDUALS SEEN at f553 (out/t54b/p4-553-house.png and full553.png), FIRST thing next session:
- HOUSE: (1) the lattice lines stick out of the roof - the +-45 deg boxes are 78 long in a
  49.5 x 55.6 rectangle, so their ends fly past ridge/eaves and read as rods across the front
  wall and sky; clip each line to the rectangle chord (parametrise s along the slope axis:
  sLo = max(-W/2, -D/2 - c), sHi = min(W/2, D/2 - c) for the +45 family, mirror for -45; box
  length (sHi-sLo)*sqrt(2), centred at (s, c+s)); (2) the roof slopes read pale washed pink:
  topUp(...,[190,150,140]) fires on the slope normals (ny ~0.73) - REMOVE the topUp on the slope
  slabs (keep the pure [150,102,86] / [116,92,108]); (3) the porch snow dome is too big/tall -
  scale y ~0.4 and seat at y ~15; (4) the foot snow strip spheres are too fat (r 2-3.2) - use
  1.6-2.4, scale.y 0.6; (5) then re-look at 6x beside the original.
- Then the rest of the look pass from s293 still open: gift bow/loops and tails (rebuilt this
  session but NOT yet re-looked at 6x), snowman scarf (text bug fixed, scarf still a wide drum?),
  bauble lower band/dots (re-look), stocking cuff text (re-look), gates digits bolder (ACCEPTED,
  task says Montserrat 600).
- The BIG gate at f528/532 was rendered (out/t54b/cmp0528-gate.png is the OLD remake on the
  bottom - re-render f528/f532 and compare: cloth should now be the deeper 97 0 30 with bevelled
  digits; check posts/balls/sleeves land on the named gate's track transform).

NEXT SESSION, in order:
1. `node tools/film.mjs check` once before changing anything (baseline out/check-t54-s294-base.log
   = the 3 fails above; the s294 code must turn place/between/sits green and break nothing else -
   watch `stay` at f526 (3D->big swap) and f543 (big->small swap), `shape` on banner2027 (the big
   cloth+digits box), `sits` on all ten, `place`/`size` at 526-546).
2. The house fixes above; re-render f553/f618 and look at p4-553-house.png again.
3. Re-render and look at the six done-when frames f528 f532 f544 f553 f594 f618 beside the
   original at six times, every thing one after the other (crops: python PIL, feet table in
   mapthings.js FEET; the old crops are in out/t54b/).
4. Then tick T54 and hand on to T55/T56.

## What is done (history, newest first)

- s294: T54 partial - the four remaining models + gift/snowman/bauble/stocking fixes + the flat
  big 2027 gate + Roboto; page renders, f553 sheet shows all ten; check not run since.
- s293: T54 partial - mapthings.js frame + six models wired into S16/S17, lips/contact off on the
  map, first look fixes; page smoke-passes, still f560 looked at; check not run since.
- s292: T53 DONE. s291: T53 partial. s290: T53 partial. s289: T52 DONE. s288: T52 partial.
  s287: T51 DONE. s285: T46 DONE. s284: T45 DONE. s282: T50 DONE. s278: T49 DONE.

## Verification state

- Baseline at s294 start: 3 of 68 fail (place, between, sits) - out/check-t54-s294-base.log; the
  pre-T54 baseline was 68/68 (out/check-t54-s293-base.log). S16 colour 6.0, S17 6.5.
- Stills on disk (CURRENT code): shots/still/0528 0532 0544 0553 0594 0618 (6 samples). Pairs:
  out/t54b/full{528,532,544,553,594,618}.png (original left / remake right), p4-553-{gift,
  snowman,bauble,stocking,bell,wreath,hat,house}.png (6x pairs), ref528-gate.png, cmp0528-gate.png
  (the cmp bottom half is the OLD remake - re-render). out/t54/ holds the s293 sheets.

## Carry-forward gotchas (still apply)

- **T54/sits: the sits gate traverses meshes of HIDDEN groups (per-mesh .visible), so every small
  model keeps its foot at local y 0 or it drags the thing's measured box under the snow in the
  close-up shots (the gift box was centred - fixed). place/size/shape DO respect group visibility.**
- **T54/mapthings: the group is a child of its named thing (matrix = inv(parent.matrixWorld)*M)
  but the gate posts groups (small and big) are SCENE children (matrix = M / parent.matrixWorld
  directly). Text DataTexture rows are written backwards (canvas top row -> texture last row) or
  everything reads upside down. Half float, not float. placeMapThings must run at the END of
  applyShot (after sink/lean/place), which is where the T54 block sits; it also toggles the house
  pane materials at f594 (g.userData.panes).**
- **T54: on mod.map the close-up children hide; banner2026 keeps its 3D body until f543;
  banner2027 shows the flat big gate while tf < 543 (big.group child + big.posts scene child with
  thingPart, posts.matrix = banner2027.matrixWorld) and the small gate from f543; lips and contact
  spots are off on the map. If `stay` trips at f526 or f543, the cap is the swap itself - check
  before redesigning.**
- **T54/map trees: the cushion shade's floors (0.46/0.66 split) and the inner ring's 0.80 mul are
  load-bearing; the spire needs 0.88 to read white; the needle fringe needs the middle length
  range. The olive MASS between the cushions is still sparse vs the original (T56).**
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

- out/check-t54-s294-base.log (3 fails at s294 start). out/t54b/: full*.png pairs, p4-553-* 6x
  pairs, ref553-*-6x.png originals, ref528-gate.png. out/t54/: s293 sheets.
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

- s294: the house lattice as one 78-long box per line flies out of the roof (chord not clipped) -
  clip per chord; the slope topUp washes the roof pale - remove it on the slabs. Do not re-add
  topUp to roof slopes.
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