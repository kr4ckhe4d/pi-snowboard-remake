# Handoff

## Current state (session 395 end)

**T86 is [~]. Four of the five remaining order items are DONE and committed (22706e8 + a73ea98):
the in-between strips, the ONE full check (69/69, exit 0, out/check-t86-s395.log, track line at
exactly the 4 expected misses f300/f459/f463/f487), the temp-flag removal, and the generator
overrides. The FIFTH item - the Done-when sheets - is HALF looked at. What is left is only that:
look at the remaining frames, then tick T86.**

src/shots/s14.js carries the 22 hard single-frame groove windows (464-485; 464 f1 464.01;
465/466/467 the s394 tail-recession rows). src/effects.js NO LONGER has the temp flags
(nogroove/redgroove/flatgroove removed this session; pixels proven byte-identical by re-rendering
471/477/483 against out/t86-pre/ and 7/7 dips probes pass).

### Done this session (s395), with the proof

1. **Strips 465, 466, 467, 468, 470, 472, 473, 475, 478, 480, 482, 485 looked at**
   (out/t86-sbsNNN.png, `python3 out/t86-sbs.py <frame> <yc>`): the remake's lilac line sits at
   the reference's height at every probe x (where.py: e.g. 475 rem 380-408 vs ref 384-411), no
   hooks, no stray bands, the far tails and the W3-style p[0] x -12 rows stay off-screen, and the
   465/466/467 left ends are clean (the curve starts behind rider+house at screen x ~171).
2. **S14 far dressing logged as a pre-existing residual, NOT T86's** (decisions s395): at
   472/480/482/485 the remake shows the 2026 banner + its posts + a wreath + a bauble in frame
   where the original shows only distant baubles (and at 472 the original's banner silhouette sits
   higher/smaller at the right edge). keys.json has NO banner box for any S14 frame so nothing
   gates it; same family as the s381 "S14 tree row denser / tree band at top" residuals. T86's S14
   thing is the HOUSE only.
3. **Temp flags removed BEFORE the check** (order deviated from the s394 list on purpose - the
   flags are query-gated and default off, so the check verifies the committed code): stills 471/
   477/483 byte-identical to the pre-removal copies; `python3 out/t86-dips.py still 471 477 483`
   passes all seven probes.
4. **ONE full check**: out/check-t86-s395.log, all 69 pass, exit 0, track misses exactly f300
   (b/a 21/6), f459, f463, f487 (the accepted four).
5. **Generators made faithful** (the hazard was bigger than "T86 rows": a re-run also wiped six
   post-T49 hand-typed pose shots, seven hand-typed CALM anchors, the hemtrack lean-away 4th
   column + its comment, and make-t15m's template lacked hiddenShare + the behind-mark handsAt and
   regenerates S10 chest/hands from the keys frames instead of the jump rows). make-t49-data.mjs
   now carries T86_POSE (S05/S14/S15) + TYPED_POSE (S01/S04/S06/S07/S10/S12, spliced verbatim from
   src/pose.js) + TYPED_CALM (169/170/174/192/204/211/358) + hemtrack extras/comment, applied
   AFTER the keys.json generation; make-t15m-data.mjs carries T86_HANDS (S05/S14/S15) + T86_S10
   (the CHEST_S10/HANDS_S10 jump variant) and its template now matches the typed file. Both
   re-runs reproduce src byte-for-byte (md5 stable across t15m -> t49 -> t15m). The riderdata
   header grew two lines to say so - that comment is the only src diff vs the typed HEAD besides
   the effects.js flag removal.
6. **Done-when sheets, half looked at**: compare S05/S07/S09/S14/S15 run (sheets in
   shots/compare/). LOOKED AT: S05-1 (120/126/134 - rider + snowman where the original has them),
   S07-1 (186), S07-2 (192/198/204/211 - stocking stands in the original's place at every one),
   S09-1 (240/249/258/264), S09-2 (272 - bell same place/size), S14-1 (464/471/477/483).
   House right edge measured remake-vs-original: f467 ~111 vs ~118 (within ~7 px); at f464 the
   original's edge is hidden behind the rider (rider box x 17-192) while the remake shows it at
   ~150. **The task's absolute numbers (house 148/140, and the snowman/stocking/bell picture boxes
   like "525 483 to 879 958 at f120") match NEITHER image in any simple coordinate space - they
   are the task author's trial-render/prediction numbers in an unknown space. Do NOT chase them;
   the operational check is original<->remake parity, and the rows were typed as-is per the task's
   own instruction.**

### The remaining order for T86 (the only work left)

1. **Single-still stacks for the frames the compare sheets do not sample** (compare sheets sample
   120/126/134, 170/174/180/186, 192/198/204/211, 240/249/258/264, 272, 464/471/477/483, ...):
   f123, f129 (S05 snowman), f189 (S07 stocking), f250, f252, f268 (S09 stocking/bell), f469, f484
   (S14 full frame). Recipe: `node tools/film.mjs still f123 f129 --samples 4` then stack
   reference/frames/NNN.jpg over shots/still/NNNN.jpg with PIL (copy the out/t86-sbs.py pattern
   with a taller crop, or full frame side by side).
2. **S15**: look at shots/compare/S15-1..3.jpg (already on disk from this session's compare run)
   for 492/498/503/509/514/519, then single-still stacks for f494, f495, f496 ONE BY ONE (the
   left-swing + jump approach; the task insists on these three individually) - `still f494 f495
   f496 --samples 4` first.
3. **No frame-to-frame jumps**: the check's steady/stay/ground gates pass at 69/69; the f494/495/
   496 singles are the visual half for the S15 swing.
4. **Then tick T86** in .ai/tasks.md ([x]) and write the handoff for the next session (T89/T87/T88
   or T22 per tasks.md order).

### Typed and measured (carry-over, s393/s394 - do NOT re-litigate)

src/shots/s14.js `fx.groove.abs` = 22 hard single-frame windows (464-485), each
`{ xf: 0, w: 1.6, op: 1.0, lilac: true, p: [...] }` from out/t86-fit4.mjs (log out/t86-fit6.log)
against the reference line measured by out/t86-line.py + the task's picture points + the check's
track probes at weight 4. Costs 0-107 (worst +-7 px at 477 x400). 486/487 get no window. The
hard-window env in effects.js has the +-1e-6 epsilon.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, the door steps and the ring bank are all
white-on-white and the foot reads as wall meeting snow; the original's foot there is a terrain
drift whose shape comes from soft shading gradients our flat ground does not reproduce.
Raising the skirt above the ring-bank crest was tried and REVERTED. The untried knob is TONAL.
The small white bumps at the wall EDGES at f454/f455 are the side chain's receding far end; do
not "fix" them by shrinking the side chains.

## Still open

- **T86** (this session's [~]): only the remaining Done-when sheets above, then tick.
- **T89** (outside task, commit c0e459e): the hills, the far edge of the snow and the feet of the
  trees, scenes 3 to 15. NOT started. The S14 groove finding and T89's "far edge of the snow" are
  the same family of terrain features our flat ground lacks.
- **T87**: the 2027 gate as cloth round two posts (flat board + 8 studs today), S15 cloud and far
  crimson domes, lens .007 - full recipe in tasks.md (commit b27a1fc). Long task.
- **T88**: the nine-colour-per-frame sky (tasks.md). NOT started.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.
- **T22**: final review - README.md, credits, `render --samples 48 --side` from the last commit,
  every acceptance check of project.md, all shots and models looked at once more, then
  goal_complete. Needs every task [x].

## Carry-forward gotchas (still apply)

- **s395: the task's picture-box numbers (snowman/stocking/bell boxes) and the house edge 148/140
  match NEITHER the original nor the remake in any simple coordinate space - use original<->
  remake parity as the operational check; do not chase the absolute numbers.**
- **s395: compare sheets sample a SUBSET of each shot's frames; a Done-when frame that is not on
  a sheet needs a single-still stack (`still fN --samples 4` + PIL stack against
  reference/frames/NNN.jpg).**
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
  s393-s395 expect 4. The `pose` gate reads keys.json `pose` DIRECTLY and passes with 3 misses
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