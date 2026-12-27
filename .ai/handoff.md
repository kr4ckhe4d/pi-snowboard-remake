# Handoff

## Current state (session 451 end)

**T99c is [x] DONE.** The laden trees at the right of S14/S15 are now green firs with lumpy snow
cushions and a white top, on the task's measured numbers. `ladenTreeGeometry` (src/models/tree.js)
was rebuilt on the task's five items: five cushions per tier (ellipsoid halves .25 r b + .015 /
.27 r b + .015 / .16 r b + .014, b random .62-1.1, middle at .66-.78 r and h+.06 +- .025, with
1-3 smaller lumps beside, by turns, .012-.032 lower), 7000 r needle triangles a tier rooted over
the disc (d = r sqrt(.05-.92), brightness .16 root -> 1 tip times kk(.75-1.25) times
(.30+.70(d/r)^2), normal .83 up / .55 out), 3000 foot needles (d = .46 sqrt(.3-1), y .05-.13,
25-75 deg down, len .10-.17, .020 wide, brightness .35-.8), the dark inside skirt starting at
height -.06 with radius .40 and following the old line from .25 up, the white top 1.02-2.02
(radius .012 + .165 u^.95, 7% ring / 10% round lumps, brightness .93) with 420 short needles on
one side of its lower 70%, and the laden look's fir #5b6a44 with fillT .012 and ONE red ball
(r .046) at the full radius of the second tier, .03 above its height.

Two deviations from the task's words, both forced by the render and logged in .ai/decisions.md
(s451): (1) the tier needle root sits at h + .005 - .10 (d/r)^2 +- .035 instead of the task's
h + .055 - ...: at the task's height the near-flat needles run out through the cushions' faces as
green strands and the tier above curtains the tier below; at h+.005 the fringe hangs below its own
cushion ring like the original's (frame 90). (2) The top's 420 needles face away from the S14/S15
cameras (a0 = PI + PI/4 + variant*0.5) and carry a dark fir brightness (.35/.6 x kk): on the
camera side they speckled the white cone, and the original's top is clean at f488-f510.

ALSO FIXED: a splice bug of mine from the first version of the function - the tier loop condition
was `k < NC` while NC had become the needle-COLOUR array (empty -> falsy), so the cushions and the
tier needles were NEVER generated; every early reading of the session (green share .557, "white
discs", "buried cushions") was of the firIn cone (#2c3320 passes the green test) plus the foot/top
needles alone. Lesson: after splicing a whole function, probe the geometry (eval import of
/src/models/tree.js + bbox/vertex counts, out/t99c/probe1.js) before believing a render.

Done-when, verified this session: the right-half sheets (out/t99c/v6-right.jpg, original above
remake) at f484/488/491/494/500/510 read as the same kind of tree - green tiers with lumpy snow,
white only at the top, feet on the snow with no sky below; the green share (g > b+12 and
g > r-4) of the (480,330)-(720,560) crops is .345 at f488 and .256 at f491, inside the .25-.35
window (original .354 / .303); check 69/69 at start (out/check-t99c-base.log) and end
(out/check-t99c-s451.log), with forest improved (weakest 0.73 -> 0.87), colour worst 11.2 -> 11.1
and player 60 fps. Iteration sheets: out/t99c/v1..v6-tree488.jpg, v5-mask488.jpg, v6-tree491.jpg,
v4-nofir-tree488.jpg (the bisect that found the splice bug).

What changed this session: src/models/tree.js (ladenTreeGeometry rebuilt + laden look colours),
.ai/tasks.md (T99c tick + NOTE), .ai/decisions.md (s451), .ai/handoff.md (this file),
out/ artifacts.

## Next step (in order)

1. **T99d** (tasks.md ~line 4967): one warm light for the glowing names - the per-label lit
   colours to give withLabel (gift/stocking (.92,.74,.31), hat (1.33,.96,.31), house (1.33,.98,.45),
   bauble/bell/snowman/wreath (1.12,.77,.26); 2027 gate unchanged) and halo + label point light
   ZERO for gift and stocking only. Done when: name sheets >=400 px wide at
   f66/74/222/108/150/291/333/384/459 (letter interiors within 8 of (253,249,222), house blue down
   to 198; gift card 5 px beside a letter no lighter than (230,212,186)), check 69/69 above all
   labels. Gotchas that apply: applyGlow multiplies the label colour by (1 + 1.4 g), so a wanted
   lit linear colour L must be passed to withLabel as L / 2.4 (s446); the con step zeroes linear
   channels under ~.0098 (s446); withLabel ADDS the mesh to the group (s446).
2. **T83** (open, found s378): hard mauve rectangle on the snow left of the board in S13
   f455-463 at (45-85, 762-777). PRE-EXISTING. After T96c the S13 cloud no longer covers that
   area - re-check whether the rectangle is still visible at f455-463 before chasing it (stills
   first; it may read clean now and become a no-op).
3. **T85** (open, found s384): snow field's picture-space placement suspicion (ground field ndc
   from gl_FragCoord vs vClip; ring x0.5 vs ground x1.0 at one f444 pixel).
4. **T22** last: README, credits, render --samples 48 --side, every acceptance check,
   goal_complete only when every task is [x] and all checks pass in-session.

## Carry-forward gotchas (still apply)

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
  (my hat reads +20-40 px right of the reference at f384, the per-shot size family) and fakes a
  +21/+28 crownL colour fail; the hat-aligned box is (120,610,200,740). And the unlit first cell
  of out/t97/flick-378-390.jpg is f376 (pre-ramp), not f378.**
- **s449/s448: external processes keep adding task blocks on top of HEAD WHILE a session runs.
  Before committing .ai/tasks.md run `git log --oneline | head -3`; if HEAD moved past your
  session-start commit, re-read tasks.md from the new HEAD and apply your tick on top - a stale
  working copy deletes the new blocks.**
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
- **s446: decile boxes must follow MY hat, not the reference's (per-shot size family).**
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

- s451 -> T99c done: my laden green reads a shade darker/more saturated than the original's soft
  sage and the cushions popcorn-like (the 1-3 lumps read as separate blobs at f488-f510); at
  f494/f500 my laden trees read larger/closer than the original's row (per-shot placement family);
  at f491 the original's trees are defocused (DoF) while mine are in focus; the top cone's 7%/10%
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