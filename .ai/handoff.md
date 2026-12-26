# Handoff

## Current state (session 311 end)

**T62 is [x] DONE and committed (6cd1a6c). check: 69 PASS, 0 FAIL, exit 0
(out/check-t62-r1.log) - one BETTER than the baseline out/check-t61-r1.log (68 PASS + rightside
FAIL): the rightside gate now PASSES, the 2 scenery furrow entries are gone with the T62 band
rewrite. track = 7 of 22 misses (the S15 pair f504 x560 y712 / x660 y708 now pass: dips 3.8/3.9
vs the original's 4.2/3.9), place/size/horizon/steady/touch/shade/furrow/stay/soft/spray/errors
all PASS.**

THE ONE CODE CHANGE THIS SESSION (s311): src/s15fx.js WALL table reordered ASCENDING
([-0.62,0] first). lookup() walks its table ascending; WALL was typed descending, so wallAt()
returned 0 for every d and the far wall's 0.062 m stand-up never existed - the f504 dark line was
absent (dips 0.6/0.5). After the fix the line reads like the original's (out/t62r/line-sbs.png).
Nothing else changed in src/. The s310 typed tables (cameras, shadow oval, border/factor tables,
trees/hills/turn, far balls) are all verified good as typed.

NEXT TASK: T63 (Shot 15 second half: the loose snow and the powder cloud under the jump).
Its first steps: look at f503 f504 f505 f507 f509 f512 f516 large beside the original
(reference/frames/<f>.jpg unpadded >= 100; shots/still to FOUR digits); the 46 clumps and the
powder throw are still T51's - T63 owns them (the gray powder column under the board at f507-516
is T51's Points cloud; the pre-T62 white cake is gone, clumps now land on plain snow).
Probes worth reusing (all in out/, git-ignored): out/t62r/gates.py (replicates the dips/across
gates in PIL), out/t62r/clothprobe.js + boxprobe.js (eval box probes), rayprobe*.js (mesh
identity under a pixel), hidetest.js (hide-and-measure crop means). out/t62r/ holds this
session's sbs/bot/top/line/zoom sheets; out/t62/ holds the PRE-T62 composites.

## Residuals / risks (look before rebuilding anything in S15)

- T51 powder column (gray vertical smear under the board, f507-516) and the 46 clumps: T63's.
- Pre-existing crimson bar with thin dangling lines at world (~-1, 1.1, 5.4) (screen ~x 270-310,
  row ~610-627 at f509-522): in the pre-T62 render too (out/t62/sbs-516.png); the original shows
  a soft red bow nearby. Polish residual, do not chase it as a T62-style bug.
- The four white hills show hard vertical silhouette seams where neighbouring domes intersect
  (f511/f516) and read sharper than the original's soft domes; heights match the task (tops
  ~row 590 vs original ~597). Polish residual.
- Rider reads ~100-130 px right of the original at f509-516 and head-yaws camera-right at f509
  (original faces camera-left): pose/place residuals under the new cameras; no key boxes at
  509/511/514 and the place gate passes. T19/T21 review territory.
- Tree row sparser/greener than the original's frosted wall; the task's 17-tree table is the
  contract (directions beyond the +-11.6 deg horizontal half-FOV are off-frame by construction).
- The post-shadow cylinders cast a band ~3.45 m long with our sun (elevation 25 deg) vs the
  original's ~1.47 m; it reads soft and lies at the lower left at f522 - accepted, the sun
  calibration is load-bearing elsewhere, do not re-solve it.

## What is done (history, newest first)

- s311: T62 closed [x] (WALL ascending fix + full verification). s310: T62 partial (typed).
  s309: T61 closed [x]. s308: T60 closed [x]. s307: T57 closed [x]; T65 added. s306: T55 closed
  [x]; T64 added. s305: T18 closed; T55 partial. s304: T56 DONE. s302: T59 DONE. s301: T58 DONE.

## Verification state

- out/check-t62-r1.log = 69 PASS / 0 FAIL / exit 0 (the new baseline to beat).
- Baseline history: out/check-t61-r1.log = 68 PASS + rightside FAIL (2 scenery furrow shapes).
- Stills on disk shots/still/05xx = POST-fix 8-sample renders of the seven done-when frames.
- out/t62r/ = this session's sheets + probes; out/t62/ = pre-T62 composites (sbs/bot/top).

## Carry-forward gotchas (still apply)

- **s310: the S15 background block in background-data.js is HAND-TYPED (task text), not the
  generator's output - regenerating with scripts/gen-backgrounds.mjs reverts it to the old list.**
- **s310: the post meshes cast no shadow by design (baseCast false at init + applyShot line ~1000
  keeps it); the post shadow comes from the unseen cylinder in banner.js. Do not "fix" the post's
  castShadow, and do not let a later pass add castShadow to extras blindly.**
- **s311: lookup() in src/s15fx.js requires ASCENDING tables by its first column (WALL, FACT);
  a descending table silently returns the first row. The band's flat flanks project to 1-2 px at
  S15's grazing angle - any visible furrow line in picture must come from the stand-up's slope.**
- **s309: the rightside rule flags FrontSide shapes with negative signed volume AND DoubleSide
  shapes whose stored normals point against the winding; it dedupes by geometry and only checks
  frames 15/40/100/150/230/300/380/430/470/505/545/600; meshes with <36 indices or <8 positions
  are skipped; colorWrite===false materials are skipped. A flat open band has |vol| ~ 0 and
  cannot be flagged.**
- **s309: measuring skin/brow against the task's numbers needs PER-FRAME eye-picked spots.**
- **s308: the boot's turn-towards-the-legs weight cosine is the pose turn ps[6] ALONE.**
- **s307: the sharp gate measures S16 house/wreath/bell/banner2027 at keys 534-550 through OUR
  projected boxes, 8 samples vs 1; a 2 px disc costs house x0.46-0.52 there (2 of 4 allowed misses
  SPENT). S17 excluded from sharp; labels gate frames all <=522.**
- **s307: lens CoC_px ~ 1718 * A * |1/fd - 1/z| (f_px = 640/tan(fov/2)); the 554/555 seam must
  carry the SAME lens and focus on both shots.**
- **s306: COMP_FRAG ends `c = srgb(max(c,0)); c = pow(c, 1 + (uR/7.5)*(-.20,-.16,-.26));` - the
  srgb line IS the tone output. After ANY post-chain edit run still f9 + a pixel probe.**
- **s306: reference/frames IS zero-padded to three digits ONLY below 100 (504.jpg unpadded);
  shots/still to FOUR. `still fN` takes the unpadded number.**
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

- out/check-t62-r1.log = the baseline to beat (69 PASS, 0 FAIL). out/check-t61-r1.log = the old one.
- out/t62r/: gates.py (dips/across gate replicas), sbs-/bot-/top-<f>.png (post-fix composites),
  line-sbs.png (f504 furrow line 4x), *-507-zone.png, redcross-511.png, cross-516.png,
  pre-507-zone.png / pre-516-cross.png (pre-T62 crops), boxprobe/clothprobe/rayprobe1-7/hidetest.js.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  504/30, { samples: 1 }); ... })()" --t 16.8` (ALWAYS seek first; readPixels y flipped; THREE from
  window.__dbg.THREE; film handles via window.__dbg.film). Points flood raycasts - filter isMesh.
- Side-by-side composites: PIL paste original (0,0) + still (w,0); pairs in one png read in a single
  tool call; crops upscaled LANCZOS. WATCH THE PASTE WIDTH (out/t62/ sbs are 720+720, out/t62r/ 728).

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

- s311 (T62): the flat-band-only furrow cannot give the picture's 8-px line (grazing angle) - the
  stand-up is the line; do not try to deepen the flat dark columns instead. Hide-tests on
  trail/band/clumps showed nothing at the f507 powder column (it is Points).
- s310 (T62): the t remap ((-tz - 0.4)/0.6) and the cylinder band length are ACCEPTED as typed -
  the line landed where the task says after the WALL fix; do not re-solve t or the sun.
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