# Handoff

## Current state (session 405 end)

**T89 is [x] (ticked with zero work, as s404 planned). T90 is [~]: its step 1 (the S02 data) is
DONE and check is 69/69 exit 0 (out/check-t90-base.log at session start, out/check-t90-data.log
after the data - identical verdicts). The HEAD MODEL of T90 is NOT started: no src/models/head2.js
exists yet. T91, T92, T22 follow T90.**

What landed this session (commit after this handoff):
- **T90 step 1, the S02 data, typed through the generator override tables** (reference/ is
  read-only; re-runs reproduce src/):
  - `scripts/make-t49-data.mjs`: NEW `T90_POSE` table = the 15 rows of reference/start.json
    `scene2.pose` (frames 32,33,34,35.5,37,38,39,40.5,42,43,44,45.5,47,48,49; same column order as
    pose.js: frame, headX, headY, headScale, boardX, boardY, boardScale, turn, pitch, roll), applied
    after T86_POSE; NEW `T90_CALM` table = the four `scene2.headDirection` quaternions for frames
    32/39/45/49, applied after TYPED_CALM in the CALM patch. Regenerated: src/pose.js, src/headcalm.js.
  - `scripts/make-t15m-data.mjs`: NEW `T90_HANDS` table = the 6 rows of `scene2.hands` (32/36/39/42/
    45/49; BOTH mittens visible at every key, including 49 where the old row hid the left); the
    HANDS line now reads T90_HANDS first. Regenerated: src/riderdata.js. CHEST_S02 untouched
    (the task gives no chest rows).
  - `src/hemtrack.js`: the S02 hem row replaced by `[39, 0.22, 0.95]` (scene2.hem) - typed directly
    (that script only patches the S10 block, so a hand row there survives re-runs).
- check 69/69 after the data (out/check-t90-data.log): every gate identical in verdict to the
  session-start baseline; the pose/hands/calm changes moved S02 only and nothing broke.

## Next session's order (T90, the head - the whole remainder of the task)

**0. Build `src/models/head2.js`** (NEW source file; the task says "a new source file"): the
close-up head of frames 32-49, ALL numbers from reference/start.json parts `head`, `colours.scene2`,
`scene2.glint` (read them with python json; they are typed into the file, the page never loads
reference/). Origin of every head number: the OUTER head group (the point the pose rows place),
NOT the lifted inner one. In scene 2 we see the side with NEGATIVE x. Parts, in the task's order:
  - `hood` ONE closed skin: ball middle [0,-0.015,-0.006] radius 0.189 with an opening in front;
    `opening` = (direction round the face 0=up/90=+x/180=down/-90=-x, angle from straight ahead to
    the edge seen from the ball middle) 21 points, Catmull-Rom smooth (periodic). The edge is a
    thick round roll of radius `edgeRoll` 0.014: cross-section per phi = lining sphere R-2r=0.161
    from thetaIn to alpha, then the roll semicircle (circle radius r centred at radius Rc=R-r in
    the boundary direction, psi from PI to 2PI: radial = Rc + r cos psi, theta = alpha + r sin psi /
    Rc), then the ball radius R for theta > alpha. The hem cross-section this way has its outermost
    point flush with R at theta=alpha and its inner end at R-2r - "the skin comes from inside the
    opening, goes round a roll and runs back over the ball", no separate ring, no gap. thetaIn
    ~ alpha-26 deg (clamped >= 6 deg); the lining's inner edge must stay hidden behind the face
    egg (verify on the sheet; extend thetaIn if a see-through sliver shows at the face sides).
  - `face` egg: middle [0,-0.005,0.03], halfWidth 0.15, up 0.15, down 0.185, depth 0.115;
    darkening (its own multipliers): rim to .55 from 72->98% of the way out, chin to .45 from .07
    to .17 below its middle, under the hood's upper edge to .65 (a band at face-local y ~0.05-0.15).
  - `muzzle` pear: middle [0,-0.072,0.166], halfWidth 0.0605*(1-.16y+.10(1-y^2)), up 0.1 down
    0.074 depth 0.057; the T is surface relief + colour: `bar` at y 0.0505 half [0.03,0.0088]
    raised 0.0016 bright 0.56; `stem` y 0.05->-0.038 halfWidthTop 0.0084 bottom 0.0062 pressedIn
    0.0022 bright 0.76 with a thin darker line (0.64) along both stem edges; lower end falls to
    0.68. `head.userData.face` = an Object3D at the T bar (~[0,-0.0215,0.215] outer-head coords).
  - `eye` NEAR one only (-x): flat rounded-corner dash, middle [-0.0918,0.031,0.1575], half
    [0.0205,0.008], corner 0.0032, turnAboutY -28.6, tilt -12 (falls to picture-right), colour
    [24,17,21], unlit, renderOrder above the pane.
  - `goggles`: ONE thin bright closed tube (radius `lineRadius` 0.0012) through `upperNear` (10 pts)
    then `far` (7) then `lowerNear` reversed (10), closed; this mesh IS head.userData.goggles in
    32-49. Between them a clear pane bulging onto the ellipsoid `paneBall` (middle [0,-0.005,0.03],
    half [0.176,0.165,0.17]), opacity 0.24: build it as a star-shaped disc on the ellipsoid around
    the loop's mean direction (slerp centre->boundary per angle, boundary = the goggle loop sorted
    by angle, radius = max angle at duplicates). Round the near half a clear band, opacity 0.80:
    two quad strips between `bandUpperOutside`/`bandUpperInside` and `bandLowerOutside`/
    `bandLowerInside` (their first points meet at the headphone), plus a thin light line (bandLine,
    opacity 0.75) along both outer edges.
  - `headphone`: lathe round the x axis, `profile` = [radius, distance outwards] (11 points,
    middle [-0.15,-0.0014,0.026], outward = -x, mirrored at +x); in its face a flat disc
    (radius 0.038 at out 0.0408) and the LIT ring lying in the groove (torus radius 0.0408 thick
    0.0025 at out 0.04) - give the litRing linear colour >1 so bloom halos it.
  - `ears` mirrored at -x: flattened ball radius 0.029 scale [1,1.06,0.72] middle [0.119,0.137,
    0.034], turn [-8.6,14.3,-14.3], dark hole in front (radius 0.019 scale [0.95,1.1,0.45] at
    [0.002,0.001,0.0145] ear-local); `bump` = the tuft ball radius 0.0135 at [-0.036,0.172,0.018].
- **Painting (T90 point 3)**: every part UNLIT (ShaderMaterial or MeshBasic - never a standard
  material, or lamps/fog/shadefill touch it), two tones per part, colours as SEEN in the picture
  turned into unlit LINEAR colours with the T88 inversion (copy `invert()` from
  scripts/gen-background2.mjs: invSrgb -> saturation undo /1.05 -> contrast undo /1.02 -> invAces
  -> /1.1). Per surface point: t = dot(n_view, normalize(lightFrom)); mix(dark, light, S-curve of t
  between from..to); times the part's own darkening (the face/muzzle multipliers above); then the
  edge term: ramp = 1 - smoothstep(0, edgeWidth, n_view.z), side = smoothstep(-.35,.75, n_view.x +
  .35*n_view.y), col = mix(col, edge, ramp*side*edgeStrength); then the outline term: o = 1 -
  smoothstep(.6*outlineWidth, outlineWidth, n_view.z), times outlineStrength, times outlineLeast on
  the sun-away side (soft in dot(n,lightFrom)), times a per-vertex mask that is 0 INSIDE the figure
  (hood opening edge / roll rows, neck start) - bake the mask and the darkening as vertex
  attributes (aMul vec3, aMask float) at build time; the view-space normal comes from
  normalMatrix*normal in the shader (the head's view direction is near-constant in S02).
  Per-part colour specs: colours.scene2 {hood, face, muzzle, goggleLine, pane, band, bandLine,
  headphone, disc, litRing, ear, earHole} (the jacket/mitten/trousers/... entries are T91's).
- **The glint (scene2.glint)**: NEW picture - a soft warm core of a quarter of its size (core stops
  in `glint.core`) plus TEN thin rays (`glint.rays`: angle deg, length fraction), NOT the old
  four-armed cross; size 0.105, same strength 32-49 (no ramp). It sits at `place` [0.064,0.059,
  0.172] in OUTER head coords at the far upper goggle corner: make it a Sprite CHILD OF head (not
  of the lifted inner group, or the lift shifts it ~14 px off the `seen` places), scale 0.105 in
  head units, additive. Verify by projecting it: f34 (344,249), f42 (348,211), f48 (347,167), at
  most 8 px off. REMOVE the old star: delete `fx: { glint: ... }` from src/shots/s02.js (the
  effects.js sprite then stays hidden; starTex stays, the snow spark uses it).
- **The swap wiring** (main.js applyShot + capybara.js), all pure functions of tf, window [32,49]:
  - visibility: `headIn.visible = !on` and `h2group.visible = on` (the tool's head-box walk skips
    any node with visible=false, groups included - verified in tools/film.mjs MEASURE line 139).
    BUT capybara.js `centreLocal()` and `headVertexCache()` check only each MESH's own visible flag:
    make both ancestor-aware (skip nodes under an invisible parent) and key headVertexCache's
    `ud.verts` and root.userData `cHead`/`torso` by variant (compute cHead for both variants at
    init with the right visibility, swap in applyShot before the pose block calls riderCentres).
  - `head.userData.goggles` / `head.userData.face` re-pointed to the new meshes in 32-49 and back
    (set every frame is fine - they are not materials; the trap is only mesh.material).
  - `head.userData.neckBall` = {center, radius} for updateNeckTube (it hardcodes the old ball
    (0,0.005+HEAD_LIFT,-0.03) r 0.175/0.171; read the variant's ball instead, default the old one).
  - headScale 0.952: in the pose block `Dh = (S * FP) / ps[2] * (on ? 1/0.952 : 1)` (the pose
    headScale sets the head's pixel size through Dh; do NOT scale the group - the box middle would
    leave the pose point).
  - `const tall = tf < 50` -> `tf < 32` (main.js ~line 1715: "the extra long neck of scenes 1 and
    2 ('tall') now ends with frame 31"; `tall` is the boot-variant switch, the only tall in code).
  - NEVER set mesh.material per picture; all head2 materials are fixed at build.
- **Done-when sheets**: f32 f34 f36 f39 f42 f45 f48 f49 (whole figure + head 3x, x 40-400 y 60-420:
  hood thick edge, shaded face, round muzzle with T, eye dash, strap to the headphone, lit ring,
  both ears, ten-rayed sparkle within 8 px); nothing of the old head shows; f31 f50 f57 f123 f250
  unchanged; check 69/69. Compare tool: `compare S02`, `still fN --samples 48`, and for the head
  crops use a full-res still + python crop (out/t86-full.py is the side-by-side helper); reference
  frames are reference/frames/0NN.jpg (three digits).
- After T90: T91 (early body), T92 (S01/S02 surroundings), T22 (final review).

## Carry-forward gotchas (still apply)

- **s405: the tool's head-box walk (tools/film.mjs MEASURE) skips any node whose visible=false
  (groups included), but capybara.js centreLocal()/headVertexCache() check only mesh-own visible -
  make them ancestor-aware or the hidden variant leaks into the pin and the aim cache.**
- **s405: pose headScale reaches the picture through the head's DEPTH (Dh = S*FP/ps[2]) - scale the
  head with 1/0.952 on Dh in scene 2, not with group.scale (the box middle must stay on the pose
  point; riderCentres caches cHead once and ud.torso follows it).**
- **s405: T90 data lives in generator override tables (T90_POSE/T90_CALM in make-t49-data.mjs,
  T90_HANDS in make-t15m-data.mjs) + one hand row in hemtrack.js; regenerate, never hand-edit
  src/pose.js / src/riderdata.js / the CALM block of headcalm.js.**
- **s404: k(f) separates the knobs - foot keys move the foot line only, tops keys scale heights only
  (k = 1 - (tops/fpx + tan foot - footRefT)/(topMaxT - footRefT)). Per-shot track/tree overrides live
  in scripts/gen-background2.mjs (FOOT_KEYS_FIX/TOPS_FIX/TREE_TOP_FIX/FOOT_FIX/HILL_FROMTO_FIX);
  reference/background2.json is READ-ONLY. footRef/topMax are recomputed from the overridden tracks
  by the generator - never hand-edit src/background-data2.js.**
- **s404: read original tree heights tip-to-PILLOW-BOTTOM (+~9 px over a leaf-bottom read); at f505/
  f522 the 2027 banner hides the tops in both pictures - judge S15 by visible mass + foot.**
- **s404: out/t93/probe.mjs is the per-tree instrument (foot/top/width per instance, vis flag);
  sweep.mjs/feet3.mjs give the foot mean (measurement of record for the foot clause).**
- **s403: the foot clause is FOOT-ONLY (no tops compensation) for S04/S06/S09/S10/S11; the s403
  grid.py crops are confounded by foreground decor trees; the eval rig + the s402 O table is the
  record of the foot, not a grid visual.**
- **s402: laden fringe must emerge BELOW the pad underside (rooted at tier height inside the pad
  body, steep down); a base pillow covers the wood stub. The laden "0.215 wide at its foot" is a
  RADIUS (stubby cap).**
- **s401: footFix is a bump/track typed in scripts/gen-background2.mjs (FOOT_FIX), added in
  background.js updateBackground AND in main.js's trim block; footRef stays the json mean so the
  band stays rigid. NOTE a footFix track is clamped outside its keys - keep 0 keys at the shot edges
  or the whole shot gets the bump.**
- **s400: BG2's `*Lin` triples are the unlit linear colours (T88 inversion); never feed the 0-255
  picture colours to a material. The old src/background-data.js (BG) is still imported by
  background.js as the fallback path; S01/S02 keep s0102bg.js.**
- **s400: k(f) for the band stretch MUST include the foot term: k = 1 - (tops/fpx + tan foot -
  tan footRef)/(tan topMax - tan footRef). tan(topMax tree top) = tan topMax - tops/fpx is
  foot-independent, so a foot fix moves every tree's foot but NOT the tallest top.**
- **s400: the small variant's `lumpW` numbers are pillow RADII, not full widths. The laden tree's
  `light` part is empty - skip empty parts in any instancing loop.**
- **s400: the ground trim is verified to touch only y 266-325 at f484; the flat pale foreground in
  S14/S15 is the shot's pre-existing skin look, not a trim fault.**
- **s399: the `stay` gate measures HORIZONTAL movement only - a vertical band slide or stretch can
  never trip it; instance keys are mesh.id + index and stay stable across frames.**
- **s399: fpx in 1280-space = 640/tan(fov/2); keys.json `sky` rows are in 640-space (half);
  keys.json `horizon` is a fraction of the picture height. Shot fovs: S03-S12,S14 = 36, S13 = 34,
  S15 = 40 (S01 = 30? check timeline; S02 = 30). The horizon gate's tolerance (0.06 of height =
  77 px) hides a 1 deg pitch error at non-key frames. The picture is 720 wide x 1280 tall (portrait).**
- **s399: the tree/hill band is RIGID and slides with the foot edge; do not re-derive footRef/topMax
  from keys.json rows - they do not reconcile; the typed footRef/topMax are the contract.**
- **s398: src/sky-corners.js exports SKY_GRID (9 cube-root triples per key frame), generated by
  scripts/make-sky-grid.mjs. DO NOT run scripts/solve-sky.mjs.**
- **s398: reference/sky.json's nine values are the open-sky FIELD, not pixels at those coordinates.
  Judge the sky only where both pictures show sky - scripts/sky-delta.py + out/t88-mask.js is the
  measuring rig (needs __dbg.renderer).**
- **s398: the film's colour round inverts in closed form: srgb decode; saturation undo (1.05);
  contrast undo (1.02); ACES quadratic clipping at x = 7.2417; /1.1. uR is 0 for S01-S15.**
- **s397: paintedDigit tints with `source-atop`, NOT `multiply`. The digit map is swapped per shot
  in main.js. The cloth is a DoubleSide vertexColors surface; cords carry userData.edgeLine AND
  plainHide. makeBannerPosts is shared by every gate.**
- **s397: far balls are natural width 1 (SCENERY_W.ball); the dome's .70 x .625 proportions are
  scaled by 1/.70 at build.**
- **s396: compare sheets sample a FIXED SUBSET per shot - an off-sheet Done-when frame needs a
  single-still stack; out/t86-full.py is the full-frame side-by-side judging tool.**
- **s396: judge per frame by original<->remake parity, never by one absolute picture-box number.**
- **s395: the generators carry override tables (T86_POSE/TYPED_POSE/TYPED_CALM in make-t49,
  T86_HANDS/T86_S10 in make-t15m). Any NEW hand-typed row in src/pose.js / src/riderdata.js must
  also go into the matching override table.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4 s; any hard [N,N]
  window at a shot's first frame must be widened. seek() IS async: await it inside eval.**
- **s393: N/30*30 lands on N or N+4e-14 - any hard [N,N] window needs the +-1e-6 epsilon.**
- **s392: the lilac core must be WIDE (v 0.32-0.68) with w 1.6 op 1.0; NO tail fade on
  trackTexLilac.**
- **s391/s390: trackLinear returns 1 OUTSIDE its key range. The `pose` gate passes with 3 misses
  (S05 126/134, S15 513), cap 6. The `extra` line counts a rendered box >=1% of the screen where
  keys.json has no box.**
- **s389: thingH measured (gift .7363, snowman 1.2335, bauble .8817, stocking .7852, bell .8432,
  wreath 1.0693, beanie .8377, house .7987); scale = H/thingH is exact.**
- **s388: judge a foot/skirt look with MEASURED heights; out/t72/crop2.py (4x) and stacked sheets
  are the judging tools.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first (out/t47-sim/sim.mjs).**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the
  `#include <color_fragment>` NAME with the body expanded.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check.**
- **s381: a pose/occlusion flag read on a compare sheet (0.5 scale) can be false - verify on a
  full-res still or an eval projection.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string in meshphysical;
  a raw texture2D() on an SRGB-tagged CanvasTexture is hardware-decoded.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py.**
- **s376: clouds.js scratch regions are BASE = [0,3000,6000] per class; cloud point sizes are
  PIXELS; colours go into the linear scene buffer as-is.**
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js, sky.js) AND any .mjs
  generator lives inside JS strings/templates - a backtick anywhere in a shader or comment
  terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter .visible
  along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare` and `still` take f-PREFIXED
  frames; still writes shots/still/NNNN.jpg. Reference frames are reference/frames/NNN.jpg with
  THREE digits (057.jpg), stills have four.**
- **s365: `alike` cap is 2 misses (wreath 10.3 + beanie 7.4 spend them).**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be
  cropped FULL RES before judging.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips (MATERIAL userData, read by fillMat); noCut keeps the full albedo;
  materials that already have emissive are SKIPPED; MeshBasicMaterial is never touched; a mapped
  material's fill colour is frozen at init from the first map.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is
  a miss (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees` gate: dark fir green above the snow per shot must be >= half the original's
  (scan.dark); the `forest` gate: 40 px cells, fir-green agreement >= 0.7, <= 3 shots may miss;
  the firs/pines detectors want lab L < 60 with a < -5 (or L < 46, |a| < 16) - the x0.52 shade
  needles stayed detectable (pines S13/S14 unchanged).**
- **The `skyline` gate compares keys.json `sky` columns per key frame (mean <= 7% of the picture
  height per shot, <= 1 shot may miss) - passes with the S14 re-type (all 14 shots).**

## Still open

- **T90** (next, [~]): the head model + painting + glint + swap wiring (everything above except
  the data). reference/start.json parts `head`, `colours.scene2`, `scene2.glint`; traps in T90's
  text (no per-picture material; userData.goggles/face + head box belong to the new head only in
  32-49, also when jumping straight between scenes).
- **T91, T92** after it, then **T22**.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.

## Residuals accepted, not tasks

- s405: the S02 data is typed but the OLD head still draws in 32-49 until head2 lands (the sheets
  of S02 will show the old head at the new pose places - expected, not a regression).
- s404: f484 cluster x-offset (~60-80 px left), dome placement vs the original's mid-band trees,
  the missing right-edge foreground snow tree, spikier pillows than the original's (tree model);
  f466 middle trees read ~20-30% tall on a leaf-bottom read but match at f470 and f483 (the read
  itself is the unreliable part); S14 tops ramp 481->484 verified at f483 only.
- s403: f459 foot left at the json foot (~+6 on a grid read, within 12, never cleanly measured);
  the grid.py foot crops are confounded by foreground decor trees so a visual grid pass cannot
  re-confirm the band foot (the eval rig is the record).
- s402: the laden middle-tier olive line is fainter than the original's green slab shadows at 4x
  (the pads read as one mass, which is what the brief asks); the dome-vs-SNOW edge is softer than
  the original's blurred edge (DoF).
- s401: the four footFix bumps are +-4-frame bumps.
- s400 (T89): backdrop 17 -> 18 misses and forest weakest 0.88 -> 0.80 (both within limits).
- s398 (T88): cloud puffs in a few places where the original has clear sky.
- s397 (T87): the rider reads a shade bigger/closer/more upright at 497/498/519; the lit-digit
  glow at 524/525 a touch wider than the original's tight halo.
- s396: tree rows read bigger/closer at 123 129 189 200 250 252 268 494-496; S14 far dressing at
  467/469 and S07 189/200 far slivers; S15 494/495 the receding carve rut weaker; S09 268 right
  arm; S07 200 crouch; S15 503/509 digits a shade wider/brighter; the f522 mid-ground balls read
  bigger and glossier than the original's.
- s395/s394/s393/s392: S14 far dressing at 472/480/482/485; the f464-467 lines a shade wider/
  softer; fit residuals up to 7 px at non-probe targets; left-edge task points off by design;
  the S07 stocking hidden before 186; the pose gate's 3 misses.
- Earlier families (s380-s365) as in the previous handoffs: beanie alike 7.4, bauble cap,
  snowman box, boot medians, S07 keys dots, S09 far banner, S16 f540 doubled picture, house roof
  tiles, etc.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, the door steps and the ring bank are all
white-on-white; the original's foot there is a terrain drift our flat ground does not reproduce.
Raising the skirt was tried and REVERTED. The small white bumps at the wall EDGES at f454/f455
are the side chain's receding far end; do not "fix" them by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t90-pose-row.txt / out/t90-hands-row.txt**: the formatted S02 rows as typed (for diffing).
- **out/t93/probe.mjs**: per-tree bg instance projection (i, look, x, footY, topY, h, w, vis) at
  459/463/466/484/505/522 via `node tools/film.mjs eval "$(cat out/t93/probe.mjs)" --t 15.0`;
  probe-base.json / probe-fix1.json / probe-fix2.json are the s404 before/after.
- **out/t89-s401/**: sweep.mjs (foot mean + sensitivity, the foot-clause record), feet3.mjs,
  stack.py (--band sheets), grid.py (gridded parity crops - CONFOUNDED by foreground decor at the
  foot, see caveat), probe-top.mjs, profile.py/foot.py/measure.py/footband.py (UNRELIABLE foot
  detectors - retired).
- **out/t93/**: f483-stack.png (the 481->484 ramp check), f481-top.png/f483-top.png.
- **out/t89/**: s10-band.png (rigidity evidence), tree-compare.png, f484 crops.
- **scripts/sky-delta.py** - T88 done-when rig. **out/t86-full.py** - full-frame side-by-side.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (window.__dbg has { decorCache, bgCache,
  scene, camera, THREE, film, renderer, uTrim, uTrimCol }; window.__fx the effects handle).
  seek() is ASYNC; await it. The bg group's per-frame handles live in bgCache.get(id).userData
  ({bg2:{D,footRefT,topMaxT,farSnowLin}, foot, tops, turn, footFix, ims, hills2, wall}); D ~ 90-110
  in S13-S15. To find the current bg group: scene.traverse for userData.foot && userData.bg2 &&
  visible. An eval script passed as `"$(cat file)"` must avoid backticks and bare `$` (bash);
  the tool wraps it as `(async () => (expr))()`.
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min,
  timeout 300, write out/check-*.log. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.