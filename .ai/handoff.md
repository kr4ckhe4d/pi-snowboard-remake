# Handoff

## Current state (session 316 end)

**T66 is [~] PARTIAL. The gate half (task bullets a-c) landed and is verified; the seven-skirt
row-tree model (bullet d) is the remaining piece. `check` = out/check-t66b-r1.log: 69 PASS / 0
FAIL, exit 0 - the same line set as the t66a/t65/t63 baseline.**

WHAT LANDED THIS SESSION (s316, the T66b gate half), on top of the s315 code (all still in):

1. **src/models/mapthings.js** - `bigGateModel(o)` re-specced to the task and parameterized for
   both standing gates: cloth 1.125-1.595 high, `.03` sag in the middle, waves `.006`, folds
   `.95 +- .14`; 2027 HW `.886` / posts `.846`, 2026 HW `1.04` / posts `1.0` with pinkish digits
   (BIG2027 / BIG2026 const sets). Posts tapered `.043` below to `.041` above, colours
   (142,82,80)/(114,60,62)/(98,50,54); sleeves r `.052`; balls r `.052` at 1.66. The year is a new
   FLAT `digitPlane()` (Liberation Sans 800) with a face vertical gradient, a thin light
   upper-left edge and a soft dark shadow at 55% to the lower right, carried as a half-float
   texture; the PLANE is enlarged (`o.width * w/(l+r)`, `o.height * h/(a+d)`) so the INK bbox lands
   exactly on the task's `.345 x .883` (2026 `.26` high) - without that the padding shrank the
   glyphs. `SMALL_COLS` recolors the two small overhead gates to the task's too-red-free palette
   (cloth (104,0,32)/(104,0,27)/(98,0,22), posts (130,64,66)/(106,50,54)/(86,40,46), balls
   (216,186,140)/(170,134,98)/(120,84,70)) and the digit weight to 500.
2. **src/main.js** - `gateOld` is GONE: banner2026 now shows its standing `big` model for
   f526-542 (like 2027) and the small model from f543 on; the 3D body never shows on the map.
3. The small gates keep their standing y (NO sink) and NO size track - see decisions. They read
   correctly at f546 standing (out/t66b/sbs-546.png).
4. Done-when looked at: f526 f529 f532 f535 f537 f538 f540 f542 f546 large beside the original
   (out/t66b/sbs-*.png, g-*.png, dig-532.png, full-526.png). The 2027 cloth measures within ~12 px
   of the task's boxes at f530/532/534/537/540 (the f530 "left 109" is the off-frame clipped edge;
   the f532 right 13 is the right sleeve the crimson mask includes and the task's cloth box
   excludes). Posts stand in the snow at every frame until f542.

## NEXT STEP (in order)

1. **T66 remaining = the seven-skirt row-tree model (task bullet d).** All numbers are in the T66
   text of .ai/tasks.md ("THE MODEL OF THESE TREES (now white garlands with fluff): seven smooth
   skirts..."). The row (EOW_FIRS in src/shots/map-trees.js, window [526,536]) currently wears the
   `eow` look (plump spruce with spiky green fringes); the original's row trees are seven smooth
   stacked snow skirts with a fine hanging needle band under each rim, wavy rims (~22 x radius
   lobes, at least 5, radius .90-1.00 of the full one, edge .055 lower between lobes), a dark cone
   inside #3c3f33, and dark crimson balls #5a0820 (r .034, 7 x radius per skirt) only on trees
   nearer than z 9.5. Skirt table (lower edge, radius, height for a tree 2 high) and the rim-to-
   next-skirt share table are in the task. Build it as a new instanced look: add `rowTreeGeometry()`
   + `lookMaterials("row")` in src/models/tree.js (ALL six PARTS geos/materials must exist - the
   instancing draws one InstancedMesh per part), and point buildMapEndDecor's EOW_FIRS at
   `look:"row"` (main.js decor `byKey` keys on look; geometry is chosen by look at main.js ~line
   807). The row trees cast no shadow (nosh) and are unmeasured background, so this is low-risk to
   the gates; verify visually on f535 (out/t66b/row-535.png is the before) and re-run check.
2. Do NOT apply the small-gate y sink (-.30@543, -.42@554) or the size track (.66/.702/.695/.739)
   to the CURRENT ~0.44 m small gate - they bury it (s315) and the .739@f554 would jump against
   S17's resting size 1. `gateSink()` sits unused in mapthings.js on purpose. A re-specced (bigger)
   small model that owns the sink is separate work; only do it if you also rebuild the model.
3. Then T67 (the closing map's snow: comb, crisp crumbly groove, dug-up snow, mottling, light -
   read its text; it also owns the lavender map snow that keeps the glint yellow), then T69, then
   T64, then T68, then T19-T22/T47.
4. If you touch the map light or snow again, re-still f560 f618 and look at out/t65/full618.png.

## Verification state

- out/check-t66b-r1.log = 69 PASS / 0 FAIL exit 0 (same set as out/check-t66a-r1.log / -t65-r1 /
  -t63-r2). The earlier out/check-t66b-base.log was the pre-change baseline (identical).
- Stills on disk shots/still/0526 0529 0530 0532 0534 0535 0537 0538 0540 0542 0546 .jpg = 8-sample
  renders of the current code; sheets out/t66b/: sbs-<f>.png (full pairs), g-<f>.png (gate crops),
  dig-532.png (digit crop), full-526.png, row-535.png (the before for the tree model).
- out/t65/: the T65 name/glint crops and full sheets (resting-map reference). out/t66/: T66a sheets.

## Carry-forward gotchas (still apply)

- **s316: the standing gates' digit plane MUST be enlarged to the ink bbox (digitPlane does
  `o.width * w/(l+r)`, `o.height * h/(a+d)`); a plain PlaneGeometry(width,height) shrinks the
  glyphs by the canvas padding. The crimson-band cloth measurement (r>70,g<50,r-g>45,r-b>15, rows
  with >150 px, cols in >30% of the band) OVER-measures the original (catches sleeves/posts), so
  compare the REMAKE's mask to the TASK's boxes, not to your mask of the original.**
- **s316: the small gates stand at y0 with NO sink and NO size track; gateSink() is unused on
  purpose. Do not add the sink/size to the current small model.**
- **s316: the seven-skirt row-tree look is NOT built; the row still wears `eow`. main.js decor
  picks geometry by look (~line 807) and materials by lookMaterials(look); a new look must supply
  all six PARTS.**
- **s315: T66a's camera table, fov track, mapSize tables, standing-gate places and the stand-ins
  are TYPED and verified - do not bring back the flight factor, the mapOff tables or the old gate
  climb tracks. The 554/555 seam must keep the SAME lens (.011), focus (12), fov (40.85) and the
  gates' standing places; S17's constants for the banners (scaleRoot .739/.623, clothY, place) are
  vestigial for the small gates (absolute M in placeMapThings) but keep them consistent.**
- **s315: `fov` is a function of the frame; main.js reads it in poseBoardEdge (spareCam, fk) and
  applyShot (tf0) - keep both function-capable.**
- **s315: on the map the gates cast NO shadow of their own (main.js off = mapShot for all
  MAP_CAST_NAMES); the upright stand-ins cast until f542 (unscaled), the old small ones from f543
  (scaled by SHADOW_S in S16, 1 in S17).**
- **s314: T65's lens/focus numbers are TYPED and verified - do not put T57's blur back (the resting
  map is sharp; the steps inside the thing boxes are the measurement).**
- **s314: the glint yellow gap on LIT snow (~20 vs the original's 27-32 at the centre, ~0 vs 2-6 at
  12 px) tracks the lavender map snow - T67 owns it. Do not scale the typed strength or colour.**
- **s314: the star appear ramp centres on the typed half-frame; the fade is ONE window 626-631.**
- **s313: the old out/t62r/hidetest.js is VOID. Any hide-test must `await F.seek(t, {samples:1})`
  after every visibility change before readPixels/drawImage.**
- **s313: do not chase the f512 band stripes or the left-edge hemispheres in the powder/patch code -
  T68 owns them.**
- **s313: the powder levers (1+1.6u) grow, (0.9+0.7 r5) base, fade (u-0.7)/0.3 are spent; T68 item 2
  wants a lever outside the table.**
- **s312: the powder throws MUST stay above the draw-range/needsUpdate loop in effects.js update().**
- **s312: patch mesh identifiable by position.count === 151*301; clumps by isInstancedMesh count 49;
  furrow band = that group's children[0]. Probe: seek first, then drawImage/readPixels on the
  biggest canvas (y flipped); hide via .visible + RE-SEEK.**
- **s310: the S15 background block in background-data.js is HAND-TYPED - regenerating reverts it.**
- **s310: the post meshes cast no shadow by design; the post shadow comes from the unseen cylinder
  in banner.js.**
- **s311: lookup() in src/s15fx.js requires ASCENDING tables by its first column.**
- **s309: the rightside rule flags FrontSide shapes with negative signed volume AND DoubleSide
  shapes whose stored normals point against the winding; flat open bands cannot be flagged.**
- **s308: the boot's turn-towards-the-legs weight cosine is the pose turn ps[6] ALONE.**
- **s307: the sharp gate measures S16 house/wreath/bell/banner2027 at keys 534-550 through OUR
  projected boxes; S17 excluded; labels gate frames all <=522. Since T65 the weakest is x0.61 with
  zero misses.**
- **s307: lens CoC_px ~ 1718 * A * |1/fd - 1/z| (f_px = 640/tan(fov/2)); the 554/555 seam must carry
  the SAME lens and focus on both shots.**
- **s306: COMP_FRAG ends `c = srgb(max(c,0)); c = pow(c, 1 + (uR/7.5)*(-.20,-.16,-.26));` - after
  ANY post-chain edit run still f9 + a pixel probe. film.js compose() runs the disc chain ONLY when
  uR > 0.001. trail.js update() has TWO k's - name any new one a third thing. greeting.js
  subCanvas(): SUB.box is PICTURE px; the crop is CANVAS px (S=4).**
- **s305: the fps gate plays only the first ~4 s; the colour gate has NO colour cells at S16/S17;
  the shared S16/S17 light line is the lever.**
- **s303/s304: treeGeometry cache key `variant|lightsOut|skirt`; applyTreeShot scales the SHARED
  colours per shot (map AND eow are NOT in its list). The map geometry is seeded 809/811.**
- **s303: the eow coat lathe and garland rings exist ONLY for skirt > 1; the trees/forest/pines/
  skyline gates SKIP S16/S17; the `map` gate measures trail/groove/gold/names/blur, not trees.**
- **s302: s0102bg groups must hide the OTHER shot's group every applyShot. Hill vertex colours
  rewritten every frame in view space.**
- **s302/solvers: solve-sky MUST run per shot (ONLY=Sxx); writeData's merge keeps blocks of shots
  NOT in SHOTS.**
- **T51: s15fx lofts' winding; S15 banner albedos in main.js with userData.t51Base restore branch;
  edgeLine hidden in S15; trail visible from 526; board underside texture GLOBAL; sky-corners S15
  TR hand-edited.**
- **T46: stocking boot = chord-ellipse loft; tag on `inner`; withLabel 4th arg = lit colour.**
- **T50: boot outline table in bgOuter units; BOOT_TOP 0.125; trouser clip plane world-space every
  frame; THE NECK TUBE'S MIDDLE CONTROL POINTS ARE LOAD-BEARING.**
- **T49: props NOT in window.__film.objects; scenProps Map at init; BASE_SCALE {snowman 1.3};
  S15's seven props carry hold: 525. The post SNOW HEAPS are banner.js extras - T68 item 1 owns
  their smooth-hemisphere read.**
- **The `stay` gate: visible mesh > 0.8 m world height that appears/disappears/jumps > 1 m mid-shot
  while in frame is a miss (cap 2); skips F.objects + thingPart.**
- **Board/deck/pose math closed: board Euler YXZ; boot toes along board LOCAL Z; HIPS 0.072.**
- **S12 forest wall CLOSED by decision (s269); s262 shade calibration load-bearing.**
- **T42 band: tail collapse targets the HIGHEST visible row; band mesh found by
  material.polygonOffset && side===2; eval seek = window.__film.seek; FPS 30; TRACK_END = table -
  0.05.**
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
  unproject with unprojectSnow for world. S16 keys measure banner2027 only at 526/531 and the
  things+house from 534 on; S17 house/stocking/wreath keys exist at 560/594; the wreath keys stop at
  594. S16/S17 key frames carry NO `colours` cell. f40 has NO head box in keys.json.**
- **S15 keys: 488/492/498/501/504/507/510/513/516/522/525; banner2027 box at 498/501/504/507/516/
  522/525 (none at 510/513); horizons 498 .46, 501 .45, 504 .47, 507 .49, 510 .49, 513 .51, 516 .5,
  522 .385, 525 .345.**
- **Tree model: spruce firTip/quarter/notch pin the CLOSE model; GEO_CACHE keyed variant|lightsOut
  (|skirt; geometry edits need reload); applyTreeShot scales the SHARED colours per shot (map AND
  eow are NOT in its list).**
- **Wreath/bauble look residuals in decisions s203; the T55 stroke gate is NOT in the current check
  tool; trail lit ribbon narrow bright + wide DIM pair.**
- **LIPS/RINGS keep out of measured groups; frustumCulled=false; uShadeCol shared handle; MOUNDs
  (T37) same way; THE ALIKE GATE IS THE CONTRACT for thing albedos - one at a time.**
- **Vertex colours multiply into EVERY look's albedo; ExtrudeGeometry UVs world x/y; `touch` gate
  two clauses (T50 clip plane must not move the touch shade line).**
- **T18g: JOINED probe inks head RED/body BLUE; furn in torso-reparent list; ribbon offsets >=
  0.003.**
- **Cord material: C.strap "#b6bcc2" RENDERS #b5bbc0; colour filters use the RENDERED hex.**
- **Skin gate SPOTS medians now read (s309): hood #5f528a, face behind lens #774540, cheek
  #cc9484, muzzle #984d47, T #6b2b2a against original #454684 / #895860 / #c07e67 / #8a473f /
  #5a2429.**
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

- out/check-t66b-r1.log = the baseline to beat (69 PASS, 0 FAIL).
- out/t66b/: sbs-<f>.png (full pairs f526-546), g-<f>.png (gate crops 530/532/534/537/540),
  dig-532.png (digit crop), full-526.png, row-535.png (tree-model before).
- out/t66/: sbs66.py, sbs66-<f>.png, gate66-<f>.png, top66-<f>.png (T66a).
- out/t65/: sbs.py (orig|remake pair script), full560/594/618.png, n560-*/n618-* name crops,
  g618-g* glint crops, trail.js.bak (pre-tweak trail.js).
- out/t63/: sbs63d/e-<f>.png, hide512.js / noband512.js / nopatch504.js / hide509.js (re-seeked
  hide-tests), zone512*.png, nb-*.jpg, h509-*.jpg.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(
  507/30, { samples: 4 }); ... readPixels on the biggest canvas, y flipped ... })()" --t 16.9`
  (ALWAYS seek first; THREE from window.__dbg.THREE; film handle window.__dbg.film; effects
  pools window.__fx.dbg; s15snow group via the 45451-vertex patch's parent).
- Side-by-side composites: PIL paste original (0,0) + still (w,0); crops upscaled LANCZOS.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative ~2 min, timeout 240-400, write out/check-*.log;
  `still fN --samples N` (f-prefix REQUIRED, writes shots/still/0NNN.jpg); `compare Sxx [--zoom
  rider]`; `strip Sxx`; `object <name>`; `eval "<js>" --t 2.0` ONE expression async IIFE ending
  JSON.stringify.
- In-page: window.__film.objects/rings/info()/camera; window.__dbg.{scene,camera,THREE,film};
  rider root = scene child NOT in __film.objects; head found by userData.face && userData.goggles.
- Box3.setFromObject = WORLD coords; camera.matrixWorldInverse may be stale after manual moves.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- node resolves "three" from node_modules; models need document; s15fx.js, s0102bg.js, mapshadow.js,
  film.js, greeting.js and shots/s17.js import fine in node; trail.js imports text.js - avoid it in
  node scripts; tree.js runs in node as-is. mapthings.js needs document. NOTE mapshadow.js now
  imports ./timeline.js (NOT ../timeline.js - it lives in src/).
- check's colour grid replicated in python (out/s268 cell maps).
- s307's edge-softness recipe: PIL 10-90 width of the luminance step across a house silhouette.

## Failed / closed levers (do not retry blind)

- s316 (T66b): the small-gate y sink + size track on the CURRENT small model - CLOSED (buried at
  f546, .739@554 jumps vs S17 resting 1). The seven-skirt row-tree model is NOT built (left for
  next session); do not treat `eow` as finished.
- s315 (T66a): sinking or re-scaling the current small gate - CLOSED. The row's middle trees at the
  typed z leave no fringe at f535-536 - the +0.8 m nudge is in.
- s314 (T65): the resting map is SHARP - do not re-blur S16/S17; the glint yellow on lit snow is the
  T67 lavender snow, not the recipe; the spark count/distance split stays T55's.
- s313 (T63): the powder grow/fade/base levers are spent; the f512 band stripes and the left-edge
  hemispheres are NOT powder/patch (hide-tests) - T68.
- s312 (T63): the gray lumps at f507/512 are NOT the patch domes - the T62 furrow band at grazing
  angle.
- s311 (T62): the flat-band-only furrow cannot give the picture's 8-px line - the stand-up is the
  line.
- s310 (T62): the t remap and the cylinder band length are ACCEPTED as typed.
- s309 (T61): head-box-fraction spot picking - use per-frame eye-picked spots.
- s307 (T57): focus at the map centre with a wide aperture - CLOSED; lens 0.024 at the seam -
  rejected; widening the lit trail's glow band - CLOSED.
- s306 (T55): the "uR=0 is bit-identical" claim was false once - re-verify with the f9 tripwire.
- s304 (T56 tip): per-tier cushion cap, crown heights, inner-ring negative cr, paraboloid dome tip -
  all CLOSED.
- s303 (T56): per-instance tint for the end row; the map look for the end row; the firIn lathe as
  coat - CLOSED.
- s302 (T59): torus clump deform with CY-shifted ring angle; bows at z 7.5-9 or band centreline;
  long outward cones - CLOSED.
- s301 (T58): linear depth-ratio x compensation; anchoring mapOff on the S17 place constants -
  CLOSED.
- s300 (T58): camera pos/look retune at 526-540 (superseded by T66a's task table); world -Y offset
  on the presents; uniform ridge raise; groove as camera fiducial; gating the house show before
  534 - CLOSED.
- s299: bauble u-flip; house show gate; in-page hide-tests via .visible on map children - CLOSED.
  s298: shape gate box with sparse vertex eval - CLOSED.
- s288: backdrop group left visible over the next shot - fixed by hiding the other group every
  applyShot; do not optimize it away. s287: s286 furrow invisible from loft winding - CLOSED.
- s285: hex lit colours cannot reach (255,254,237) through post ACES; the T30 extruded stocking
  silhouette is replaced by the loft. s284: the task's literal visor/brow/muzzle values rejected
  (superseded by T61's brow factors).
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