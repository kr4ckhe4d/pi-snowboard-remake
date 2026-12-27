# Handoff

## Current state (session 454 end)

**T99e is [x] DONE.** All three parts of its numbers are in (s453) and the done-when LOOK is now
complete (s454): rider 300 px crops f407 f410 f414 f418 f422 f425 f429 and whole pictures f412
f418 f424 f430 f442 f454, original above / remake below (out/t99e-rider-NNN.jpg,
out/t99e-whole-NNN.jpg, rebuilt from the 24-sample stills of shots/still/NNNN.jpg). What the look
added on top of s453:
1. The strip loop in src/scene.js cut strength to 0 at t>1, so every strip (things AND rider) ended
   in a hard vertical cut at B that read as a painted grey stripe on the rider sheets. The task
   gives k at A and .7 k at B and says nothing past B, so the strength now fades to 0 over two
   more strip lengths past B: `float tail = 1.0 - smoothstep(0.0, 2.0, t - 1.0);` multiplied into
   bestS, loop cut moved to t > 3.0. Nothing inside A..B changed (tail is exactly 1 there), so all
   typed numbers hold; C1 continuous at t=1. Measured at f418 y=642: core 132 -> smooth rise to
   178 by x 490 instead of a step; the plateau beyond is the pre-existing powder shade.
2. The "stray hard rectangle" bottom-left of the f425 rider crop is the HOUSE's own shadow strip
   (hill -1.88, 20.37, contribution .33; probe out/t99e-probe10.js with a temporary window.__t99e
   handle, since removed): the house itself sits left of the 300 px crop at that frame. Whole-frame
   stills (out/t99e-left-425.jpg) show house + band together, as at f429. Not a bug.
Look verdict per sheet (three biggest differences each, all in the residuals below): the furrow
reads as one clear line with a white ridge from the gate down to the rider (thinner and harder
than the original's soft groove); every thing has its blue-grey shadow to the right (thinner than
the original's wide DoF-soft band - the task's w values are what they are); the rider's shadow
begins under the board, lies to its right, core 0.60-0.70 of clean snow against the original's
0.71-0.79, and now fades out at its tail; per-shot framing families (rider reads larger/closer,
S12 horizon row inside the picture at some frames, house reads larger) are pre-existing.
Verified: check 69/69 (out/check-t99e-s454.log), identical lines to the session-start baseline:
touch 7 of 68 with the expected S12 f414, colour mean 4.6 worst 525 11.1, S12 by-shot colour 3.2
structure .75 place .5%, player 60 fps. No solve-snow re-run: strips-only change, same reasoning
as s453 (the field fits snow colour, the strips are a separate multiply; s453 added them without a
re-solve and S12 colour did not move).

## Next step (in order)

1. T99f (needle brightness TREE_SHOT third number + `lens` per shot in src/shots - typed numbers
   only). Then T99g, T99h (each "after T99e, before T22"), then T83 (mauve rectangle S13 f455-463:
   re-check first whether it still shows after T96c, on the stills), T85 (snow field picture-space
   placement), and T22 last. Decided in s454: follow tasks.md order for the T99f-h blocks; the old
   handoff's "T83 next" skipped them.
2. If a fix changes S12's snow skin or the slope-shade table (slopeshadedata.js): re-run
   `SNOW_ONLY=S12 node scripts/solve-snow.mjs` as the LAST step and re-check. The S12 strips/track
   did NOT need it (s453, s454).

## Carry-forward gotchas (still apply)

- **s454: the ground shader's uniforms (uForestH, uThingShadeA/B) live in the COMPILED program
  (onBeforeCompile), not on material.uniforms - a traverse for them finds nothing. To probe them,
  add a temporary `window.__tX = { forest, thingShade }` next to the __dbg assignment in main.js
  and remove it before committing.**
- **s454: before calling a dark band on the snow an artifact, look at the WHOLE frame: at f425 the
  house is left of the 300 px rider crop while its shadow strip is inside it.**
- **s454: the strip tail fade (two strip lengths past B) lives in the src/scene.js shader loop; do
  not revert to `t > 1.0 continue` - the hard cut at B reads as a grey stripe.**
- **s453: in applyShot the board's world matrix is only final AFTER the ground trick (T10b ground,
  ~line 2141) - anything reading the board's placed place (shadows, rays, contact) must sit below
  it; and a ray from the camera is point = camera.position + dir * t, never centre + dir * t.**
- **s453: the touch gate's "dark patch BESIDE the board" list carries S12 f414 (and will carry
  other S12 rider-shadow frames if it trips again) - the original has a shadow there; 7 of 68,
  cap 13.6. Do not "fix" the gate miss by weakening the rider shadow.**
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
- **s449/s448: external processes keep adding task blocks on top of HEAD WHILE a session runs.
  Before committing .ai/tasks.md run `git log --oneline | head -3`; if HEAD moved past your
  session-start commit, re-read tasks.md from the new HEAD and apply your tick on top - a stale
  working copy deletes the new blocks.**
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
- **s435: a standalone FEET-mimicking probe reported DIFFERENT trousers numbers from the check's own
  FEET. Trust `check`'s feet line.**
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
  reference/background2.json is READ-ONLY.**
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
  (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**
- **tools/film.mjs eval takes ONE expression (it wraps the argument in parens): write probes as
  `(async () => { ... })()`. window.__dbg carries scene/camera/THREE/renderer/film for probes;
  window.__film has seek/objects/rings; window.__rig carries {modules, rider}; window.__fountain
  and window.__clouds / __furrows are debug handles. A Raycaster over the scene needs
  `rc.camera = camera`. Dynamic `import("/src/<mod>.js")` in an eval gives the live module (s451).
  To read the composed picture inside an eval: d.renderer.getContext().readPixels(...).**

## Residuals accepted, not tasks

- s454 -> T99e done: the thing/rider strips read thinner and harder-edged laterally than the
  original's wide DoF-soft shadows (the task's w values are what they are; only the tail now fades);
  the S12 furrow reads as a line with a white ridge, thinner than the original's soft groove at
  f418-424 between the things; my S12 slope reads a shade brighter than the original's in the open
  snow between shade bands; per-shot S12 framing families (rider reads larger/closer at 393-397 and
  426, horizon tree row inside the picture at 412/418/430/454, house reads larger at 429-454).
- s453 -> T99e (superseded by s454 for the hard cut): keep the tail fade; the rest as above.
- s452 -> T99d done: my glow spread is tighter than the original's bloom bleed; the wreath band
  reads salmon at f333 and the snowman scarf / beanie brim albedos are pre-existing; per-shot
  framing family (wreath reads 1.76x larger at f333, house sign ~27 px lower at f459); the labels
  gate weakest x0.57 vs baseline x0.61.
- s451 -> T99c done: my laden green reads a shade darker/more saturated than the original's soft
  sage; the cushions popcorn-like; at f494/f500 my laden trees read larger/closer; at f491 the
  original's trees are defocused while mine are in focus.
- s450 -> T99b done: the S12 shade bands read softer and a shade lighter than the reference's in a
  few mid-k places; the bands' tips are the table's own.
- s449 -> T99 done: the S08 211 -> 212 cut still jumps the stocking scale 0.917 -> 1 as it always
  did, and the cut hides it.
- s447 -> T97 done: the crown's chevrons and black gap stripes read heavier and harder than the
  reference's fine ribs; the crown reads magenta vs crimson inside the decile window; the pompom
  reads larger/rounder; hat place/size per-shot family.
- s446 -> the hat's lit side cannot track the reference's f367->f384 dimming with one static light.
- s445 -> T96c done: the S13 "under the board" plume reads a grey-mauve smudge; the fountain's core
  is a touch sparser/harder at f356-359; the remake's S13 rider reads larger than the original's.
- s444 -> T98 done: the f166/f167 hood-top offset is the per-shot rider-size family; f165/f166
  hollow reads softer than a true pit; f167/f168 board low 0.145/0.313 vs wanted about .16/.33.
- s442 -> T96b done: wash magnitudes at f108/f198/f246/f285/f339/f406-410/f340; the magenta smear
  on the board tail at f372/f384 unmodelled; the f402 violet wash lighter than the original's.
- s440 -> per-row side vectors are measured asymmetries, not a global light direction.
- s439 -> at f150 (S06) the remake's board/boot yaw turns the strapped instep away from the camera;
  at f66/f225 the remake's pads read a touch stubbier and its boot reads smaller.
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

- **s454: out/t99e-sheet.py (whole/rider done-when sheets; rider = 300 px round the board from
  POSE_S12 rows), out/t99e-whole-412/418/424/430/442/454.jpg, out/t99e-rider-407..429.jpg,
  out/t99e-left-422/425/429.jpg + out/t99e-leftref-425.jpg (2x left crops), out/t99e-418-top/bot.jpg
  (full-res halves, original above), out/t99e-probe10.js (hill-project the strip contributions of
  a pixel - needs the temporary __t99e handle), out/check-t99e-s454.log (69/69).**
- **s453: out/t99e-z2-424.jpg, out/t99e-z2b-418/424.jpg (2x original above / remake below),
  out/t99e-half-424.jpg, out/t99e-base-424.jpg (HEAD baseline render), out/t99e-scene.bak.js /
  -main.bak.js (pre-bisect backups), out/t99e-probe*.js, out/t99e-len.mjs (curve length 25.0026),
  out/check-t99e-base.log + -wip.log (69/69 both).**
- **s452: out/t99d/ - measure.py, boxes.js, myboxes.json, sheet-066/074/108/150/222/291/333/384/459.jpg,
  check-t99d-base.log + -s452.log.**
- **s451: out/t99c/ - newfn.js, tree.bak.js, probe1.js, v1..v6 sheets, masks, check logs.**
- **s450: out/t99b-sheet.py, out/t99b-*.jpg/.png, out/t99b-proj.js + .json, out/check-t99b-*.log.**
- **s449: out/t97/ramp-376-379.jpg, out/check-t97-s449.log.**
- **s448: out/t99/ - fix-153/163/165/285-my3x.jpg, base-*.jpg, stockA/B.jpg, s04slide.jpg;
  check-t99-base.log + -s448.log.**
- **s447: out/t97/ - sheet.py, letters.py, probe-labelbox.js, dec.py, dw-362..418.jpg,
  flick-378-390.jpg, smallhat.jpg, ref-glow-ramp.jpg, my-glow-377/378.jpg, box-my384.jpg /
  box-ref384.jpg, contact.jpg, my-367-hat.jpg / my-384-hat.jpg, beanie.bak.js, check logs.**
- **s446: out/t97/dec.py boxes and masks; my/ref-367/384.jpg; my-brim-367.jpg / ref-brim-367.jpg;
  my-glyph-6x.jpg; probe1-5.js.**
- **s445: out/t96c/ - cmp-*.jpg, fix-*.jpg, z2/z3-*.jpg, cl-*.jpg, clouds4.jpg, f48-356..359.jpg,
  ab2-*.jpg, spray-110*.jpg, probe1/2/4/5.js, clouds.bak.js, check-t96c-*.log.**
- **s444: out/t98-frames.txt, out/t98-centers.js + .json, out/t98-grid.py, out/t98-headprobe.py,
  out/t98-full-166/167.jpg, out/t98-head-166..169.jpg, out/t98-ref-517-523.jpg,
  out/check-t98-s444-base.log.**
- **s443: out/t98-low.js, out/t98-sheet.py, out/t98-a.jpg / out/t98-b.jpg, out/check-t98-*.log.**
- **s442: out/check-t96b-s442.log, out/t96b/p-372-orig2x.jpg + p-372-board2x.jpg.**
- **s441: out/t96b/mksheets.py, sheet.py, plumes.json, p-*.jpg, q-*.jpg, flick-*.jpg, probe1.js.**
- **s440: out/t96b/ref-*.jpg; src/plumesdata.js + scripts/make-plumesdata.mjs (committed).**
- **s439: out/t95d/sheet.py, sheet-*.jpg, padprobe.mjs, wt-head-*.jpg, check-t95d-*.log.**
- **s438: out/t96-grid.py, sheet-j1/j2/grooves.jpg, cmp-lip.png, veilcalc.mjs, check-t96-s438.log.**
- **s437: out/t96/ref-full-344-361.jpg, ref-348-groove.jpg, ref-346-shadow.jpg, ref-350/357-fountain.jpg,
  check-t96-base.log, check-t96-wip.log.**
- **s436: out/t95c/jump-340-361.jpg + jump-392-418.jpg, cut-393-400.jpg, rm-354/360/372/381.jpg,
  check-t95c-s436.log.**
- **s435: out/t95c/legbox.js + .json, legs-sheet.py, probe-feet5.js, check-t95c-*.log.**
- **s434: out/t95c/padprobe.mjs, probe-legs.js, probe-hem.js.**
- **Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t 2.8` (seek is ASYNC and takes
  SECONDS; --t takes SECONDS or fN; timeout 240). `still fN --samples N` (several frames in ONE
  call), `compare Sxx`, `strip`, `object <name>`, `check` ~90 s, timeout 400, write out/check-*.log.**
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; keys exist only at measured key frames.
  shots/ and reference/frames NOT in git.