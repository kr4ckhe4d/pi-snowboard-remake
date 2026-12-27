# Handoff

## Current state (session 406 end)

**T90 is [~]. Step 1 (the S02 data) DONE in s405 (check 69/69, out/check-t90-data.log). Session 406
wrote the head model file `src/models/head2.js` (NEW source file, ~470 lines, syntax-checked with
`node --check` after copying to a .mjs) but did NOT wire, render or re-check it. Nothing imports
head2.js yet, so the film is UNCHANGED from the s405 state (old head everywhere, check would still
be 69/69). T91, T92, T22 follow T90.**

What head2.js contains (all numbers transcribed from reference/start.json parts head,
colours.scene2, scene2.glint - typed into the file, page never loads reference/):
- `invert()` = the T88 round (invSrgb -> saturation undo /1.05 -> contrast undo /1.02 -> invAces ->
  /1.1), copy of scripts/gen-background2.mjs.
- `paintMat(spec, opt)` = one UNLIT ShaderMaterial per part: two-tone by dot(n_view, lightFrom)
  through smoothstep(from,to), times vertex attr aMul (vec3), + edge ramp/side term, + outline term
  (o * strength * outlineLeast-on-sun-away-side * vertex attr aMask); `gl_FrontFacing` flips n so
  DoubleSide parts (hood, pane, band) shade their back side. Transparent when opacity<1, depthWrite
  off for pane/band/bandLine. litRing gets opt.boost 2.6 (>1 linear so bloom halos it).
- VSH/FSH are JS template strings - NO backticks inside the GLSL (s375).
- Parts, in head2.js order: `buildHood()` ONE open bowl skin (lining sphere R-2r=0.161 from
  thetaIn=max(6deg,alpha-26deg) to alpha, roll semicircle psi PI..2PI about Rc=R-r, ball R from
  alpha to the back pole; 192 phi cols x 33 rows; aMask 0 on lining+roll rows and on ball rows with
  y_local<-0.05 (neck start); winding (i,j)->(i+1,j)->(i,j+1) = outward); `openingFn()` = periodic
  Catmull-Rom (sampled closed CatmullRomCurve3 over the 20 (phi,alpha) pairs, the duplicate [180,62]
  dropped, binary-search lookup); `buildFace()` egg + rim(.55 from 72->98% polar)/chin(.45 from .07
  to .17 below middle)/under-hood band(.65 at y .05-.15) baked into aMul; `buildMuzzle()` pear with
  the T (bar raised .0016 bright .56, stem pressed .0022 bright .76, stem edge lines .64, lower end
  .68) displaced along the radial and baked into aMul; the eye = flat ShapeGeometry rounded dash at
  EYE.middle, rotation (0, -28.6deg, -12deg), renderOrder 4; the goggle rim = closed CatmullRom tube
  (upperNear+far+lowerNear reversed) radius .0012, renderOrder 5, returned as `goggles`; `buildPane()`
  star disc on paneBall (slerp mean->boundary per angle, max polar at duplicate angles), renderOrder
  1; two band quad strips (renderOrder 2) + two bandLine tubes (.0008, renderOrder 3); headphones =
  LatheGeometry(prof,32) rotated z=+-90deg at (+-0.15,-0.0014,0.026) + disc cylinder at out .0408 +
  litRing torus at out .04 (rotation.y 90deg); ears mirrored (rotation (x, s*y, s*z), hole at
  (s*at0,at1,at2)) + the single bump ball; the glint = Sprite (canvas 256: warm core radius S*0.125
  + ten thin rays, additive, depthTest false, renderOrder 10, material color setRGB(3.0,2.85,2.6))
  at GLINT.place, scale 0.105, CHILD of the h2 group (== head coords); `faceMark` Object3D at
  (0, MUZZLE.middle[1]+MUZZLE.bar.y, 0.215) returned as `face`.
- `makeHead2()` returns { group, face, goggles, glint, neckBall: {center:(0,-0.015,-0.006),
  radius:0.189} }.

## Next session's order (T90 - the wiring + verification; head2.js is written, do not rewrite it)

1. **capybara.js**: `import { makeHead2 } from "./head2.js";` In makeCapybara after
   `head.userData.face = faceMark;` (~line 1587) add the h2 group and the pointers:
   `const h2 = makeHead2(); head.add(h2.group); h2.group.visible = false;` then
   `head.userData.headIn = headIn; head.userData.h2group = h2.group;`
   `head.userData.gogglesOld = head.userData.goggles; head.userData.faceOld = faceMark;`
   `head.userData.gogglesNew = h2.goggles; head.userData.faceNew = h2.face; head.userData.glint = h2.glint;`
   `head.userData.neckBallNew = h2.neckBall;`
   `head.userData.neckBallOld = { center: new THREE.Vector3(0, 0.005 + HEAD_LIFT, -0.03), radius: 0.175 };`
   `head.userData.headVariant = "old";`
   Then make `centreLocal()` and `headVertexCache()` ANCESTOR-AWARE (recursive walk skipping any
   node with visible=false - the tool's MEASURE walk does this, s405 gotcha) and key their caches by
   variant: centreLocal stays as-is but is called per variant; in makeCapybara after the HEAD_LIFT
   block compute BOTH: toggle headIn.visible/h2group.visible, `root.userData.cHeadOld =
   centreLocal(head)` (headIn visible), `root.userData.cHeadNew = centreLocal(head)` (h2 visible),
   restore old visible; same for `headVertexCache` -> ud.vertsOld / ud.vertsNew (refactor its
   signature to take the variant and cache under those keys; headBoxScreen reads
   `rider.head.userData.headVariant`). `riderCentres()` picks
   `ud[want]` by headVariant and refreshes ud.cHead/ud.torso when the variant flips.
2. **updateNeckTube** (capybara.js ~1984): read `head.userData.neckBall` (default the old ball
   (0,0.005+HEAD_LIFT,-0.03) r .175); ballW = nb.center in head space -> world; the upper ring
   radius 0.171 -> nb.radius-0.004, the flap 0.150 -> nb.radius-0.025.
3. **main.js applyShot**: near `const tall = tf < 50;` (~1715) set `const tall = tf < 32;` and
   `const h2on = tf >= 32 - 1e-6 && tf <= 49 + 1e-6;` (s393 epsilon). At the `const hu =
   rider.head.userData;` line (~1728) add the swap (BEFORE the pose block's riderCentres at ~1826):
   `hu.headIn.visible = !h2on; hu.h2group.visible = h2on; hu.headVariant = h2on ? "new" : "old";`
   `hu.goggles = h2on ? hu.gogglesNew : hu.gogglesOld; hu.face = h2on ? hu.faceNew : hu.faceOld;`
   `hu.neckBall = h2on ? hu.neckBallNew : hu.neckBallOld; if (hu.glint) hu.glint.visible = h2on;`
   In the pose block: `const Dh = (S * FP) / ps[2] * (h2on ? 1 / 0.952 : 1);` (do NOT scale the
   group - the box middle must stay on the pose point). NEVER set mesh.material per picture.
4. **src/shots/s02.js**: delete `glint: { f0: 32, f1: 49, s: 0.15 },` from `fx:` (keep groove); the
   effects.js sprite then stays hidden (starTex stays, the snow spark uses it).
5. **Verify** (Done-when): `compare S02`, `still fN --samples 48` for f32 f34 f36 f39 f42 f45 f48
   f49; head crops x 40-400 y 60-420 at 3x (out/t86-full.py is the side-by-side helper; reference
   frames reference/frames/0NN.jpg three digits). Check: hood thick edge, shaded face, round muzzle
   with T, eye dash, strap to the headphone, lit ring, both ears, ten-rayed sparkle within 8 px of
   seen places f34 (344,249) f42 (348,211) f48 (347,167) - project the glint with eval to confirm;
   nothing of the old head shows; f31 f50 f57 f123 f250 unchanged; `node tools/film.mjs check`
   69/69 (write out/check-t90-head.log). Likely first faults to look for: a see-through/indigo sliver
   at the face sides (extend thetaIn, i.e. raise the 26 deg toward alpha), the hood winding/normals
   (rightside gate), the lining ring width, the eye/pane render order, the glint placement.
6. Then T91 (early body), T92 (S01/S02 surroundings), T22 (final review).

## Carry-forward gotchas (still apply)

- **s406: head2.js is written but UNWIRED - the film still shows the old head in 32-49. Do the
  wiring (order above) before any visual judgement; head2.js itself is syntax-checked only.**
- **s406: head2 paint is a ShaderMaterial - shadefill.js skips it (it only touches
  isMeshStandard/Physical), lamps/fog never touch it. The tool's colour-swap gates
  (tools/film.mjs ~326/336) exchange mesh.material for a moment and restore it: never assign a
  material per picture in applyShot; only visibility flags and userData pointers change per frame.**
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
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js, sky.js, head2.js) AND any
  .mjs generator lives inside JS strings/templates - a backtick anywhere in a shader or comment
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

- **T90** (next, [~]): the wiring + verification above; head2.js is written (s406), unwired.
- **T91, T92** after it, then **T22**.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.

## Residuals accepted, not tasks

- s406: head2.js unverified visually (written blind); expect first-render faults (winding, lining
  sliver, glint placement) - the wiring session owns them.
- s405: the S02 data is typed but the OLD head still draws in 32-49 until head2 is wired (the
  sheets of S02 will show the old head at the new pose places - expected, not a regression).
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

- **out/t90-head.json / out/t90-colours.json / out/t90-scene2.json**: the start.json parts dumped
  for transcription (s406). out/t90-ref-032/039/049.png: the original head crops at 2x.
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
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.