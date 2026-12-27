# Handoff

## Current state (session 452 end)

**T99d is [x] DONE.** The eight lit name colours are typed as the `lit` argument handed to
`withLabel` AS WRITTEN (final linear = x2.4 through applyGlow's 1 + 1.4 g): gift and stocking
(.92,.74,.31), hat (1.33,.96,.31), house (1.33,.98,.45), bauble/bell/snowman/wreath
(1.12,.77,.26); the 2027 gate untouched. `withLabel` gained a 5th `quiet` argument (src/models/props.js)
and `applyGlow` (src/main.js) zeroes the halo opacity and skips the shared labelLight for quiet
labels - gift and stocking only; all others keep halo + light. The sparkles (labelSlots) are
untouched: their grains orbit 0.16-0.36 m from the label, far outside the 5 px card ring.

Two readings ruled out with arithmetic and the render (decisions s452): (1) the numbers are NOT
wanted FINAL linear colours - reading the hat's (1.33,.96,.31) as a final renders the letters near
(240,230,183), MORE yellow (the task's own complaint) and outside its window; as the withLabel
argument the final is (3.19,2.30,0.74) and the letter core measures (252,249,226). The gift read as
a final would be (231,221,183), under the bloom threshold - no glow at all. The carry-forward
"pass L/2.4" gotcha applies only when L is a wanted FINAL colour. (2) house.js draws its sign text
in NAME (#f3dfc0), not white like every other name, so the lit letters are NAME-tinted x lit x 2.4;
the task's house number measured in THIS code lands the letter blue at ~199 - exactly the task's
"house: blue down to 198" relaxation - so the task's trial ran against this tinted texture and the
texture stays as it is (whitening it would change the UNlit sign look for nothing).

Done-when, verified this session: nine sheets out/t99d/sheet-066/074/222/108/150/291/333/384/459.jpg
(original above, name >= 400 px wide) all looked at - warm white letters everywhere, no bluish-white
gift/stocking haze, no washed card, no flat yellow on the dark grounds or the hat. Letter interiors
on the SAME absolute bright-pixel mask on both films (R>245, G>235, B>210; house B>195): f66
(250,246,224), f74 (250,245,222), f222 (250,246,226), f108 (253,246,214), f150 (252,247,219), f291
(252,247,215), f333 (252,247,215), f384 (252,249,226), f459 (254,242,199) - all within 8 of
(253,249,222), house blue >= 198. Gift card ring 3-7 px from the letters: p90 (228,211,185) at f66
and (228,210,184) at f74, inside the (230,212,186) cap. check 69/69 at start
(out/check-t99d-base.log) and end (out/check-t99d-s452.log); labels weakest x0.57 (baseline x0.61,
limit 0.5, all 14 measured frames readable), colour 4.6 / worst 11.1 unchanged, player 60 fps.

What changed this session: src/models/props.js (quiet argument), src/main.js (applyGlow quiet),
src/models/{gift,stocking,beanie,house,bauble,bell,snowman,wreath}.js (lit colours),
.ai/tasks.md (T99d tick + NOTE), .ai/decisions.md (s452), .ai/handoff.md (this file), out/ artifacts.

## Next step (in order)

1. **T99e** (tasks.md ~line 4990, added externally mid-session at 7e3c957): the S12 slope - the
   furrow cross-section (TRACK_COLS / TRACK_FAC A-F rows / TRACK_KIND_AT stops / the sideways shift
   table / F crumbs .08), `fadeDark` 1 everywhere, the vertex-colour cap 1.2 -> 1.3 in the hill
   shader, then the things' shadows as strips on the hill ground plan (S12 only, (0.30,0.37,0.49)
   multiply, half width w -> .65 w, full to .65 w, gone at 1.3 w, strength k -> .7 k) and the
   rider's shadow (the pale streak off the board tail at a wrong angle is the worst of the three -
   the board must read as standing on the snow). Read the whole block first; its numbers are the
   task's. Beware: the S12 snow field was re-solved for T99b's shade table - if you change the
   geometric shade of S12 you MUST re-run `SNOW_ONLY=S12 node scripts/solve-snow.mjs` afterwards.
2. **T83** (open, found s378): hard mauve rectangle on the snow left of the board in S13
   f455-463 at (45-85, 762-777). PRE-EXISTING. After T96c the S13 cloud no longer covers that area -
   re-check whether the rectangle is still visible at f455-463 before chasing it (stills first; it
   may read clean now and become a no-op).
3. **T85** (open, found s384): snow field's picture-space placement suspicion (ground field ndc
   from gl_FragCoord vs vClip; ring x0.5 vs ground x1.0 at one f444 pixel).
4. **T22** last: README, credits, render --samples 48 --side, every acceptance check,
   goal_complete only when every task is [x] and all checks pass in-session.

## Carry-forward gotchas (still apply)

- **s452: T99d's lit colours are the withLabel `lit` argument AS WRITTEN (applyGlow multiplies by
  1 + 1.4 g, so final = x2.4); the "pass L/2.4" rule below applies only when L is a wanted FINAL
  linear colour. house.js draws its sign text in NAME (#f3dfc0), not white - the lit letters are
  NAME-tinted and the task's house-blue ~199 relaxation assumes that tint; do NOT whiten the
  texture.**
- **s452: letter-interior measurement for a done-when like T99d's uses an absolute bright-pixel
  mask (R>245, G>235, B>210; house B>195) on BOTH films; the check gate's L* high-pass mask includes
  stroke edges and background texture and misreads warm letters on dark/printed grounds (it "failed"
  wreath/house/snowman this session while the letters were correct).**
- **s452: withLabel's 5th argument `quiet` zeroes the halo sprite and skips the shared labelLight
  (gift/stocking). The sparkle grains orbit 0.16-0.36 m from the label - outside a 5 px card ring;
  do not zero the sparkles for quiet labels.**
- **s449/s448: external processes keep adding task blocks on top of HEAD WHILE a session runs
  (T99e landed mid-session this one). Before committing .ai/tasks.md run `git log --oneline | head -3`;
  if HEAD moved past your session-start commit, re-read tasks.md from the new HEAD and apply your
  tick on top - a stale working copy deletes the new blocks.**
- **s451: after splicing/replacing a whole geometry function, PROBE the geometry before judging a
  render: `node tools/film.mjs eval "(async()=>{const m=await import('/src/models/tree.js'); ...})()"
  with bbox/vertex counts per part. A loop condition shadowed by an array variable (k < NC) ran
  zero times and looked like a look problem for four render rounds.**
- **s451: the dark firIn cone (#2c3320) PASSES the done-when's green test (g > b+12 and g > r-4);
  any green-share measurement of a laden tree that looks impossibly high is probably counting the
  interior cone, not needles. Mask the green pixels (out/t99c/v5-mask488.jpg recipe) to see which
  surface is counted.**
- **s451: the laden needle root height and the top-needle side are the two tuned levers of
  ladenTreeGeometry (root h+.005-.10u+-0.035; a0 away from the S14/S15 cameras, dark brightness).
  The cushion count/sizes and the needle counts/brightness law are the task's numbers - do not
  re-tune them before the root/aim, they were never the problem.**
- **s450: the S12 forest shade is the slope-shade TABLE (src/slopeshadedata.js -> R8
  DataTexture uShadeTex in the ground shader), not an edge table; SHADE_EW is gone. If you ever
  change the geometric shade of S12 you MUST re-run `SNOW_ONLY=S12 node scripts/solve-snow.mjs`
  afterwards or the field double-counts it.**
- **s450: the T99b bands are soft violet gradients; on a 0.5-scale stacked sheet (JPEG) they read
  as "no shadow" even when the numbers match. Judge them at FULL resolution or by per-row
  luminance profiles / the projected-k image, or ask for a full-size render; never by a
  half-scale sheet alone.**
- **s449: out/t97/dec.py's f384 "my" box (80,610,160,740) is misaligned ~40 px LEFT of my hat
  (my hat reads +20-40 px right of the reference at f384, the per-shot size family) and
  fakes a +21/+28 crownL colour fail; the hat-aligned box is (120,610,200,740). And the unlit first cell
  of out/t97/flick-378-390.jpg is f376 (pre-ramp), not f378.**
- **s448: the uTrim far-edge trim is noise-free now (edge = uTrim.y, fade uTrim.x -> uTrim.y);
  do not re-add per-patch noise.**
- **s448: trackLinear returns 1 OUTSIDE its key range and track clamps to the first/last key; a
  "hidden until frame N" state must be anchored with explicit 0 keys. Paired equal frames are two
  equal keys, not one spanning key.**
- **s447: the labels gate (`letters` in tools/film.mjs) high-passes L* inside the label box and
  fails when my dark = -(max 8th pct of each half) exceeds max(15, 2 x the reference's dark).
  Near-black rib gaps inside the box fail it; the fix is a softer gap multiplier on the brim.**
- **s447: the CROWN's stitch contrast is pinned by its deciles - do not soften the crown's V groove
  or gap. The brim's is not.**
- **s447: the tool's LABELBOX maps ndc with (v.x+1)*W/2, (1-v.y)*H/2 - that IS 720x1280 space.**
- **s447: out/t97/sheet.py's red-crown mask must take the largest connected component and zero
  y < 350.**
- **s446: the film's con step zeroes post-aces channels below ~.0098 - any linear colour channel
  under ~.01 vanishes to 0 in the picture. Calibrate wool/label colours by measuring deciles
  (out/t97/dec.py), never by hand-computing the pipeline.**
- **s446: withLabel(group, mesh, ...) ADDS the mesh to the group. applyGlow multiplies the label
  colour by (1 + 1.4 g); a wanted lit linear colour L must be passed to withLabel as L / 2.4.
  glowAt's ramp: LIT[0] is where g reaches 1.**
- **s445: gl_FragDepth is UNUSABLE in this GL. Per-pixel depth must go through geometry.**
- **s445: window.__film.seek(t) takes SECONDS (frame 461 = 15.37 s); tools/film.mjs eval --t fN is
  the frame form. seek() IS ASYNC.**
- **s445: clouds.js S_SCALE trims "S04|behind the tail" to x0.62 over f107-113 - do not remove it
  without re-running the spray gate.**
- **s443: the ground trick's jump window w = min(smooth01(tf-164.5), 1-smooth01(tf-185.5)) for
  [167,184]; from f166 the board's lowest point is the pose row's NATURAL height. Re-tune S06
  lift-off by measuring with out/t98-low.js, never by eye.**
- **s443: make-t49-data.mjs is idempotent for headcalm/riderdata/hemtrack; the S06 rows live in
  its T98_POSE table. make-plumesdata.mjs appends at the END of PLUMES (uSeed = 3.7 + idx*11.13).**
- **s442: the spray gate's three-over budget is exactly used by f345/f512/f514; `seen` counts the
  burst veil at 342 (1/259, cap 10); `touch` beside-board misses are at 10/68. Any new white field
  or veil frame needs a check re-run against these caps.**
- **s441: the plume quad's world position is uCamPos + rd*uDepth; uInvVP = matrixWorld *
  projectionMatrixInverse; uSeed must stay small. The plume sheets are MESHES with .01x.01
  geometry - the `stay` gate skips meshes under F.objects; do not "fix" stay by moving the meshes.**
- **s440: identity baselines must be a worktree at the CURRENT HEAD commit
  (`git worktree add out/wt-head <commit>`, `ln -s ../../reference reference` inside, run the
  worktree's own tools/film.mjs, remove with `--force` after).**
- **s439: padBand's taper is a circular plan-cap, 34 % at the free side end and 6 % at the top end.**
- **s438: out/t96-grid.py OUT SCALE [Y0 Y1] f1 f2 ... = 3-column grid, ORIGINAL left / REMAKE
  right per panel, frames row-major; remake read from shots/still/NNNN.jpg (re-render first).**
- **s438: the fountain's veil/grain counts: veil 2409 slots first, grains after; the grain cap is
  36000 and the grains' q lattice extends 220 px LEFT of the sheet for the drift.**
- **s437: __dbg carries scene/camera/THREE/renderer/film handles - JSON.stringify of its entries
  hangs the page. A cold Chrome can take > 120 s: give eval calls timeout 240.**
- **s436: bridgeLegs3's rim tuck is min(0.02, max(0.008, L*0.25)).**
- **s435: a standalone FEET-mimicking probe reported DIFFERENT trousers numbers from the check's
  own FEET. Trust `check`'s feet line.**
- **s434: padBand's section multiplies shortArc's px by hw and runs in reverse; tubeRings' `closed`
  flag wraps the section - only the pads pass it. Probe winding with out/t95c-padprobe.mjs.**
- **s434: the old lathes (rider.legs.legL/R) are hidden in BOTH windows; legs2 = tf<50,
  legs3 = tf>=50. bridgeLegs3 replaces bridgeLegs at tf>=50 for BOTH calls.**
- **s432: degenerating the S02 bleed band while its ramp is 0 makes `stay` count its first
  full-size frame as a mid-shot appearance.**
- **s431: GLSL ES rejects vec4(vec2, float). inverse(projection * view) = matrixWorld *
  inverse(projection). SHADE_BLOBS.S02 carries 8 ovals; SHADE_MAX is 16.**
- **s430: an A/B with a per-vertex shade ZEROED in the source is the cheapest way to own a dark
  band; pair it with a raycast probe that filters `h.object.isMesh` AND walks the visible chain.**
- **s429: three r187's `Box3.setFromObject`/`expandByObject` does NOT skip invisible nodes.**
- **s428: `compare <frames> --zoom rider` writes shots/compare/Sxx-rider-N.jpg and OVERWRITES it -
  rename after each batch.**
- **s427: the old rider BODY parts (jacketOld, arms, old board slab) are hidden at tf<50; the HEAD
  (headIn) IS visible at tf<32 and again at tf>=50.**
- **s426: stills are 4-digit shots/still/NNNN.jpg, reference frames 3-digit NNN.jpg.**
- **s425: the T42 band's tail collapse makes zero-area triangles; the card interpolates the
  varyings BEYOND their corners - clamp every corner input in the fragment.**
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
  `rc.camera = camera`. To get a PNG out of an eval: OffscreenCanvas + convertToBlob + btoa.
  To read the composed picture inside an eval: d.renderer.getContext().readPixels(x, H-y, 1, 1,
  gl.RGBA, gl.UNSIGNED_BYTE, px) right after seek. Dynamic `import("/src/<mod>.js")` in an eval
  gives the live module (s451).**
- **out/t92-sheet.py: `python3 out/t92-sheet.py OUT stack|side SCALE [X0 Y0 X1 Y1] f1 f2 ...` -
  original above/left, remake below/right; remake read from shots/still/NNNN.jpg (re-render first).**

## Residuals accepted, not tasks

- s452 -> T99d done: my glow spread is tighter than the original's bloom bleed (the original's
  letters bleed warm onto the card/brim at f66/f222/f384, mine stay crisp with a 1-2 px edge);
  the wreath band reads salmon at f333 and the snowman scarf / beanie brim albedos are
  pre-existing; per-shot framing family (wreath reads 1.76x larger at f333, house sign ~27 px
  lower at f459); the labels gate weakest x0.57 vs baseline x0.61 (the gift/stocking letters sit a
  little lower in L* than the old bluish-white, all 14 frames readable).
- s451 -> T99c done: my laden green reads a shade darker/more saturated than the original's soft
  sage and the cushions popcorn-like (the 1-3 lumps read as separate blobs at f488-f510); at
  f494/f500 my laden trees read larger/closer than the original's row (per-shot placement
  family); at f491 the original's trees are defocused (DoF) while mine are in focus; the top cone's 7%/10%
  lumps read as faint vertical shading streaks at 2x.
- s450 -> T99b done: the S12 shade bands read softer and a shade lighter than the reference's in
  a few mid-k places (f426 row profiles: my 109-141 left edge vs the original's 95-136 at y 340;
  f426 (200,700) 170 vs 148) - within the colour gate and the sheet look; the bands' tips are the
  table's own.
- s449 -> T99 done: no new residual seen on the done-when sheets; the only carried-over note is
  that the S08 211 -> 212 cut still jumps the stocking scale 0.917 -> 1 (S08 carries no stocking
  scale entry) as it always did, and the cut hides it.
- s447 -> T97 done: the crown's chevrons and black gap stripes read heavier and harder than the
  reference's fine ribs (their softness is DoF); the crown reads magenta vs the reference's
  crimson inside the decile window; the pompom reads larger/rounder; hat place/size per-shot
  family (my hat +20-40 px right of the reference at f384).
- s446 -> the hat's lit side cannot track the reference's f367->f384 dimming with one static light
  and no per-frame material changes.
- s445 -> T96c done: the S13 "under the board" plume reads a grey-mauve smudge where the
  original's reads whiter; the fountain's core is a touch sparser/harder at f356-359; the remake's
  S13 rider reads larger than the original's at the same camera.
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
- s424 -> f38's lower glitter-crop band reads smoother; two pre-existing fixed bright dots at f38
  (~152,952)/(~180,973).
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

- **s452: out/t99d/ - measure.py (letter/ring measurement on the same bright-pixel mask on both
  films + the >= 400 px sheet builder), boxes.js (eval probe: projected label boxes + quiet/halo/lit
  reads), myboxes.json (the nine projected label boxes), sheet-066/074/108/150/222/291/333/384/459.jpg
  (the nine done-when sheets), check-t99d-base.log + -s452.log (69/69 both).**
- **s451: out/t99c/ - newfn.js (the spliced laden function source), tree.bak.js (pre-bisect
  backup), probe1.js (the geometry probe: import + per-part bbox/vertex counts), v1..v6-tree488.jpg
  and v6-tree491.jpg (2x original/remake crops), v1/v5-mask488.jpg (green-pixel masks),
  v4-nofir-tree488.jpg (the tier-needles-off bisect), v6-right.jpg (the six done-when right-half
  sheets), base-right.jpg / v1-right.jpg (earlier rounds); out/check-t99c-base.log +
  -s451.log (69/69 both).**
- **s450: out/t99b-sheet.py (per-frame original-above/remake sheet at a scale; writes
  out/t99b-sheet-<f>.jpg), out/t99b-sheet-418..454.jpg (the seven done-when sheets),
  out/t99b-grid417-425.jpg, out/t99b-allsenes.jpg, out/t99b-kproj426.png, out/t99b-proj.js +
  .json, out/t99b-table.png, out/t99b-crop426.jpg, out/t99b-solve.log,
  out/check-t99b-base.log + -s450.log (69/69 both).**
- **s449: out/t97/ramp-376-379.jpg, out/check-t97-s449.log.**
- **s448: out/t99/ - fix-153/163/165/285-my3x.jpg, base-*.jpg, stockA/B.jpg, s04slide.jpg;
  check-t99-base.log + -s448.log.**
- **s447: out/t97/ - sheet.py, letters.py, probe-labelbox.js, dec.py (f384 my-box misaligned, see
  gotchas), dw-362..418.jpg, flick-378-390.jpg, smallhat.jpg, ref-glow-ramp.jpg, my-glow-377/378.jpg,
  box-my384.jpg / box-ref384.jpg, contact.jpg, my-367-hat.jpg / my-384-hat.jpg, beanie.bak.js,
  check-t97-base.log, check-t97-s447.log + -final.log.**
- **s446: out/t97/dec.py boxes and masks; my-367.jpg / ref-367.jpg / my-384.jpg / ref-384.jpg;
  my-brim-367.jpg / ref-brim-367.jpg; my-glyph-6x.jpg; probe1-5.js.**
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