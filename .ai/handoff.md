# Handoff

## Current state (session 337 end)

**T64 is [~] PARTIAL (this session, s337): the closing light's grain and the band's gold re-landed
inside the recipe, all changes kb-gated so every frame up to f633 is bit-identical. One residual
round left (the original's sparse mid-distance grains still read 0 in probe4 W1/W2).**

What happened this session (s337):
- Bookkeeping: the s336 NOTE said "T69b is now [x]" but the checkbox was never flipped; flipped it
  to [x] (commit 8232437), logged in decisions. T69 family fully closed, no [~] remained.
- Session-start check out/check-s337-base.log: 69 PASS / 0 FAIL, BYTE-IDENTICAL to s336/s335/s334.
- T64: re-measured first per Claude's note (still f645/660/670 --samples 8 beside
  reference/frames/645/660/670.jpg; out/t64/crop.py side-by-side croppers, probe.py band top-60,
  probe4.py grain components classified by distance to map.json's trail, probe5.py band profiles).
  Eight lever rounds (r1-r8 in src/trail.js, all multiplied by kb = clamp((tf-634)/6,0,1)):
  landed state = sparks uBlurK (1+3.4k, 1+2.4k, 1+1.3k) [r0 values kept], uGain 1-.25k,
  uSizeK 1-.25k, uOffK 1-.65k, uSoftK .5k; beads alphaExpr "uK * 1.1" with uSizeK 1+2.2k,
  uSoftK .5k; core lerp to (1.00, .66, .30) at kb 1, glow *(1-.3k), wide *(1-.5k).
  New point uniforms uOffK/uSizeK/uGain/uSoftK (defaults 1/1/1/0 = identity) in PT_VERT/PT_FRAG
  and pointCloud(); PT_FRAG mixes the flat disc against exp(-3 r r) by uSoftK.
- Result at 645/660/670 (out/t64/Z-*-final.png, A-*-final.png): grain is sparse soft 8-12 px warm
  blobs hugging the line (band core (250,244,234) R-B 16, bulge contrast +10..13), band continuous
  warm gold-cream with bead bulges, no flat white discs off the line. check
  out/check-s337-t64.log 69 PASS / 0 FAIL; the ONLY line that moved vs baseline: S17 colour
  4.7 -> 4.6 (improvement). f594 re-rendered: bands.py exact (L p30-50 (98,96,119) blue .91,
  R p50-70 (158,151,166) blue .49, R p70-100 (203,190,193)) - frames <=633 untouched.
- LEFT (the one round): probe4 W1/W2 (open snow >30 px off the line): orig far comps n=7/3 with
  peak L 235-236, eq 4-13 px; remake 0. The far group at uOffK .35 is still under the probe
  threshold. Round: uOffK 1-.65k -> ~1-.5k, re-render f645/660/670, probe4 645, look at the Z
  crops; if the far grains read at the original's dimness and the band keeps its gold centre with
  no scattered discs, tick T64 [x]; otherwise accept and tick with a note.

## NEXT STEP

1. T64's residual round above (one uniform value + three stills + probe4 + two crop looks).
2. Then the remaining [ ] tasks in order: T68 (S15 polish residuals), T19, T20, T21 (reviews),
   T47, T22.

## Verification state

- out/check-s337-t64.log = check AFTER the T64 edits (69 PASS / 0 FAIL); out/check-s337-base.log =
  session-start (byte-identical to out/check-s336-base.log, s335, s334). Diff base->t64: only
  "S17 colour 4.7 -> 4.6".
- shots/still/0645.jpg, 0660.jpg, 0670.jpg = CURRENT code, 8 samples (r8/uOffK .35). 0594.jpg and
  0618.jpg re-rendered this session too; 0594 bands.py exact.
- out/t64/: crop.py (side-by-side cropper: frame x0 y0 x1 y1 zoom out), probe.py (band top-60 +
  off-line snow), probe2.py/probe3.py (grain components, superseded), probe4.py (grain comps
  classified by distance to map.json trail, greeting boxes excluded, WINDOWS W1/W2/W3), probe5.py
  (band along/across profiles), Z-*-r*.png round crops, A-*-final.png, stack2.png (ref 618 / ref
  645 / ours 645 / ours 660 - the stack that showed the original's f618 grains are sharp 2-4 px
  dots), mask-*.png.
- out/t69b2/bands.py still the stable f594 signal; out/t69c/crop.py for the map presents.

## Carry-forward gotchas (still apply)

- **s337: T64's levers all live in src/trail.js update() behind kb (0 until f634): sparks
  uBlurK/uGain/uSizeK/uOffK/uSoftK, beads "uK * 1.1" + uSizeK/uSoftK, core/glow/wide uColor.
  The point uniforms default to identity (1/1/1/0), so frames <=633 are bit-identical - verified
  with bands.py on f594. Do not add a lever that is not kb-gated: the map gate measures 618 and
  the done-when forbids touching earlier frames.**
- **s337: the defocus disc is ~15 px diameter: a sprite of d px loses its post-blur peak by
  (d/15)^2. The original's f618 grains are SHARP 2-4 px dots; the 8-12 px blobs at f645 are those
  dots through the disc (stack2.png). Do NOT grow the spark sprites under kb (rounds r3/r4 hazed
  the band); fix grain by strength (uGain/uBlurK) and density (uOffK), not size.**
- **s337: `flat` is a reserved GLSL keyword - the PT_FRAG falloff variable is named `disc`.**
- **s337: grain probe regions must exclude the greeting boxes (map.json greeting line1 [42,552,672,670],
  line2 [170,676,548,716]) and the tree rows; out/t64/probe4.py does the trail-distance
  classification (>30 px = far). A region that includes the greeting's anti-aliased fringe lies
  (it read 5x scatter that was mostly text).**
- **s337: check's map gate `fine` cell at f660 (LIMIT [0.7,1.5] x the original's detail) is the
  only gate inside T64's frame range; it passes with the r8 values. `wide`/`glow`/`gold` measure
  618, `groove` 560 - all kb=0 there.**
- **s336: the T69 family is fully closed; T69b's checkbox was flipped in s337 (the s336 NOTE had
  said ticked but the marker was missed). No new lever rounds for the trees.**
- **s334: the map tree's TINT table cannot fix the f594 R lit-lobe band without regressing the L
  shade faces - they share shade value s > 0.35. The R p50-70 band is the stand-in wedge shadows'
  penumbra (decomp.js). Do not retry TINT reshapes, map sunColor, or sun-wobble for the bands; the
  residual is CLOSED and accepted.**
- **s334: decomp.js (out/t69b2) attributes a window's gap: A_base / B_noStands / C_noTrees /
  D_neither, each after a fresh seek. It works (buffers differ per hide).**
- **s333: the map house sign is a PALE band at ALL map frames; the glowing lit sign is the standing
  house's (S12/S13) and stays. A stale 12x crop showed a glowing map sign - regenerate before
  judging.**
- **s332: paint() applies bg() itself - paint callbacks return DISPLAY 0-255; feeding it bg()'d
  triples double-backgrades to black. The merged-leaf loop writes COL directly from bg()'d BASE.**
- **s332: the map wreath is a plump donut (R 28.5, T 15) + surface leaf shell; do not retry inner
  shells, centreline roots or free 3D leaf directions. The torus still MUST carry position.y = CY.**
- **s332: the map-house chimney's snow heap at y 58 covers most of the V skirt - raise the heap or
  shorten the box, do not lengthen the box.**
- **s331: the bell gold/rim/band triples are the original's RENDERED amber, not the spec's cream.**
- **s330: bell bow = flat extruded plates, holly IN FRONT of the bow at z 8; cone top 36.5.**
- **s330: house porch block 12.6x23x7 at y 11.5 with posts at z 31.6 and ring at z 31.2 - posts/ring
  IN FRONT of the block front face z 30.7.**
- **s329: redFix() is per call site, not in bg(). Gift bow final geometry 150/30 deg, 0.5L middles,
  knot (0,34.6,7); gift card at z 19.**
- **s328: the map sunWobble is 0.18 (s16 AND s17 identical). Do not raise it for the bands; judge
  it with the out/t70-crop2-*.png recipe, not the steepest-rise probe.**
- **s327: skyShadow is BLIND to the wedge; hemi 0.30 = the r4 coupling at half strength; the
  dark-band floor is accepted; T69b2's R-band gap is the lobe tint, accepted and CLOSED.**
- **s327: the task's R p50/p70 triples differ from reference/frames/594.jpg by up to 13 in B; the
  frame is canonical - quote both, steer by the bands.**
- **s326: fillMat (src/shadefill.js): fillCol changes the fill's HUE at the same fillT luminance;
  the map snow's fill is #9a94b8 @ .020 (lavender).**
- **s326: the tree shade's blue is hemi-LIT; do not cut hemi/sky/amb to darken the wedge without
  checking the L mids.**
- **s326: judge T69b2 with bands.py (band means), not single-pixel percentile points.**
- **s325: the wedge's brightness floor is the unshadowed fill+hemi+amb; bare lit ground matches the
  original's top band at fill 1.50.**
- **s324: the f594 R-window blue pixels are the stand-ins' CAST shadows; the L mid band is the
  trees' own shade. Two levers, not one.**
- **s324: hide-probe's FIRST seek reads stale pixels; re-seek (samples:1) after every visibility
  change and before trusting a hide-test baseline.**
- **s324: the map light line lives in s16 AND s17 - keep identical. The map gate measures
  trail/groove/gold/names/blur at 560/618/660, NOT trees; the colour gate has NO colour cells at
  S16/S17; the per-shot shade gate had 1 miss of 3 (S05) - S16/S17 shade may trade a miss or two.**
- **s324: widening the lobes changed the map tree silhouette; map-trees.js, mapshadow.js stand-ins
  and S12's hillview are UNAFFECTED by a geometry edit, but re-look the 4x sheets after one.**
- **s323: ring radii x1.10 CLOSED; the cushion model is GONE.**
- **s322: do not "simplify" TRAIL_LIGHT back to map.json shares (metres/44.9 over the extended
  path is correct).**
- **s321: a ground-shader shade channel CANNOT shade the groove at f526-540; a broad uniform albedo
  band renders a flat periwinkle slab (forbidden).**
- **s320: the furrow gate passed only partly via tree-shadow wedges; any shade change re-trades it
  (s328's softer wedges kept it PASS). The page cannot fetch /reference (403).**
- **s319: the groove strip's straight table is used AS IS as linear multipliers; the RING MEDIAN
  (gate) sits at 4.74 vs the original's 6.40 - do not chase the median.**
- **s319: the groove strip's winding is (r0, r1, r0+1, r1, r1+1, r0+1); the shadow copy needs
  customDepthMaterial with inject(); uEndZ/uWidth/uHeapK are shared uniforms.**
- **s318: the map light line (.52/.40/.10/1.0/.60, sunWobble .18, sunColor #ffdec9) in s16 AND s17.**
- **s318: the map gate's `groove` = L at 32 px from map.json's trail minus min L over rings 0-10 px
  (cap 12); `wide` <= 14 px at 618; `glow` >= 3; `gold` >= 10.5; `shade` <= 17% at 618.**
- **s317: row trees wear look "row"; s = w / 0.94; sy = h / (2 s); do not scale by
  rowNativeWidth(). After any structural edit of tree.js grep the export list.**
- **s316: the standing gates' digit plane MUST be enlarged to the ink bbox; the small gates stand at
  y0 with NO sink and NO size track.**
- **s315: T66a's camera table, fov track, mapSize tables, standing-gate places and stand-ins are
  TYPED and verified; the 554/555 seam keeps the SAME lens (.011), focus (12), fov (40.85). `fov`
  is a function of the frame; main.js reads it in poseBoardEdge and applyShot.**
- **s315: on the map the gates cast NO shadow of their own; the upright stand-ins cast until f542,
  the old small ones from f543 (SHADOW_S in S16, 1 in S17).**
- **s314: the resting map is SHARP - do not re-blur S16/S17.**
- **s313: any hide-test must `await F.seek(t, {samples:1})` after every visibility change.**
- **s312: the powder throws MUST stay above the draw-range/needsUpdate loop in effects.js update().**
- **s312: patch mesh = position.count === 151*301; clumps = isInstancedMesh count 49; furrow band =
  that group's children[0] (s15fx, NOT trail.js). Probe: seek first, then readPixels (y flipped).**
- **s310: the S15 background block in background-data.js is HAND-TYPED; the post meshes cast no
  shadow by design (the unseen cylinder in banner.js does).**
- **s311: lookup() in src/s15fx.js requires ASCENDING tables by its first column.**
- **s309: the rightside rule flags FrontSide shapes with negative signed volume AND DoubleSide
  shapes whose stored normals point against the winding.**
- **s308: the boot's turn-towards-the-legs weight cosine is the pose turn ps[6] ALONE.**
- **s307: the sharp gate measures S16 house/wreath/bell/banner2027 at keys 534-550 through OUR
  projected boxes; S17 excluded; labels gate frames all <=522. Lens CoC_px ~ 1718 * A * |1/fd - 1/z|.**
- **s306: COMP_FRAG ends with the srgb + pow line - after ANY post-chain edit run still f9 + a
  pixel probe. compose() runs the disc chain ONLY when uR > 0.001.**
- **s305: the fps gate plays only the first ~4 s; the colour gate has NO colour cells at S16/S17.**
- **s303/s304: treeGeometry cache key `variant|lightsOut|skirt` (row key row|b). Map geometry seeded
  809/811; row 913/917. The eow coat lathe and garland rings exist ONLY for skirt > 1.**
- **s302: s0102bg groups must hide the OTHER shot's group every applyShot; hill vertex colours
  rewritten every frame in view space. solve-sky MUST run per shot (ONLY=Sxx).**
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

- out/check-s337-t64.log = check after the T64 edits (69 PASS); out/check-s337-base.log =
  session-start (byte-identical to s336/s335/s334).
- out/t64/ = crop.py, probe.py, probe2.py, probe3.py, probe4.py (the trail-distance grain probe),
  probe5.py (band profiles), Z-*-r*.png / Z-*-final.png / A-*-final.png crops, stack2.png, masks.
- out/t69b2/ = bands.py (band means; takes image paths as argv), decomp.js, floor-probe.js,
  hide-probe.js, s334-sbs-R-3x.png.
- out/t69c/ = crop.py (6x side-by-side cropper; FEET table from mapthings.js), probe-s332.py,
  housefront.py; the 560/594-{bell,wreath,beanie,house}.png 6x crops are CURRENT. 560-house-front12x.png
  is STALE (glowing sign) - use *-housefront8x-fresh.png.
- out/t70/, out/t69b-pct.py (unstable points) as before.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  560/30, { samples: 4 }); ... })()" --t 18.67` (ALWAYS seek first; THREE from window.__dbg.THREE;
  film handle window.__dbg.film; trail handle window.__trail; scene window.__dbg.scene).
  window.__trail.path is the UNEXTENDED trail (405 pts, 40.34 m); the ribbons run over the
  extended path (44.94 m). F.objects.<name> = the wrapper group; the mapthings model is the child
  with userData.mapThing; the standing model's children are hidden on the map by main.js.
- readPixels on the page canvas works but returned IDENTICAL buffers for every hide in the s331
  hide-test - prefer the projection probe or a fresh still for identity; decomp.js's readPixels DID
  work (s334).
- Pixel probes of reference/frames vs shots/still (PIL, point rows) are the cheap way to judge the
  small map presents' colours. At 6x the remake reads slightly larger than the original, so
  identical coordinates can hit different features: confirm with a 10-12x crop before believing a
  probe mismatch.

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

- s337 (T64 rounds): r1 uBlurK (1+1.5,1+1.1,1+0.7) + uOffK .2 + uSizeK .65 - grain gone, band
  smooth pale; r2 beads .8 alpha + 2.5x - bulges faint; r3 sparks grown 2.1x + uGain .5 - HAZE
  (1950 grown sprites merge); r4 sparks 1.5x + beads 3.2x alpha 1.5 - haze + discrete pearl chain;
  r5 uGain .5 size 1 - grains too dim, far 0; r6 beads alpha 1.5 - pearl chain. r7 landed: beads
  alpha 1.1 + 3.2x size, core (1.00,.66,.30), glow *(1-.3k), wide *(1-.5k), sparks uGain .75
  uSizeK .75 uBlurK 3.4/2.4/1.3 uSoftK .5k; r8 uOffK .35 (current, far grains still under probe
  threshold).
- s336/s335: verification-only sessions, nothing new.
- s334 (T69b2): TINT reshapes, warm map sunColor - CLOSED (bands are the wedge penumbra/lobe tint).
- s333 (T69c2): nothing new failed; the stale glowing house sign was a render artifact.
- s332 (T69c2): wreath leaf shells (centreline roots, free 3D directions, inner+outer shells) -
  CLOSED; bell bow bottom notches CLOSED; uniform 520 leaf angles CLOSED -> 26 clusters.
- s331 (T69c2): bell cone ivory read not a light bug; wreath hanging arcs were the unshifted torus.
- s330 (T69c2): bell bow as oblate spheroids, holly behind the bow - CLOSED.
- s329 (T69c1): gift bow 0.85L loops and lid cross-ribbons - CLOSED; gift card z 15-16 embeds.
- s328 (T70): sunWobble 0.18 FINAL; steepest-rise probe UNSTABLE.
- s327 (T69b2): skyShadow 1.0 dud; hemiInt 0.30 regression; dark-band floor ACCEPTED.
- s326 (T69b2): fillInt 1.15 and hemiInt 0.20 reverted; r3 state is the baseline; fillT RAISE
  fights the creases.
- s325 (T69b2): sunWobble 0.16, per-shot skyWobble 0.14, skyShadow 0.90, fillInt 1.30, sunInt 4.10,
  cooler 0.75 stop, dark stop x0.85 - ALL reverted.
- s324 (T69b2): rounds 10-11 (darker needle tips + brighter lit-end tint; cool fill + sunInt 3.85 +
  darker mid multipliers) - both REGRESSED.
- s323 (T69b): ring radii x1.10 CLOSED; cushion model GONE.
- s322 (T69a): nothing failed; do not "simplify" TRAIL_LIGHT.
- s321 (T67): ground-shader shade channel cannot shade the groove at f526-540; broad albedo band
  forbidden.
- s320 (T67): furrow gate not recoverable by re-raising stand-ins nor by C; 1.5 scalar on winding
  dent D CLOSED; first-index winding CLOSED.
- s318 (T67): groove table "^2.7" CLOSED; Halton 13/17 AND 19/23 wobble rows CLOSED; sparks/ribbon
  visible at share 0 CLOSED.
- s317 (T66): row trees by rowNativeWidth() CLOSED; bright needle fringe CLOSED; small-gate sink/size
  track CLOSED.
- s314 (T65): resting map SHARP; glint yellow was the T67 lavender snow.
- s313 (T63): powder grow/fade/base levers spent; s312 gray lumps f507/512 = T62 furrow band at
  grazing angle; s311 flat-band-only furrow cannot give the 8-px line.
- s309 (T61): head-box-fraction spot picking - use per-frame eye-picked spots.
- s307 (T57): focus at map centre with wide aperture CLOSED; widening lit trail glow band CLOSED;
  s306 (T55): "uR=0 bit-identical" was false once - re-verify with f9.
- s304/s303 (T56): per-tier cushion cap, crown heights, inner-ring negative cr, paraboloid dome
  tip, per-instance tint for end row, map look for end row, firIn lathe as coat - CLOSED.
  s302 (T59): torus clump deform with CY-shifted ring angle; bows at z 7.5-9 or band centreline;
  long outward cones - CLOSED.
- s301/s300 (T58): linear depth-ratio x compensation; anchoring mapOff on S17 place constants;
  camera pos/look retune at 526-540; world -Y offset on presents; uniform ridge raise; groove as
  camera fiducial; gating house show before 534 - CLOSED.
- s299: bauble u-flip; house show gate; in-page hide-tests via .visible on map children - CLOSED.
- s288: backdrop group left visible over next shot - fixed by hiding the other group every
  applyShot; do not optimize it away. s287: s286 furrow invisible from loft winding - CLOSED.
- s285: hex lit colours cannot reach (255,254,237) through post ACES; s284: task's literal
  visor/brow/muzzle values rejected.
- s269/s268: S12 wall/colour CLOSED. T18e rim sprites, T38 map tree width/fringe, T37 glints
  CLOSED. T35 backdrop greener SPRIG_COLS/fir lift/plump cushion REVERTED.
- s235: code copied from outside taken back; every line written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split. T34: no more solver rounds
  for S08/S01 per-shot colour.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside frame: ACCEPTED. T40 ~4 px cloth-y residual + f165 sliver ACCEPTED.
- s276: task's literal side-burst sizes render as cotton balls. s277/s278: S01 spray white NOT the
  mist and NOT the rider; hide-via-visible probes give FALSE readings without a re-seek.
- s281: jacket slimming regression fixed via neck tube as collar; do not widen jacket prof.
- s282: tall boot cone read accepted; do not redesign the tall boot.

## Residuals accepted, not tasks

the dark-band value floor (+14..+23 B, s327); the R p50-70/p70-100 lobe-tint + wedge-penumbra gap
(s328/s334, CLOSED); the cap and widened scallops read smoother/more moulded than the original's
lumpy ones; the bloom spike at the bell's gold at f582 (T64 family, s306); the gate-stand-in
shadow's blue slab left of the groove at f526-540; our fringe reads darker olive than the
original's lit yellow-green; the 2027 gate's shadow reads fainter than the original's at
sunWobble 0.18; the gift bow is a compact two-lobe mass, slightly smaller than the original's;
the house reads a few percent larger than the original's at 6x; the map wreath's band reads ~+15%
brighter with cleaner edges and its chimney heap still shows a small brown V at 12x (s332);
T64's between-bulge band reads 234-239 L vs the original's 224-232 and its core R-B 16 vs 23
(ACES + additive snow floor), and the original's sparse mid-distance grains (probe4 W1/W2 n=7/3,
peak 235-236) read 0 in ours at uOffK .35 - the pending round may close the last two.