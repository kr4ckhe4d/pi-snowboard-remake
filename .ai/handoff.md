# Handoff

## Current state (session 323 end)

**T69b is PARTIAL. `node tools/film.mjs check` = 69 PASS / 0 FAIL (out/check-t69b-r1.log; the
session-start baseline out/check-t69a-r0.log = 69 PASS).**

**T69b (the closing map's trees), src/models/tree.js only:**
1. mapTreeGeometry REPLACED: the loose-cushion model is gone; the tree is now the task's ring
   model - six closed scalloped snow rings (MAP_RINGS table verbatim), 108 x 13 grid (11 rows rim
   to inner end + 2 underneath), uneven half-ball lobes + a second inner row, 3-mode noise
   roughness, painted vertex shade (rim .36 / next .78 / inner .6 / underneath .18 .34, c .12/.22,
   ^1.25), needle fringe under every rim (1000 / 900*R/.5, root .35 tip .9-2.2) + crease tufts,
   lumpy cap (MAP_CAP table, 13% in three low angular modes, base x1.15), dark cone #2c3128,
   matte balls (.072, roughness .60) + eight lights on b trees.
2. lookMaterials("map"): needles #54574c, snow albedo #cfc8c2 (one step down from #d8d1cb),
   fillT .028 fillCol #b4a294, firIn #2c3128.
3. The shade's middle rows dip 0.14*sin(pi t) under the .78->.6 line and lift at the bright end
   (s0*(0.90+0.18 s0)) - the task fixes only the named rows; without these the windows read
   10-25% bright.
4. CLOSED: ring radii x1.10 (right-window p30 went the wrong way; reverted).

Verified: out/t69b-4x-{right,left}594.png + out/t69b-sbs-*-3x.png (original left, remake right):
thick lumpy snow, dark creases, olive fringe at 4x. out/t69b-pct.py (rec709-sorted brightness
percentiles - rec709 reproduces the task's original triples, mean-sort does not) reads L
(102,100,105) (127,122,128) (133,142,171) and R (132,135,154) (135,147,173) (192,174,164) vs the
original's (88,90,104) (112,117,137) (128,132,152) / (119,122,136) (159,153,153) (204,194,189):
within ~10% in luminance; the original's shadow pixels are bluer (B-R +27 vs our +3..+15) and
that blue is the scene sky light, not the tree. T69b2 owns the rest.

**T69b2 (bluer shadow + percentile tail) is the [~]-follow-up task added to .ai/tasks.md; then
T69c (the small presents), T70, T64, T68, T19-T22, T47. T69 itself is [~].**

## NEXT STEP

1. **T69b2** - the map trees' last shade: bluer shadow, percentile tail within ~5% (the six
   original triples in the task). Levers: the map light line (s16 AND s17, keep identical), the
   map snow fillCol/fillT, or a lavender tint in the tree's vertex shade. Re-probe with
   out/t69b-pct.py after every step; the 4x sheets must keep showing the lumpy snow; full check.
2. Then T69c (src/models/mapthings.js, eight presents, exact colours; look at each at 6x beside
   the original first), then T70 (wedge penumbra), T64, T68, T19-T22, T47.
3. Residuals accepted, not tasks: the cap reads smoother than the original's at 4x (a lumpy mound
   now, not a spike); our trees' lobes are smaller popcorn-scale vs the original's big soft
   scallops; the bloom spike at the bell's gold at f582 (T64); the gate-stand-in shadow's blue
   slab left of the groove at f526-540; hard stand-in wedge edges (T70).

## Verification state

- out/check-t69b-r1.log = FINAL: 69 PASS / 0 FAIL. out/check-t69a-r0.log = s322 start baseline.
- shots/still/0560 0594 .jpg = the new ring trees at 8 samples (synced with the code).
- out/t69b/: 4x-right594 / 4x-left594 / 4x-right560.png (original left, remake right),
  sbs-right-3x / sbs-left-3x.png, pct.py (the percentile probe: rec709 sort, two windows).
- out/t69/, out/t67b/, out/t67/, out/t66c/ as before.

## Carry-forward gotchas (still apply)

- **s323: the map tree is the ring model now; map-trees.js (LIST, lean, s=W/1.02, sy .84),
  mapshadow.js stand-ins and S12's hillview (mapTreeSource feet/widths, ordinary model) are
  UNTOUCHED by it - a geometry edit must keep them working. The map gate measures
  trail/groove/gold/names/blur, NOT trees; the colour gate has NO colour cells at S16/S17.**
- **s323: the percentile probe is out/t69b-pct.py - sort by rec709 luminance, read the pixel at
  the 30/50/70 percentile; mean-sort does NOT reproduce the task's original triples.**
- **s322: the light's front lives in aS = index fraction of the EXTENDED path (405 trail points +
  46 extension points, 44.94 m); TRAIL_LIGHT is METRES/44.9 - do not revert to map.json shares.
  The ribbon/point fade widths are in aS units: .002 behind / .006 ahead.**
- **s321: the strip fragment's vColor needs (vColor.r+vColor.g+vColor.b)/3.0. The shade tint's
  distance fade (full <6 m, 15% >14 m) keeps the map gate's groove cell at 4.74.**
- **s321: at f526-540 the groove under the gate windows is the strip's EXTENSION (ramped +0.09x);
  the 2027 gate stand-in's shadow (s315) is the extra blue slab left of the groove at those frames.**
- **s320: the furrow gate (across(): 180x28 -> 36x1 high-smooth, max-min L*) passed only partly via
  tree-shadow wedges; any shade change re-trades this gate. The page cannot fetch /reference (403).**
- **s320: the sun wobble pivots at the focus point, so map stand-in casters far from the focus cast
  hard-edged wedges (T70).**
- **s319: the groove's straight table is used AS IS as linear vertex multipliers, NOT ^2.7. The
  winding powers land dL* ~7-10 per index at f560; the RING MEDIAN (gate) sits at 4.74 vs the
  original's 6.40 - do not chase the median.**
- **s319: the groove strip's winding is (r0, r1, r0+1, r1, r1+1, r0+1); the shadow copy needs
  customDepthMaterial with inject(); uEndZ/uWidth/uHeapK are shared uniforms.**
- **s318: the R2 wobble rows are in film.js for BOTH lights; the map light line (.479/.504/.148/
  .30/.09) is in s16 AND s17 - keep identical.**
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

- out/check-t69b-r1.log = the s323 final (69 PASS); t69a-r0 = the s322 final. check-t67d-r1.log =
  the s321 final.
- out/t69b/: 4x-right594/4x-left594/4x-right560.png, sbs-right-3x/sbs-left-3x.png, pct.py.
- out/t69/: sbs560/570/582/594.png, tree594-4x.png, front582*.png, pathpx.json.
- out/t67b/: across.py, prof.py, sbs sheets, eval-hide.js / eval-hide2.js. out/t67/, out/t66c/,
  out/t66/, out/t65/, out/t63/, out/t62r/ as before.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  560/30, { samples: 4 }); ... })()" --t 18.67` (ALWAYS seek first; THREE from window.__dbg.THREE;
  film handle window.__dbg.film; trail handle window.__trail; scene window.__dbg.scene).
  window.__trail.path is the UNEXTENDED trail (405 pts, 40.34 m); the ribbons run over the
  extended path (44.94 m).
- Material-swap eval separates culling / normal-flip / albedo bugs in one run. Hide-test by
  traversing for material.colorWrite === false catches the map shadow stand-ins. readPixels on the
  page canvas works (y flipped).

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