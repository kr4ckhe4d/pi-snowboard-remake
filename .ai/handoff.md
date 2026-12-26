# Handoff

## Current state (session 334 end)

**The map-tree shade residual is settled: T69b2 (the task this session's three lever rounds targeted)
is ticked [x] as an accepted residual. T69 and T69b stay [~] ONLY because the harness allows one
tick per session - their content is CLOSED (residual accepted, decisions s334); their ticks are
deferred to the next two sessions. The T69 family is otherwise complete: T69a [x] (s322),
T69c/T69c1/T69c2 [x] (s329/s333), T70 [x] (s328).**

What happened this session (s334): the handoff's option (a) - ONE more round of single levers on the
f594 R bands - was run as THREE single-lever rounds, all measured with out/t69b2/bands.py and all
REVERTED, so option (b) applied and the tree question was settled:
- Round 1, TINT cool stop 0.35 -> 0.20 + warm mid/top stops: R p50-70 blue share 0.52 -> 0.31
  (toward the original's warm fringe) BUT L p30-50 blue 0.91 -> 0.82 vs the original's 0.89 - it
  trades the landed bluer-shadow goal (s326) for the accepted R warmth. Reverted.
- Round 2, narrow cool->warm transition (cool stop stays 0.35, warm stop at 0.45): same L-shade
  regression. PROOF that the L window's shade faces and the R window's lit lobe faces occupy the SAME
  shade-value range (s > 0.35): the vertex tint multiplies albedo, so the cool tint is right under the
  cool shade light and wrong under the warm sun at the same s. NO TINT reshape can warm the lit lobes
  without re-blueing the shade faces. This is the s328 "fill/hemi coupling family", proven
  shape-independent. Reverted.
- Round 3, map sunColor #ffdec9 -> #ffd6bc (s16 AND s17 identical): DUD - R p50-70
  (159,151,166) -> (157,149,164). decomp.js shows why: the band is the stand-in wedge shadows'
  penumbra (hiding the 183 stand-ins moves it to (203,187,188), warm-bright; the trees ADD +21 R to
  it), and the wedge's place/length are verified (T70's soft edge + the map shade gate + B factors).
  Reverted.
- Code is now BYTE-IDENTICAL to the s333 baseline (git diff empty). Full check run at the end:
  out/check-s334.log 69 PASS / 0 FAIL (only player timing 9.3 -> 9.2 s vs the session-start baseline
  run, both PASS). shots/still/0594.jpg re-rendered at 8 samples; its bands match the baseline within
  +-2. Fresh 3x side-by-side out/t69b2/s334-sbs-R-3x.png (original left, remake right) documents the
  residual visually: the original's lobe faces read warm cream with blue only in the deep creases,
  ours read lavender over the whole face.

## NEXT STEP

The loop picks the first [~] task: **T69** (the parent; its children's content is CLOSED - verify
that and tick it, a light session), then the session after ticks **T69b** (same: verify + tick).
Do NOT redo the s334 lever rounds or reopen the residual - it is accepted and closed (decisions
s334). After those two ticks the remaining [ ] tasks are: **T64 The closing light's grain and the
band's gold (S17, f634-674)** - its note says T65 (done) already retook the blur and gave the sparks
new sizes/strengths/tints, so MEASURE AGAIN FIRST (`still f645 f660 f670` crops beside
reference/frames/645/660/670.jpg before changing anything; changes under k and tf >= 634 only, or in
S17's light line, then verify backdrop + map) - then T68 (S15 polish residuals), the review tasks
T19, T20, T21, then T47, T22. Do NOT reopen the closed levers listed below.

## Verification state

- out/check-s334.log = last full check (69 PASS / 0 FAIL), run THIS session against the current code
  (byte-identical to the s333 baseline; the session-start baseline run is out/check-s334-base.log and
  the two differ only in the player timing line, both PASS).
- shots/still/0594.jpg on disk = current code (re-rendered s334 at 8 samples).
- out/t69b2/: bands.py (band means - the stable signal), decomp.js (works: buffers differ per hide;
  decomposes a window into stand-in / tree / ground contributions), floor-probe.js, hide-probe.js;
  s334-sbs-R-3x.png = fresh 3x R-window side-by-side (the residual, documented).
- out/t69c/: crop.py (6x side-by-side cropper; FEET table from mapthings.js), probe-s332.py,
  housefront.py; the 560/594-{bell,wreath,beanie,house}.png 6x crops are CURRENT. 560-house-front12x.png
  is STALE (glowing sign) - use *-housefront8x-fresh.png.

## Carry-forward gotchas (still apply)

- **s334: the map tree's TINT table cannot fix the f594 R lit-lobe band without regressing the L
  shade faces - they share shade value s > 0.35 and the tint multiplies albedo (cool tint right under
  cool shade light, wrong under warm sun at the same s). The R p50-70 band is the stand-in wedge
  shadows' penumbra (decomp.js: hide-stands -> (203,187,188)). Do not retry TINT reshapes, map
  sunColor, or sun-wobble for the bands; the residual is CLOSED and accepted.**
- **s334: decomp.js (out/t69b2) is the way to attribute a window's gap: A_base / B_noStands /
  C_noTrees / D_neither, each after a fresh seek. It works (buffers differ per hide) - the s331
  identical-buffer readPixels problem was that script, not the technique.**
- **s333: the map house sign is a PALE band at ALL map frames (f560 AND f594); the panes light at
  f594. The glowing lit sign is the standing house's (S12/S13) and stays. A stale 12x crop showed a
  glowing map sign - always regenerate from the current stills before judging.**
- **s332: paint() applies bg() itself - paint callbacks return DISPLAY 0-255; feeding it bg()'d
  triples double-backgrades to black (the torus read 0.017 flat). The merged-leaf loop writes COL
  directly from bg()'d BASE and is correct.**
- **s332: the map wreath is a plump donut (R 28.5, T 15) + surface leaf shell; the task's R 23.6 /
  T 8.6 cannot build the original's 16-18 px/side band and inner-shell leaves are occluded by the
  tube from the high camera - do not retry inner shells, centreline roots or free 3D leaf
  directions. The torus still MUST carry position.y = CY (s331).**
- **s332: the map-house chimney's V skirt was the box's own bottom edges; the snow heap at y 58
  covers most of it. If it still reads, raise the heap or shorten the box - do not lengthen the box.**
- **s331: the bell gold/rim/band triples are the original's RENDERED amber, not the spec's cream;
  do not revert them without a new probe showing the original's cone at ivory somewhere.**
- **s330: bell bow = flat extruded plates (NOT oblate spheroids), holly IN FRONT of the bow at z 8.
  The cone top is 36.5 so the bow sits on it.**
- **s330: house porch/door/arch: porch block 12.6x23x7 at y 11.5 with posts at z 31.6 and ring at
  z 31.2 - the posts/ring sit IN FRONT of the block (block front face z 30.7), else they embed.**
- **s329: redFix() is per call site in the respecified models; do not put it in bg() (the gates'
  colours are verified). The gift bow's final geometry is 150/30 deg, 0.5L middles, knot at
  (0,34.6,7) - closed. The gift card is at z 19 - do not lower it into the box corner.**
- **s328: the map sunWobble is 0.18 (s16 AND s17 identical). It softens the wedges (done-when of
  T70) and moves NO f594 band; do not raise it for the bands, and do not judge it with the
  steepest-rise probe (unstable) - use the crops out/t70-crop2-*.png recipe.**
- **s327: skyShadow is BLIND to the wedge - the sky light (2.5,9,-2) is near-vertical, the stand-ins'
  sky shadows lie under them, and the wedge (sun shadow, +x) is not in that shadow map.
  Do not retry skyShadow for the wedge. hemi 0.30 = the r4 coupling at half strength. The
  dark-band floor is accepted; T69b2's R-band gap is the lobe tint (s328/s334), also accepted and
  now CLOSED.**
- **s327: the task's R p50/p70 triples differ from the reference/frames/594.jpg read by up to 13
  in B; the frame is the canonical reference - quote both point medians, steer by the bands.**
- **s326: the floor probe (out/t69b2/floor-probe.js) is the way to price a light lever: pin the
  light's intensity with Object.defineProperty(get/set, configurable) so applyLight's rewrite is a
  no-op, hide the trees (ALL parts - the MeshBasic firIn cone #2c3128 ignores lights and must be
  hidden by colour), fix the masks from the baseline config, seek 8 samples per config. The
  old fillT-based tree finder must say 0.020 now (map snow fillT), not 0.028.**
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
  single fresh seek + readPixels DID match the still. Re-seek and re-probe before trusting a hide-test
  baseline.**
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
- **s318: the map light line (.52/.40/.10/1.0/.60 since s324, sunWobble .18 since s328, sunColor
  #ffdec9) in s16 AND s17 - keep the two identical.**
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

- out/check-s334.log = the last full check (69 PASS), run s334 against current code;
  out/check-s334-base.log = the session-start baseline run (identical except player timing).
- out/t69b2/ = bands.py (band means, the stable signal), decomp.js (stand/tree/ground decomposition),
  floor-probe.js, hide-probe.js, s334-sbs-R-3x.png (fresh 3x R side-by-side), older s32x crops.
- out/t69c/ = crop.py (the 6x side-by-side cropper; FEET table from mapthings.js), probe-s332.py,
  housefront.py (fresh 8x housefront); the per-model 6x crops 560/594-{bell,wreath,beanie,house}.png
  are CURRENT renders. 560-house-front12x.png is STALE (glowing sign) - use *-housefront8x-fresh.png.
- out/t70/, out/t69b-pct.py (unstable points) as before.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  560/30, { samples: 4 }); ... })()" --t 18.67` (ALWAYS seek first; THREE from window.__dbg.THREE;
  film handle window.__dbg.film; trail handle window.__trail; scene window.__dbg.scene).
  window.__trail.path is the UNEXTENDED trail (405 pts, 40.34 m); the ribbons run over the
  extended path (44.94 m). F.objects.<name> = the wrapper group; the mapthings model is the child
  with userData.mapThing; the standing model's children are hidden on the map by main.js.
- In-page geometry probes: traverse F.objects.wreath and read geometry.attributes.color min/max/NaN
  to catch degenerate vertex colours (the s332 black-torus bug); project every mesh vertex
  (camera.project after cam.updateMatrixWorld) to find which mesh draws an artifact.
- readPixels on the page canvas works but returned IDENTICAL buffers for every hide in the s331
  hide-test (stale/wrong context) - prefer the projection probe or a fresh still for identity;
  decomp.js's readPixels DID work (s334).
- Pixel probes of reference/frames vs shots/still (PIL, point rows) are the cheap way to judge the
  small map presents' colours. At 6x the remake reads slightly larger than the original, so identical
  coordinates can hit different features: confirm with a 10-12x crop before believing a probe
  mismatch.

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
  mapthings.js: `node --check` only (it builds canvases at call time, not import time).
- check's colour grid replicated in python (out/s268 cell maps).
- s307's edge-softness recipe: PIL 10-90 width of the luminance step across a house silhouette.
- reference/keys.json is ONE huge line - never grep it raw; use python json to read a frame.

## Failed / closed levers (do not retry blind)

- s334 (T69b2): TINT reshapes (cool stop down; narrow cool->warm transition) - CLOSED, they trade the
  landed L-shade blue for the accepted R warmth (same shade-value range, proven); map sunColor warm -
  CLOSED, DUD (the band is the wedge penumbra, not lit faces). The f594 R-band / percentile-tail
  residual is CLOSED and ACCEPTED with T69b/T69b2/T69.
- s333 (T69c2): nothing new failed - the s332 edits checked clean. The stale glowing house sign was a
  render artifact, not a code bug; regenerated crops are correct.
- s332 (T69c2): wreath leaf shells - centreline roots (s331 wire), free 3D directions (s330 hanging
  arcs), inner+outer two shells at R 28/30 (inner shell occluded by the tube from the high camera,
  hole stayed 40+ px) - ALL CLOSED, plump donut + surface shell is the landed approach. Bell bow
  bottom notches (white holes) CLOSED. Uniform 520 leaf angles (spiky brush) CLOSED -> 26 clusters.
- s331 (T69c2): the bell cone's ivory read is NOT a light bug and NOT the bow shadow - albedo
  resaturated, closed. The wreath's hanging arcs were the unshifted torus, NOT the lower tufts -
  closed. readPixels hide-tests on the wreath returned identical buffers - closed, use projection.
- s330 (T69c2): bell bow as oblate-spheroid lobes (round cherries) and holly BEHIND the bow (thin
  spikes) - CLOSED, flat plates + front holly. Wreath leaves with free 3D directions on the lower
  arc hang as detached arcs - CLOSED.
- s329 (T69c1): the gift bow's 0.85L diagonal loops (paddles/ears) and the lid cross-ribbons -
  CLOSED at 150/30 deg, 0.5L, no lid cross. The gift card z 15-16 embeds in the box corner - z 19.
- s328 (T70): sunWobble 0.18 is the FINAL map wobble; the steepest-rise probe is UNSTABLE.
- s327 (T69b2): skyShadow 1.0 dud; hemiInt 0.30 net regression; the dark-band floor ACCEPTED.
- s326 (T69b2): fillInt 1.15 and hemiInt 0.20 reverted; the r3 state (lavender fillCol #9a94b8 +
  fillT .020) is the baseline; the fillT RAISE would fight the creases (they are the fillEm).
- s325 (T69b2): sunWobble 0.16, per-shot skyWobble 0.14, skyShadow 0.90, fillInt 1.30, sunInt 4.10,
  the 0.75 tint stop cooler, the dark tint stop x0.85 - ALL reverted.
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

## Residuals accepted, not tasks

the dark-band value floor (+14..+23 B, s327); the R p50-70/ p70-100 lobe-tint + wedge-penumbra gap
(s328/s334, CLOSED with T69b2); the cap and widened scallops read smoother/more moulded than the
original's lumpy ones (T69b popcorn lineage); the bloom spike at the bell's gold at f582 (T64);
the gate-stand-in shadow's blue slab left of the groove at f526-540; our fringe reads darker olive
than the original's lit yellow-green; the 2027 gate's shadow reads fainter than the original's at
sunWobble 0.18 (s328 trade); the gift bow is a compact two-lobe mass, slightly smaller than the
original's (s329); the house reads a few percent larger than the original's at 6x (inside the size
gate's band); the map wreath's band reads ~+15% brighter with cleaner edges than the original's deep
fluff and its chimney heap still shows a small brown V at 12x (s332).