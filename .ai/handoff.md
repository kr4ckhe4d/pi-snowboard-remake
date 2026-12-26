# Handoff

## Current state (session 328 end)

**T70 is DONE: the map sunWobble went 0.09 -> 0.18 (s16 AND s17, identical) and the stand-in
wedge shadows now show soft edges of the original's character at f560 AND f594 with 48 samples.
`node tools/film.mjs check` = 69 PASS / 0 FAIL, exit 0 (out/check-s328.log); the map and shade
gates PASS with the wider wobble. T69b2 stays [~]: its point clause (R p50/p70 within ~5%) was
NOT met - s328 measured that the penumbra spreads the wedge edge but moves NO band (R p50-70
(158,151,166) vs orig (185,176,172); R p70-100 (203,190,193) vs (217,207,201); the s327 baseline
was (156,149,166)/(204,190,193)). The R-band gap is the sunlit right lobes reading lavender where
the original's read warm white - the fill/hemi coupling family, accepted alongside the dark floor.**

**s328 rounds (decisions s328):**
- Measurement first, as T70 asks: the original's f560 left wedge fades over ~40-80 px (soft band);
  the remake at 0.09/48 was a hard slab (~5-15 px core). A w0-vs-w09 16-sample diff (max 239,
  concentrated x120-360 y0-800 = the left wedges) PROVED the sun wobble does move and soften the
  stand-in wedges - s325's "0.16 vs 0.09 moved no band" was the band metric being blind to an edge
  change. The "wobble pivots at the focus so distant casters get no penumbra" theory is DEAD (the
  left-column casters ~15-25 m out soften fine). skyWobble cannot help (the wedge is the SUN's
  shadow; the sky light is near-vertical, s327). shadow radius is ignored by PCFSoftShadowMap and
  switching type would touch all 17 shots. So the lever was the map sunWobble amount.
- 0.18 chosen by eye (crops): the w0 slab is gone, the wedges read like the original's soft
  gradients; the 2027 gate's shadow softens with them (the original's gate shadow is soft too -
  the trade is accepted; the map/shade gates PASS). Do NOT raise it further for the R bands.
- The steepest-rise ramp probe (out/t70-edge.py + the inline variant) is UNSTABLE - it picks tree
  silhouettes and different edges per image (orig 12-15 px, w09/w18 2-13 px, noisy). Judge the
  wedge by the side-by-side crops, not by it.

## NEXT STEP

1. **T69c** (src/models/mapthings.js, the eight small presents at map scale, exact colours; look
   at each present at 6x beside the original first - f560/f594). Then T64, T68, T19-T22, T47.
   The loop will offer T69, T69b, T69b2 (all [~]): their remaining items are the ACCEPTED
   residuals below (dark floor, lobe tint, popcorn lineage) - do NOT open new lever rounds for
   them; do T69c and tick T69b/T69b2 only if a real improvement lands.
2. **T69b2's remaining R-band gap is a residual, not a lever chain any more** (s328): the wedge
   edge is soft (T70 done) and the bands still miss because the sunlit right lobes + bare ground
   carry the lavender fill/hemi tint while the original's read warm. The dark-band floor (L/R
   p00-30 +14..+23 B) is accepted (s327). Do NOT retry: global light cuts (4x proven), skyShadow
   (blind), sunWobble/skyWobble for the bands (s328), cool fill / tip darkening (s324), ring radii
   (s323). The only untested mechanism family would be a SHADOW-AWARE fill (emissive that dies in
   shadow, e.g. onBeforeCompile) - risky, touches every shot's shade; leave accepted unless a
   human asks.
3. Residuals accepted, not tasks: the dark-band value floor (+14..+23 B, s327); the R p50-70/
   p70-100 lobe-tint gap (s328); the cap and widened scallops read smoother/more moulded than the
   original's lumpy ones (T69b popcorn lineage); the bloom spike at the bell's gold at f582 (T64);
   the gate-stand-in shadow's blue slab left of the groove at f526-540; our fringe reads darker
   olive than the original's lit yellow-green; the 2027 gate's shadow reads fainter than the
   original's at sunWobble 0.18 (s328 trade).

## Verification state

- out/check-s328.log = the s328 final: 69 PASS / 0 FAIL (the only code change vs s327 = sunWobble
  0.18 in s16.js + s17.js).
- shots/still/0560.jpg = f560 at 48 samples, synced with the code (w18). shots/still/0594.jpg =
  f594 at 8 samples, synced (the band-probe surface; the 48-sample version is
  out/t70-still594-w18.jpg).
- out/t70/: crop-orig/crop-rem (f560 left wedge 2x, w09-era and orig), crop2-w0/w09/w18 (the
  wobble test), right-orig/right-w18 (f560 right column), gate-orig/gate-w09/gate-w18 (2027 gate),
  594left-orig/594left-w18 (f594 left wedge), diffmap.png (w0-vs-w09), still560-w09b.jpg /
  still560-w18.jpg (the 48-sample renders), still560-w0.jpg (the 16-sample w0), edge.py (the
  unstable ramp probe).
- out/t69b2/: bands.py (the stable band probe), floor-probe.js, decomp.js, hide-bands.js /
  hide-probe.js, sbs-l/r-s325-3x.png, cur-L/R-3x.png, orig/rem-L,R-4x.png.
- out/t69b-pct.py = the percentile POINTS probe (unstable - pair with bands.py).

## Carry-forward gotchas (still apply)

- **s328: the map sunWobble is 0.18 (s16 AND s17 identical). It softens the wedges (done-when of
  T70) and moves NO f594 band; do not raise it for the bands, and do not judge it with the
  steepest-rise probe (unstable) - use the crops out/t70-crop2-*.png recipe.**
- **s327: skyShadow is BLIND to the wedge - the sky light (2.5,9,-2) is near-vertical, the
  stand-ins' sky shadows lie under them, and the wedge (sun shadow, +x) is not in that shadow map.
  Do not retry skyShadow for the wedge. hemi 0.30 = the r4 coupling at half strength. The
  dark-band floor is accepted; T69b2's R-band gap is the lobe tint (s328), also accepted.**
- **s327: the task's R p50/p70 triples differ from the reference/frames/594.jpg read by up to 13
  in B; the frame is the canonical reference - quote both point medians, steer by the bands.**
- **s326: the floor probe (out/t69b2/floor-probe.js) is the way to price a light lever: pin the
  light's intensity with Object.defineProperty(get/set, configurable) so applyLight's rewrite is a
  no-op, hide the trees (ALL parts - the MeshBasic firIn cone #2c3128 ignores lights and must be
  hidden by colour), fix the masks from the baseline config, seek 8 samples per config. The old
  fillT-based tree finder must say 0.020 now (map snow fillT), not 0.028.**
- **s326: fillMat (src/shadefill.js): fillCol changes the fill's HUE at the same fillT luminance
  (k = fillT/lum(fillCol)) and the albedo cut is fillCol-independent - so a cooler fillCol cools
  the shade without moving the lit side. The map snow's fill is #9a94b8 @ .020 (lavender).**
- **s326: the tree shade's blue is hemi-LIT, not just material: hemiInt 0.20 cost L p30-50 G -13.
  Do not cut hemi/sky/amb to darken the wedge without checking the L mids.**
- **s326: judge T69b2 with out/t69b2/bands.py (band means), not the single-pixel percentile points
  - the points flip identity between sample counts.**
- **s325: the wedge's brightness floor is the unshadowed fill+hemi+amb; the bare lit ground already
  matches the original's top band (216,203,205 vs 217,207,201 at fill 1.50).**
- **s324: the f594 R-window blue pixels are the stand-ins' CAST shadows on the ground; the L-window
  mid band is the trees' own shade. Two levers, not one.**
- **s324: hide-probe.js's FIRST seek read pixels that disagreed with the same frame's still; a
  single fresh seek + readPixels DID match the still. Re-seek and re-probe before trusting a
  hide-test baseline.**
- **s324: the map light line lives in s16 AND s17 - keep the two identical. The map gate measures
  trail/groove/gold/names/blur, NOT trees; the colour gate has NO colour cells at S16/S17; the
  per-shot shade gate had 1 miss of 3 at s324 start (S05) - S16/S17 shade may trade a miss or two,
  still inside the cap of 3.**
- **s324: widening the lobes changed the map tree silhouette; map-trees.js (LIST, lean, s=W/1.02,
  sy .84), mapshadow.js stand-ins (LIST widths, not the geometry) and S12's hillview (ordinary
  model) are UNAFFECTED by a geometry edit, but the 4x sheets must be re-looked after one.**
- **s323: the percentile probe reads the two windows x0-70/y560-1000 and x610-720/y300-1000 of the
  720x1280 portrait frame at f594; the 8-sample still is the measurement surface.**
- **s322: the light's front lives in aS = index fraction of the EXTENDED path (405 trail points +
  46 extension points, 44.94 m); TRAIL_LIGHT is METRES/44.9. The ribbon/point fade widths are in
  aS units: .002 behind / .006 ahead.**
- **s321: the strip fragment's vColor needs (vColor.r+vColor.g+vColor.b)/3.0. The shade tint's
  distance fade (full <6 m, 15% >14 m) keeps the map gate's groove cell at 4.74.**
- **s321: at f526-540 the groove under the gate windows is the strip's EXTENSION (ramped
  +0.09x); the 2027 gate stand-in's shadow (s315) is the extra blue slab left of the groove at
  those frames.**
- **s320: the furrow gate (across(): 180x28 -> 36x1 high-smooth, max-min L*) passed only partly via
  tree-shadow wedges; any shade change re-trades this gate (s324's darker wedges help it; s328's
  softer wedges kept it PASS). The page cannot fetch /reference (403).**
- **s320: sun wobble 0.18 now (s328); the Halton 13/17 AND 19/23 wobble rows are CLOSED - the R2
  pair in film.js is what spreads evenly.**
- **s319: the groove's straight table is used AS IS as linear vertex multipliers, NOT ^2.7. The
  winding powers land dL* ~7-10 per index at f560; the RING MEDIAN (gate) sits at 4.74 vs the
  original's 6.40 - do not chase the median.**
- **s319: the groove strip's winding is (r0, r1, r0+1, r1, r1+1, r0+1); the shadow copy needs
  customDepthMaterial with inject(); uEndZ/uWidth/uHeapK are shared uniforms.**
- **s318: the map light line (.52/.40/.10/1.0/.60 since s324, sunWobble .18 since s328) in s16 AND
  s17 - keep the two identical.**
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

- out/check-s328.log = the s328 final (69 PASS).
- out/t70/ = this session's wedge evidence (see Verification state).
- out/t69b2/bands.py = the STABLE band probe; floor-probe.js = the light-pin floor probe;
  decomp.js = the 4-way hide decomposition; hide-bands.js / hide-probe.js = older hide tests;
  out/t69b-pct.py = the percentile POINTS probe (unstable).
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

- s328 (T70): sunWobble 0.18 is the FINAL map wobble - it softens the wedges (done) and moves NO
  f594 band; do NOT raise it for the bands and do NOT judge edge width with the steepest-rise
  probe (unstable, picks tree silhouettes). The penumbra is NOT the R-band closer: the bands are
  the lobe tint (s328 measurement above).
- s327 (T69b2): skyShadow 1.0 (structurally blind to the wedge) and hemiInt 0.30 (r4 coupling at
  half strength) - both REVERTED, the dark-band floor ACCEPTED. Do not retry ANY global light cut
  for the dark bands.
- s326 (T69b2): fillInt 1.15 and hemiInt 0.20 reverted; the r3 state (lavender fillCol #9a94b8 +
  fillT .020) is the baseline. The fillT RAISE would fight the creases (they are the fillEm).
- s325 (T69b2): sunWobble 0.16 (at the time), per-shot skyWobble 0.14, skyShadow 0.90, fillInt
  1.30, sunInt 4.10, the 0.75 tint stop cooler, the dark tint stop x0.85 - ALL reverted.
- s324 (T69b2): rounds 10-11 (darker needle tips + brighter lit-end tint; cool fill #e6ebf0 at
  0.95 + sunInt 3.85 + darker mid multipliers) - both REGRESSED; do not retry cool fill or tip
  darkening.
- s323 (T69b): ring radii x1.10 - CLOSED. The cushion model is GONE - do not restore it.
- s322 (T69a): nothing failed - do not "simplify" TRAIL_LIGHT back to map.json shares.
- s321 (T67): a ground-shader shade channel CANNOT shade the groove at f526-540; a broad uniform
  albedo band renders a flat periwinkle slab (forbidden).
- s320 (T67): the furrow gate cannot be recovered by re-raising the stand-ins nor by C; a 1.5
  scalar on the winding dent D - CLOSED. s319: first-index winding - CLOSED.
- s318 (T67): the groove table read "to the power 2.7" - CLOSED. Halton 13/17 AND 19/23 wobble
  rows - CLOSED. Sparks/ribbon visible at share 0 - CLOSED.
- s317 (T66): row trees scaled by rowNativeWidth() - CLOSED. Bright horizontal needle fringe -
  CLOSED. s316/s315: small-gate sink/size track - CLOSED.
- s314 (T65): the resting map is SHARP; the glint yellow was the T67 lavender snow.
- s313 (T63): the powder grow/fade/base levers are spent. s312: the gray lumps at f507/512 are the
  T62 furrow band at grazing angle. s311: flat-band-only furrow cannot give the 8-px line.
- s309 (T61): head-box-fraction spot picking - use per-frame eye-picked spots.
- s307 (T57): focus at the map centre with a wide aperture - CLOSED; widening the lit trail's glow
  band - CLOSED. s306 (T55): "uR=0 is bit-identical" was false once - re-verify with f9.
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