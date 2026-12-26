# Handoff

## Current state (session 310 end)

**T62 is [~] PARTIAL - TYPED, NOT VERIFIED. All of its numbers are in the code and committed
(161f5f1), but NOTHING has been rendered, compared or checked since the edits (only a page smoke:
eval seek f504 returns cam (-0.23, 0.82, 28.66) and banner visible, no page error). The seven
done-when frames, the cloth-edge numbers, `track` <= 7 and the full `check` are ALL still to run.**

WHAT IS TYPED (s310):
- src/shots/s15.js: cam.pos keys 504/507/508/509/510/512/514/516 = the task's x y z (501 and
  522/525 kept, the old 513 key DELETED); cam.look keys at the same frames = [camX, camY -
  sin(p)*10, camZ - cos(p)*10] with p = atan((1 - 2*row/1280)*tan(20deg)), rows 610/629/645/651/
  655/657/652/644 (values already computed and typed: 0.6494/18.6615, 0.7374/18.8402, 0.8284/
  19.12, 0.8626/19.2102, 0.8853/19.2904, 0.8967/19.3705, 0.8682/19.4202, 0.8327/19.3603).
  Shadow oval tracks SH_X/SH_Z/SH_A/SH_LA/SH_LW/SH_S: keys <= 503 kept, then the task's table at
  504/507/509/511/513/516/520/525. shadeCol [0.17, 0.18, 0.32].
- src/s15fx.js REWRITTEN: one flat furrow band (no ridges, no heap/white cake, no crumbs - they
  are gone; the 46 clumps stay until T63). Band = Catmull-Rom through the task's 19 border points
  resampled N=150, 23 columns D from -0.62 to +0.28; vertex colour = the task's factor table per
  channel, modulated: factor >= 1 -> 1 + (f-1)*t, factor < 1 -> 1 + (f-1)*(0.38 + 0.62*t), with
  t = clamp((-tz - 0.4)/0.6, 0, 1) from the tangent; y = f*(0.012 + 0.0035*max(0, 23.4 - z) +
  0.062*(1-t)*wall(d)) + (1-f)*0.004 with f = clamp((23.62 - z)/0.16, 0, 1) (near-end fade) and
  wall(d) = the task's stand-up profile; ragged left edge: d += 0.025 * win(d in [-.4,-.2]) *
  winZ(z > 18.6..19.4) * (0.6 sin(2.9 z + 0.7) + 0.4 sin(5.3 z + 2.2)). Material = clone of the
  ground's (map/normalMap null, onBeforeCompile shared, nofill, vertexColors), colour copied from
  the ground EVERY frame via update(tf, groundColor). castShadow/receiveShadow true; group visible
  502.4-525.6; band.scale.y grow-in smooth01((tf-502.5)/1.5) as before.
- src/main.js: makeS15Snow(ground.material) and s15snow.update(tf0, ground.material.color) in
  applyLight (after the ground colour is set).
- src/models/banner.js: per post an unseen CylinderGeometry(0.055, 0.06, 1.62, 12) at
  (s*0.80, 0.81, -0.056), MeshBasicMaterial colorWrite false depthWrite false, castShadow true
  (the post meshes already cast nothing: baseCast false).
- src/background-data.js: S15 block HAND-TYPED from the task (turn per frame 488-525, 17 trees
  with 5 dark, 4 hills; distance 90 kept). Do NOT regenerate it from reference/background.json.
- src/scenery.js: makeSceneryBall colour #36040f + userData.fillT 0.004 (all shots' far balls).

NEXT SESSION, IN ORDER:
1. `node tools/film.mjs still f504 f507 f509 f511 f514 f516 f522 --samples 8` and look at each
   beside reference/frames/<f>.jpg (PIL side-by-sides; out/t62/ has the pre-change sbs/bot/top
   sheets for comparison). Check: cloth box edges vs the task (f507 21 369 511, f509 18 409 542,
   f511 19 416 546, f514 15 420 548, f516 12 412 541 - each within 6 px; measure with an eval
   box probe of F.objects.banner2027 or compare --boxes), the dark far-wall line at f504 near
   (560,705)/(660,702) about 15 darker than the snow, the post shadow bands, the shadow oval,
   trees/hills where the task puts them, balls dark crimson.
2. `node tools/film.mjs check > out/check-t62-r1.log 2>&1` (timeout 240-400). Baseline =
   out/check-t61-r1.log: 68 gates PASS + rightside FAIL (the 2 scenery furrow entries #d8cccc -
   those were the OLD ridges; the rewrite should clear them, so rightside may now PASS entirely).
   Watch: track (<= 7 misses; the 2 S15 places are f504 x 560 y 712 and x 660 y 708), furrow
   (f522 x 310 y 860 must keep >= 0.5x its contrast), soft/shade/touch (the darker oval),
   place/size/horizon (the new cameras), stay (new trees/hills turn as one piece), spray (clumps
   still there until T63), steady/slope/side (cameras moved - rider boxes shift slightly).
3. Fix what the numbers and the eyes show; the task's numbers are the contract - if a gate fails
   because of them, log the conflict in decisions.md and choose the smaller deviation.
4. Then tick T62 [x] with the done-when evidence and hand off to T63.

## Residuals / risks to look at first (s310, unverified)

- The post shadow cylinder will cast a band ~3.45 m long with our sun (elevation 25 deg) vs the
  original's ~1.47 m band (-1.05,23.35)->(.2,24.04); if it reads too long/hard, note it - the sun
  calibration is load-bearing for other gates, do not re-solve it for this.
- The furrow's t remap ((-tz - 0.4)/0.6) is my reading of "1 on the first part, 0 where it runs
  across"; if the far-wall dark line lands off or the near groove is wrong, try t = clamp(-tz,0,1)
  or a z-ramp before touching the factor table.
- The rider tracks were fitted under the OLD cameras; the new ones move the projected rider boxes
  a little. Place/size have slack; if a by-shot place regresses, log it (T19/T21 review territory)
  unless it crosses 2.5.
- The clumps (46 spheres) and the powder throws are still the T51 ones; T63 owns them. The white
  cake they used to land on is gone, so they land on plain snow now - expected until T63.
- background-data.js S15 is hand-typed on purpose (see decisions s310).

## What is done (history, newest first)

- s310: T62 partial (typed, unverified). s309: T61 closed [x]. s308: T60 closed [x]. s307: T57
  closed [x]; T65 added. s306: T55 closed [x]; T64 added. s305: T18 closed; T55 partial. s304:
  T56 DONE. s302: T59 DONE. s301: T58 DONE.

## Verification state

- NO check run since the T62 edits. Baseline to beat: out/check-t61-r1.log (68 PASS + rightside
  FAIL with 2 scenery furrow shapes at f505). out/check-t61-base.log = s309 start.
- Stills on disk: shots/still/0504/0507/0509/0511/0514/0516/0522.jpg are the PRE-T62 render
  (8 samples) - regenerate before comparing. out/t62/sbs-*, bot-*, top-* = pre-change composites.
- out/t61/ holds the s309 sheets; out/crop6.py rebuilds t54b dw crops.

## Carry-forward gotchas (still apply)

- **s310: the S15 background block in background-data.js is HAND-TYPED (task text), not the
  generator's output - regenerating with scripts/gen-backgrounds.mjs reverts it to the old list.**
- **s310: the post meshes cast no shadow by design (baseCast false at init + applyShot line ~1000
  keeps it); the post shadow comes from the unseen cylinder in banner.js. Do not "fix" the post's
  castShadow, and do not let a later pass add castShadow to extras blindly.**
- **s309: the rightside rule flags FrontSide shapes with negative signed volume AND DoubleSide
  shapes whose stored normals point against the winding; it dedupes by geometry and only checks
  frames 15/40/100/150/230/300/380/430/470/505/545/600; meshes with <36 indices or <8 positions
  are skipped; colorWrite===false materials are skipped (the new post cylinders are safe). A flat
  open band has |vol| ~ 0 and cannot be flagged. After T62's rewrite the 2 furrow entries should
  be gone - if they are not, the band's winding or the clumps are at fault.**
- **s309: measuring skin/brow against the task's numbers needs PER-FRAME eye-picked spots.**
- **s308: the boot's turn-towards-the-legs weight cosine is the pose turn ps[6] ALONE.**
- **s307: the sharp gate measures S16 house/wreath/bell/banner2027 at keys 534-550 through OUR
  projected boxes, 8 samples vs 1; a 2 px disc costs house x0.46-0.52 there (2 of 4 allowed misses
  SPENT). S17 excluded from sharp; labels gate frames all <=522.**
- **s307: lens CoC_px ~ 1718 * A * |1/fd - 1/z| (f_px = 640/tan(fov/2)); the 554/555 seam must
  carry the SAME lens and focus on both shots.**
- **s306: COMP_FRAG ends `c = srgb(max(c,0)); c = pow(c, 1 + (uR/7.5)*(-.20,-.16,-.26));` - the
  srgb line IS the tone output. After ANY post-chain edit run still f9 + a pixel probe.**
- **s306: reference/frames IS zero-padded to three digits; shots/still to FOUR. `still fN` takes
  the unpadded number.**
- **s306: film.js compose() runs the disc chain ONLY when uR > 0.001; uR = 0 (every shot <= 634).**
- **s306: trail.js update() has TWO k's. Name any new one a third thing.**
- **s306: greeting.js subCanvas(): SUB.box is PICTURE px; the crop is CANVAS px (S=4).**
- **s305: the fps gate plays only the first ~4 s; a check/compare/strip seek at 635+ pays 147M taps.**
- **s305: the colour gate has NO colour cells at S16/S17; the shared S16/S17 light line is the lever.**
- **s303/s304: treeGeometry cache key `variant|lightsOut|skirt`; the 0.55*T.r cushion cap is CLOSED.**
- **s303: the eow coat lathe and garland rings exist ONLY for skirt > 1. The trees/forest/pines/
  skyline gates SKIP S16/S17; the `map` gate measures trail/groove/gold/names/blur, not trees.**
- **s302: THREE.TorusGeometry is centred on the ORIGIN.**
- **T58/s301: baseP is NOT the S17 place constant; mapOff deltas die to EXACTLY 0 by 546.**
- **T54/s299: the bauble map name is NOT mirrored; Hide-tests on map children via .visible are
  INVALID; placeMapThings runs at the END of applyShot; the big gate shows while tf < 543.**
- **T54/s296: SHEET COLOURS LIE for brightness - trust readPixels probes; r187: no geometry.count.**
- **T54/paint: paint() applies bg() itself - callbacks return DISPLAY rgb (0-255).**
- **T54/map trees: the cushion shade's floors and the inner ring's 0.80 mul are load-bearing.**
- **T53/banks: W stays CONSTANT 0.076; the banks discard z > uEndZ like the furrow.**
- **T53/trail: vColor is vec4 (USE_COLOR_ALPHA).**
- **T52: s0102bg groups must hide the OTHER shot's group every applyShot. Hill vertex colours
  rewritten every frame in view space.**
- **T52/solvers: solve-sky MUST run per shot (ONLY=Sxx); writeData's merge keeps blocks of shots
  NOT in SHOTS.**
- **T51: s15fx lofts' winding (a,b,c)(b,e,c) - kept by the T62 band; furrow band feather edges
  under y 0 (gone with the rewrite); S15 banner albedos in main.js with userData.t51Base restore
  branch; edgeLine hidden in S15; trail visible from 526; board underside texture GLOBAL;
  sky-corners S15 TR hand-edited.**
- **T46: stocking boot = chord-ellipse loft; tag on `inner`; withLabel 4th arg = lit colour.**
- **T50: boot outline table in bgOuter units; BOOT_TOP 0.125; trouser clip plane world-space every
  frame; THE NECK TUBE'S MIDDLE CONTROL POINTS ARE LOAD-BEARING.**
- **T49: props NOT in window.__film.objects; scenProps Map at init; thingPart on every prop;
  BASE_SCALE {snowman 1.3}; S15's seven props carry hold: 525.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-shot
  while in frame is a miss (cap 2); skips F.objects + thingPart. S16@537 the accepted miss.**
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

- out/check-t61-r1.log = the baseline to beat (68 PASS + rightside 2 shapes). out/check-t61-base.log.
- out/t62/: sbs-504..522.png, bot-*.png, top-*.png = PRE-T62 composites (original left, remake right;
  bot = y 560-940 2x, top = y 330-690 2x). Regenerate after the edits.
- out/t61/: sheet0/1-heads.png, big-*, sbs-*, base-gates.txt r1-gates.txt, probe-eval.js box-eval.js.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  504/30, { samples: 1 }); ... })()" --t 16.8` (ALWAYS seek first; readPixels y flipped; THREE from
  window.__dbg.THREE; film handles via window.__dbg.film).
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a single
  tool call; crops upscaled LANCZOS. WATCH THE PASTE WIDTH.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 240-400, write out/check-*.log;
  `still fN --samples N` (f-prefix REQUIRED); `compare Sxx [--zoom rider]`; `strip Sxx`;
  `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending JSON.stringify.
- In-page: window.__film.objects/rings/info()/camera; window.__dbg.{scene,camera,THREE,film};
  rider root = scene child NOT in __film.objects; head found by userData.face && userData.goggles;
  headIn = head.children[0].
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document; s15fx.js, s0102bg.js, mapshadow.js,
  film.js, greeting.js and shots/s17.js import fine in node; trail.js imports text.js - avoid it in
  node scripts; tree.js runs in node as-is. mapthings.js needs document.
- check's colour grid replicated in python (out/s268 cell maps).
- s307's edge-softness recipe: PIL 10-90 width of the luminance step across a house silhouette.

## Failed / closed levers (do not retry blind)

- s310 (T62): nothing tried yet - the numbers are typed unverified. The t remap and the cylinder
  band length are the two open questions (see Residuals).
- s309 (T61): head-box-fraction and head-local-projection spot picking for the skin numbers - both
  land on hood/banner/tree in some frames; use per-frame eye-picked spots.
- s307 (T57): focus at the map centre (24) with a wide aperture - CLOSED; lens 0.024 at the seam -
  rendered, rejected on the 3-way sheet; widening the lit trail's glow band - CLOSED.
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