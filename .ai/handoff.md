# Handoff

## Current state (session 458 end)

**T99h is [x] DONE - the tops of the snow-laden firs are the task's numbers, looked at and checked.**

Done this session (commit follows):
1. `ladenTreeGeometry` (src/models/tree.js), height 1.0 to 2.02, rebuilt to the task: cone radius
   .012 + .225 u^.95 (was .165), lumpy 5 % along its height and 7 % round it; white .93 down to
   u .30, dark green-grey (.16,.20,.13) within 1.0 rad of the middle (the tree's +x) from u .42,
   back to white at 1.45, smooth in between (both blends smoothstep over the task's ranges,
   decisions s458); six lump rows at u .40/.515/.63/.745/.86/.975 - one lump per .19 of the girth
   (min 3), each up to .3 of the spacing off, every second one within 1.2 rad of the middle left
   out at a random per-row parity; half sizes .050/.056/.092 times (.55+.6 u) times .7-1.3, middle
   at .98 of the cone radius +- .03; and 2600 needles (was 420) within 1.35 rad of the middle at
   u = .33+.69 sqrt(r), roots .90-1.04 of the radius, aimed outward +- .6 rad and down 20-65 deg,
   .05-.09 long, .014 wide at the root, .18 root to .85 tip brightness times .7-1.25.
2. src/background.js: in the per-frame BG2 turn loop a laden tree i is turned by
   `-b - .45 + .35 sin(2.7 i)` (b = atan2(x, -z) of its place in the group frame, precomputed at
   build as the `ly` field of the tree entry) instead of treeYaw; ALL other trees keep treeYaw.
   The laden trees' shade ellipses stay at treeYaw (built once in build2) - the task scopes the
   turn to where the trees are turned every frame (decisions s458).
3. Geometry probed before rendering (s451 rule): fir max y 1.684 (needle tops), snow tip 2.020,
   cone vertices dark (0.16,0.20,0.13) on +x below u .42 and 0.92 above; fir n = 62895 = tiers
   15365 + foot 3000 + top 2600 needles x3.
4. The six done-when sheets (right half of the picture, original above, remake below, full res,
   out/t99h/sheet-372/484/488/491/494/500.jpg) looked at one by one, plus two spot sheets
   (f472 S14, f380 S11): the plain white tip is ~15-25 % of each tree's height (pure white to
   u .30 = 15 % of 2.02), below it lumps with green between them, most of the green on the RIGHT
   side of each tree - the original's look at f484/f488/f491/f372/f380.
5. check 69/69 exit 0 (out/check-t99h.log) against the session-start baseline
   (out/check-t99h-base.log, also 69/69): the ONLY gate line that moved is forest, weakest
   0.87 -> 0.90 (improved); touch/behind/trees/skyline/colour and every other line identical.
6. An external commit (835ee49) added task T99k (the close-up of scene 2) to .ai/tasks.md AFTER
   T99j while this session ran; the T99h tick was applied on top of the new HEAD.

## Next step (in order)

1. T99i (the stop at the house: S12 f424 to its end + S13 - churned snow under the board, the
   furrow's strip colour/track/kind/end, the shadow strips' tail fade, S12 calm snow, the ring's
   T47W correction gone, the pink glow rows, the thrown-snow crescents, snowflake fade 3-6 m).
   Then T99j (the board's shade, S01/S02/S04/S07/S10 + calm S1 snow + the wreath's name), then
   T99k (scene 2 close-up: round knee pads, sole grooves, tan rim, no S02 glints), then the T83
   and T85 LOOKS, then T22 last.
2. If a fix changes S12's snow skin or the slope-shade table: re-run
   `SNOW_ONLY=S12 node scripts/solve-snow.mjs` as the LAST step. T99h did NOT need it.
3. background-data2.js is GENERATED: edit scripts/gen-background2.mjs and regenerate, never the
   data file. TOPS_FIX is EMPTY (s457).

## Carry-forward gotchas (still apply)

- **s458: the laden top cone is now WIDER (radius .241 at its base vs the old .177) and its needle
  side faces the camera's right: the S14/S15 band silhouette and the forest gate moved (forest
   0.87 -> 0.90). A future change to the laden top or to the `ly` turn must re-run check and look
   at f472/f484/f488 sheets again; the forest/skyline gates are the ones it touches.**
- **s458: the laden turn lives in TWO places now: build2 (the `ly` field on each BG2 tree entry,
   from its x/z) and updateBackground (the per-frame tmpE line reads t.ly). The shade-ellipse block
   in build2 still uses treeYaw on purpose.**
- **s457: the band's k-stretch couples tops to foot: k = 1 - (tops/fpx + tan foot - tan footRef)/
  (tan topMax - tan footRef), and every tree top = atan(tan foot + k (tan top_i - tan footRef)).
  Changing a foot track moves footRef (its mean) AND every top; a tops override typed against an
  old foot over-shrinks (or over-tallies) the whole band. Re-measure tops after any foot change.**
- **s457: the per-column topmost-non-sky probe (out/t99g-line.py) conflates DoF blur, objects and
  horizontal gaps - never judge the band or a tree's height with it alone; use band crops at full
  res, the foot line + gate/ball/groove matches, or the tree-top projection probe
  (out/t99g-treeprobe.js: FRAME substituted, needs --t fN).**
- **s457: S14 keys are 464/471/477/483/487 and S13's 455/459/463: between-key frames of the fast
  turn diverge from the original's camera (the f478 wreath sliver, the f474/f482-487 silhouette
  runs); a prop placed between keys cannot be made to match by world position alone.**
- **s457: HEAD moved mid-session once (90ab914 added the T99j block while the session ran); s458
  again (835ee49 added T99k): before ticking .ai/tasks.md, re-read the working tree (it carries
  the new blocks) and edit on top.**
- **s456: a wrapped array literal WITHOUT the comma at the wrap parses as a MEMBER ACCESS
  (`[a]\n[b]` = a[b], a row becomes undefined) - node --check PASSES and only a runtime probe shows
  it. out/t99g-scenery.mjs emits ONE LINE per table entry; if you re-emit, count rows per entry
  against the json.**
- **s456: T99f's S11 laden marks and the S13/S14 foot rows live in scripts/gen-background2.mjs
  (TREE_KIND_FIX / FOOT_KEYS_FIX); `node scripts/gen-background2.mjs` regenerates
  src/background-data2.js. Hand-typing into the generated file is lost on the next regeneration.**
- **s456: the behind gate sits at 12 of 62 (cap 15) with the mislabeled-ball misses baked in; a
  future change that adds far things in S13/S14 has only 3 misses of budget left.**
- **s456: footRef is the MEAN of the foot track (generator rule) - changing a foot track moves
  every tree's height anchor and the `small` classification (laden trees skip the test; S14 tree
  19 at 10.02 - 1.0338 = 8.99 < 9 stays laden because of the skip).**
- **s455: the gate lines touch/things/track/pines absorb small luminance and sharpness shifts from
  lens/needle changes with large margin (s455: 8/68 cap 13.6, 4/12 cap 12, 5/8 cap 8) - read them
  as absorbed, not as regressions, unless the cap is near.**
- **s455: a green-dominant pixel mask (G-R>8, G-B>4) over the top of the frame is contaminated by
  the wreath (S10 from ~f300 on) and by laden trees; judge needle tone on sheets or restrict the
  region.**
- **s455: my tree needles are crisper than the original's soft DoF masses even in shots T99f did
  not touch (control f200); the sharpness residual is a model family, not a per-shot lens miss.**
- **s454: the ground shader's uniforms (uForestH, uThingShadeA/B) live in the COMPILED program
  (onBeforeCompile), not on material.uniforms - a traverse for them finds nothing. To probe them,
  add a temporary `window.__tX = { forest, thingShade }` next to the __dbg assignment in main.js
  and remove it before committing.**
- **s454: before calling a dark band on the snow an artifact, look at the WHOLE frame: at f425 the
  house is left of the 300 px rider crop while its shadow strip is inside it.**
- **s454: the strip tail fade (two strip lengths past B) lives in the src/scene.js shader loop;
  T99i item 3 SHORTENS it (strength to 0 over the last .04 before B, rider .10) - do not revert to
  the old long fade before T99i, and do not keep it after.**
- **s453: in applyShot the board's world matrix is only final AFTER the ground trick (T10b ground,
  ~line 2141) - anything reading the board's placed place (shadows, rays, contact) must sit below
  it; and a ray from the camera is point = camera.position + dir * t, never centre + dir * t.**
- **s453: the touch gate's "dark patch BESIDE the board" list carries S12 f414 (and will carry
  other S12 rider-shadow frames if it trips again) - the original has a shadow there; do not "fix"
  the gate miss by weakening the rider shadow.**
- **s452: T99d's lit colours are the withLabel `lit` argument AS WRITTEN (applyGlow multiplies by
  1 + 1.4 g, so final = x2.4); the "pass L/2.4" rule applies only when L is a wanted FINAL linear
  colour. house.js draws its sign text in NAME (#f3dfc0), not white - the task's house-blue ~199
  relaxation assumes that tint; do NOT whiten the texture.**
- **s452: letter-interior measurement for a done-when uses an absolute bright-pixel mask (R>245,
  G>235, B>210; house B>195) on BOTH films; the check gate's L* high-pass mask includes stroke
  edges and background texture and misreads warm letters on dark/printed grounds.**
- **s452: withLabel's 5th argument `quiet` zeroes the halo sprite and skips the shared labelLight
  (gift/stocking). The sparkle grains orbit 0.16-0.36 m from the label - outside a 5 px card ring;
  do not zero the sparkles for quiet labels.**
- **s451: after splicing/replacing a whole geometry function, PROBE the geometry before judging a
  render: `node tools/film.mjs eval "(async()=>{const m=await import('/src/models/tree.js'); ...})()"
  with bbox/vertex counts per part.**
- **s451: the dark firIn cone (#2c3320) PASSES the done-when's green test; mask the green pixels
  (out/t99c/v5-mask488.jpg recipe) to see which surface is counted.**
- **s451: the laden needle root height and the top-needle side are the two tuned levers of
  ladenTreeGeometry; the cushion/needle counts and brightness law are the task's numbers.**
- **s450: the S12 forest shade is the slope-shade TABLE (src/slopeshadedata.js -> R8 DataTexture
  uShadeTex in the ground shader). If you change the geometric shade of S12 you MUST re-run
  `SNOW_ONLY=S12 node scripts/solve-snow.mjs` afterwards or the field double-counts it.**
- **s450: the T99b bands are soft violet gradients; on a 0.5-scale stacked sheet (JPEG) they read
  as "no shadow" even when the numbers match. Judge them at FULL resolution or by per-row
  luminance profiles, never by a half-scale sheet alone.**
- **s449: out/t97/dec.py's f384 "my" box (80,610,160,740) is misaligned ~40 px LEFT of my hat; the
  hat-aligned box is (120,610,200,740). The unlit first cell of out/t97/flick-378-390.jpg is f376.**
- **s448: the uTrim far-edge trim is noise-free now; do not re-add per-patch noise.**
- **s448: trackLinear returns 1 OUTSIDE its key range; a "hidden until frame N" state must be
  anchored with explicit 0 keys.**
- **s447: the labels gate high-passes L* inside the label box; near-black rib gaps inside the box
  fail it - the fix is a softer gap multiplier on the brim. The CROWN's stitch contrast is pinned
  by its deciles; the brim's is not. The tool's LABELBOX maps ndc as 720x1280. out/t97/sheet.py's
  red-crown mask must take the largest connected component and zero y < 350.**
- **s446: the film's con step zeroes post-aces channels below ~.0098; calibrate by measuring
  deciles (out/t97/dec.py), never by hand-computing the pipeline.**
- **s446: withLabel(group, mesh, ...) ADDS the mesh to the group. applyGlow multiplies the label
  colour by (1 + 1.4 g); a wanted lit linear colour L must be passed to withLabel as L / 2.4.**
- **s445: gl_FragDepth is UNUSABLE in this GL. window.__film.seek(t) takes SECONDS (frame 461 =
  15.37 s) and IS ASYNC; tools/film.mjs eval --t fN is the frame form. seek() clamps the shot's
  FIRST frame drawing to shot.from/30 + 1e-4.**
- **s445: clouds.js S_SCALE trims "S04|behind the tail" to x0.62 over f107-113.**
- **s443: the ground trick's jump window w = min(smooth01(tf-164.5), 1-smooth01(tf-185.5)) for
  [167,184]; re-tune S06 lift-off by measuring with out/t98-low.js, never by eye.**
- **s443: make-t49-data.mjs is idempotent; make-plumesdata.mjs appends at the END of PLUMES.**
- **s442: the spray gate's three-over budget is exactly used by f345/f512/f514; any new white field
  or veil frame needs a check re-run against these caps.**
- **s441: the plume quad's world position is uCamPos + rd*uDepth; uInvVP = matrixWorld *
  projectionMatrixInverse; the plume sheets are MESHES with .01x.01 geometry.**
- **s440: identity baselines must be a worktree at the CURRENT HEAD commit.**
- **s439: padBand's taper is a circular plan-cap, 34 % at the free side end and 6 % at the top end.**
- **s438: out/t96-grid.py OUT SCALE [Y0 Y1] f1 f2 ... = 3-column grid, ORIGINAL left / REMAKE right.**
- **s438: the fountain's veil/grain counts: veil 2409 slots first, grains after; grain cap 36000.**
- **s437: __dbg carries scene/camera/THREE/renderer/film handles - JSON.stringify of its entries
  hangs the page. A cold Chrome can take > 120 s: give eval calls timeout 240.**
- **s436: bridgeLegs3's rim tuck is min(0.02, max(0.008, L*0.25)).**
- **s435: a standalone FEET-mimicking probe reported DIFFERENT trousers numbers from the check's
  own FEET. Trust `check`'s feet line.**
- **s434: padBand's section multiplies shortArc's px by hw and runs in reverse; tubeRings' `closed`
  flag wraps the section - only the pads pass it.**
- **s434: the old lathes (rider.legs.legL/R) are hidden in BOTH windows; bridgeLegs3 replaces
  bridgeLegs at tf>=50 for BOTH calls.**
- **s432: degenerating the S02 bleed band while its ramp is 0 makes `stay` count its first
  full-size frame as a mid-shot appearance.**
- **s431: GLSL ES rejects vec4(vec2, float). inverse(projection * view) = matrixWorld *
  inverse(projection). SHADE_BLOBS.S02 carries 8 ovals; SHADE_MAX is 16.**
- **s430: an A/B with a per-vertex shade ZEROED in the source is the cheapest way to own a dark
  band; pair it with a raycast probe that filters `h.object.isMesh` AND walks the visible chain.**
- **s429: three r187's `Box3.setFromObject`/`expandByObject` does NOT skip invisible nodes.**
- **s428: `compare <frames> --zoom rider` writes shots/compare/Sxx-rider-N.jpg and OVERWRITES it.**
- **s427: the old rider BODY parts are hidden at tf<50; the HEAD (headIn) IS visible at tf<32 and
  again at tf>=50.**
- **s426: stills are 4-digit shots/still/NNNN.jpg, reference frames 3-digit NNN.jpg.**
- **s425: the T42 band's tail collapse makes zero-area triangles; clamp every corner input in the
  fragment.**
- **s424: glitter grains must hug the snow (y <= 0.016) at S02's ~4 deg elevation.**
- **s423: the gate table's width/clothHeight are FACE dims; measure the cloth with a FULL-VERTEX
  projection.**
- **s422: paintMat's VSH reads aMul/aMask; ANY geometry under it must carry them or renders BLACK.**
- **s421: COLS1.jacket/COLS1.mitten must keep topW 0, edgeStrength2 0, rimStrength 0.**
- **s419: aimHands puts the egg exactly at _at only when the egg offset equals the reach.**
- **s416: the T91c visibility block in applyShot must stay AFTER the pose block.**
- **s414: body.userData.hands must name the VISIBLE variant's mittens; never a material per frame.**
- **s413: board canvas colours must go through pc() in body2.js; thickness .019.**
- **s412: the new board hangs as board2s1/board2s2; the OLD slab is board.userData.mesh.**
- **s412: body2.js exports invert/paintMat/bakedGeo/flatMul/flatMask/makeJacket2/makeArm2/
  jacketPaint/ARM/makeLeg2/makeBoot2/trouserPaint/placeLegs2 - reuse them.**
- **s409: riderCentres must keep using cHeadOld for the new head too.**
- **s407: the 3x LANCZOS sheets LIE about small parts: probe pixels with PIL at eval-projected
  coordinates before rebuilding a part. Judge head heights and soft shade bands at FULL res.**
- **s406: head2 paint is a ShaderMaterial - shadefill.js skips it.**
- **s405: the tool's head-box walk skips visible=false nodes.**
- **s404: per-shot track/tree overrides live in scripts/gen-background2.mjs;
  reference/background2.json is READ-ONLY. (T99g typed foot rows into the GENERATOR and
  regenerated; s457 deleted the S14 TOPS_FIX override the same way - the file is checked in; keep
  both in sync by regenerating.)**
- **s399: the `stay` gate measures HORIZONTAL movement only; the tree/hill band is RIGID.**
- **s398: src/sky-corners.js exports SKY_GRID; DO NOT run scripts/solve-sky.mjs.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4.**
- **s393: N/30*30 lands on N or N+4e-14 - hard [N,N] windows need +-1e-6 epsilon.**
- **s389: thingH measured; scale = H/thingH is exact.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first.**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the include NAME.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check.**
- **s381: a pose/occlusion flag read on a compare sheet (0.5 scale) can be false - verify full-res.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping.**
- **s376: fountain/furrows scratch regions are BASE = [0,3000,6000]; point sizes are PIXELS.**
- **s375: GLSL in src/*.js AND any .mjs generator lives inside JS strings - a backtick anywhere in
  a shader or comment terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter .visible
  along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare`/`still` take f-PREFIXED
  frames; still writes shots/still/NNNN.jpg. Render is 720x1280 portrait.**
- **s365: `alike` cap is 2 misses. s367: a 6 px shader feature is invisible in 360x640 JPEG sheets.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps full albedo; materials already having emissive are
  SKIPPED; MeshBasicMaterial is never touched; a mapped material's fill colour is frozen at init.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot is a miss
  (cap 2); stay SKIPS things, so thing scale windows are safe (the S14 wreath scaleRoot drop at
  f478 is safe for exactly this reason).**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**
- **tools/film.mjs eval takes ONE expression (it wraps the argument in parens): write probes as
  `(async () => { ... })()`. window.__dbg carries scene/camera/THREE/renderer/film for probes;
  window.__film has seek/objects/rings; window.__rig carries {modules, rider}; window.__fountain
  and window.__clouds / __furrows are debug handles. A Raycaster over the scene needs
  `rc.camera = camera`. Dynamic `import("/src/<mod>.js")` in an eval gives the live module (s451).
  To read the composed picture inside an eval: d.renderer.getContext().readPixels(...). The eval
  harness SEEKS to --t before running the expression - a broken shot crashes the harness seek
  first; probe with --t 0 when a specific shot is broken.**

## Residuals accepted, not tasks

- s458 -> T99h done: the laden green still reads a shade darker/more saturated than the original's
  soft sage (pre-existing from T99c); my needles read sharper than the original's soft DoF masses
  (model family, s455); at f494/f500 the far laden trees read sharper/closer than the original's
  defocused row; my white tip reads a touch longer and pointier than the original's broken soft
  cone at f488/f491 (the task's cone law is what it is); the laden trees' shade ellipses keep
  treeYaw while the trees turn by `ly` (a soft near-round puddle, random per tree anyway).
- s457 -> T99g done: the f478 half-exited wreath sliver of the original is absent (task's
  scaleRoot window; a later window misplaces a whole wreath - decisions.md); silhouette-top runs
  of +-30-150 px at f474 and f482-487 (left cluster ~100-160 px high at f485, ~90 low at f487;
  right laden cluster ~24 high after the tops fix) - between-key pan + the json's 21-tree fit list
  + soft DoF tips; the gate reads ~25 px high at f472-476 (between keys 471/477); S14 ballA reads
  ~20-50 px off at f482 between keys (the balls are props; the done-when's ball clause is the S15
  picture, which is looked at and good); behind still 12 of 62 (cap 15) with the mislabeled-ball
  misses baked in by the task's numbers and the keys labels.
- s456 -> T99g partial (superseded by the s457 line above): the five items typed, check 69/69.
- s455 -> T99f done: needle tones +10-16 paler than the original on f126/f144/f426/f472 and
  -10..-21 darker on f372/f388/f459 (per-shot light families; the task's k values are what they
  are); my tree needles read sharper than the original's soft DoF masses on every shot including
  untouched ones (f200 control) - model family, lens table typed as given; the S11 laden trees read
  as smooth white spikes until T99h (now fixed); S09's row reads larger/closer and sharper than
  the original's soft row.
- s454 -> T99e done: the thing/rider strips read thinner and harder-edged laterally than the
  original's wide DoF-soft shadows (the task's w values are what they are; only the tail now
  fades); the S12 furrow reads as a line with a white ridge, thinner than the original's soft
  groove at f418-424 between the things; my S12 slope reads a shade brighter than the original's
  in the open snow between shade bands; per-shot S12 framing families (rider reads larger/closer
  at 393-397 and 426, horizon tree row inside the picture at 412/418/430/454, house reads larger
  at 429-454).
- s452 -> T99d done: my glow spread is tighter than the original's bloom bleed; the wreath band
  reads salmon at f333 and the snowman scarf / beanie brim albedos are pre-existing; per-shot
  framing family (wreath reads 1.76x larger at f333, house sign ~27 px lower at f459); the labels
  gate weakest x0.56 vs baseline x0.61.
- s451 -> T99c done: my laden green reads a shade darker/more saturated than the original's soft
  sage; the cushions popcorn-like; at f494/f500 my laden trees read larger/closer; at f491 the
  original's trees are defocused while mine are in focus.
- s450 -> T99b done: the S12 shade bands read softer and a shade lighter than the reference's in
  a few mid-k places; the bands' tips are the table's own.
- s449 -> T99 done: the S08 211 -> 212 cut still jumps the stocking scale 0.917 -> 1 as it always
  did, and the cut hides it.
- s447 -> T97 done: the crown's chevrons and black gap stripes read heavier and harder than the
  reference's fine ribs; the crown reads magenta vs crimson inside the decile window; the pompom
  reads larger/rounder; hat place/size per-shot family.
- s446 -> the hat's lit side cannot track the reference's f367->f384 dimming with one static
  light.
- s445 -> T96c done: the S13 "under the board" plume reads a grey-mauve smudge; the fountain's
  core is a touch sparser/harder at f356-359; the remake's S13 rider reads larger than the
  original's.
- s444 -> T98 done: the f166/f167 hood-top offset is the per-shot rider-size family; f165/f166
  hollow reads softer than a true pit; f167/f168 board low 0.145/0.313 vs wanted about .16/.33.
- s442 -> T96b done: wash magnitudes at f108/f198/f246/f285/f339/f406-410/f340; the magenta smear
  on the board tail at f372/f384 unmodelled; the f402 violet wash lighter than the original's.
- s440 -> per-row side vectors are measured asymmetries, not a global light direction.
- s439 -> at f150 (S06) the remake's board/boot yaw turns the strapped instep away from the
  camera; at f66/f225 the remake's pads read a touch stubbier and its boot reads smaller.
- s438 -> at f350-352 the original's fountain column is soft out-of-focus blobs while the remake's
  grains read sharper; the remake's column at f352 reaches ~100 px lower; the veil reads smoother.
- s436 -> the S12 (<418) boots read saturated navy where the original's read grey-blue; the
  remake's S12 pull-back starts ~4 frames later; the board shows crisp pattern where the original's
  reads plainer at some angles.
- s435 -> the soleDarkMat #241a1a renders a mid-brown slab where the original's sole reads
  near-black; at some angles the trouser reads as one fused mass (f84/142); the trouser bulge
  reads rounder/larger at f441/496. The feet gate passes with 6 bad of 88 (limit 7.04): 211, 426,
  435, 444, 483, 516 - do not add jacket coverage over the boots without re-checking.
- s434 -> the ankle pad's 2.1-rad arc is centred on the toe, so from rear-side frames only its
  rounded ends read; the spec's arc is kept.
- s432 -> the f44 y738-750 field's spread reads sd 18.9 against the wanted 10: the field straddles
  the hard fir-to-skirt edge at row ~738.
- s431 -> the remake's S02 background trees read sharper than the original's blurred masses; the
  tree foot line sits ~10 px lower.
- s430 -> the dark crescent beside the muzzle on strong-yaw frames.
- s429 -> the headphone ring glows cyan at f58/f66/f125; the goggle lens veil reads milky; the T
  relief reads crisper. `joined` flags 2 of 257 frames (cap 5).
- s428 -> the original keeps a brighter teal goggle/hood rim at f470 than the spec .30.
- s427 -> the old jacket keeps its two drawcords and the zip puller; the f129 toothed zip.
- s426 -> the old string dots sit over the snow.
- s424 -> f38's lower glitter-crop band reads smoother; two pre-existing fixed bright dots at f38.
- s423 -> the sun glow keeps +16/255 at 80-140 px; scene-1 powder fan clumpier; scene-1/2 trees
  darker/greener.
- s421 -> at f42 the right gradient / hem-roll salmon reads ~1.3x stronger.
- PRE-EXISTING: the rider reads ~1.1-1.18x large at the S01/S02 keys; at f42 the jacket silhouette
  sits ~8 px right; banner2026 at f0 projects ~35 px higher and ~33 px taller; S12 393-397 the
  rider reads larger/closer than the original's mid-pull-back (and at f426 my S12 camera shows the
  house where the original shows only the rider); S10 by-shot place 3.6% (bell out of picture at
  327/333); S15 517/523 the rider is out of picture (fly-past) in BOTH films.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white; do
not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **s458: out/t99h/sheet-372/380/472/484/488/491/494/500.jpg (right-half stacked sheets, original
  above, full res), out/t99h/ref-right-*.jpg / ref-left-*.jpg (original right/left halves),
  out/t99h/my-right-*.jpg (remake right halves, pre-T99h), out/t99h/probe1.js (laden geometry
  bbox/colour probe), out/check-t99h-base.log + out/check-t99h.log (69/69 both).**
- **s457: out/t99g-sheet.py (upper-half sheets, original above; -f = full res), out/t99g-line.py
  (per-column topmost-non-sky), out/t99g-treeprobe.js + out/t99g-tp474/487.js (project every S14
  tree top), out/t99g-455..487.jpg, out/t99g-band*.jpg, out/t99g-wreath-*.jpg, out/t99g-ball-
  s15*.jpg, out/t99g-gate-s13*.jpg, out/check-t99g-s457-base.log + -topfix.log (69/69 both).**
- **s456: out/t99g-scenery.mjs + out/t99g-scenery.txt (the scenery emitters), out/t99g-smoke.js +
  out/t99g-probe2.js (page smoke + sceneryAt probes), out/check-t99g-s456.log.**
- **s455: out/t99f-sheet.py (half-size whole-picture sheets, original above), out/t99f-needles.py
  (green-mask needle-tone probe), out/t99f-060..472.jpg, out/t99f-full-144/252/264/459.jpg
  (full-res tree-band crops), out/check-t99f-base.log + out/check-t99f-s455.log (69/69 both).**
- **s454: out/t99e-sheet.py, out/t99e-whole-*.jpg, out/t99e-rider-*.jpg, out/t99e-left-*.jpg,
  out/t99e-probe10.js, out/check-t99e-s454.log.**
- **s453: out/t99e-z2-424.jpg, out/t99e-half-424.jpg, out/t99e-scene.bak.js, out/t99e-len.mjs,
  out/check-t99e-base.log + -wip.log.**
- **s452: out/t99d/ - measure.py, boxes.js, myboxes.json, sheet-*.jpg, check logs.**
- **s451: out/t99c/ - newfn.js, tree.bak.js, probe1.js, v1..v6 sheets, masks, check logs.**
- **s450: out/t99b-sheet.py, out/t99b-*.jpg/.png, out/t99b-proj.js + .json, out/check-t99b-*.log.**
- **s449: out/t97/ramp-376-379.jpg, out/check-t97-s449.log.**
- **s448: out/t99/ - fix-*.jpg, base-*.jpg, stockA/B.jpg, s04slide.jpg; check logs.**
- **s447: out/t97/ - sheet.py, letters.py, probe-labelbox.js, dec.py, dw-*.jpg, flick-*.jpg,
  smallhat.jpg, ref-glow-ramp.jpg, my-glow-*.jpg, box-*.jpg, contact.jpg, my/ref-367/384-hat.jpg,
  my-glyph-6x.jpg, beanie.bak.js, check logs.**
- **s446: out/t97/dec.py boxes and masks; my/ref-367/384.jpg; my-brim-367.jpg / ref-brim-367.jpg;
  probe1-5.js.**
- **s445: out/t96c/ - cmp-*.jpg, fix-*.jpg, z2/z3-*.jpg, cl-*.jpg, clouds4.jpg, f48-356..359.jpg,
  ab2-*.jpg, spray-110*.jpg, probe*.js, clouds.bak.js, check logs.**
- **s444: out/t98-frames.txt, out/t98-centers.js + .json, out/t98-grid.py, out/t98-headprobe.py,
  out/t98-full-166/167.jpg, out/t98-head-166..169.jpg, out/t98-ref-517-523.jpg, check log.**
- **s443: out/t98-low.js, out/t98-sheet.py, out/t98-a.jpg / out/t98-b.jpg, check logs.**
- **s442: out/check-t96b-s442.log, out/t96b/p-372-orig2x.jpg + p-372-board2x.jpg.**
- **s441: out/t96b/mksheets.py, sheet.py, plumes.json, p-*.jpg, q-*.jpg, flick-*.jpg, probe1.js.**
- **s440: out/t96b/ref-*.jpg; src/plumesdata.js + scripts/make-plumesdata.mjs (committed).**
- **s439: out/t95d/sheet.py, sheet-*.jpg, padprobe.mjs, wt-head-*.jpg, check logs.**
- **s438: out/t96-grid.py, sheet-j1/j2/grooves.jpg, cmp-lip.png, veilcalc.mjs, check log.**
- **s437: out/t96/ref-full-344-361.jpg, ref-348-groove.jpg, ref-346-shadow.jpg, ref-350/357-fountain.jpg,
  check logs.**
- **s436: out/t95c/jump-340-361.jpg + jump-392-418.jpg, cut-393-400.jpg, rm-354/360/372/381.jpg,
  check log.**
- **s435: out/t95c/legbox.js + .json, legs-sheet.py, probe-feet5.js, check logs.**
- **s434: out/t95c/padprobe.mjs, probe-legs.js, probe-hem.js.**
- **Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t 2.8` (seek is ASYNC and takes
  SECONDS; --t takes SECONDS or fN; timeout 240). `still fN --samples N` (several frames in ONE
  call), `compare Sxx`, `strip`, `object <name>`, `check` ~90 s, timeout 400, write out/check-*.log.**
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; keys exist only at measured key frames.
  shots/ and reference/frames NOT in git.