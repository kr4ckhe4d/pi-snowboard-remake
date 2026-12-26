# Handoff

## Current state (session 329 end)

**T69c1 is DONE: the four small presents (gift, snowman, bauble, stocking) are respecified to the
task's numbers in src/models/mapthings.js, with the dark-red fix redFix() applied at their call
sites. `node tools/film.mjs check` = 69 PASS / 0 FAIL (out/check-s329.log), same gate profile as
baseline (shape 2 misses = banner2026, size 99%, map PASS). The 6x crops at f560/f594 (out/t69c/)
show the four beside the original: gift bow compact crimson on the tan box with the pink-tan card
in front of the right side; snowman with the pink-magenta hat, head at 31, crimson scarf + crooked
cloth end, twig arms with fingers; bauble with the task's bands and the bigger cap; stocking with
the 14.4 cuff, the dark weight-800 name drawn twice (legible at 6x) and real barbed snowflakes.**

**T69c was SPLIT in s329: T69c1 (this half) [x]; T69c2 (bell, wreath, beanie, house) [ ] - the
next task. The T69c block in .ai/tasks.md carries the full spec for both halves; T69c2's spec is
the BELL, WREATH, BEANIE and HOUSE paragraphs plus the "All:" red fix (redFix() already exists in
the file - apply it to those models' dark reds too).**

**s329 decisions (also in .ai/decisions.md):**
- redFix() lives in mapthings.js next to `cl`; applied per call site in the four models only, NOT
  inside bg() (bg() would also re-hue the T66b-verified gate colours and the texts).
- The gift bow took four geometry rounds (0.85L diagonal loops read as detached paddles/ears -
  the resting camera looks down ~69 deg and a picture-plane bow compresses vertically). FINAL:
  loops at 150/30 deg, L 13 Wd 9, middles 0.5L from the knot at y 34.6, knot r 3.4 at z 7, dark
  folds in front; the lid cross-ribbons are gone (the original shows no X on the lid). Do NOT
  re-open the bow.
- The gift card sits at z 19 (the turned box's front corner reaches z ~19.4; a card at z 15-16
  embeds its top-left corner in the box).
- The gift front face probes (159,114,80) at f560 - the spec's front gradient IS on the right
  face; do not trust a quick eye-read of a NEAREST 6x crop for the face tones, probe pixels.

## NEXT STEP

1. **T69c2** (src/models/mapthings.js, the bell, wreath, beanie, house at map scale, exact
   colours; look at each at 6x beside the original first - f560/f594; crops exist in out/t69c/
   for all eight, crop.py re-crops). Then T64, T68, T19-T22, T47. The loop will offer T69, T69b,
   T69b2 (all [~]): their remaining items are the ACCEPTED residuals below - do NOT open new lever
   rounds for them; do T69c2 and tick T69b/T69b2 only if a real improvement lands.
2. T69b2's remaining R-band gap is a residual, not a lever chain (s328): the wedge edge is soft
   (T70 done) and the bands still miss because the sunlit right lobes + bare ground carry the
   lavender fill/hemi tint while the original's read warm. Do NOT retry: global light cuts (4x
   proven), skyShadow (blind), sunWobble/skyWobble for the bands (s328), cool fill / tip
   darkening (s324), ring radii (s323). The only untested mechanism family would be a SHADOW-AWARE
   fill (emissive that dies in shadow, e.g. onBeforeCompile) - risky, touches every shot's shade;
   leave accepted unless a human asks.
3. Residuals accepted, not tasks: the dark-band value floor (+14..+23 B, s327); the R p50-70/
   p70-100 lobe-tint gap (s328); the cap and widened scallops read smoother/more moulded than the
   original's lumpy ones (T69b popcorn lineage); the bloom spike at the bell's gold at f582 (T64);
   the gate-stand-in shadow's blue slab left of the groove at f526-540; our fringe reads darker
   olive than the original's lit yellow-green; the 2027 gate's shadow reads fainter than the
   original's at sunWobble 0.18 (s328 trade); the gift bow is a compact two-lobe mass, slightly
   smaller than the original's (s329, four rounds spent).

## Verification state

- out/check-s329.log = the s329 final: 69 PASS / 0 FAIL (code = s328 + the T69c1 respec of
  gift/snowman/bauble/stocking + redFix).
- shots/still/0560.jpg and 0594.jpg = 48 samples, synced with the code.
- out/t69c/ = this session's evidence: crop.py (the 6x side-by-side cropper; FEET table from
  mapthings.js), 560-{gift,snowman,bauble,stocking}.png (6x, orig left / remake right),
  594-orig-4.png / 594-rem-4d.png (the four at 3x in one 2x2 grid), 560-gift-tight.png (the bow at
  8x).

## Carry-forward gotchas (still apply)

- **s329: redFix() is per call site in the four respecified models; do not put it in bg() (the
  gates' colours are verified). The gift bow's final geometry is 150/30 deg, 0.5L middles, knot at
  (0,34.6,7) - closed. The gift card is at z 19 - do not lower it into the box corner.**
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

- out/check-s329.log = the s329 final (69 PASS).
- out/t69c/ = the T69c1 evidence: crop.py + the 6x/3x/8x crops named in Verification state.
- out/t70/, out/t69b2/ (bands.py, floor-probe.js, decomp.js), out/t69b-pct.py (unstable points)
  as before.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  560/30, { samples: 4 }); ... })()" --t 18.67` (ALWAYS seek first; THREE from window.__dbg.THREE;
  film handle window.__dbg.film; trail handle window.__trail; scene window.__dbg.scene).
  window.__trail.path is the UNEXTENDED trail (405 pts, 40.34 m); the ribbons run over the
  extended path (44.94 m).
- readPixels on the page canvas works (y flipped); a single fresh seek matches the still.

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

- s329 (T69c1): the gift bow's 0.85L diagonal loops (paddles/ears) and the lid cross-ribbons -
  CLOSED at 150/30 deg, 0.5L, no lid cross. The gift card z 15-16 embeds in the box corner - z 19.
- s328 (T70): sunWobble 0.18 is the FINAL map wobble; the steepest-rise probe is UNSTABLE.
- s327 (T69b2): skyShadow 1.0 dud; hemiInt 0.30 net regression; the dark-band floor ACCEPTED.
- s326 (T69b2): fillInt 1.15 and hemiInt 0.20 reverted; the r3 state (lavender fillCol #9a94b8 +
  fillT .020) is the baseline; the fillT RAISE would fight the creases (they are the fillEm).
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