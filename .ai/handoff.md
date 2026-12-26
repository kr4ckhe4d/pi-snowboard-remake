# Handoff

## Current state (session 312 end)

**T63 is [~] PARTIAL and committed. The code is in and renders; `check` has NOT been run since
the edits - that is the first thing the next session must do.**

WHAT LANDED THIS SESSION (s312), all in three files:

1. **src/effects.js** - the T51 powder bug is FIXED: the `fx.powder` throw loop used to run
   AFTER the loop that sets `setDrawRange` + `needsUpdate` on every pool, so `powder.used`
   never reached the GPU (count always 0, nothing showed). The throw block now runs BEFORE
   that loop. The single white `powder` pool is replaced by the task's three draws:
   `powderShade` (#a89aa2, 1600, renderOrder 3), `powderLight` (#e2d3d4, 6400, renderOrder 4),
   `powderGrain` (#f0e4e4, grainTex, 512, renderOrder 5); throws route by `w.pool`. All three
   joined the reset loop and the draw-range loop; `dbg` exports them.
2. **src/shots/s15.js** - `fx.powder` is the task's five throws, typed exactly (shade 1500 /
   light 2300 / plume 2500 / spray 1100 / grains 420, with f0/f1/n/size/op/from/ang/spread/
   far/high/life/seed/pool). The old T51 three-throw table is gone.
3. **src/s15fx.js** - the loose-snow patch and the new clumps:
   - ONE patch, x -1.25..0.65, z 20.8..24.7, 150 x 300 cells (45451 verts), base y -0.012,
     the ground's own material (clone, maps off, shared onBeforeCompile, NO vertexColors),
     receiveShadow true / castShadow false, rises f502.5-505.5 via `patch.scale.y`, colour
     copied from the ground every frame. Domes: the 14 typed BIG + ~90 seeded along the
     furrow's left edge (z 20.9+2.7*u^0.7, d -0.28..-0.57 of `borderX(z)`) + ~70 in a disc
     round (-.18,23.92) up to .5, rejecting `inFurrow(x,z)` = z <= 23.62 && x-borderX >= -0.27.
     Profile H*1.15*(1-(d/1.6r)^2)^1.5 with an additive .025 m two-sine wobble on d; merge =
     top two heights h1 + .35*h2 (h1/h2 stamped per dome over its bbox); normals .8 own + .2 up.
   - 49 clumps in one InstancedMesh of dented balls (IcosahedronGeometry(1,1), position-based
     radial dent, winding outward): 9 HANG at z 23.8 at the typed (x,y,r), bob +-6 mm, then
     fall from f517 at G = 9.8/900 m/frame^2; 40 FLY right (te 503.5-518, life 9-14,
     h .06-.34 biased low, far .25-.9, rad .004-.023 biased small), land y 0.02 and stay.
     The old 46-clump T51 block is gone.

## NEXT STEP (in order)

1. `node tools/film.mjs check > out/check-t63-r1.log 2>&1; tail -1 out/check-t63-r1.log`
   (foreground, timeout 240-400). Baseline to beat: out/check-t62-r1.log = 69 PASS / 0 FAIL.
   Watch `spray` (the S15 pair at f512/f514, rows >= 680, cap 14 cells/frame, 3 frames may
   miss), `stay`, `rightside`, `colour`, `track`. If spray fails at 512/514 the levers are the
   plume's late-life fade or the sprite growth multiplier - NOT the typed table (the task says
   its numbers pass every check).
2. Visual round, done-when: the seven frames f503 f504 f505 f507 f509 f512 f516 looked at
   large beside the original (sheets already built: `python3` paste of reference/frames/<f>.jpg
   crop (60,640,620,1120) + shots/still/<f>.jpg same crop, 2x, in out/t63/sbs63-<f>.png;
   original-only crops out/t63/o63-<f>.png). Fix, in the order seen at f504/507/512:
   a. **The cloud is NARROWER than the original**: f512 plume ~90 px wide / ~110 tall vs the
      original's ~155 / ~180; f504 disc ~200 px vs ~500. Levers that do not touch the typed
      table: the emission multipliers `w.size * (0.7 + 0.6*r5) * (1 + 0.6*u)` (grow puffs more
      with age, e.g. (1 + 1.0*u)) and the fade window `(u-0.6)/0.4`. One change at a time,
      re-still f504 + f512.
   b. **The left/right edge mounds read as smooth separate hemispheres** (cotton): the left-edge
      row's domes are isolated (spacing > falloff). Cluster the ~90 into chains (z spacing
      ~0.08-0.12) so the merge rule melts them into one mound; keep the count ~90 and the
      typed ranges.
   c. **Gray lumps at f507/512 in the remake** at full-res ~(200-340, 865-905) and
      ~(620-820+60? crop (620-820,460-530) -> full (370-470, 870-905)): PROVEN NOT THE PATCH
      (hide-test at f507 region (200-340,865-905): mean moves only ~3/255 with the patch
      hidden). Next: hide-test the furrow band (s15snow group child[0], the vertexColors mesh)
      and the ground shade oval (T62's shadeFrame - gate-verified, do not move it; if the
      lumps are the oval's edge on the snow they are T62's and stay). Look before rebuilding.
   d. Only then re-run check; if all gates hold, tick [x].
3. Polish residuals handed to later passes (do NOT chase as T63 bugs): the pre-existing crimson
   bar at world (~-1, 1.1, 5.4); the hill dome seams; the rider ~100-130 px right of the
   original at f509-516; the tree row density; the post-shadow cylinder band length.

## Verification state

- out/check-t62-r1.log = 69 PASS / 0 FAIL = the baseline. NO check run since the s312 edits.
- Stills on disk shots/still/0503,0504,0505,0507,0509,0512,0516 = POST-T63 8-sample renders.
- out/t63/ = sbs63-<f>.png (orig|remake 2x), o63-<f>.png (orig crops), still-<f>.log.

## Carry-forward gotchas (still apply)

- **s312: the powder throws MUST stay above the draw-range/needsUpdate loop in effects.js
  update() - that ordering is the whole bug; a later cleanup that moves it back kills the
  cloud silently (count 0, no error).**
- **s312: patch mesh identifiable in eval by `geometry.attributes.position.count === 151*301`
  (45451); clumps by `isInstancedMesh && count === 49`. Probe recipe: seek first, then
  readPixels on the biggest canvas (y flipped), mean over a rect; hide via .visible + re-seek.**
- **s310: the S15 background block in background-data.js is HAND-TYPED (task text), not the
  generator's output - regenerating with scripts/gen-backgrounds.mjs reverts it to the old list.**
- **s310: the post meshes cast no shadow by design (baseCast false at init + applyShot line
  ~1000 keeps it); the post shadow comes from the unseen cylinder in banner.js.**
- **s311: lookup() in src/s15fx.js requires ASCENDING tables by its first column (WALL, FACT);
  a descending table silently returns the first row. The band's flat flanks project to 1-2 px
  at S15's grazing angle - any visible furrow line in picture must come from the stand-up's
  slope.**
- **s309: the rightside rule flags FrontSide shapes with negative signed volume AND DoubleSide
  shapes whose stored normals point against the winding; it dedupes by geometry and only checks
  frames 15/40/100/150/230/300/380/430/470/505/545/600; meshes with <36 indices or <8 positions
  are skipped; colorWrite===false materials are skipped. A flat open band has |vol| ~ 0 and
  cannot be flagged (the patch and the band are safe; the dented balls keep outward winding).**
- **s309: measuring skin/brow against the task's numbers needs PER-FRAME eye-picked spots.**
- **s308: the boot's turn-towards-the-legs weight cosine is the pose turn ps[6] ALONE.**
- **s307: the sharp gate measures S16 house/wreath/bell/banner2027 at keys 534-550 through OUR
  projected boxes, 8 samples vs 1; a 2 px disc costs house x0.46-0.52 there (2 of 4 allowed
  misses SPENT). S17 excluded from sharp; labels gate frames all <=522.**
- **s307: lens CoC_px ~ 1718 * A * |1/fd - 1/z| (f_px = 640/tan(fov/2)); the 554/555 seam must
  carry the SAME lens and focus on both shots.**
- **s306: COMP_FRAG ends `c = srgb(max(c,0)); c = pow(c, 1 + (uR/7.5)*(-.20,-.16,-.26));` - the
  srgb line IS the tone output. After ANY post-chain edit run still f9 + a pixel probe.**
- **s306: film.js compose() runs the disc chain ONLY when uR > 0.001; uR = 0 (every shot <= 634).**
- **s306: trail.js update() has TWO k's. Name any new one a third thing.**
- **s306: greeting.js subCanvas(): SUB.box is PICTURE px; the crop is CANVAS px (S=4).**
- **s305: the fps gate plays only the first ~4 s; a check/compare/strip seek at 635+ pays 147M taps.**
- **s305: the colour gate has NO colour cells at S16/S17; the shared S16/S17 light line is the lever.**
- **s303/s304: treeGeometry cache key `variant|lightsOut|skirt`; the 0.55*T.r cushion cap is CLOSED.**
- **s303: the eow coat lathe and garland rings exist ONLY for skirt > 1. The trees/forest/pines/
  skyline gates SKIP S16/S17; the `map` gate measures trail/groove/gold/names/blur, not trees.**
- **s302: s0102bg groups must hide the OTHER shot's group every applyShot. Hill vertex colours
  rewritten every frame in view space.**
- **s302/solvers: solve-sky MUST run per shot (ONLY=Sxx); writeData's merge keeps blocks of shots
  NOT in SHOTS.**
- **T51: s15fx lofts' winding (a,b,c)(b,e,c) - kept by the T62 band; S15 banner albedos in
  main.js with userData.t51Base restore branch; edgeLine hidden in S15; trail visible from 526;
  board underside texture GLOBAL; sky-corners S15 TR hand-edited.**
- **T46: stocking boot = chord-ellipse loft; tag on `inner`; withLabel 4th arg = lit colour.**
- **T50: boot outline table in bgOuter units; BOOT_TOP 0.125; trouser clip plane world-space every
  frame; THE NECK TUBE'S MIDDLE CONTROL POINTS ARE LOAD-BEARING.**
- **T49: props NOT in window.__film.objects; scenProps Map at init; thingPart on every prop;
  BASE_SCALE {snowman 1.3}; S15's seven props carry hold: 525.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-shot
  while in frame is a miss (cap 2); skips F.objects + thingPart. S15's patch+clumps carry
  thingPart via the group traverse AND are < 0.8 m tall - safe.**
- **Board/deck/pose math closed: board Euler YXZ; boot toes along board LOCAL Z; HIPS 0.072.**
- **S12 forest wall CLOSED by decision (s269); s262 shade calibration load-bearing.**
- **T42 band: tail collapse targets the HIGHEST visible row; band mesh found by
  material.polygonOffset && side===2; eval seek = window.__film.seek; FPS 30; TRACK_END = table - 0.05.**
- **T41: shade edge = table edge - 1.6; ray-missing clamp 160 m; FULL_TREES = the four keys; hill
  trees cast no shadow.**
- **T47: lips ring shared; lp.scale = thing scale * min(1,10/d); vertex colour inner 0.12 -> 1.**
- **T40: banner cloth position.y written EVERY frame by the scale loop; end-of-applyShot reset loop
  skips scen AND hill names - keep.**
- **T39: place values functions/tracks; map block ORDER: extras copy position AFTER the lean shift.**
- **T38: per-shot state on the wrapper `e`, never the entry `d`. T37: fragment pixel from vClip/w.**
- **film.mjs lettering() crops MY frame at MY label mesh's projected box; one-change-at-a-time.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **reference/ UNTRACKED; keys.json frames 720x1280 PORTRAIT; keys only at some frames (594/618 yes,
  528-553 NO); `absent` [[banner2027,488,496]]; frames 141/378 no keys boxes; 526 only banner2027;
  keys f399 horizon 0.15; far boxes under `far`. Lit windows per thing in the old handoff - pick
  UNLIT frames for probes. banner2027 is LIT [508,525]. map.json trail is PICTURE pixels (720x1280);
  unproject with unprojectSnow for world. S16 keys measure banner2027 only at 526/531 and the things+
  house from 534 on; S17 house/stocking/wreath keys exist at 560/594; the wreath keys stop at 594.
  S16/S17 key frames carry NO `colours` cell (s305). f40 has NO head box in keys.json.
  S15 keys: 488/492/498/501/504/507/510/513/516/522/525; banner2027 box at 498/501/504/507/516/522/525
  (none at 510/513); horizons 498 .46, 501 .45, 504 .47, 507 .49, 510 .49, 513 .51, 516 .5, 522 .385,
  525 .345.**
- **Tree model: spruce firTip/quarter/notch pin the CLOSE model; GEO_CACHE keyed variant|lightsOut
  (|skirt; geometry edits need reload); applyTreeShot scales the SHARED colours per shot (map AND
  eow are NOT in its list). The map geometry is seeded 809/811.**
- **Wreath/bauble look residuals in decisions s203; the T55 stroke gate is NOT in the current check
  tool; trail lit ribbon narrow bright + wide DIM pair.**
- **LIPS/RINGS keep out of measured groups; frustumCulled=false; uShadeCol shared handle; MOUNDs
  (T37) same way; THE ALIKE GATE IS THE CONTRACT for thing albedos - one at a time.**
- **Vertex colours multiply into EVERY look's albedo; ExtrudeGeometry UVs world x/y; `touch` gate
  two clauses (T50 clip plane must not move the touch shade line).**
- **T18g: JOINED probe inks head RED/body BLUE; furn in torso-reparent list; ribbon offsets >= 0.003.**
- **Cord material: C.strap "#b6bcc2" RENDERS #b5bbc0; colour filters use the RENDERED hex.**
- **Skin gate SPOTS medians now read (s309): hood #5f528a, face behind lens #774540, cheek #cc9484,
  muzzle #984d47, T #6b2b2a against original #454684 / #895860 / #c07e67 / #8a473f / #5a2429.**
- **Banner extras not measured (cloth only); carry thingPart.**
- **shadefill: every standard material under a root gets emissive fill (fillEm) + albedo cut; fillT
  0 kills fill; userData.nofill skips; idempotent; MeshBasicMaterial not filled; noCut keeps albedo;
  fillCol overrides hue at fillT luminance; shadeFill runs at init AFTER makeCapybara; fillMat
  early-returns if emissive > 1e-4. shadeFill is NOT run on the mapshadow group.**
- **T43 stay drift 1 miss accepted; spray gate S01 f24/28/30 + S10 f345 levers CLOSED.**

## The solvers - scripts/solve-snow.mjs / solve-sky.mjs

- solve-snow takes SNOW_ONLY=S15 (etc.); the field is AT its solution for S12 (s268), S15 (s287)
  and S01/S02 (s289) - do not re-run for their colour.
- solve-sky: ONLY=Sxx ROUNDS=n; targets in the script; writeData merges other shots' blocks
  (s288). S01 keys 0/9/21/31, S02 keys 32/49 are the T52 table; all other shots' blocks are frozen.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- out/check-t62-r1.log = the baseline to beat (69 PASS, 0 FAIL).
- out/t63/: sbs63-<f>.png (orig|remake 2x composites of crop (60,640,620,1120)), o63-<f>.png
  (original crops), still-<f>.log. out/t62r/: gates.py (dips/across gate replicas), sbs-/bot-/
  top-<f>.png, line-sbs.png, boxprobe/clothprobe/rayprobe/hidetest.js.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  507/30, { samples: 4 }); ... readPixels on the biggest canvas, y flipped ... })()" --t 16.9`
  (ALWAYS seek first; THREE from window.__dbg.THREE; film handles via window.__dbg.film).
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a
  single tool call; crops upscaled LANCZOS.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 240-400, write out/check-*.log;
  `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info()/camera; window.__dbg.{scene,camera,THREE,film};
  rider root = scene child NOT in __film.objects; head found by userData.face && userData.goggles.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document; s15fx.js, s0102bg.js, mapshadow.js,
  film.js, greeting.js and shots/s17.js import fine in node; trail.js imports text.js - avoid it in
  node scripts; tree.js runs in node as-is. mapthings.js needs document.
- check's colour grid replicated in python (out/s268 cell maps).
- s307's edge-softness recipe: PIL 10-90 width of the luminance step across a house silhouette.

## Failed / closed levers (do not retry blind)

- s312 (T63): the gray lumps at f507/512 are NOT the patch domes (hide-test ~3/255) - do not
  shrink the domes for them; attribute them first (band? shade oval?).
- s311 (T62): the flat-band-only furrow cannot give the picture's 8-px line (grazing angle) - the
  stand-up is the line; do not try to deepen the flat dark columns instead. Hide-tests on
  trail/band/clumps showed nothing at the f507 powder column (it was the never-drawn Points cloud;
  now drawn - look again before believing any old hide-test).
- s310 (T62): the t remap ((-tz - 0.4)/0.6) and the cylinder band length are ACCEPTED as typed -
  do not re-solve t or the sun.
- s309 (T61): head-box-fraction and head-local-projection spot picking - use per-frame eye-picked
  spots.
- s307 (T57): focus at the map centre (24) with a wide aperture - CLOSED; lens 0.024 at the seam -
  rejected on the 3-way sheet; widening the lit trail's glow band - CLOSED.
- s306 (T55): the "uR=0 is bit-identical" claim was false once - re-verify with the f9 tripwire.
- s304 (T56 tip): the per-tier cushion cap A <= 0.55*T.r - CLOSED; the crown at 1.40/0.22/0.20H -
  CLOSED; the inner ring's negative cr on the top tiers - CLOSED; the paraboloid dome tip - CLOSED.
- s303 (T56): per-instance tint alone for the end row - closed WITHOUT trying; the map look for the
  end row - closed at s291; the firIn lathe as coat at 0.70*rad - closed.
- s302 (T59): the torus clump deform with the CY-shifted ring angle - CLOSED; bows at z 7.5-9 or at
  the band centreline - CLOSED; long outward cones - CLOSED.
- s301 (T58): the linear depth-ratio x compensation - closed; anchoring mapOff on the S17 place
  constants - closed (0.2 m seam jump).
- s300 (T58): camera pos/look retune at 526-540; world -Y offset on the presents; uniform ridge
  raise in the house map model; the groove as a camera fiducial; gating the house show before 534.
- s299: the bauble u-flip - closed WITHOUT trying; the house show gate - closed; in-page hide-tests
  via .visible on map children - closed. s298: the shape gate box with a sparse vertex eval - closed.
- s288: a backdrop group left visible over the next shot - fixed by hiding the other group every
  applyShot; do not optimize it away. s287: the s286 furrow invisible from loft winding - closed.
- s285: hex lit colours cannot reach (255,254,237) through post ACES; the T30 extruded stocking
  silhouette is replaced by the loft. s284: the task's literal visor/brow/muzzle values rejected
  (superseded by T61's brow factors, which landed).
- s269/s268: S12 wall/colour CLOSED. T18e rim sprites, T38 map tree width/fringe, T37 glints CLOSED.
  T35 backdrop greener SPRIG_COLS/fir lift/plump cushion REVERTED.
- s235: code copied from outside taken back; every line written from the task texts.
- s229: vertical-only sky gradient cannot give S10's warm/cool split. T34: no more solver rounds for
  S08/S01 per-shot colour.
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.
- f530 right gate post outside frame: ACCEPTED. T40 ~4 px cloth-y residual + f165 sliver ACCEPTED.
- s276: the task's literal side-burst sizes render as cotton balls. s277/s278: S01 spray white NOT
  the mist and NOT the rider; hide-via-visible probes give FALSE readings.
- s281: jacket slimming regression fixed via the neck tube as collar; do not widen jacket prof.
- s282: tall boot cone read accepted; do not redesign the tall boot.