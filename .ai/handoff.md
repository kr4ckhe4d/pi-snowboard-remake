# Handoff

## Current state (session 320 end)

**T67 is [~] PARTIAL. B (tree-shade stand-in factors) and C (dug-up snow + mottling) LANDED and
are committed (591ddb8). The groove dark band was widened after that (UNCOMMITTED at session end -
commit it first: `src/trail.js` STRAIGHT_TAB d x1.5 / dark values x0.88, winding hw 2.7 -> 4.0,
near-end fade .26 -> .12). ONE BLOCKER remains: the `furrow` gate. It PASSED at the session start
(baseline out/check-t67b-r0.log, 69 PASS, furrow with its 1 allowed miss) and now MISSES 5 of 8
(out/check-t67c-r2.log, 68 PASS / 1 FAIL). Everything else passes, including the f560 map gate
(groove 4.74 vs cap 12, original 6.40) and the six done-when frames looked at large.**

WHAT LANDED THIS SESSION (s320):

- B: src/shots/map-trees.js - SHADE_F table keyed "x,y" of the LIST foot: 57,1100 .60 | 36,905
  .62 blunt | 58,825 .66 blunt | 30,752 .90 | 26,690 .95 | -65,965 .42 | -70,790 .85 | 70,176 .90;
  mapShadowFeet() now returns {x, z, W, f, blunt, rKeep}; OUT_CONES lost [-75,900], (-70,1035) is
  f .48 with rKeep (radius unchanged). src/mapshadow.js tree loop: R = .55 W (rKeep ? 1 :
  .75 + .25 f), H = 2.3 W f, blunt -> CylinderGeometry(R*1.1*.55, R*1.1, H, 12); disc radius R.
  Verified: the long left wedge at idx 140 of f560 is gone (per-index dL* 13.2 -> 6.7).
- C: src/trail.js exports MAP_PATCHES (the task's 17 ovals: x, y px, half w, half h px, deg CCW,
  strength; centre unprojected with restCamera, halves in metres over focal = (H/2)/tan(fov/2));
  src/scene.js snowFx gains mapSnow + patchA/patchB handles, uniforms uMapSnow/uPatches/uPatchB,
  and a shader block after the uBumpAmt block: per fragment push = (vnoise(P*6)-.5,
  vnoise(P*6+(23.7,11.3))-.5) * 7 px in metres (mpp = dist/1718.6), rotate by -rot, d2 on the
  oval, colour x 1 + strength exp(-d2) x (-.45,-.40,-.27); mottling m = .30(vnoise(vec2(cos a,
  sin a)*4.14 + vec2(0,1.3 r))-.5) + .9(vnoise(P*2.3)-.5) + .7(vnoise(P*5.1)-.5) +
  .5(vnoise(P*11)-.5), colour x 1 + m*.085*smoothstep(.6,3.2,r) about (x -.15, z 20.6).
  src/main.js fills patchA/patchB at init (next to MAP_BUMPS) and sets mapSnow = 1 for S16/S17
  next to bumpAmt.
- Groove widening (UNCOMMITTED at session end): STRAIGHT_TAB columns d x1.5 with values < 1 x .88
  (dark wall .51-.63 at d 0), winding hw (4.0 + 2.6 px^2), fade smoothstep(uEndZ-.12, uEndZ).
  Effect: f560 gate 3.65 -> 4.74; idx 170 dL* 9.6 -> 10.4; gate f534 11 -> 13, f537 10 -> 13; but
  f526 y1000 16 -> 13. Kept because f560 and the close-range look moved toward the original.

## NEXT STEP (in order)

1. FIX THE FURROW GATE (the only failing line). Root cause proven by isolation: the baseline's
   pass leaned on the tree-shadow WEDGES the tall stand-ins cast; B's factors (correct per the
   task) removed them and the gate's 180x28 px windows at f526-537 lost their dark side. The
   typed groove wall is 4-5 px wide; the original shows a ~12 px+ shaded channel at those frames
   and a blown-out window at f526 y1000 where the groove is a sliver. Gate numbers now:
   f526 (345,1000) 13/need 17.5 | f526 (345,1200) 18/18 | f530 (350,1200) 13/16.5 | f534
   (342,1200) 13/15.5 | f537 (342,1200) 13/14.5 (cap 1 miss). RECOMMENDED LEVER: a soft shaded
   channel along the trail painted by the GROUND shader under uMapSnow (like C), with a
   DISTANCE-dependent half width - narrow (~0.10-0.15 m, inside the f560 ring's +-10 px ~ +-0.15 m
   so the map gate stays <= 12; it has headroom: 4.74 now, cap 12) at map distance, widening to
   ~0.35-0.5 m within ~12 m of the camera so the close windows get the original's channel; depth
   ~0.2-0.3 in the blue shade colour (uShadeCol-like), soft bell edges, offset a little to the
   shaded side. Alternatives: deepen the strip wall further (more deviation from the typed table);
   do NOT re-raise the stand-ins (B is the task's numbers) and do NOT let the strip self-shade
   (the task forbids it). MEASURE with the gate's own across(): the page CANNOT fetch
   /reference/* (HTTP 403) - use the python BOX replica (out/t67 probes; it reads ~2-4 points
   HIGHER than the gate, so gate-verify the final state with a full check) or the check numbers.
2. After the fix: full check (target: back to 69 PASS / 0 FAIL, furrow included), re-look f526
   f530 (the two worst windows) and one winding frame large.
3. Residuals handed on, not blockers (owned elsewhere or accepted): the stand-in shadows read as
   hard-edged wedges even at 48 samples (the sun wobble pivots at the focus point, casters 20 m
   away get no penumbra; hide-test proved the 183 colorWrite-false meshes cast them) - a polish
   task; the map trees read bigger with more baubles = T69; the lit trail a touch thicker/whiter
   at 594 = T64; popcorn crumbs at f528 extreme close range = T67's crumb sizes are the task's.
4. Then T69, T64, T68, T19-T22/T47 as before.

## Verification state

- out/check-t67b-r0.log = session-start baseline, 69 PASS / 0 FAIL (furrow passed with 1 miss).
- out/check-t67c-r1.log = after B+C, before widening: 68 PASS / 1 FAIL (furrow, 4 misses).
- out/check-t67c-r2.log = after widening (current tree): 68 PASS / 1 FAIL (furrow, 5 misses).
- shots/still/0526 0530 0534 0537 0560 0594 0528 0540 .jpg = renders of the CURRENT tree at 4
  samples (0560 also at 48 as out/t67/still560-s48.jpg: no comb stripes, wedge edges hard).
- out/t67/: probe-groove.py (map-look replica + per-index dL*), sbs528..594.png (six frames
  looked at), sbs-w50*.png, sbs-w120*.png, crop-140-*, win526.png win530.png (furrow windows),
  still560-s48.jpg, dbg-*, groove-zoom-*.

## Carry-forward gotchas (still apply)

- **s320: the furrow gate (film.mjs across(): 180x28 -> 36x1 high-smooth, max-min L*) at f522-540
  passed at baseline ONLY partly via the tree-shadow wedges; the task's B factors remove them.
  Any future shade change re-trades this gate. The page cannot fetch /reference (403); the python
  BOX replica over-reads by ~2-4 points; trust the check.**
- **s320: the sun wobble pivots at the focus point, so map stand-in casters far from the focus
  cast hard-edged wedges (no penumbra). 48 samples do not soften them.**
- **s319: the groove's straight table is used AS IS as linear vertex multipliers, NOT ^2.7 (the
  power reading fails the map gate's groove cell). The windings' typed powers (3.7/3.05/2.6 on k)
  measure dL* ~7-10 per index at f560 after the s320 widening; the RING MEDIAN (gate) sits at 4.74
  vs the original's 6.40 because our groove is the thin crisp one the task asks for - do not chase
  the median with depth or width again (a 1.5 scalar on D was tried and reverted: it blew idx 170
  to 16.4).**
- **s319: the groove strip's winding is (r0, r1, r0+1, r1, r1+1, r0+1); back-facing = near-black
  blue band under DoubleSide. Material-swap eval is the debugging tool.**
- **s319: the shadow copy needs customDepthMaterial with inject() (derived depth material does not
  run onBeforeCompile); crumbs and strip clip at uEndZ in their own fragment; the three uniform
  objects (uEndZ/uWidth/uHeapK) are shared - one write reaches all.**
- **s318: the R2 wobble rows are in film.js for BOTH lights; the share-0 step() gate is in
  LIT_FRAG and PT_VERT; the map light line (.479/.504/.148/.30/.09) is in s16 AND s17 - keep
  identical.**
- **s318: the map gate's `groove` = L at 32 px from map.json's trail minus min L over rings 0-10
  px (cap 12); `wide` <= 14 px at 618; `glow` >= 3; `gold` >= 10.5; `shade` <= 17% at 618.
  Profile recipe: python PIL, lab L on sRGB-linearised pixels, perpendicular cuts +-14 px at
  trail indices 20/50/140/170 (80 sits on a dark object - skip).**
- **s317: the row trees wear look "row"; s = w / 0.94; sy = h / (2 s); do not scale by
  rowNativeWidth(). Ball dots follow the z < 9.5 rule. After any structural edit of tree.js grep
  the export list.**
- **s316: the standing gates' digit plane MUST be enlarged to the ink bbox; the small gates stand
  at y0 with NO sink and NO size track.**
- **s315: T66a's camera table, fov track, mapSize tables, standing-gate places and stand-ins are
  TYPED and verified; the 554/555 seam keeps the SAME lens (.011), focus (12), fov (40.85).**
- **s315: `fov` is a function of the frame; main.js reads it in poseBoardEdge and applyShot.**
- **s315: on the map the gates cast NO shadow of their own; the upright stand-ins cast until f542,
  the old small ones from f543 (scaled by SHADOW_S in S16, 1 in S17).**
- **s314: the resting map is SHARP - do not re-blur S16/S17.**
- **s314: the glint yellow gap on LIT snow tracks the lavender map snow - T67/T64 re-measure before
  scaling typed strengths.**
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

- out/check-t67b-r0.log = the session-start baseline (69 PASS, 0 FAIL).
- out/check-t67c-r1.log / r2.log = this session's two checks (68 PASS / 1 FAIL, furrow).
- out/t67/probe-groove.py = map-look groove replica + per-index dL* profiles (python, BOX/LANCZOS).
- out/t66c/, out/t66/, out/t65/, out/t63/, out/t62r/ as before.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  560/30, { samples: 4 }); ... })()" --t 18.67` (ALWAYS seek first; THREE from window.__dbg.THREE;
  film handle window.__dbg.film; trail handle window.__trail; scene window.__dbg.scene).
- Material-swap eval (assign strip.material = new THREE.MeshBasicMaterial(...)) separates culling /
  normal-flip / albedo bugs in one run. Hide-test by traversing for material.colorWrite === false
  catches the map shadow stand-ins.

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

- s320 (T67): the furrow gate cannot be recovered by re-raising the stand-ins (B is the task's
  numbers) nor by C (isolation: C-off changes the windows not at all). The widening of the dark
  band moved f560/534/537 the right way but not 526/530 - the channel must come from the ground
  (distance-widened shade) or a much deeper wall.
- s320 (T67): a 1.5 scalar on the winding dent D - CLOSED (blew the share-blend index to 16.4).
- s319 (T67): the groove's first index winding (r0, r0+1, r1, ...) - CLOSED (back-facing: black
  blue band / culled); the winding fix is in.
- s318 (T67): the groove table read "to the power 2.7" - CLOSED. Halton 13/17 AND 19/23 wobble
  rows - CLOSED (R2 pair in both lights). Sparks/ribbon visible at share 0 - CLOSED (step() gate).
- s317 (T66): row trees scaled by rowNativeWidth() - CLOSED. Bright horizontal needle fringe -
  CLOSED.
- s316 (T66b): the small-gate y sink + size track on the CURRENT small model - CLOSED.
- s315 (T66a): sinking or re-scaling the current small gate - CLOSED.
- s314 (T65): the resting map is SHARP; the glint yellow was the T67 lavender snow.
- s313 (T63): the powder grow/fade/base levers are spent; f512 band stripes and left-edge
  hemispheres are T68's.
- s312 (T63): the gray lumps at f507/512 are the T62 furrow band at grazing angle (S15's s15fx).
- s311 (T62): the flat-band-only furrow cannot give the picture's 8-px line (S15 s15fx).
- s309 (T61): head-box-fraction spot picking - use per-frame eye-picked spots.
- s307 (T57): focus at the map centre with a wide aperture - CLOSED; widening the lit trail's
  glow band - CLOSED.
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