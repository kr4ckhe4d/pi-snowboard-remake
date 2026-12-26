# Handoff

## Current state (session 326 end)

**T69b2 is PARTIAL. `node tools/film.mjs check` = 69 PASS / 0 FAIL (out/check-s326-r1.log, run
AFTER the last edit; the session-start baseline out/check-s326-base.log was also 69).**

**T69b2 (the map trees' last shade), session 326 ran a light-pin floor probe + four single-lever
rounds at f594 (one edit -> 8-sample still -> out/t69b2/bands.py per round). KEPT: the map snow's
shade fill re-hued and lowered - src/models/tree.js lookMaterials("map"): fillT 0.028 -> 0.020,
fillCol #b4a294 -> #9a94b8 (lavender). The deep creases ARE the fillEm (their albedo path is ~20
units), so the shade floor went from warm to the original's blue: L p30-50 (97,95,119) vs the
original's (101,104,121), blue shares 0.90/0.91/0.75 vs 0.89/0.94/0.72 - the task's bluer-shadow
goal - and L p70-100 (159,158,176) vs (159,158,171) stayed a match (fillMat's albedo cut is
fillCol-independent, so the lit side is safe by design). REVERTED: fillInt 1.15 (round 1: R
p00-30 +16 -> +10 but L p70-100 -9, L p30-50 G/B -10/-12 - the warm fill feeds the tree's lit/mid
shade); hemiInt 0.20 (round 4: wedge blue better, R p00-30 B +17 -> +10, but the tree shade's blue
is hemi-LIT - L p30-50 G -13, blue share 0.90 -> 0.87). The map light line (s16 AND s17
identical) is back to the s325 values: sunInt 3.75, fillInt 1.50 #fff0e6, skyInt 0.52, hemiInt
0.40, ambInt 0.10, sunShadow 1.0, skyShadow 0.60, sunWobble 0.09. f594 8-sample bands (vs the
original's): L (60,61,91)(97,95,119)(127,124,144)(159,158,176) R (89,87,108)(139,136,156)
(156,149,166)(204,190,193); original L (54,55,68)(101,104,121)(119,124,145)(159,158,171) R
(81,82,91)(133,135,148)(185,176,172)(217,207,201).**

**The s326 measurement (decisions s326): out/t69b2/floor-probe.js pins each light's intensity to 0
with a getter/setter that survives applyLight (three.js Light.intensity is a plain property) and
reads masks fixed from the baseline - the wedge floor at f594 is FILL-dominated (~(84,52,33) of the
darkest-20% mean at fillInt 1.50, warm), hemi second (~(8,16,27), blue), sky (3,6,13), amb (3,4,6),
sun leak (5,1,2); the lit ground's brightest-30% is sun ~(56,42,26), fill ~(31,25,17). s325's
"fillInt barely moved the wedge" was reading the unstable percentile POINTS. The decomp probe
(out/t69b2/decomp.js: base / stands-hidden / trees-hidden / neither) shows R p00-30 = wedge core
(~113 alone) + creases, R p70-100 = bare ground (216,203,205, matches the original's 217,207,201)
dragged by the wedge fringe to 204, L p00-30 = creases + ground shadow.**

## NEXT STEP

1. **T69b2 tail, the wedge blue/drag (the r3 state above). Remaining gaps vs the original's bands:
   R p00-30 +8,+5,+17 and L p00-30 +6,+6,+23 (wedge + ground-shadow pixels: too light, too blue),
   R p70-100 -13,-17,-8 (wedge drag on the top band), R p50-70 -29,-27,-6 (the original's warm
   lit-fringe band = T70's soft wedge edge). The wedge and the tree shade share the unshadowed
   hemi/sky-leak/amb, so every cut that darkens the wedge darkens the tree shade's blue (r4 proved
   it). Untried levers, in the order I would try them: (a) skyShadow 0.60 -> 1.0 (the floor probe
   prices the remaining sky leak at (3,6,13) on the wedge - smaller than hemi's, same tension with
   the tree shade, but the stand-ins' own sky shadow is what makes the wedge blue-cool, and 1.0
   removes the leak entirely); (b) hemiInt 0.30 midpoint (between r3 and r4); (c) accept the
   residual: the bands are within +17 on the dark bands, the hue goal is landed, and T70's soft
   wedge edge reshapes BOTH wedge-edge bands (the -29 fringe and the -13 drag are wedge-edge
   phenomena) - doing T70 first may close most of what is left. The ~5% percentile-POINT target is
   not reachable while the points flip identity between sample counts (r3 reads L (75,85,121)
   (109,109,137)(138,140,161) R (129,123,149)(135,146,168)(179,162,172) at 8 samples); the bands
   are the signal - steer by out/t69b2/bands.py, quote the points only as a sanity check.**
2. Then T69c (src/models/mapthings.js, eight presents, exact colours; look at each at 6x beside
   the original first), T70 (wedge penumbra - the skyWobble hook mod?.skyWobble is in film.js,
   unset), T64, T68, T19-T22, T47. T69 itself is [~].
3. Residuals accepted, not tasks: the cap and the widened scallops read smoother/more moulded
   than the original's lumpy ones (the T69b popcorn lineage); the bloom spike at the bell's gold
   at f582 (T64); the gate-stand-in shadow's blue slab left of the groove at f526-540; hard
   stand-in wedge edges (T70); our fringe reads darker olive than the original's lit yellow-green.

## Verification state

- out/check-s326-r1.log = FINAL of s326: 69 PASS / 0 FAIL (after the last edit).
  out/check-s326-base.log = session-start baseline (69 PASS).
- shots/still/0594.jpg = the s326 final state (r3: lavender fill, fillT .020) at 8 samples,
  synced with the code.
- out/t69b2/: bands.py (the stable band probe), floor-probe.js (the light-pin floor probe),
  decomp.js (the 4-way hide decomposition), hide-bands.js / hide-probe.js (older hide tests),
  sbs-l/r-s325-3x.png (the s325 3x sheets), cur-L/R-3x.png, orig/rem-L,R-4x.png.
- out/t69b-pct.py = the percentile POINTS probe (unstable - pair with bands.py).

## Carry-forward gotchas (still apply)

- **s326: the floor probe (out/t69b2/floor-probe.js) is the way to price a light lever: pin the
  light's intensity with Object.defineProperty(get/set, configurable) so applyLight's rewrite is a
  no-op, hide the trees (ALL parts - the MeshBasic firIn cone #2c3128 ignores lights and must be
  hidden by colour), fix the masks from the baseline config, seek 8 samples per config. The old
  fillT-based tree finder must say 0.020 now (map snow fillT), not 0.028.**
- **s326: fillMat (src/shadefill.js): fillCol changes the fill's HUE at the same fillT luminance
  (k = fillT/lum(fillCol)) and the albedo cut is fillCol-independent - so a cooler fillCol cools
  the shade without moving the lit side. The map snow's fill is now #9a94b8 @ .020 (deviates from
  the task's #b4a294 @ .028 - allowed by T69b2's note, re-probed; the dark look also carries
  fillT 0.02 now).**
- **s326: the tree shade's blue is hemi-LIT, not just material: hemiInt 0.20 cost L p30-50 G -13
  and the blue share 0.90 -> 0.87. Do not cut hemi/sky/amb to darken the wedge without checking
  the L mids - the wedge and the tree shade share those sources.**
- **s326: judge T69b2 with out/t69b2/bands.py (band means), not the single-pixel percentile
  points - the points flip identity between sample counts. The reference frame is
  reference/frames/594.jpg (720x1280); the task's six triples are its read plus a few units.**
- **s325: the wedge's brightness floor is the unshadowed fill+hemi+amb (skyShadow 0.60->0.90 and
  fillInt 1.50->1.30 barely moved it AS MEASURED BY POINTS - the floor probe says fill IS the
  dominant term); the bare lit ground already matches the original's top band (216,203,205 vs
  217,207,201 at fill 1.50), so the R-window shortfall is wedge drag, not the lit side.**
- **s324: the f594 R-window blue pixels are the stand-ins' CAST shadows on the ground (hide-test:
  trees hidden -> R window 53% blue mean; stands also hidden -> ground alone warm); the L-window
  mid band is the trees' own shade. Two levers, not one.**
- **s324: hide-probe.js's FIRST seek read pixels that disagreed with the same frame's still at
  p30/p50 (q70 matched); a single fresh seek + readPixels DID match the still. Re-seek and
  re-probe before trusting a hide-test baseline.**
- **s324: the map light line lives in s16 AND s17 - keep the two identical. The map gate measures
  trail/groove/gold/names/blur, NOT trees; the colour gate has NO colour cells at S16/S17; the
  per-shot shade gate had 1 miss of 3 at s324 start (S05) - S16/S17 shade may trade a miss or
  two, still inside the cap of 3.**
- **s324: widening the lobes changed the map tree silhouette; map-trees.js (LIST, lean, s=W/1.02,
  sy .84), mapshadow.js stand-ins (LIST widths, not the geometry) and S12's hillview (ordinary
  model) are UNAFFECTED by a geometry edit, but the 4x sheets must be re-looked after one.**
- **s323: the percentile probe reads the two windows x0-70/y560-1000 and x610-720/y300-1000 of the
  720x1280 portrait frame at f594; the 8-sample still is the measurement surface.**
- **s322: the light's front lives in aS = index fraction of the EXTENDED path (405 trail points +
  46 extension points, 44.94 m); TRAIL_LIGHT is METRES/44.9 - do not revert to map.json shares.
  The ribbon/point fade widths are in aS units: .002 behind / .006 ahead.**
- **s321: the strip fragment's vColor needs (vColor.r+vColor.g+vColor.b)/3.0. The shade tint's
  distance fade (full <6 m, 15% >14 m) keeps the map gate's groove cell at 4.74.**
- **s321: at f526-540 the groove under the gate windows is the strip's EXTENSION (ramped +0.09x);
  the 2027 gate stand-in's shadow (s315) is the extra blue slab left of the groove at those frames.**
- **s320: the furrow gate (across(): 180x28 -> 36x1 high-smooth, max-min L*) passed only partly via
  tree-shadow wedges; any shade change re-trades this gate (s324's darker wedges help it). The
  page cannot fetch /reference (403).**
- **s320: the sun wobble pivots at the focus point, so map stand-in casters far from the focus cast
  hard-edged wedges (T70). s325: the sun wobble amount does NOT soften them measurably (0.16 vs
  0.09 moved no band); the sky wobble (film.js, mod?.skyWobble ?? 0.035) is the untested half.**
- **s319: the groove's straight table is used AS IS as linear vertex multipliers, NOT ^2.7. The
  winding powers land dL* ~7-10 per index at f560; the RING MEDIAN (gate) sits at 4.74 vs the
  original's 6.40 - do not chase the median.**
- **s319: the groove strip's winding is (r0, r1, r0+1, r1, r1+1, r0+1); the shadow copy needs
  customDepthMaterial with inject(); uEndZ/uWidth/uHeapK are shared uniforms.**
- **s318: the R2 wobble rows are in film.js for BOTH lights; the map light line (.52/.40/.10/1.0/
  .60/.09 since s324) in s16 AND s17 - keep the two identical.**
- **s318: the map gate's `groove` = L at 32 px from map.json's trail minus min L over rings 0-10 px
  (cap 12); `wide` <= 14 px at 618; `glow` >= 3; `gold` >= 10.5; `shade` <= 17% at 618.**
- **s317: the row trees wear look "row"; s = w / 0.94; sy = h / (2 s); do not scale by
  rowNativeWidth(). After any structural edit of tree.js grep the export list.**
- **s316: the standing gates' digit plane MUST be enlarged to the ink bbox; the small gates stand
  at y0 with NO sink and NO size track.**
- **s315: T66a's camera table, fov track, mapSize tables, standing-gate places and stand-ins are
  TYPED and verified; the 554/555 seam keeps the SAME lens (.011), focus (12), fov (40.85).**
- **s315: `fov` is a function of the frame; main.js reads it in poseBoardEdge and applyShot.**
- **s315: on the map the gates cast NO shadow of their own; the upright stand-ins cast until f542,
  the old small ones from f543 (scaled by SHADOW_S in S16, 1 in S17).**
- **s314: the resting map is SHARP - do not re-blur S16/S17.**
- **s313: any hide-test must `await F.seek(t, {samples:1})` after every visibility change.**
- **s312: the powder throws MUST stay above the draw-range/needsUpdate loop in effects.js update().**
- **s312: patch mesh = position.count === 151*301; clumps = isInstancedMesh count 49; furrow band =
  that group's children[0] (s15fx, NOT trail.js). Probe: seek first, then readPixels (y flipped).**
- **s310: the S15 background block in background-data.js is HAND-TYPED. s310: the post meshes cast
  no shadow by design (the unseen cylinder in banner.js does).**
- **s311: lookup() in src/s15fx.js requires ASCENDING tables by its first column.**
- **s309: the rightside rule flags FrontSide shapes with negative signed volume AND DoubleSide
  shapes whose stored normals point against the winding.**
- **s308: the boot's turn-towards-the-legs weight cosine is the pose turn ps[6] ALONE.**
- **s307: the sharp gate measures S16 house/wreath/bell/banner2027 at keys 534-550 through OUR
  projected boxes; S17 excluded; labels gate frames all <=522.**
- **s307: lens CoC_px ~ 1718 * A * |1/fd - 1/z|; the 554/555 seam must carry the SAME lens/focus.**
- **s306: COMP_FRAG ends with the srgb + pow line - after ANY post-chain edit run still f9 + a
  pixel probe. compose() runs the disc chain ONLY when uR > 0.001.**
- **s305: the fps gate plays only the first ~4 s; the colour gate has NO colour cells at S16/S17.**
- **s303/s304: treeGeometry cache key `variant|lightsOut|skirt` (row key row|b). Map geometry
  seeded 809/811; row 913/917.**
- **s303: the eow coat lathe and garland rings exist ONLY for skirt > 1.**
- **s302: s0102bg groups must hide the OTHER shot's group every applyShot; hill vertex colours
  rewritten every frame in view space. s302: solve-sky MUST run per shot (ONLY=Sxx).**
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
  banner2027; map.json trail is PICTURE pixels (720x1280, 181 px, ends at y 1062); unproject with
  unprojectSnow for world. S16/S17 key frames carry NO `colours` cell. f40 has NO head box.**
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

- out/check-s326-r1.log = the s326 final (69 PASS); out/check-s326-base.log = the s326 baseline.
- out/t69b2/bands.py = the STABLE band probe (four luminance bands per window, mean RGB + blue
  share); out/t69b2/floor-probe.js = the light-pin floor probe (prices each light on the wedge +
  the lit ground); out/t69b2/decomp.js = the 4-way hide decomposition (base / no stands / no trees
  / neither); out/t69b2/hide-bands.js + hide-probe.js = older hide tests; out/t69b-pct.py = the
  percentile POINTS probe (unstable).
- out/t69/, out/t67b/, out/t67/, out/t66c/ as before.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  560/30, { samples: 4 }); ... })()" --t 18.67` (ALWAYS seek first; THREE from window.__dbg.THREE;
  film handle window.__dbg.film; trail handle window.__trail; scene window.__dbg.scene).
  window.__trail.path is the UNEXTENDED trail (405 pts, 40.34 m); the ribbons run over the
  extended path (44.94 m).
- Material-swap eval separates culling / normal-flip / albedo bugs in one run. Hide-test by
  traversing for material.colorWrite === false catches the map shadow stand-ins; the map trees are
  the instanced meshes whose material.userData.fillT is 0.020 (snow, s326) / 0.014 (fir) PLUS the
  MeshBasic firIn cone (colour 2c3128) and the wine balls (4c0820, roughness .6) - the cone and
  balls ignore the light pins and must be hidden by colour. readPixels on the page canvas works
  (y flipped); a single fresh seek matches the still (see gotcha above).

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

- s326 (T69b2): fillInt 1.15 (round 1 - R dark bands better, L p70-100/L mids regress: the warm
  fill feeds the lit/mid tree shade) and hemiInt 0.20 (round 4 - wedge blue better, tree shade
  blue is hemi-lit: L p30-50 G -13) - both reverted; the r3 state (lavender fillCol #9a94b8 +
  fillT .020, light line at s325 values) is the baseline to build on. skyShadow 1.0 and hemi 0.30
  are UNTRIED (see NEXT STEP). The fillT RAISE the s325 handoff planned would fight the creases
  (they are the fillEm) - do not raise it.
- s325 (T69b2): sunWobble 0.16, per-shot skyWobble 0.14, skyShadow 0.90, fillInt 1.30,
  sunInt 4.10 (warms L p30/p50 - the sun grazes the L window's lobe sides), the 0.75 tint stop
  cooler, the dark tint stop x0.85 - ALL reverted, bands unmoved or reshuffle regressions
  (decisions s325). Do not retry without a new mechanism.
- s324 (T69b2): rounds 10-11 (darker needle tips 0.7-1.6 + brighter lit-end tint; cool fill
  #e6ebf0 at 0.95 + sunInt 3.85 + darker mid multipliers) - both REGRESSED the median by
  reshuffling the sorted populations; reverted. Do not retry cool fill or tip darkening.
- s323 (T69b): ring radii x1.10 - CLOSED (right-window p30 the wrong way). The cushion model is
  GONE - do not restore it; the ring model + its shade dip/lift is what lands the 4x look.
- s322 (T69a): nothing failed - do not "simplify" TRAIL_LIGHT back to map.json shares.
- s321 (T67): a ground-shader shade channel CANNOT shade the groove at f526-540; a broad uniform
  albedo band renders a flat periwinkle slab (forbidden). The ramp + distance-faded blue tint is
  what landed.
- s320 (T67): the furrow gate cannot be recovered by re-raising the stand-ins nor by C.
- s320 (T67): a 1.5 scalar on the winding dent D - CLOSED. s319: first-index winding - CLOSED.
- s318 (T67): the groove table read "to the power 2.7" - CLOSED. Halton 13/17 AND 19/23 wobble
  rows - CLOSED. Sparks/ribbon visible at share 0 - CLOSED.
- s317 (T66): row trees scaled by rowNativeWidth() - CLOSED. Bright horizontal needle fringe -
  CLOSED. s316/s315: small-gate sink/size track - CLOSED.
- s314 (T65): the resting map is SHARP; the glint yellow was the T67 lavender snow.
- s313 (T63): the powder grow/fade/base levers are spent. s312: the gray lumps at f507/512 are the
  T62 furrow band at grazing angle. s311: flat-band-only furrow cannot give the 8-px line.
- s309 (T61): head-box-fraction spot picking - use per-frame eye-picked spots.
- s307 (T57): focus at the map centre with a wide aperture - CLOSED; widening the lit trail's
  glow band - CLOSED. s306 (T55): "uR=0 is bit-identical" was false once - re-verify with f9.
- s304/s303 (T56): per-tier cushion cap, crown heights, inner-ring negative cr, paraboloid dome
  tip, per-instance tint for the end row, the map look for the end row, the firIn lathe as coat -
  all CLOSED. s302 (T59): torus clump deform with CY-shifted ring angle; bows at z 7.5-9 or band
  centreline; long outward cones - CLOSED.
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