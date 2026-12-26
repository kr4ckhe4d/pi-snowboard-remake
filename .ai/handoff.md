# Handoff

## Current state (session 318 end)

**T67 is [~] PARTIAL. Its three small sub-items landed and verified: check = out/check-t67a-r1.log,
69 PASS / 0 FAIL exit 0 - the same line set as the t66c baseline. The BIG item - the one crisp
crumbly groove replacing the wide painted band and the two banks in trail.js - is NOT started,
plus the tree-shade stand-in factors, the dug-up snow patches and the mottling. All of it is
specified below with the numbers I measured this session; do the groove first.**

WHAT LANDED THIS SESSION (s318), on top of the s317 code (all still in):

1. **src/film.js** - the sun AND sky wobble now take the task's R2 pair: `r2(i,k) = (0.5 +
   (i+1) * (k ? .5698402910 : .7548776662)) % 1`, sj = (r2(i+1,0), r2(i+1,1)), kj the same two
   constants SWAPPED (the sky never walks the sun's line). Halton rows 13/17 and 19/23 measured
   degenerate over 48 pictures (42 and 43 of 47 steps in ONE octant) - the comb. Lens points
   (h3/h5) and sub-pixel shift (h7/h11) keep their Halton rows.
2. **src/shots/s16.js + s17.js** - the map light: skyInt .479, hemiInt .504, ambInt .148,
   skyShadow .30, sunWobble .09 (was .62/.72/.20/.28/.13). Colours unchanged.
3. **src/trail.js** - LIT_FRAG and PT_VERT multiply `lit` by `step(0.0005, uShare)`: before f557
   (share 0) no ribbon, bead or spark shows (the sparks round the gift from f526 are gone).
   Stars and string lights keep their own ramps.

WHAT IS LEFT IN T67 (read its text in .ai/tasks.md again, then this):

A. **THE GROOVE** (the bulk). Replace buildFurrow + buildBanks + SECT_STRAIGHT/SECT_WIND in
   trail.js with ONE strip: rows every .012 m along the (extended) path, 69 columns d -.30..+.38
   even (0.01 m step). Measured path facts: buildPath()'s pts run from the GIFT end (s = 0, top of
   the resting picture, z ~ 10.6) to the 2027 gate (s = 1), then extendPath adds +4.6 in +z; the
   light's front and the names run s = 0 -> 1. Design I derived (all from the task's text):
   - centre C_i = box average of the path over +-0.18 m; tangent T_i from C neighbours;
     RIGHT R = (T.z, 0, -T.x) (unit); px = T.z, pz = -T.x; on the straight piece (T = +z)
     px = +1 (picture right) and the light edge sits on the picture's right, as the original.
     turn = clamp(dTheta/ds over a +-0.3 m window, -1, 1).
   - share (GEOMETRIC, not the lit share) = smooth01((s - (sStraight - 0.75)) / 0.75), sStraight =
     cum[path.straight] on the 0.012 m rows.
   - lateral L = (d - .038 (1 - share)) x (.46 + .54 share) - .05 share; pos = C + R * L.
   - floor y = .0025 + .0095 share; at both edges (d < -.075 and d > .160) sink softly into the
     snow over w = .08 - .05 share to about -0.012 (else the outline reads as a drawn line);
     normals keep 15% of their tilt on the floor, full tilt inside the heap zone (blend by the
     heap falloff weight).
   - straight colour: the task's 13-point table USED AS IS as linear vertex multipliers (see the
     s318 decision - the "^2.7" reading FAILS the map gate's groove cell: 0.58^2.7 = 0.23 renders
     dL* ~16-20 at f560, cap 12; as-is 0.58 renders ~6 and passes; the original reads 7-10).
     Fade to 1 over the last .26 m IN FRONT - do it in the fragment shader against uEndZ so both
     builds fade at their own end.
   - winding colour: D = 1.35 x (16 + 6.5 pz + 20 px px + 14 turn px px) levels; half width at
     half depth hw = (2.7 + 2.6 px px) px of the resting picture -> metres via mpp = dist(row,
     CAM_POS)/1718.6 (focal of the resting camera); dent = -D x exp(-ln2 (d/hw_m)^2) (bell, centred
     d = 0); light edge = 28 px^5 levels (0 where px < 0) centred d = +10.5 x mpp, bell 2.6 x mpp;
     k = (207 + levels)/207 per channel to the powers 3.7 / 3.05 / 2.6 (AS TYPED - its luminance
     ~.43 at D ~ 49 gives dL* ~8, inside the gate). Mix winding/straight by share. Fine lines
     along the groove of 4%: multiply by 1 +- .04 with a 1-D noise across d (lines run ALONG).
   - heaps: from d -.034 outwards left and d .110 outwards right; falloff length L = .035 + .075
     n26(s) left, .04 + .10 n26'(s) right (noise of 2.6 to the metre along the track), falloff =
     1 - u u, u = dist/L; f = .55 n(11 along, 14 across) + .30 n(29, 33) + .15 n(75, 75), each 0..1
     (per metre); H = (.005 + (.030 + .034 share) x max(0, f - .32 + .10 share)) x (.62 + .38 share).
   - 7000 crumbs: radius .0036 + .019 r^3.2 (r even 0..1); 80% of them on winding rows, 20% on
     straight; side 50/50 beginning at d -.045 left / +.120 right, thinning within .035 / .04 m
     (dist = .035 u^1.6 / .04 u^1.6); clumped by the same f (rejection on f); each squashed
     unevenly (per-instance non-uniform scale + yaw), sunk to a third (centre = floor + 2/3 of its
     vertical radius); ONE InstancedMesh over IcosahedronGeometry(1,0), matrices rebuilt when the
     build switches (crumbs follow the width).
   - ALL in the ground's own material and colour: a MeshStandardMaterial (roughness 1,
     vertexColors, userData.nofill) whose color is copied from ground.material.color every frame
     (the old furrow did exactly this - keep that line), plus an unseen copy of the SAME geometry
     at y -0.03 with castShadow (the strip itself casts none): give it the same instrumented
     material with colorWrite/depthWrite false sharing the uniform objects, and clip it at uEndZ
     (material.clippingPlanes with a Plane (0,0,-1) constant uEndZ + renderer.localClippingEnabled
     = true, or a customDepthMaterial with the discard - the plain derived depth material does NOT
     run onBeforeCompile, so a shader discard would NOT reach it).
   - TWO builds as uniforms, not geometry: attributes aBase (row centre + floor y) and aOff
     (R.x L, H, R.z L); vertex: transformed = aBase + vec3(aOff.x uWidth, aOff.y uHeapK,
     aOff.z uWidth). Until f541: uEndZ 24.32, uWidth 1, uHeapK 1; from f542: uEndZ 24.04,
     uWidth 1.3, uHeapK 0.8. The visible strip also discards past uEndZ in the fragment (as the
     old furrow did).
   - update(): keep the group visible from f526, the color copy, uEndZ per build; DROP the banks'
     setK/setEndZ calls; rebuild crumb matrices when tf crosses 542 (a cached build id).
   - After the rebuild: probe f560's perpendicular L* profile (recipe below) - dL* must land 7-10
     and `check`'s map gate must still pass.
B. **THE SHADE UNDER THE TREES** (src/mapshadow.js + mapShadowFeet in src/shots/map-trees.js):
   height factor per tree by its LIST entry (x y): 57 1100 .60 | 36 905 .62 | 58 825 .66 |
   30 752 .90 | 26 690 .95 | -65 965 .42 | -70 790 .85 | 70 176 .9; H = 2.3 W f, radius
   R = .55 W (.75 + .25 f); the 2nd and 3rd entries are BLUNT: CylinderGeometry(R*1.1*.55, R*1.1, H)
   (top .55 of the lower one's, lower one x 1.1). Of OUT_CONES: [-70, 1035] becomes .48 as high,
   [-75, 900] GOES, [30, -70] stays. Carry the factor/blunt flag out of mapShadowFeet().
C. **DUG-UP SNOW + MOTTLING** (src/scene.js ground shader, gated by a new uMapSnow uniform that
   main.js sets for S16/S17 only): 17 soft patches, unprojected from the resting camera (pixels ->
   world x z; half width/height px -> metres via mpp; turned degrees against the clock = CCW);
   per fragment push the point by 7 px x (vnoise(6 x, 6 z) - .5) BEFORE the oval test so no patch
   is a clean oval; snow colour x 1 + strength x exp(-d d) x (-.45, -.40, -.27), d = 1 on the
   edge. Mottling of the whole field: a = angle and r = distance from (-0.15, 20.6): m = .30
   noise(26 a, 1.3 r) + .9 noise(2.3 x, 2.3 z) + .7 noise(5.1 x, 5.1 z) + .5 noise(11 x, 11 z)
   (each -.5..+.5), colour x 1 + m x .085 x smoothstep(.6, 3.2, r).

## NEXT STEP (in order)

1. A (the groove) first, then B, C; look at f528 f534 f540 f546 f560 f594 large beside the
   original after each (out/t67/ is free for your sheets). Re-probe the f560 L* profile and run
   check after A and at the end.
2. Then T69, then T64, then T68, then T19-T22/T47.
3. If you touch the map light or snow again, re-still f560 f618 and look at out/t65/full618.png.

## Verification state

- out/check-t67a-r1.log = 69 PASS / 0 FAIL exit 0 (the baseline line set; out/check-t66c-r1.log
  identical). out/t67/: compare.log, still560.log; shots/still/0560.jpg = 8-sample still of the
  CURRENT code (old furrow) - the calibration source.
- Stills on disk shots/still/0526 0529 0531 0532 0535 0538 0542 0546 .jpg = the s317 renders;
  sheets out/t66c/ and out/t66b/ as before.

## Carry-forward gotchas (still apply)

- **s318: the groove's straight table is used AS IS as linear vertex multipliers, NOT ^2.7 (the
  power reading fails the map gate's groove cell - measured: multiplier .45 -> dL* 8 at f560, cap
  12, original 7-10, .23 -> ~16-20). The windings' k^3.7/3.05/2.6 powers ARE typed and land dL* ~8.
  The R2 wobble rows are in film.js for BOTH lights (sky swapped); the share-0 step() gate is in
  LIT_FRAG and PT_VERT; the map light line (.479/.504/.148/.30/.09) is in s16 AND s17 - keep them
  identical (one constant line, no tracks).**
- **s318: the map gate's `groove` = L at 32 px from map.json's trail minus min L over rings 0-12 px
  (film.mjs mapLook, f560, cap 12); its `wide` = the lit trail's width at half brightness at 618
  (cap 14 px); `glow` >= 3; `gold` >= 10.5; `shade` <= 17% of open snow at 618. Profile recipe:
  python PIL, lab L = 116 Y^(1/3) - 16 on sRGB-linearised pixels, perpendicular cuts +-14 px at
  trail indices 20/50/140/170 (index 80 sits on a dark object - skip).**
- **s317: the row trees wear look "row"; s = w / 0.94 (skirt mass = the task's width), sy = h /
  (2 s); do not scale by rowNativeWidth(). Ball dots follow the z < 9.5 rule. After any structural
  edit of tree.js grep the export list (PARTS,TREE_SHOT,applyTreeShot,lookMaterials,makeTreeModel,
  mapTreeGeometry,rowNativeWidth,rowTreeGeometry,treeGeometry,treeYaw).**
- **s316: the standing gates' digit plane MUST be enlarged to the ink bbox; the crimson-band cloth
  measurement OVER-measures the original - compare the REMAKE's mask to the TASK's boxes.**
- **s316: the small gates stand at y0 with NO sink and NO size track; gateSink() unused on purpose.**
- **s315: T66a's camera table, fov track, mapSize tables, standing-gate places and stand-ins are
  TYPED and verified; the 554/555 seam keeps the SAME lens (.011), focus (12), fov (40.85).**
- **s315: `fov` is a function of the frame; main.js reads it in poseBoardEdge and applyShot.**
- **s315: on the map the gates cast NO shadow of their own; the upright stand-ins cast until f542,
  the old small ones from f543 (scaled by SHADOW_S in S16, 1 in S17).**
- **s314: the resting map is SHARP - do not re-blur S16/S17.**
- **s314: the glint yellow gap on LIT snow tracks the lavender map snow - T67 owns it (the map
  light is now the task's line; re-measure before scaling any typed strength or colour).**
- **s314: the star appear ramp centres on the typed half-frame; the fade is ONE window 626-631.**
- **s313: any hide-test must `await F.seek(t, {samples:1})` after every visibility change.**
- **s313: the f512 band stripes and left-edge hemispheres are T68's; the powder levers are spent.**
- **s312: the powder throws MUST stay above the draw-range/needsUpdate loop in effects.js update().**
- **s312: patch mesh = position.count === 151*301; clumps = isInstancedMesh count 49; furrow band =
  that group's children[0] (s15fx, NOT trail.js). Probe: seek first, then readPixels (y flipped);
  hide via .visible + RE-SEEK.**
- **s310: the S15 background block in background-data.js is HAND-TYPED.**
- **s310: the post meshes cast no shadow by design (the unseen cylinder in banner.js does).**
- **s311: lookup() in src/s15fx.js requires ASCENDING tables by its first column.**
- **s309: the rightside rule flags FrontSide shapes with negative signed volume AND DoubleSide
  shapes whose stored normals point against the winding.**
- **s308: the boot's turn-towards-the-legs weight cosine is the pose turn ps[6] ALONE.**
- **s307: the sharp gate measures S16 house/wreath/bell/banner2027 at keys 534-550 through OUR
  projected boxes; S17 excluded; labels gate frames all <=522.**
- **s307: lens CoC_px ~ 1718 * A * |1/fd - 1/z|; the 554/555 seam must carry the SAME lens/focus.**
- **s306: COMP_FRAG ends with the srgb + pow line - after ANY post-chain edit run still f9 + a
  pixel probe. compose() runs the disc chain ONLY when uR > 0.001. greeting.js subCanvas(): SUB.box
  is PICTURE px; the crop is CANVAS px (S=4).**
- **s305: the fps gate plays only the first ~4 s; the colour gate has NO colour cells at S16/S17.**
- **s303/s304: treeGeometry cache key `variant|lightsOut|skirt` (row key row|b); applyTreeShot does
  NOT touch map/eow/row colours. Map geometry seeded 809/811; row 913/917.**
- **s303: the eow coat lathe and garland rings exist ONLY for skirt > 1; the `map` gate measures
  trail/groove/gold/names/blur, not trees.**
- **s302: s0102bg groups must hide the OTHER shot's group every applyShot; hill vertex colours
  rewritten every frame in view space.**
- **s302/solvers: solve-sky MUST run per shot (ONLY=Sxx); writeData's merge keeps other shots.**
- **T51: s15fx lofts' winding; S15 banner albedos with userData.t51Base; edgeLine hidden in S15;
  trail visible from 526; board underside texture GLOBAL; sky-corners S15 TR hand-edited.**
- **T46: stocking boot = chord-ellipse loft; withLabel 4th arg = lit colour.**
- **T50: boot outline table in bgOuter units; THE NECK TUBE'S MIDDLE CONTROL POINTS ARE LOAD-BEARING.**
- **T49: props NOT in window.__film.objects; BASE_SCALE {snowman 1.3}; S15's seven props carry
  hold: 525. The post SNOW HEAPS are banner.js extras - T68 item 1 owns their read.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-shot
  while in frame is a miss (cap 2); skips F.objects + thingPart.**
- **Board/deck/pose math closed: board Euler YXZ; boot toes along board LOCAL Z; HIPS 0.072.**
- **S12 forest wall CLOSED by decision (s269); s262 shade calibration load-bearing.**
- **T42 band: tail collapse targets the HIGHEST visible row; band mesh found by
  material.polygonOffset && side===2; eval seek = window.__film.seek; FPS 30.**
- **T41: shade edge = table edge - 1.6; ray-missing clamp 160 m; hill trees cast no shadow.**
- **T47: lips ring shared; lp.scale = thing scale * min(1,10/d); vertex colour inner 0.12 -> 1.**
- **T40: banner cloth position.y written EVERY frame by the scale loop; the end-of-applyShot reset
  loop skips scen AND hill names - keep.**
- **T39: place values functions/tracks; map block ORDER: extras copy position AFTER the lean shift.**
- **T38: per-shot state on the wrapper `e`, never the entry `d`. T37: fragment pixel from vClip/w.**
- **film.mjs lettering() crops MY frame at MY label mesh's projected box; one-change-at-a-time.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **reference/ UNTRACKED; keys.json frames 720x1280 PORTRAIT; keys only at some frames; 526 only
  banner2027; map.json trail is PICTURE pixels (720x1280); unproject with unprojectSnow for world.
  S16/S17 key frames carry NO `colours` cell. f40 has NO head box.**
- **S15 keys: 488/492/498/501/504/507/510/513/516/522/525; horizons 498 .46 ... 525 .345.**
- **Tree model: spruce firTip/quarter/notch pin the CLOSE model; GEO_CACHE keyed variant|lightsOut
  (|skirt). Wreath/bauble look residuals in decisions s203; LIPS/RINGS keep out of measured groups;
  frustumCulled=false; uShadeCol shared handle; MOUNDs (T37) same way; THE ALIKE GATE IS THE
  CONTRACT for thing albedos - one at a time.**
- **Vertex colours multiply into EVERY look's albedo; ExtrudeGeometry UVs world x/y; `touch` gate
  two clauses. T18g: JOINED probe inks head RED/body BLUE; furn in torso-reparent list; ribbon
  offsets >= 0.003.**
- **Cord material: C.strap "#b6bcc2" RENDERS #b5bbc0; colour filters use the RENDERED hex.**
- **Skin gate SPOTS medians (s309): hood #5f528a, face #774540, cheek #cc9484, muzzle #984d47,
  T #6b2b2a against original #454684 / #895860 / #c07e67 / #8a473f / #5a2429.**
- **Banner extras not measured (cloth only); carry thingPart.**
- **shadefill: every standard material under a root gets emissive fill (fillEm) + albedo cut;
  fillT 0 kills fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; noCut keeps
  albedo; fillCol overrides hue at fillT luminance; shadeFill runs at init AFTER makeCapybara;
  fillMat early-returns if emissive > 1e-4. shadeFill is NOT run on the mapshadow group.**
- **T43 stay drift 1 miss accepted; spray gate S01 f24/28/30 + S10 f345 levers CLOSED.**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287)
  and S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks
  (s288). S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t67a-r1.log = the baseline to beat (69 PASS, 0 FAIL).
- out/t67/: compare.log (the f528/534/540/546/560/594 pairs), still560.log.
- out/t66c/: sbs-<f>.png (full pairs), full-531/535.png, tree-531*.png, sbs-<f>-c.png, -top.png.
- out/t66b/, out/t66/, out/t65/ (sbs.py orig|remake pair script, full560/594/618.png), out/t63/,
  out/t62r/ as before.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  560/30, { samples: 4 }); ... readPixels on the biggest canvas, y flipped ... })()" --t 18.67`
  (ALWAYS seek first; THREE from window.__dbg.THREE; film handle window.__dbg.film; trail handle
  window.__trail).
- Side-by-side composites: PIL paste original (0,0) + still (w,0); crops upscaled LANCZOS.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 240-400, write out/check-*.log;
  `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info()/camera; window.__dbg.{scene,camera,THREE,film};
  rider root = scene child NOT in __film.objects. Projecting a world point:
  `new THREE.Vector3(x,y,z).project(cam)` after `cam.updateMatrixWorld()`.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document; s15fx.js, s0102bg.js, mapshadow.js,
  film.js, greeting.js and shots/s17.js import fine in node; trail.js imports text.js - avoid it in
  node scripts; tree.js runs in node as-is. mapshadow.js imports ./timeline.js (it lives in src/).
- check's colour grid replicated in python (out/s268 cell maps).
- s307's edge-softness recipe: PIL 10-90 width of the luminance step across a house silhouette.

## Failed / closed levers (do not retry blind)

- s318 (T67): the groove table read "to the power 2.7" - CLOSED (fails the map gate's groove cell;
  use the factors as-is, windings with their typed powers). Halton 13/17 AND 19/23 wobble rows -
  CLOSED (R2 pair in both lights). Sparks/ribbon visible at share 0 - CLOSED (step() gate).
- s317 (T66): row trees scaled by rowNativeWidth() - CLOSED. Bright horizontal needle fringe -
  CLOSED. The gate's f529-530 offset vs reference/frames - ACCEPTED as a measurement difference.
- s316 (T66b): the small-gate y sink + size track on the CURRENT small model - CLOSED.
- s315 (T66a): sinking or re-scaling the current small gate - CLOSED; the row's middle trees'
  +0.8 m nudge is in.
- s314 (T65): the resting map is SHARP; the glint yellow was the T67 lavender snow (the map light
  is now the task's line - re-measure, do not scale typed strengths blind).
- s313 (T63): the powder grow/fade/base levers are spent; f512 band stripes and left-edge
  hemispheres are T68's.
- s312 (T63): the gray lumps at f507/512 are the T62 furrow band at grazing angle (S15's s15fx
  furrow - NOT the trail strip this task rebuilds).
- s311 (T62): the flat-band-only furrow cannot give the picture's 8-px line (S15 s15fx).
- s309 (T61): head-box-fraction spot picking - use per-frame eye-picked spots.
- s307 (T57): focus at the map centre with a wide aperture - CLOSED; widening the lit trail's glow
  band - CLOSED.
- s306 (T55): the "uR=0 is bit-identical" claim was false once - re-verify with the f9 tripwire.
- s304/s303 (T56): per-tier cushion cap, crown heights, inner-ring negative cr, paraboloid dome
  tip, per-instance tint for the end row, the map look for the end row, the firIn lathe as coat -
  all CLOSED.
- s302 (T59): torus clump deform with CY-shifted ring angle; bows at z 7.5-9 or band centreline;
  long outward cones - CLOSED.
- s301/s300 (T58): linear depth-ratio x compensation; anchoring mapOff on the S17 place constants;
  camera pos/look retune at 526-540; world -Y offset on the presents; uniform ridge raise; groove
  as camera fiducial; gating the house show before 534 - CLOSED.
- s299: bauble u-flip; house show gate; in-page hide-tests via .visible on map children - CLOSED.
- s288: backdrop group left visible over the next shot - fixed by hiding the other group every
  applyShot; do not optimize it away. s287: s286 furrow invisible from loft winding - CLOSED.
- s285: hex lit colours cannot reach (255,254,237) through post ACES; s284: the task's literal
  visor/brow/muzzle values rejected.
- s269/s268: S12 wall/colour CLOSED. T18e rim sprites, T38 map tree width/fringe, T37 glints
  CLOSED. T35 backdrop greener SPRIG_COLS/fir lift/plump cushion REVERTED.
- s235: code copied from outside taken back; every line written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split. T34: no more solver rounds
  for S08/S01 per-shot colour.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside frame: ACCEPTED. T40 ~4 px cloth-y residual + f165 sliver ACCEPTED.
- s276: the task's literal side-burst sizes render as cotton balls. s277/s278: S01 spray white NOT
  the mist and NOT the rider; hide-via-visible probes give FALSE readings without a re-seek.
- s281: jacket slimming regression fixed via the neck tube as collar; do not widen jacket prof.
- s282: tall boot cone read accepted; do not redesign the tall boot.