# Handoff

## Current state (session 396 end)

**T86 is [x] DONE. No `[~]` task remains. The next task is T87 (first `[ ]` in file order;
T88 and T89 after it, T22 last).** src is untouched since 22706e8 (the generator-override commit);
this session only added .ai docs and out/ artifacts. The session-start check
(out/check-t86-s396-base.log) is 69/69, exit 0, and is the Done-when evidence for T86 since no
code changed afterwards.

T86's five order items are all closed (s394/s395: groove windows, strips, full check, flag
removal, generator overrides; s396: the Done-when sheets). Nothing of T86 is left to look at.

## Done this session (s396), with the proof

1. **Baseline check** `node tools/film.mjs check` 69/69 exit 0 (out/check-t86-s396-base.log).
2. **17 stills re-rendered at --samples 4** (f123 129 189 200 250 252 268 467 469 484 494 495 496
   503 509 514 519) and stacked full-frame original-left / remake-right with the NEW
   **out/t86-full.py** (`python3 out/t86-full.py <frames...>` -> out/t86-fullNNN.png). All looked
   at with the read tool. f200 and f467 were added because the Done-when list names them and no
   compare sheet samples them.
3. **The s395 handoff's claim that S15-1..3 cover 503/509/514/519 is WRONG**: the sheets sample
   488/492/498/501/504/507/510/513/516/522/525 (looked at this session: rider, banner band,
   posts, digits and the clipped fly-pasts match at every one). The four off-sheet Done-when
   frames got their own stacks (503/509/514/519) and match too.
4. **The task's three singles 494/495/496 looked at one by one**: the left swing and crouch move
   continuously (head ~60,560 at all three, same board placement, 495 and 496 alike as the task's
   duplicated rows say); no frame-to-frame jump; the check's steady/stay/ground gates pass 69/69.
5. **Every Done-when frame now looked at** (s395: 120/126/134, 186/192/198/204/211,
   240/249/258/264/272, 464/471/477/483 + S15 sheets; s396: the rest). Rider and the T86 things
   (S05 snowman, S07 stocking, S09 stocking/bell/far snowman/gift/baubles, S14 house) stand where
   the original has them, within ~10-20 px at every frame checked. Residuals seen are ALL in
   logged families (decisions s396 item 2); no code change was needed or made.

## Next session's order

1. **T87** - the 2027 gate as cloth round two posts, flat painted digits with a ONE-frame light-up
   at f508 and a narrow glow (the wide yellow haze is a fault to remove), thicker posts + polished
   brass balls + crimson feet, the gate place/scale table, the S15 cotton cloud at the upper left,
   the glossy crimson far balls, lens .007. Full recipe in tasks.md. Long task; the s395 handoff
   called it the S15 cloud and far crimson domes round two posts. Gotchas that bear on it: s372
   (the S15 keys cloth dots sample our wide silver strap torus), s382 (compare's banner2027 box is
   NOT the visible-mesh projection; use it for RELATIVE deltas only), s395 (task picture numbers:
   judge by original<->remake parity per frame).
2. Then **T88** (nine-colour-per-frame sky, reference/sky.json -> src/sky-corners.js generator) and
   **T89** (hills as domes/balls, shaded, far snow edge, tree feet, laden trees; reference/
   background2.json -> src/background-data.js), then **T22** final review.

### Typed and measured (carry-over, s393/s394 - do NOT re-litigate)

src/shots/s14.js `fx.groove.abs` = 22 hard single-frame windows (464-485; 464 f1 464.01;
465/466/467 the s394 tail-recession rows), each `{ xf: 0, w: 1.6, op: 1.0, lilac: true, p: [...] }`
from out/t86-fit4.mjs (log out/t86-fit6.log). Costs 0-107 (worst +-7 px at 477 x400). 486/487 get
no window. The hard-window env in effects.js has the +-1e-6 epsilon.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, the door steps and the ring bank are all
white-on-white and the foot reads as wall meeting snow; the original's foot there is a terrain
drift whose shape comes from soft shading gradients our flat ground does not reproduce.
Raising the skirt above the ring-bank crest was tried and REVERTED. The untried knob is TONAL.
The small white bumps at the wall EDGES at f454/f455 are the side chain's receding far end; do
not "fix" them by shrinking the side chains.

## Still open

- **T87** (next, recipe in tasks.md), **T88**, **T89**: all NOT started.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.
- **T22**: final review - README.md, credits, `render --samples 48 --side` from the last commit,
  every acceptance check of project.md, all shots and models looked at once more, then
  goal_complete. Needs every task [x].

## Carry-forward gotchas (still apply)

- **s396: compare sheets sample a FIXED SUBSET per shot - S15-1..3 = 488/492/498/501/504/507/
  510/513/516/522/525 (NOT 503/509/514/519). A Done-when frame off-sheet needs a single-still
  stack; out/t86-full.py is the full-frame side-by-side judging tool.**
- **s396: some task picture boxes DO match the frames (f252 stocking 99,538-222,646 matched both
  images) but the s395 mismatches (f120 snowman box, house edges 148/140) were real - judge per
  frame by original<->remake parity, never by one absolute number.**
- **s395: the generators now carry override tables (T86_POSE/TYPED_POSE/TYPED_CALM in make-t49,
  T86_HANDS/T86_S10 in make-t15m). Any NEW hand-typed row in src/pose.js / src/riderdata.js must
  also go into the matching override table or a re-run wipes it.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4 s (= frame N+0.003):
  any hard [N,N] window at a shot's first frame must be widened (464 uses f1 464.01) or it
  silently misses. seek() IS async: await it inside eval or an onBeforeRender hook reads 0.**
- **s394: a dip detector whose search window is FILLED by a wide band reads d~0 while the pixels
  are there - judge absence by RGB, not by the dip depth alone. A curve tail that RECEDES from the
  camera rasterises its far quads edge-on as a tall wedge at the picture edge; keep tail
  recession <= 0.5*lateral + 1.5 m (guard in out/t86-fit4.mjs, conditional on 465/466/467 -
  globalising it derails other windows' LM basins).**
- **s393: N/30*30 lands on N or N+4e-14 depending on N - any hard [N,N] window needs the +-1e-6
  epsilon (in effects.js now).**
- **s393: the reference S14 line is a per-frame 2D element (s391) AND steps at nearly every frame
  with flat spans against a walking camera - one static curve per multi-frame window cannot hold
  it; the settled shape is one hard single-frame window per frame, rows from out/t86-fit4.mjs
  against out/t86-line.py measurements. film.jitter dt = 0, so [N,N] covers every sub-sample.**
- **s393: a row-profile or dip detector that does not bracket the line picks up the rider's edges
  and the shade band: always use clean x's and judge a strip by eye too.**
- **s392: out/t86-dips.py replicates the dips gate in python (reference side calibrated against
  the baseline log). Use `python3 out/t86-dips.py still <frames>` after `still --samples 4`
  BEFORE any full check; and `ref` for the reference a values.**
- **s392: the lilac core must be WIDE (v 0.32-0.68 of the ribbon) with w 1.6 and op 1.0: the
  ~6 px lens disc turns a narrow core into a ~2 L smear. NO tail fade on trackTexLilac.**
- **s392: out/t86-fit4.mjs (per-frame) supersedes fit3.mjs (seven windows); both import the real
  camera and use LM with numeric Jacobian, probes w4, guards monotone-x, z > -12, W6 straightness.
  Extend INITS when a window lands in a bad basin. The renderer/fit3/fit4 share the correct
  `+ p3[0]) * u3`.**
- **s391/s390: trackLinear returns 1 OUTSIDE its key range - every scale track must span the whole
  shot. The check `track` gate measures a Lab-L dip at 22 fixed probes, misses <= 8; baseline 6,
  s393-s396 expect 4. The `pose` gate reads keys.json `pose` DIRECTLY and passes with 3 misses
  (S05 126/134, S15 513), cap 6 - do not chase them. The `extra` line counts a rendered box
  >=1% of the screen where keys.json has no box; the house sliver at S14 f464 spends 1 of 2.**
- **s389: thingH values measured (gift .7363, snowman 1.2335, bauble .8817, stocking .7852, bell
  .8432, wreath 1.0693, beanie .8377, house .7987); the sink block preserves the visible height,
  so scale = H/thingH is exact.**
- **s388: judge a foot/skirt look with MEASURED heights, not eyes at 3x; out/t72/crop2.py (4x
  side-by-side) and stacked sheets are the judging tools. Attribute a blob with a temporary CODE
  gate + raycast before resizing anything.**
- **s387: a task whose work is DONE and committed but whose box is `[ ]` is still "the first [ ]
  task" - verify its Done-when on CURRENT code and tick it; do not invent new work for it.**
- **s386: before bisecting a shader gate with markers, MEASURE its input in JS first.
  out/t47-sim/sim.mjs runs the real scene.js OBC + the ring wrapper against the real r187 chunks
  with a canvas stub. A flat skirt decal gated on at a grazing camera reads as a white wing; gate
  bands must be checked at EVERY frame.**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the `#include
  <color_fragment>` NAME with the body expanded; two materials with identical parameters share
  one program. To prove a fragment patch reaches the draw, mix to vec3(3,0,0) and scan the still;
  Canvas drawImage readback in eval returns [0,0,0] - use stills, not eval pixels.**
- **s384: `--query noring=1` hides EVERY lips group. The ring's uv is the thing's LOCAL frame
  (pos/800) - a real latent quirk, PROVEN not the cause of the S12 grey; maps stay on.**
- **s383: patching src with python/sed replacements once left a dangling tail -> SyntaxError
  before any render; after every debug edit, read the patched region back. (s393: my in-place
  python edit of fit4's WINDOWS lines mangled eight of them - the clean fix was a regex
  whole-line replace.)**
- **s382: compare's banner2027 box is NOT the whole visible-mesh projection; trust compare/check
  for the gate, use the probe only for RELATIVE deltas.**
- **s381: a pose/occlusion flag read on a compare sheet (0.625 scale) can be false - verify on a
  full-res still or an eval projection.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string in meshphysical;
  a raw texture2D() on an SRGB-tagged CanvasTexture is hardware-decoded.**
- **s379: the remake's clouds read sparser than the original's - the spray gate's budget owns it.
  Attribute a suspicious blob with a temporary CODE edit + `still`, never an in-page toggle.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187. A strip's 73
  samples sit ~4 px apart on the long windows; low-pass per-sample noise of period under ~8 px.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py.**
- **s376: clouds.js scratch regions are BASE = [0, 3000, 6000] per class in ONE set of
  Float32Arrays; cloud point sizes are PIXELS; colours go into the linear scene buffer as-is.**
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js) lives inside JS strings -
  a backtick anywhere in a shader comment terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST (~61 s) - run it as the LAST step of any snow-skin/oval
  change. s373: T78 ovals are written at the END of applyShot and ONLY for shots in T78_OVALS.**
- **s372: roundedBox(w,h,d,r,bev) = ExtrudeGeometry whose bevel grows the shape plane: solid is
  (w+2bev, h+2bev, d). s372: the S15 keys cloth dots sample our wide silver strap torus.**
- **s366: objects.<thing> carries a HIDDEN map-model subtree with MeshBasicMaterial meshes at
  absurd coordinates - any traverse probe must filter .visible along the parent chain and skip
  Sprites. withLabel(group, mesh) RE-PARENTS the mesh into group. The map-things child reset
  re-shows every direct child of every object from its init visibility.**
- **s359: TURNED's normals include the rib gradient; a rib function must be defined at th - eps
  and per-rib indices wrap modulo n twice, or NaN normals -> black bloom tiles.**
- **s358: the snowman's world scale is internal (PART 1.08); BASE_SCALE is EMPTY. thingH uses
  Box3.setFromObject which IGNORES .visible. Sink drop = (k-1)*thingH*s.**
- **s356: probes of F.objects[name] MUST filter .visible (walk the parent chain) AND skip Sprites.**
- **s355: SINK_SHARE.bauble .075, snowman .085, bell .03, stocking .045, wreath .09, gift .035,
  house .03, beanie .03; the sink block enlarges by 1/(1-share) about the base and lowers by
  (k-1)*thingH*s - the visible height above the snow stays thingH*s.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is
  placed. s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius; paint() applies bg() itself.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps the full albedo; materials that already have emissive
  are SKIPPED entirely. A mapped material's fill colour is frozen at init from the first map.
  clone() may NOT carry userData; ringMat has no nofill tag.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame
  is a miss (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox; the labels gate projects userData.label
  mesh's vertices and measures bright pixels INSIDE that projected box against the keys label box.**
- **Bisect trick that works (s362): Object.defineProperty(obj, "visible", {get:()=>false,
  set:()=>{}}) survives applyShot's per-frame visibility resets; re-seek inside the same eval.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; place/size boxes clamp v.y at 0 for
  the eight close things (NOT the wreath). calibrate px/m before converting a px box error.**
- **s363: `compare` and `still` take f-PREFIXED frames; `still` writes shots/still/NNNN.jpg. The
  compare sheet file is moments-<zoom>-1.jpg and OVERWRITTEN by the next compare; `compare Sxx`
  writes shots/compare/Sxx-1..3.jpg.**
- **s364: the wreath's `sits` lower bound is -0.5%. keys `lit` for the wreath is [323,339] - the
  name glows at 327 ON PURPOSE.**
- **s365: a canvas picture's canvas axes map to a BoxGeometry face as u->local x, v->local z.
  `alike` cap is 2 misses and wreath 10.3 + beanie 7.4 spend them - run check before believing a
  look win. The touch gate's boardShade must not be lab-red itself or it moves the measured edge.**
- **s367: `Vector3.applyMatrix4` DIVIDES by w - go world -> matrixWorldInverse -> projectionMatrix
  for NDC. applyShot REWRITES contact.boardLine every seek - judge by stills, not canvas copies.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be
  cropped FULL RES before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek - any code reading a rider
  mesh's material must tolerate a non-array. The board mesh is a Material ARRAY [paint, wall].**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t86-full.py** (s396) - full-frame side-by-side: `python3 out/t86-full.py 123 129 ...` ->
  out/t86-fullNNN.png (original left, remake right, 1446x1280). The tool for "stands where the
  original has him" on frames no compare sheet samples.
- **out/t86-dips.py** - the dips-gate replica: `ref` prints all 22 reference a values;
  `still 471 477 483` prints a/b + pass/miss for fresh stills. CALIBRATED against the log.
- **out/t86-line.py** - the NARROW-dip detector on the reference frames (WIN/XS tables per frame,
  clean of rider/house): the measured per-frame line the fit4 rows target. `ref`-side only.
- **out/t86-where.py** - the same narrow-look on the REMAKE stills per frame/x (depth d below the
  local median): the quick "is the line there and how strong" check. WIN tables per frame.
  WARNING (s394): d~0 can mean the window is FILLED by a wide band, not absence - check RGB.
- **out/t86-fit4.mjs + logs** - the per-frame LM fitter (22 windows, targets as typed in s14.js,
  tail-recession guard conditional on 465/466/467). out/t86-fit4.log = the s393 rows,
  out/t86-fit6.log = the conditional-guard rows now typed.
- **out/t86-sbs.py** - stacked strip: `python3 out/t86-sbs.py <frame> <yc>` -> out/t86-sbsNNN.png
  (original top / remake bottom, crop yc+-70). RE-RENDER THE STILLS FIRST (s377).
- **out/t86-proj.mjs** - projects a window's ribbon locus through the real camera per frame.
- **out/t86-pre/** - the pre-flag-removal stills 471/477/483 (pixel-identity proof).
- **out/t86-gen-before.txt** - md5s of the four generated src files used to prove generator
  stability.
- **out/t84-sits.js**, **out/t84-ray.js**, **out/t72/crop2.py** (4x side-by-side),
  **out/t79/cmp79.py**, **out/t79/lab.py**, **out/t78/cropsnow.py**, **out/t47-sim/sim.mjs** - as
  in earlier handoffs.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be
  ONE word; window.__dbg = { decorCache, bgCache, scene, camera, THREE, film } after main.js
  ~2487; window.__fx = the effects handle, group.children = spray/.../gmesh/abs0/abs1/glint).
  seek() is ASYNC - await it inside eval before reading post-draw state.
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min timeout
  300, write out/check-*.log. Reference crops: reference/frames/NNN.jpg (THREE digits).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.
- The `extra` gate's box measure is film.mjs MEASURE (~line 133): boxes CLIPPED to the frame,
  null if <=1 px; `part` = clipped area / (720*1280) * 100, miss if >= 1 and keys.json has no
  box/covered/far for it.

## Residuals accepted, not tasks

- s396: on the Done-when stacks the remake's tree rows read BIGGER/CLOSER than the original's at
  123/129/189/200/250/252/268/467/469/484/494-496 (T06/T89 family); the S14 far dressing extends
  to 467 (wreath ~30 px left of the original's, far baubles absent) and 484 (banner+posts+wreath+
  bauble where the original shows only baubles); S07 189/200 show far snowman/gift slivers where
  the original shows only sign slivers (<1% of screen); S15 494/495 the original's receding carve
  rut behind the rider (y~695-745) is much weaker in the remake (effects family; the groove
  windows are S14-only by design); S09 268 right arm a few degrees higher; S07 200 crouch a shade
  more upright; S15 503/509 banner digits a shade wider/brighter.
- s395: S14 far dressing at 472/480/482/485 (2026 banner + posts + wreath + bauble in frame where
  the original shows only distant baubles; the original's 472 banner silhouette sits higher and
  smaller at the right edge); the task's absolute picture-box/house-edge numbers match neither
  image (coordinate-space ambiguity); S07 204/211 rider reads a shade larger/closer than the
  original's (pose-gate family, not T86).
- s394: f464-f467 lines read a shade WIDER/softler than the reference's thin streak (the settled
  w 1.6 + wide lilac core of s392); f467's curve starts at screen x ~171 (behind rider+house).
- s393: fit residuals up to 7 px at non-probe targets (477 x400 -7, 482 x700 +-5, 475 +-2);
  the 485 line is weak by design (the reference's own dip there is s6.5 and absent at x60).
- s392/s391/s390: left-edge task points (f469 x20, f473 x20, f475 x20, f478/480/482 x0) and
  f482's right point stay ~15-40 px off by design; the S14 house sliver at f464 spends 1 of the
  2 `extra` misses; the S07 stocking is hidden 170-183 and ramps in over 184->186; the pose
  gate's 3 misses (S05 126/134, S15 513) are the task's rows vs keys.json - accepted, cap 6.
- s388: T84 - the grazing f454/f455 foot blends white-on-white; the f444 skirt band reads a shade
  brighter/lobed-er than the original's soft band at 4x; the door-step grey wedge is the ct spot;
  the side-chain end bumps at the wall edges are the lean's lifted back.
- s387: T72 - map trees' bodies read as regular rows of discrete lobes; rim fringe green a shade
  more saturated; a tree can carry one brighter gold-ish glint. Do not re-open T71/T69.
- s386: the f444 door-step wedge is the ct spot's clipped lens; the f435/f454 skirt a shade
  thinner/harder-edged; the f454 gate is OFF so its skirt is the raised bank's band.
- s382: S16 f531 right post + gold ball peek at the frame edge; S14 tree band at the top
  476-481; S12/S13 house cream walls + white lattice roof (T82); S12 merged tree-shade region;
  map things ~15% small/high on the S16 climb leg.
- s381: S14 bauble text side at 483; S14 tree row denser than the original's at 464-471; S15
  f525 digits-zone colour 7.8; S16 f528 things ~15% small/high and one wide groove vs two ruts;
  S17 left tree column sparser at 560 and names a shade brighter.
- s380: bell gold one step lighter/more saturated than the original's deeper copper-gold; bow
  loops a shade angular; tails narrower; name text proportionally larger; f291's name unlit; no
  embossed little-bell row; the red streak on the right is the intended env-patch reflection.
  Stocking cuff whiter/stucco-coarser; f189 framing residual. Wreath band end tabs blockier; f327
  lit halo stronger; needles feathery-darker. Far bell one step lighter, knob lacks the dark
  copper core, rim copper a touch orange.
- s379: clouds sparser/patchier than the original at f150 f246 f291 f294 f332; the f110 dark
  smudge is a cloud shade puff; f338 furrow band tighter, f357 top smoother.
- s378: furrow bands a touch bumpier/grainier at 3x on f172 f348; the f458 hard mauve rectangle
  is T83. s377: f285/f328 clouds weaker; the two hard white dots at f66 are snow.js flakes.
- Beanie alike 7.4 (ribs), bauble f163 cap a shade smaller/narrower, snowman box ~5% narrow,
  thingH contamination ~1 px, boot per-shot medians S06/S12 off AND S10/S15 blue-side 15-19 Lab
  low in G, S07 keys dots absent, S07 186 stocking sweep, S09 far banner ~65 px low, S10 354
  raised arm, S11 361/366 sky top, S15 band/plume, f540 post-tip, f354 rust hem, remake trees
  denser in S04, bell/wreath things clusters, S13 stocking-over-far-wreath visual overlap, bell
  head palmette ornament missing, bell band wings flat at 180 deg, wreath alike 10.1, wreath
  needle granularity and top bow loops slightly angular, far bell per s380 above, S16 f540
  y+13..+19 on house/bell/wreath (f540 is a doubled picture - compare f539/f541), house roof
  tiles a touch coarser than the original's feathery scallops.
- s374: at f330 f375 f378 the close snow mottle reads a touch more directional.
- s366: board deck prints sparser than the original's flower clusters at f374; s367: board side
  wall pinker; s368: f77 shade mid zone bluer/pinker; s370: contact band a step paler/pinker on
  some frames; s369: touch residuals inside budget; s371: beanie cap ~54 px at f372 vs 45-49.