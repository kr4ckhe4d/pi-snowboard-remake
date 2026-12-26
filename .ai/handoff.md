# Handoff

## Current state (session 340 end)

**T68 is [x] DONE (this session, s340). No task-level `[~]` remains anywhere: the first `[ ]` is
T19 (review S01 to S06). The next session starts a fresh review task.**

What happened this session (s340):
- Session-start check out/check-s340-t68.log (code as s339 left it, plume n 1300): 69 PASS / 0 FAIL.
  The only diffs vs the s339 baseline were spray 1->3 of 20 (f345 + f512 + f514 cells, cap 3,
  still PASS - exactly AT the cap), the furrow gate gaining a 1-miss note at f522 (cap 1), player
  timing and +-0.01 structure wobble.
- Ran the handoff's OPTIONAL plume see-through round: src/shots/s15.js throw 3 n 1300 -> 700
  (op 0.07 untouched - it is DEAD once n saturates; the count is the lever). Measured with
  out/t68/colprobe.py (new: column means y 760-860 over x 200-340, reference/frames vs
  shots/still) and crops out/t68/r7-plume512.png / r7-plume516.png: the band's soft diagonal wall
  with grains on it now shows through at f512/516 - the original's character (dark mottled band
  left of the bright powder bank), NO hard stripe. And the f522 furrow dip recovered: region
  x240-290 remake 177.4 vs ref 176.8 (was 184.6 at n 1300), so the furrow gate's miss note is
  gone.
- Final check out/check-s340-t68-n700.log: 69 PASS / 0 FAIL, exit 0. Diff vs the s339 baseline:
  ONLY spray 1->3 of 20 (still PASS at its cap), player timing, S01/S15 structure +-0.01. No line
  that passed at session start fails.
- Done-when sheets looked at side by side: shots/compare/moments-1.jpg (compare f504 f509 f512
  f516 --samples 8): soft low heaps at both post bases at f504/f509/f516, the f504 apron skirt ~
  the original's width, no hard band stripe inside the powder region at f512/516.
- S16/S17 re-looked after the shared heap edit (NEXT STEP 4 of the s339 handoff): compare S16 S17
  sheets (shots/compare/S16-*.jpg, S17-*.jpg regenerated 07:35) + 6x crops out/t68/r8-postL540.png
  / r8-post560.png. All S16/S17 gates identical to baseline; posts/balls/cloth read like the
  original at map distance. Residual seen and ACCEPTED: at f540 the mound is ~3 px of
  same-coloured snow where the original shows ~8 px of bulge and the post tip reads a touch
  exposed - the flat cap (scale y 0.7, sunk -0.015) is what the f504 close read needed.
- T68 ticked [x] with a session-340 NOTE in tasks.md; the n-700 rationale is in decisions.md.

## NEXT STEP (session 341)

1. Start **T19** (the first `[ ]`, deps all `[x]`): review S01 to S06 with compare / strip /
   still --samples 48, fix what keeps a shot below 4 in any rubric line. Its text carries an
   outside-view list (S02 rider almost black / sun missing, etc.) - read it and .ai/project.md's
   rubric first. T20/T21 follow in later sessions; T47 and T22 close the project.
2. BEFORE touching anything in S15's f503-f526 powder: the spray gate sits at its 3-frame CAP
   (f345 + f512 + f514) and the furrow gate at its 1-miss cap history. Adding or re-thickening
   white powder below the horizon in f512-516 FAILS spray; re-running a full check after any S15
   powder edit is mandatory. The plume n is FINAL at 700 (do not raise it: the f522 furrow dip
   and the wall see-through are why 700 beat 1300).
3. The remaining accepted residuals (handoff last section) are not tasks; do not re-open them
   without a new measurement that shows a gate actually at risk.

## Verification state

- out/check-s340-t68-n700.log = CURRENT code, 69 PASS / 0 FAIL, exit 0. out/check-s340-t68.log =
  session-start (n 1300), also 69 PASS. out/check-s339-base.log = the s339 baseline (69 PASS).
- shots/still/0512/0514/0516/0522/0540/0560.jpg = CURRENT code, 8 samples.
- shots/compare/moments-1.jpg = the four done-when sheets (current code); S16-*/S17-* regenerated.
- Crops on disk: out/t68/r7-plume512.png, r7-plume516.png (n 700 wall see-through), r8-postL540.png,
  r8-post560.png, r8-postbase540.png, r8-postbase560.png (map-distance post bases), plus the s339
  r1..r6 crops and h516-* hide-test files. out/t68/colprobe.py = the column-mean probe.

## Carry-forward gotchas (still apply)

- **s340: the spray gate is at its 3-frame cap (f345, f512, f514) and the plume n is FINAL at 700.
  Any S15 powder edit that adds white below the horizon in f512-516 fails spray; any edit that
  thickens the plume again re-closes the f522 furrow dip (furrow gate cap 1 miss). Full check after
  every S15 powder edit.**
- **s340: at map distance (f540-594) the post mound is ~3 px of same-coloured snow and the post
  tip reads a touch exposed vs the original's ~8 px bulge - ACCEPTED; do not "fix" it by growing
  the mound (the f504 close read depends on the flat cap).**
- **s339: in the powder pools the per-sprite op is a DEAD lever once n overlaps saturate the
  alpha (3100 sprites at op 0.07 still rendered an opaque mass; 0.17/0.13/0.07 were
  pixel-identical). The COUNT is the lever (n 1300 opened the mass, n 700 re-opened it to the
  wall see-through). Do not chase plume transparency with op.**
- **s339: s15 group (window.__film s15snow, found by the patch's position.count === 45451)
  children are [0] band, [1] patch, [2] apron, [3] clumps. Hide-test recipe: out/t68/hide516.js
  (seek samples 2, hide, re-seek, drawImage the region to a data URL).**
- **s339: the f512/516 "hard stripe" is TWO things: the band's dark wall (soft diagonal, ~20 px
  left of the original's) and the patch bank's shade edge at x ~213-250. At n 700 the wall shows
  through as the original's character; the patch shade edge remains.**
- **s338: T64's levers all live in src/trail.js update() behind kb (0 until f634). Do not add a
  lever that is not kb-gated; uOffK is a DEAD lever for the far grains - closed and accepted.**
- **s337: the defocus disc is ~15 px diameter: a sprite of d px loses its post-blur peak by
  (d/15)^2. Do NOT grow the spark sprites under kb; fix grain by strength and density, not size.**
- **s337: `flat` is a reserved GLSL keyword - the PT_FRAG falloff variable is named `disc`.**
- **s337: grain probe regions must exclude the greeting boxes (map.json greeting line1
  [42,552,672,670], line2 [170,676,548,716]) and the tree rows; out/t64/probe4.py classifies by
  trail distance (>30 px = far).**
- **s337: check's map gate `fine` cell at f660 is the only gate inside T64's frame range; it
  passes with the r8 values. `wide`/`glow`/`gold` measure 618, `groove` 560 - all kb=0 there.**
- **s336: the T69 family is fully closed. No new lever rounds for the trees.**
- **s334: the map tree's TINT table cannot fix the f594 R lit-lobe band without regressing the L
  shade faces; the residual is CLOSED and accepted.**
- **s334: decomp.js (out/t69b2) attributes a window's gap: A_base / B_noStands / C_noTrees /
  D_neither, each after a fresh seek.**
- **s333: the map house sign is a PALE band at ALL map frames; the glowing lit sign is the
  standing house's (S12/S13). A stale 12x crop showed a glowing map sign - regenerate first.**
- **s332: paint() applies bg() itself - paint callbacks return DISPLAY 0-255. Double-bg() turns
  things black.**
- **s332: the map wreath is a plump donut (R 28.5, T 15) + surface leaf shell; the torus still
  MUST carry position.y = CY.**
- **s332: the map-house chimney's snow heap at y 58 covers most of the V skirt - raise the heap
  or shorten the box, do not lengthen the box.**
- **s331: the bell gold/rim/band triples are the original's RENDERED amber, not the spec's cream.**
- **s330: bell bow = flat extruded plates, holly IN FRONT of the bow at z 8; cone top 36.5.**
- **s330: house porch block 12.6x23x7 at y 11.5 with posts at z 31.6 and ring at z 31.2 -
  posts/ring IN FRONT of the block front face z 30.7.**
- **s329: redFix() is per call site, not in bg(). Gift bow final geometry 150/30 deg, 0.5L
  middles, knot (0,34.6,7); gift card at z 19.**
- **s328: the map sunWobble is 0.18 (s16 AND s17 identical). Judge it with the out/t70-crop2-*.png
  recipe, not the steepest-rise probe.**
- **s327: skyShadow is BLIND to the wedge; hemi 0.30 = the r4 coupling at half strength; the
  dark-band floor is accepted; T69b2's R-band gap is the lobe tint, accepted and CLOSED.**
- **s327: the task's R p50/p70 triples differ from reference/frames/594.jpg by up to 13 in B; the
  frame is canonical - quote both, steer by the bands.**
- **s326: fillMat (src/shadefill.js): fillCol changes the fill's HUE at the same fillT luminance;
  the map snow's fill is #9a94b8 @ .020 (lavender).**
- **s326: the tree shade's blue is hemi-LIT; do not cut hemi/sky/amb to darken the wedge without
  checking the L mids.**
- **s326: judge T69b2 with bands.py (band means), not single-pixel percentile points.**
- **s325: the wedge's brightness floor is the unshadowed fill+hemi+amb; bare lit ground matches
  the original's top band at fill 1.50.**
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
- **s321: a ground-shader shade channel CANNOT shade the groove at f526-540; a broad uniform
  albedo band renders a flat periwinkle slab (forbidden).**
- **s320: the furrow gate passed only partly via tree-shadow wedges; any shade change re-trades
  it. The page cannot fetch /reference (403).**
- **s319: the groove strip's straight table is used AS IS as linear multipliers; the RING MEDIAN
  (gate) sits at 4.74 vs the original's 6.40 - do not chase the median.**
- **s319: the groove strip's winding is (r0, r1, r0+1, r1, r1+1, r0+1); the shadow copy needs
  customDepthMaterial with inject(); uEndZ/uWidth/uHeapK are shared uniforms.**
- **s318: the map light line (.52/.40/.10/1.0/.60, sunWobble .18, sunColor #ffdec9) in s16 AND
  s17.**
- **s318: the map gate's `groove` = L at 32 px from map.json's trail minus min L over rings
  0-10 px (cap 12); `wide` <= 14 px at 618; `glow` >= 3; `gold` >= 10.5; `shade` <= 17% at 618.**
- **s317: row trees wear look "row"; s = w / 0.94; sy = h / (2 s); do not scale by
  rowNativeWidth(). After any structural edit of tree.js grep the export list.**
- **s316: the standing gates' digit plane MUST be enlarged to the ink bbox; the small gates stand
  at y0 with NO sink and NO size track.**
- **s315: T66a's camera table, fov track, mapSize tables, standing-gate places and stand-ins are
  TYPED and verified; the 554/555 seam keeps the SAME lens (.011), focus (12), fov (40.85).
  `fov` is a function of the frame; main.js reads it in poseBoardEdge and applyShot.**
- **s315: on the map the gates cast NO shadow of their own; the upright stand-ins cast until
  f542, the old small ones from f543 (SHADOW_S in S16, 1 in S17).**
- **s314: the resting map is SHARP - do not re-blur S16/S17.**
- **s313: any hide-test must `await F.seek(t, {samples:1})` after every visibility change.**
- **s312: the powder throws MUST stay above the draw-range/needsUpdate loop in effects.js
  update().**
- **s312: patch mesh = position.count === 45451 (now the apron is 845, band 3473, clumps 240);
  clumps = isInstancedMesh count 49; furrow band = s15 group children[0]. Probe: seek first,
  then readPixels (y flipped).**
- **s310: the S15 background block in background-data.js is HAND-TYPED; the post meshes cast no
  shadow by design (the unseen cylinder in banner.js does).**
- **s311: lookup() in src/s15fx.js requires ASCENDING tables by its first column.**
- **s309: the rightside rule flags FrontSide shapes with negative signed volume AND DoubleSide
  shapes whose stored normals point against the winding. (The s15fx apron is wound (a,c,b)
  because r x theta = -y: the same mistake would hide it.)**
- **s308: the boot's turn-towards-the-legs weight cosine is the pose turn ps[6] ALONE.**
- **s307: the sharp gate measures S16 house/wreath/bell/banner2027 at keys 534-550 through OUR
  projected boxes; S17 excluded; labels gate frames all <=522. Lens CoC_px ~ 1718 * A * |1/fd - 1/z|.**
- **s306: COMP_FRAG ends with the srgb + pow line - after ANY post-chain edit run still f9 + a
  pixel probe. compose() runs the disc chain ONLY when uR > 0.001.**
- **s305: the fps gate plays only the first ~4 s; the colour gate has NO colour cells at
  S16/S17.**
- **s303/s304: treeGeometry cache key `variant|lightsOut|skirt` (row key row|b). Map geometry
  seeded 809/811; row 913/917. The eow coat lathe and garland rings exist ONLY for skirt > 1.**
- **s302: s0102bg groups must hide the OTHER shot's group every applyShot; hill vertex colours
  rewritten every frame in view space. solve-sky MUST run per shot (ONLY=Sxx).**
- **T51: s15fx lofts' winding; S15 banner albedos with userData.t51Base; edgeLine hidden in S15;
  trail visible from 526; board underside texture GLOBAL; sky-corners S15 TR hand-edited.**
- **T46: stocking boot = chord-ellipse loft; withLabel 4th arg = lit colour.**
- **T50: boot outline table in bgOuter units; THE NECK TUBE'S MIDDLE CONTROL POINTS ARE
  LOAD-BEARING.**
- **T49: props NOT in window.__film.objects; BASE_SCALE {snowman 1.3}; S15's seven props carry
  hold: 525. The post SNOW HEAPS are banner.js extras - T68 owned their read (done s340).**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m
  mid-shot while in frame is a miss (cap 2); skips F.objects + thingPart.**
- **Board/deck/pose math closed: board Euler YXZ; boot toes along board LOCAL Z; HIPS 0.072.**
- **S12 forest wall CLOSED by decision (s269); s262 shade calibration load-bearing.**
- **T42 band: tail collapse targets the HIGHEST visible row; band mesh found by
  material.polygonOffset && side===2; eval seek = window.__film.seek; FPS 30.**
- **T41: shade edge = table edge - 1.6; ray-missing clamp 160 m; hill trees cast no shadow.**
- **T47: lips ring shared; lp.scale = thing scale * min(1,10/d); vertex colour inner 0.12 -> 1.**
- **T40: banner cloth position.y written EVERY frame by the scale loop; the end-of-applyShot
  reset loop skips scen AND hill names - keep.**
- **T39: place values functions/tracks; map block ORDER: extras copy position AFTER the lean
  shift.**
- **T38: per-shot state on the wrapper `e`, never the entry `d`. T37: fragment pixel from
  vClip/w.**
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
  fillT 0 kills fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; noCut
  keeps albedo; fillCol overrides hue at fillT luminance; shadeFill runs at init AFTER
  makeCapybara; fillMat early-returns if emissive > 1e-4. shadeFill is NOT run on the mapshadow
  group. (The s15fx apron material copies this pattern: nofill, ground colour every frame.)**
- **T43 stay drift 1 miss accepted; spray gate S01 f24/28/30 + S10 f345 levers CLOSED. The spray
  gate's 20 cells include f512 and f514 (horizon 620): white 20-px fields below it where the
  original shows plain snow count - the plume/apron edits live in that window and the gate is AT
  its 3-frame cap (s340).**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287)
  and S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks
  (s288). S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-s340-t68-n700.log = CURRENT check (69 PASS). out/check-s340-t68.log = session-start.
- out/t68/: colprobe.py (column means y 760-860 x 200-340, ref vs still), r7-plume512/516.png
  (n 700 wall see-through), r8-postL540/post560/postbase540/postbase560 (map-distance post
  bases), hide516.js + h516-*.jpg (the f516 hide test), r1..r6 crops.
- out/t64/ = crop.py (side-by-side cropper: frame x0 y0 x1 y1 zoom out - NOTE the zoom is
  argv[6], the out path argv[7]), probe4.py, probe5.py, stack2.png.
- out/t69b2/ = bands.py, decomp.js, floor-probe.js, hide-probe.js.
- out/t69c/ = crop.py (6x), probe-s332.py, housefront.py.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  516/30, { samples: 4 }); ... })()" --t 17.2` (ALWAYS seek first; THREE from window.__dbg.THREE;
  window.__dbg.{scene,camera,film}; window.__fx.dbg = the point pools (powderShade/powderLight/
  powderGrain .pts); window.__trail.path is the UNEXTENDED trail). F.objects.<name> = wrapper.
- Column-mean probes (PIL, reference/frames vs shots/still) are the cheap way to judge the S15
  powder/wall columns: y 760-860 over x 190-340 at f512/516, y 790-880 at f504/506 (careful:
  the board itself sits in that row at f504). out/t68/colprobe.py does this for f512/514/516/522.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document; s15fx.js, s0102bg.js,
  mapshadow.js, film.js, greeting.js and shots/s17.js import fine in node; trail.js imports
  text.js - avoid it in node scripts; tree.js runs in node as-is.
- check's colour grid replicated in python (out/s268 cell maps).
- reference/keys.json is ONE huge line - never grep it raw; use python json to read a frame.
- shots/ and reference/frames/ are NOT in git; compare sheets on disk can be stale - check
  mtimes before trusting one (the s340 S16 sheets were regenerated before looking).

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 240-400, write out/check-*.log;
  `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info()/camera; window.__dbg.{scene,camera,THREE,film};
  rider root = scene child NOT in __film.objects. Projecting a world point:
  `new THREE.Vector3(x,y,z).project(cam)` after `cam.updateMatrixWorld()`.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Eye-reading crop pixel positions at 3-4x has failed repeatedly (apron/plume offsets): ALWAYS
  confirm a claimed offset with a column-mean probe or a hide test before editing geometry for it.

## Failed / closed levers (do not retry blind)

- s340 (T68): the n 700 see-through round LANDED (furrow recovered, wall shows through). Do not
  raise n back to 1300 (re-closes the f522 furrow dip and the see-through); do not thin below 700
  without a sheet (the original's powder bank at f509-516 must stay). The f540 post-tip exposure
  and the ~3 px map-distance mound are ACCEPTED, not levers.
- s339 (T68): powder per-sprite op - DEAD once n saturates the alpha (0.17/0.13/0.07 identical
  at n 3100); the count n is the lever. Heap wave frequencies 10/21 rad - CLOSED (fins); the
  sphere pole spike - CLOSED by the (1-up^2) fade. Apron centre -0.35/23.40 - CLOSED (read ~50 px
  left of the board); -0.28/23.35 landed.
- s338 (T64): uOffK raised - MEASURED dead, REVERTED; far-grain residual ACCEPTED and CLOSED.
- s337 (T64 rounds): r1-r6 lever rounds all regressed (haze/pearl chains/dim grains); r7/r8
  landed; r9 dead.
- s336/s335: verification-only sessions, nothing new.
- s334 (T69b2): TINT reshapes, warm map sunColor - CLOSED. s333: stale crop artifact only.
- s332 (T69c2): wreath leaf shells, bell bow notches, uniform leaf angles - CLOSED.
- s331/s330/s329 (T69c2/c1): bell bow oblate spheroids, holly behind bow, gift bow 0.85L loops,
  lid cross-ribbons, card z embeds - CLOSED.
- s328 (T70): sunWobble 0.18 FINAL; steepest-rise probe UNSTABLE.
- s327/s326/s325/s324 (T69b2): skyShadow, hemiInt, fillInt, sunInt, cooler stops, TINT rounds -
  all reverted/closed; dark-band floor ACCEPTED.
- s323/s322/s321/s320/s318/s317: ring radii, TRAIL_LIGHT simplification, groove table ^2.7,
  Halton wobble rows, sparks at share 0, row trees by rowNativeWidth(), bright needle fringe,
  small-gate sink/size track - CLOSED.
- s314/s313/s312/s311/s309/s307/s306/s305/s304/s303/s302/s301/s300/s299: see earlier sessions'
  notes in tasks.md; none reopened since.
- s285/s284/s282/s281/s277/s276/s269/s268/s262: hex lit colours, visor/brow literals, tall boot
  redesign, jacket profile, S01 spray white, side-burst cotton balls, S12 wall/colour, shade
  calibration - CLOSED/accepted.
- s235: code copied from outside taken back; every line written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split. T34: no more solver rounds
  for S08/S01 per-shot colour.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside frame: ACCEPTED. T40 ~4 px cloth-y residual + f165 sliver ACCEPTED.

## Residuals accepted, not tasks

the dark-band value floor (+14..+23 B, s327); the R p50-70/p70-100 lobe-tint + wedge-penumbra gap
(s328/s334, CLOSED); the cap and widened scallops read smoother/more moulded than the original's
lumpy ones; the bloom spike at the bell's gold at f582; the gate-stand-in shadow's blue slab left
of the groove at f526-540; our fringe reads darker olive than the original's lit yellow-green;
the 2027 gate's shadow reads fainter at sunWobble 0.18; the gift bow is a compact two-lobe mass;
the house reads a few percent larger at 6x; the map wreath's band reads ~+15% brighter and its
chimney heap shows a small brown V at 12x; T64's between-bulge band 234-239 L vs 224-232 and its
far grains read 0 in ours (uOffK DEAD, ACCEPTED and CLOSED);
s339: the S15 band's dark wall sits ~20 px left of the original's groove wall at f509-516 (at
n 700 it shows through as the original's character but still ~20 px left) and the patch bank's
shade edge at x ~213-250; the apron skirt is a touch flatter and whiter than the original's
fluffy one;
NEW s340: the spray gate sits at its 3-frame cap (f345/f512/f514) - a margin, not a residual to
fix now, but a trap for any future S15 powder edit; the plume bank still reads ~15-30 brighter in
the column means (rem 213-227 vs ref 171-212 at f512-516) though its character (dark wall +
bright bank + grains) matches; at map distance f540-594 the post mound is ~3 px of same-coloured
snow (original ~8 px bulge) and the post tip reads a touch exposed.