# Handoff

## Current state (session 450 end)

**T99b is [x] DONE.** The forest's long violet shadows of scene 12 are back, with the original's
own numbers. What changed: reference/slope-shade.json (read-only) is typed into
src/slopeshadedata.js by scripts/make-slopeshade.mjs (row-major 146 rows x 46 cols of k percents,
hill z = 8 + .1*row, hill x = -5 + .1*col); src/scene.js reads it as a 46x146 R8 DataTexture
(LinearFilter both ways, ClampToEdgeWrapping: the border values go on beyond the left/upper/lower
border, the all-zero last column stops the shade at hill x -0.5) through the uniform uShadeTex,
and multiplies the snow by mix(vec3(1), vec3(.14,.22,.36), k) linear in k. The old SHADE_EW edge
table, its -1.6 shift and its smoothstep softness are DELETED (src/hillview.js export + src/scene.js
import/uniform/shader block); uForestH and uForestOn are untouched, so the bands move with the
slope by construction. Then the S12 colour field was re-solved (SNOW_ONLY=S12 node
scripts/solve-snow.mjs, 22 s, ended at mean Lab 1.80 - the author's number) because the old field
carried a picture-space copy of the missing shadows.

Done-when, verified this session: the seven whole-picture sheets (out/t99b-sheet-418/426/432/438/
444/450/454.jpg, original above remake) show the same shadows with the same tips; because the
bands are SOFT, they were also verified by per-row luminance profiles of f426 (orig
[95,122,136,158,175,192,204,212,...] vs my [109,131,141,161,171,189,201,206,...]: same gradient,
tip at the same x), by projecting the table through uForestH into picture space
(out/t99b-kproj426.png, corr -0.84 with the original's luminance: same diagonal bands and tips)
and by an external full-size render of the working tree at f418/426/438/450 ("the same shadows
with the same tips as the original" - Claude, outside the loop, mid-session). f417-f425 in a 3x3
grid (out/t99b-grid417-425.jpg): the shade moves with the slope, no steps, no hard edges. f396,
f405 and one frame of every other scene (out/t99b-allsenes.jpg): as before. check 69/69 exit 0 at
the end (out/check-t99b-s450.log) and at the start (out/check-t99b-base.log): shade 1/15 miss
(S05, as at baseline), colour 4.7 -> 4.6, worst 525 11.2, steady/forest/labels byte-identical.

Bookkeeping: HEAD was f050e2e at session start and did not move (the s448/s449 gotcha checked).
An external "Claude" process added a note mid-session confirming the full-size look; its advice
(re-render the seven stills, look whole pictures at half size, look f417-425, run check) is what
this session did.

What changed this session: src/scene.js (texture uniform + shader block), src/hillview.js (SHADE_EW
deleted), src/slopeshadedata.js + scripts/make-slopeshade.mjs (new), src/snow-field.js (S12
re-solved), .ai/tasks.md (T99b tick + NOTE), .ai/decisions.md (s450), .ai/handoff.md (this file),
out/ artifacts.

## Next step (in order)

1. **T99c** (tasks.md ~line 4928): the laden trees at the right of S14/S15 f484-510 - all in
   `ladenTreeGeometry` (src/models/tree.js); the five numbered items are the author's measured
   numbers (cushions 5/tier with ellipsoid sizes, 7000 r needles/tier with the root disc and
   brightness law, 3000 foot needles, the white top 1.02-2.02 with 420 side needles, laden colours
   fir #5b6a44 fillT .012, one red ball). Done when: right-half sheets f484/488/491/494/500/510
   (green firs with lumpy snow, white only at top, no sky below), the green-pixel share of the
   (480,330)-(720,560) crops of f488/f491 at .25-.35 (original .35/.30), check 69/69.
2. **T99d** (tasks.md ~line 4937): one warm light for the glowing names - the per-label lit
   colours to give withLabel (gift/stocking (.92,.74,.31), hat (1.33,.96,.31), house
   (1.33,.98,.45), bauble/bell/snowman/wreath (1.12,.77,.26); 2027 gate unchanged) and halo +
   label point light ZERO for gift and stocking only. Done when: name sheets >=400 px wide at
   f66/74/222/108/150/291/333/384/459 (letter interiors within 8 of (253,249,222), house blue
   down to 198; gift card 5 px beside a letter no lighter than (230,212,186)), check 69/69 above
   all labels.
3. **T83** (open, found s378): hard mauve rectangle on the snow left of the board in S13
   f455-463 at (45-85, 762-777). PRE-EXISTING. After T96c the S13 cloud no longer covers that
   area - re-check whether the rectangle is still visible at f455-463 before chasing it (stills
   first; it may read clean now and become a no-op).
4. **T85** (open, found s384): snow field's picture-space placement suspicion (ground field ndc
   from gl_FragCoord vs vClip; ring x0.5 vs ground x1.0 at one f444 pixel).
5. **T22** last: README, credits, render --samples 48 --side, every acceptance check,
   goal_complete only when every task is [x] and all checks pass in-session.

## Carry-forward gotchas (still apply)

- **s450: the S12 forest shade is now the slope-shade TABLE (src/slopeshadedata.js -> R8
  DataTexture uShadeTex in the ground shader), not an edge table; SHADE_EW is gone. If you ever
  change the geometric shade of S12 you MUST re-run `SNOW_ONLY=S12 node scripts/solve-snow.mjs`
  afterwards or the field double-counts it (the pre-solve render read 15-30/255 too dark at mid-k
  points - that is the old field, not the multiplier).**
- **s450: the T99b bands are soft violet gradients; on a 0.5-scale stacked sheet (JPEG) they read
  as "no shadow" even when the numbers match. Judge them at FULL resolution or by per-row
  luminance profiles / the projected-k image (out/t99b-kproj426.png), or ask for a full-size
  render; never by a half-scale sheet alone.**
- **s449: out/t97/dec.py's f384 "my" box (80,610,160,740) is misaligned ~40 px LEFT of my hat
  (my hat reads +20-40 px right of the reference at f384, the per-shot size family) and
  fakes a +21/+28 crownL colour fail; the hat-aligned box is (120,610,200,740). And the unlit first cell
  of out/t97/flick-378-390.jpg is f376 (pre-ramp), not f378 - at HEAD the ramp runs 376 dark /
  377 mid / 378 lit (out/t97/ramp-376-379.jpg).**
- **s449: external processes keep adding task blocks on top of HEAD WHILE a session runs (T99c
  3c8a366 and T99d da0ff82 landed mid-s449). Before committing .ai/tasks.md run
  `git log --oneline | head -3`; if HEAD moved past your session-start commit, re-read tasks.md
  from the new HEAD and apply your tick on top - a stale working copy deletes the new blocks.**
- **s448: an external "Claude" process can commit new tasks (e.g. T99b) on top of HEAD WHILE a
  session runs. Before committing .ai/tasks.md, `git log --oneline | head -3`: if HEAD moved
  past the commit your session started on, restore tasks.md from HEAD and re-apply your tick(s) -
  committing a stale working copy deletes the new task block.**
- **s448: the uTrim far-edge trim is noise-free now (edge = uTrim.y, fade uTrim.x -> uTrim.y);
  do not re-add per-patch noise - the 3 m cells read as dark/white dashes along the tree feet.**
- **s448: trackLinear returns 1 OUTSIDE its key range and track clamps to the first/last key; a
  "hidden until frame N" state must be anchored with explicit 0 keys (s07 stocking: [170,0],
  [182,0]). Paired equal frames are two equal keys, not one spanning key.**
- **s447: the labels gate (`letters` in tools/film.mjs) high-passes L* inside the label box and
  fails when my dark = -(max 8th pct of each half) exceeds max(15, 2 x the reference's dark). Near-
  black rib gaps inside the box fail it; the fix is a softer gap multiplier on the brim, not a
  brighter brim (the brim deciles have no headroom: m/l g/b are already at or above the reference).**
- **s447: the CROWN's stitch contrast is pinned by its deciles - do not soften the crown's V groove
  or gap (measured: .82/.10 lifts crownL d r +26 and m b +29 over the reference). The brim's is not.**
- **s447: the tool's LABELBOX maps ndc with (v.x+1)*W/2, (1-v.y)*H/2 - that IS 720x1280 space; a
  probe that multiplies again by 2 reports the tag a thousand pixels below the frame.**
- **s447: out/t97/sheet.py's red-crown mask must take the largest connected component and zero
  y < 350 - the crimson 2026 banner and the baubles otherwise out-grow the crown and the box spans
  the frame. At f362 and f418 NEITHER film shows the hat (rider only); the sheets record that.**
- **s446: the film's con step zeroes post-aces channels below ~.0098 - any linear colour channel
  under ~.01 vanishes to 0 in the picture. Calibrate wool/label colours by measuring deciles
  (out/t97/dec.py), never by hand-computing the pipeline.**
- **s446: withLabel(group, mesh, ...) ADDS the mesh to the group - a bisect that removes your own
  part.add(mesh) does not remove the mesh.**
- **s446: applyGlow multiplies the label colour by (1 + 1.4 g); a wanted lit linear colour L must
  be passed to withLabel as L / 2.4. glowAt's ramp: LIT[0] is where g reaches 1 (the 2-frame ramp
  runs LIT[0]-2 .. LIT[0]).**
- **s446: decile boxes must follow MY hat, not the reference's: at f384 my hat reads ~+20-40 px
  right of the reference (per-shot size family) and unaligned boxes fake a +23 colour fail.**
- **s445: gl_FragDepth is UNUSABLE in this GL - a written depth passes the depth test only at
  0.0. Per-pixel depth must go through geometry (subdivided sheet, per-vertex depth) or another
  route.**
- **s445: window.__film.seek(t) takes SECONDS (frame 461 = 15.37 s); an eval probe passed 461
  silently landed on the S17 camera. tools/film.mjs eval --t fN is the frame form.**
- **s445: clouds.js S_SCALE trims "S04|behind the tail" to x0.62 over f107-113 - do not remove
  it without re-running the spray gate (f110 was 16 fields at cap 14).**
- **s443: the ground trick's jump window w = min(smooth01(tf-164.5), 1-smooth01(tf-185.5)) for
  [167,184]: w=0.5 at f165, w=1 from f166 - so from f166 the board's lowest point is the pose
  row's NATURAL height (no grounding) and f165 is half-grounded. Re-tune S06 lift-off by measuring
  with out/t98-low.js, never by eye.**
- **s443: make-t49-data.mjs is idempotent for headcalm/riderdata/hemtrack (re-run changes nothing);
  the S06 rows live in its T98_POSE table. make-plumesdata.mjs appends reference/liftoff.json's
  plume at the END of PLUMES (uSeed = 3.7 + idx*11.13 - appending keeps the rows above stable).**
- **s442: the spray gate's three-over budget is exactly used by f345/f512/f514; `seen` counts the
  burst veil at 342 (1/259, cap 10); `touch` beside-board misses are at 10/68 (20% cap). Any new
  white field or veil frame needs a check re-run against these caps.**
- **s441: the plume quad's world position is uCamPos + rd*uDepth (ray EXTENDED to the row's depth);
  the near-plane point wp.xyz is only a direction source. uInvVP = matrixWorld *
  projectionMatrixInverse. uSeed must stay small (fbm z precision).**
- **s441: the plume sheets are MESHES with .01x.01 geometry - the `stay` gate tracks only meshes
  whose world bbox height exceeds .8 m and skips meshes under F.objects; `extra`/`sits` read only
  named F.objects boxes. Do not "fix" stay by moving the meshes.** (s445: the clouds sheet is now
  a 160x256 grid but still .01 x .01 in geometry space - stay still skips it.)
- **s440: identity baselines must be a worktree at the CURRENT HEAD commit** (`git worktree add
  out/wt-head <commit>`, `ln -s ../../reference reference` inside, run the worktree's own
  tools/film.mjs, remove with `--force` after). Never use another run's worktree (/tmp/wt-pre).
- **s439: padBand's taper is a circular plan-cap, 34 % at the free side end and 6 % at the top end;
  a smoothstep shrink over 34 % at BOTH ends makes lens stubs whose pair gap reads 2.5x the
  reference's.** The pads' arc length (0.0633) is correct as the task's shares give it.
- **s438: out/t96-grid.py OUT SCALE [Y0 Y1] f1 f2 ... = 3-column grid, ORIGINAL left / REMAKE
  right per panel, frames row-major; remake read from shots/still/NNNN.jpg (re-render first).**
- **s438: the fountain's veil/grain counts: veil 2409 slots first, grains after; the grain cap is
  now 36000 (T96c) and the grains' q lattice extends 220 px LEFT of the sheet for the drift.**
- **s437: __dbg carries scene/camera/THREE/renderer/film handles - JSON.stringify of its entries
  hangs the page. Read named fields only. And a cold Chrome can take > 120 s: give eval calls
  timeout 240.**
- **s436: bridgeLegs3's rim tuck is min(0.02, max(0.008, L*0.25)) - NOT s434's .06 sink.**
- **s435: a standalone FEET-mimicking probe reported DIFFERENT trousers numbers from the check's
  own FEET. Trust `check`'s feet line.**
- **s434: padBand's section multiplies shortArc's px by hw and runs in reverse; tubeRings' `closed`
  flag wraps the section - only the pads pass it. Probe winding with out/t95c-padprobe.mjs (signed
  volume), never by eye.**
- **s434: the old lathes (rider.legs.legL/R) are hidden in BOTH windows; legs2 = tf<50,
  legs3 = tf>=50.**
- **s433: bridgeLegs3 replaces bridgeLegs at tf>=50 for BOTH calls; the old bridge's tuck must NOT
  run at tf>=50. Frames 0-49 keep the old path.**
- **s432: degenerating the S02 bleed band while its ramp is 0 makes `stay` count its first full-size
  frame as a mid-shot appearance. Keep the plane at full size from the shot's first frame with its
  neutral M = 1 canvas.**
- **s431: GLSL ES rejects vec4(vec2, float) - only three components; write vec4(ndc, z, 1.0).**
- **s431: inverse(projection * view) = matrixWorld * inverse(projection); the other order makes
  every unprojected ray miss and the draw call emits NOTHING with no console error.**
- **s431: SHADE_BLOBS.S02 carries 8 ovals; SHADE_MAX is 16 and the grain shader in snow.js reads
  only the first 8.**
- **s430: an A/B with a per-vertex shade ZEROED in the source is the cheapest way to own a dark
  band; pair it with a raycast probe that filters `h.object.isMesh` AND walks the visible chain.**
- **s429: three r187's `Box3.setFromObject`/`expandByObject` does NOT skip invisible nodes.**
- **s428: `compare <frames> --zoom rider` writes shots/compare/Sxx-rider-N.jpg and OVERWRITES it
  on every run - rename after each batch.**
- **s427: the old rider BODY parts (jacketOld, arms, old board slab) are hidden at tf<50; the HEAD
  (headIn) IS visible at tf<32 and again at tf>=50.**
- **s426: stills are 4-digit shots/still/NNNN.jpg, reference frames 3-digit NNN.jpg.**
- **s425: the T42 band's tail collapse makes zero-area triangles; the card interpolates the varyings
  BEYOND their corners - every corner input must be clamped in the fragment.**
- **s424: glitter grains must hug the snow (y <= 0.016) at S02's ~4 deg elevation.**
- **s423: the gate table's width/clothHeight are FACE dims; measure the cloth with a FULL-VERTEX
  projection, never the 8 bbox corners.**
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
  coordinates before rebuilding a part. (s444: the same lie produced the false "head 30-50 px
  higher" read - judge head heights at FULL res.) (s450: the same lie at 0.5 scale hides the
  soft S12 shade bands.)**
- **s406: head2 paint is a ShaderMaterial - shadefill.js skips it (shadefill patches only
  isMeshStandardMaterial/isMeshPhysicalMaterial, main.js/shadefill.js:70).**
- **s405: the tool's head-box walk skips visible=false nodes.**
- **s404: per-shot track/tree overrides live in scripts/gen-background2.mjs;
  reference/background2.json is READ-ONLY.**
- **s399: the `stay` gate measures HORIZONTAL movement only; the tree/hill band is RIGID.**
- **s398: src/sky-corners.js exports SKY_GRID; DO NOT run scripts/solve-sky.mjs.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4; seek() IS async.**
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
  gl.RGBA, gl.UNSIGNED_BYTE, px) right after seek (s446).**
- **out/t92-sheet.py: `python3 out/t92-sheet.py OUT stack|side SCALE [X0 Y0 X1 Y1] f1 f2 ...` -
  original above/left, remake below/right; remake read from shots/still/NNNN.jpg (re-render first).**

## Residuals accepted, not tasks

- s450 -> T99b done: the S12 shade bands read softer and a shade lighter than the reference's in
  a few mid-k places (f426 row profiles: my 109-141 left edge vs the original's 95-136 at y 340;
  f426 (200,700) 170 vs 148) - within the colour gate and the sheet look; the bands' tips are the
  table's own.
- s449 -> T99 done: no new residual seen on the done-when sheets; the only carried-over note is
  that the S08 211 -> 212 cut still jumps the stocking scale 0.917 -> 1 (S08 carries no stocking
  scale entry) as it always did (0.866 -> 1 before), and the cut hides it.
- s447 -> T97 done: the crown's chevrons and black gap stripes read heavier and harder than the
  reference's fine ribs (their softness is DoF - the reference's hat is slightly out of focus at
  f367-390, mine in focus); the crown reads magenta vs the reference's crimson inside the decile
  window (crownL m g -13, l g -19, both within 20; crownL m b +25 vs the WANT table, ref itself
  +6 there); the pompom reads larger/rounder than the reference's; hat place/size per-shot family
  (my hat +20-40 px right of the reference at f384).
- s446 -> the hat's lit side cannot track the reference's f367->f384 dimming with one static light
  and no per-frame material changes (the task's trap forbids per-frame uniforms).
- s445 -> T96c done: the S13 "under the board" plume reads a grey-mauve smudge where the
  original's reads whiter; the fountain's core is a touch sparser/harder at f356-359; the remake's
  S13 rider reads larger than the original's at the same camera.
- s444 -> T98 done: the f166/f167 hood-top offset is the per-shot rider-size family; f165/f166
  hollow reads softer than a true pit; f167/f168 board low 0.145/0.313 vs wanted about .16/.33.
- s442 -> T96b done: wash magnitudes at f108/f198/f246/f285/f339/f406-410/f340; the magenta smear
  on the board tail at f372/f384 unmodelled; the f402 violet wash lighter than the original's.
- s440 -> per-row side vectors are measured asymmetries, not a global light direction.
- s439 -> at f150 (S06) the remake's board/boot yaw turns the strapped instep away from the camera;
  at f66/f225 the remake's pads read a touch stubbier and its boot reads smaller.
- s438 -> at f350-352 the original's fountain column is soft out-of-focus blobs while the remake's
  grains read sharper; the remake's column at f352 reaches ~100 px lower; the veil reads smoother.
- s436 -> the S12 (<418) boots read saturated navy where the original's read grey-blue; the remake's
  S12 pull-back starts ~4 frames later; the board shows crisp pattern where the original's reads
  plainer at some angles.
- s435 -> the soleDarkMat #241a1a renders a mid-brown slab where the original's sole reads
  near-black; at some angles the trouser reads as one fused mass (f84/142); the trouser bulge reads
  rounder/larger at f441/496. The feet gate passes with 6 bad of 88 (limit 7.04): 211, 426, 435,
  444, 483, 516 - do not add jacket coverage over the boots without re-checking.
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

- **s450: out/t99b-sheet.py (per-frame original-above/remake sheet at a scale; writes
  out/t99b-sheet-<f>.jpg), out/t99b-sheet-418..454.jpg (the seven done-when sheets),
  out/t99b-grid417-425.jpg (3x3 grid of f417-425, frame order), out/t99b-allsenes.jpg (18-frame
  contact grid f396/f405 + one frame of S01-S17), out/t99b-kproj426.png (the slope-shade table
  projected through uForestH into the f426 picture - the bands and tips), out/t99b-proj.js +
  out/t99b-proj.json (the per-pixel hill-coordinate probe), out/t99b-table.png (the k table as an
  image), out/t99b-crop426.jpg (full-res 720x600 crop pair), out/t99b-solve.log (the S12 field
  re-solve, mean 1.80), out/check-t99b-base.log + out/check-t99b-s450.log (69/69 both).**
- **s449: out/t97/ramp-376-379.jpg (brim-tag crops of freshly rendered f376-379 at HEAD: the
  glow ramp), out/check-t97-s449.log (69/69 in-session), shots/still/0376-0379.jpg re-rendered.**
- **s448: out/t99/ - fix-153/163/165/285-my3x.jpg (the torn-edge frames after the uTrim fix, 3x),
  base-153-ref/my3x.jpg + base-163/165/285-my3x.jpg (the BEFORE crops), stockA.jpg / stockB.jpg
  (stocking done-when sheets), s04slide.jpg (snowman+gate slide sheet), strip-base.jpg (unused
  first attempt). check-t99-base.log + check-t99-s448.log (69/69, gates identical).**
- **s447: out/t97/ - sheet.py (done-when sheets: largest-red-component hat box, union, original
  above remake, hat 560 px = PANEL), letters.py (replica of the gate's letters() high-pass:
  ref/my dark and clear per frame), probe-labelbox.js (my tag's projected box), dec.py (decile
  comparer; NOTE its f384 my-box is misaligned, see gotchas), dw-362..418.jpg (the ten done-when
  sheets), flick-378-390.jpg, smallhat.jpg (f393/406/422/426 ref-left my-right at up to 4x),
  ref-glow-ramp.jpg (f370-378 ref text crops), my-glow-377/378.jpg, box-my384.jpg / box-ref384.jpg
  (label boxes at 3x), contact.jpg (10-frame half-scale contact), my-367-hat.jpg / my-384-hat.jpg
  (2-3x hat crops), beanie.bak.js (pre-s446 backup), check-t97-base.log (68/69 session start),
  check-t97-s447.log + -final.log (69/69).**
- **s446: out/t97/dec.py boxes and masks; my-367.jpg / ref-367.jpg / my-384.jpg / ref-384.jpg;
  my-brim-367.jpg / ref-brim-367.jpg; my-glyph-6x.jpg; probe1-5.js.**
- **s445: out/t96c/ - cmp-*.jpg, fix-*.jpg, z2/z3-*.jpg, cl-*.jpg, clouds4.jpg, f48-356..359.jpg,
  ab2-*.jpg, spray-110*.jpg, probe1/2/4/5.js, clouds.bak.js, check-t96c-*.log.**
- **s444: out/t98-frames.txt, out/t98-centers.js + .json, out/t98-grid.py, out/t98-headprobe.py,
  out/t98-full-166/167.jpg, out/t98-head-166..169.jpg, out/t98-ref-517-523.jpg,
  out/check-t98-s444-base.log.**
- **s443: out/t98-low.js (board-lowest-point probe, f-range hardcoded 150-175), out/t98-sheet.py,
  out/t98-a.jpg / out/t98-b.jpg, out/check-t98-*.log.**
- **s442: out/check-t96b-s442.log, out/t96b/p-372-orig2x.jpg + p-372-board2x.jpg.**
- **s441: out/t96b/mksheets.py, sheet.py, plumes.json, p-*.jpg, q-*.jpg, flick-*.jpg, probe1.js.**
- **s440: out/t96b/ref-*.jpg; src/plumesdata.js + scripts/make-plumesdata.mjs (committed).**
- **s439: out/t95d/sheet.py, sheet-*.jpg, padprobe.mjs, wt-head-*.jpg, check-t95d-*.log.**
- **s438: out/t96-grid.py, sheet-j1/j2/grooves.jpg, cmp-lip.png, veilcalc.mjs, check-t96-s438.log.**
- **s437: out/t96/ref-full-344-361.jpg, ref-348-groove.jpg, ref-346-shadow.jpg, ref-350/357-fountain.jpg,
  check-t96-base.log, check-t96-wip.log.**
- **s436: out/t95c/jump-340-361.jpg + jump-392-418.jpg, cut-393-400.jpg, rm-354/360/372/381.jpg,
  check-t95c-s436.log.**
- **s435: out/t95c-legbox.js + .json, legs-sheet.py, probe-feet5.js, check-t95c-*.log.**
- **s434: out/t95c-padprobe.mjs, probe-legs.js, probe-hem.js.**
- **Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t 2.8` (seek is ASYNC and takes
  SECONDS; --t takes SECONDS or fN; timeout 240). `still fN --samples N` (several frames in ONE
  call), `compare Sxx`, `strip`, `object <name>`, `check` ~90 s, timeout 400, write out/check-*.log.**
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; keys exist only at measured key frames.
  shots/ and reference/frames NOT in git.