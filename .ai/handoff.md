# Handoff

## Current state (session 394 end)

**T86 is [~] and BOTH s393 open faults are CLOSED and committed (53c1773 + tasks note a23354b).
src/shots/s14.js carries: the 464 window widened to `f1: 464.01`, and NEW shallow-tail rows for
465/466/467 (guarded refit, cost 0.0; the other 19 windows byte-identical to out/t86-fit4.log).
src/effects.js still carries THREE TEMP query flags that must be removed before the final commit:
nogroove (~line 738), redgroove (~line 761), flatgroove (~line 762). Stills shots/still/0464-0485.jpg
are FRESH (rendered after the new rows). Baseline check at session start: 69/69
(out/check-t86-s394-base.log). NO full check has been run since the row change - that is the
next verification step after the strips.**

### What was fixed this session (s394), with the proof

1. **f464 zero pixels = seek()'s first-frame clamp, not the scene.** main.js seek() clamps each
   drawing time into `[shot.from/30 + 1e-4, (shot.to+1)/30 - 1e-4]` ("never across a cut"); on a
   shot's FIRST frame `t == shot.from/30` exactly, so every drawing sits at frame N+0.003 and a
   hard `[N,N] +-1e-6` window misses it. Proven: an onBeforeRender hook (await the seek - it is
   async!) counts 0 calls at f464, 1 at f465-485 on the same mesh; the post-seek state dump reads
   the HITTING state because the final `applyShot(mod, t)` at exact t runs after the loop and
   draws nothing. Fix: widen ONLY the 464 window to f1 464.01. The clamp is left alone (it guards
   every shot; 0.003 frames of camera drift is invisible elsewhere). Verified: redgroove 14 ->
   10061 red px; where.py dips on target at 464; sheet out/t86-464-fixedband.png looked at.
2. **f467's lost right end (and f465/f466's) = a receding tail, not occlusion.** Old tails
   (p[3] 14-20 m deeper than p[2]) made the far quads rasterise edge-on: a tall wedge at the
   right edge that FILLED the dip detector's window - hence d0.4 at f467 x700 while the pixels
   WERE there (lilac render RGB 182,172,196 at (700,560-655); raycast through (700,560) hits
   u 0.79 = far cross-sections; redgroove blob rows 544-661 at x690-710). Fix: tail-recession
   guard in out/t86-fit4.mjs (recession <= 0.5*lateral + 1.5 m, weight 3, **conditional on frames
   465/466/467 only** - a global guard fires at other windows' INITS and derails their basins:
   global run moved F482 to cost 1825, F485 to a swapped left tail; the no-guard run reproduces
   out/t86-fit4.log exactly = out/t86-fit4-noguard.log; conditional run = out/t86-fit6.log with
   only 465/466/467 changed). New rows typed in s14.js. Verified: f467 x700 d0.4 -> d9.1 at y638
   (target 638), 465/466 x700 d8.3/d8.6; dips probes 471/477/483 all pass; sheets
   out/t86-465667fixed.png and out/t86-467right4x.png looked at - thin lilac line at the
   reference's height, wedge gone.

### The remaining order for T86 (unchanged shape, s393's list minus the closed faults)

1. **In-between strips** 465, 468, 470, 472, 473, 475, 478, 480, 482, 485
   (`python3 out/t86-sbs.py <frame> <yc>` -> out/t86-sbsNNN.png, original top / remake bottom;
   stills are fresh as of the new rows). Check for hooks or stray bands; the far tails and
   W3-style p[0] x -12 rows should stay off-screen - verify by eye. The 465/466/467 rows are new:
   give those three an extra look at the left end too (467's new p[0] is -2.92, the curve now
   starts at screen x ~171, behind rider+house - confirm nothing pops at x 0-171).
2. **ONE full `check`** (timeout 300, `node tools/film.mjs check > out/check-t86-s394.log 2>&1`):
   expect 69/69 with the track line at 4 expected misses (f300, f459, f463, f487). The per-frame
   windows cut 22 times mid-shot: watch the `stay` gate and the extra-line counts.
3. **Remove the three temp flags** from src/effects.js (nogroove, redgroove, flatgroove - all
   query-string gated, default pixels identical without them; re-run the dips replica once after
   removing: `python3 out/t86-dips.py still 471 477 483`).
4. **Generator overrides** (HAZARD, open): scripts/make-t49-data.mjs and scripts/make-t15m-data.mjs
   rewrite src/pose.js / src/riderdata.js from keys.json and would WIPE the T86 rows on a re-run.
   Add the T86 rows as an explicit override table applied AFTER the keys.json generation, run each,
   `git diff` must be IDENTICAL to the typed files.
5. **The Done-when sheets** (tasks.md T86): f120, f123, f126, f129, f134, f186, f189, f200, f211,
   f240, f250, f252, f264, f268, f272, f464, f467, f469, f477, f484, f492, f494, f496, f498, f503,
   f509, f514, f519 beside the original (compare/still; f494/f495/f496 one by one); he and the
   things stand where the original has them; no frame-to-frame jumps; the task's picture boxes
   (snowman f120/f123/f126, stocking f186/f189/f192/f200/f211 + S09 f240/f246/f250/f252, bell
   f264/f267/f270/f272, house right edge x 148 at f464 / x 140 at f467). Then tick T86.

### Typed and measured (carry-over, s393 - do NOT re-litigate)

src/shots/s14.js `fx.groove.abs` = 22 hard single-frame windows (464-485; 464 now f1 464.01;
465/466/467 new rows), each `{ xf: 0, w: 1.6, op: 1.0, lilac: true, p: [...] }` from
out/t86-fit4.mjs (log out/t86-fit6.log) against the reference line measured by out/t86-line.py +
the task's picture points + the check's track probes at weight 4. Costs 0-107 (worst +-7 px at
477 x400). 486/487 get no window (the reference's line is gone; f487's gate probe an accepted
miss). The hard-window env in effects.js has the +-1e-6 epsilon (N/30*30 lands on N+4e-14 for
some N).

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, the door steps and the ring bank are all
white-on-white and the foot reads as wall meeting snow; the original's foot there is a terrain
drift whose shape comes from soft shading gradients our flat ground does not reproduce.
Raising the skirt above the ring-bank crest was tried and REVERTED. The untried knob is TONAL.
The small white bumps at the wall EDGES at f454/f455 are the side chain's receding far end; do
not "fix" them by shrinking the side chains.

## Still open

- **T86** (this session's [~]): the strips, ONE full check, the flag removal, the generator
  overrides, the Done-when sheets (order above).
- **T89** (outside task, commit c0e459e): the hills, the far edge of the snow and the feet of
  the trees, scenes 3 to 15. NOT started. The S14 groove finding and T89's "far edge of the
  snow" are the same family of terrain features our flat ground lacks.
- **T87**: the 2027 gate as cloth round two posts (flat board + 8 studs today), S15 cloud and
  far crimson domes, lens .007 - full recipe in tasks.md (commit b27a1fc). Long task.
- **T88**: the nine-colour-per-frame sky (tasks.md). NOT started.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.
- **T22**: final review - README.md, credits, `render --samples 48 --side` from the last commit,
  every acceptance check of project.md, all shots and models looked at once more, then
  goal_complete. Needs every task [x].

## Carry-forward gotchas (still apply)

- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4 s (= frame N+0.003):
  any hard [N,N] window at a shot's first frame must be widened (464 uses f1 464.01) or it
  silently misses. Proven with an onBeforeRender hook - and seek() IS async: await it inside eval
  or the hook reads 0.**
- **s394: a dip detector whose search window is FILLED by a wide band reads d~0 while the pixels
  are there - judge absence by RGB, not by the dip depth alone. A curve tail that RECEDES from
  the camera rasterises its far quads edge-on as a tall wedge at the picture edge; keep tail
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
  Extend INITS when a window lands in a bad basin. My first t86-proj.mjs had a Catmull-Rom sign
  typo (- p3 instead of + p3) that produced nonsense projections - the renderer/fit3/fit4 share
  the correct `+ p3[0]) * u3`.**
- **s391/s390: trackLinear returns 1 OUTSIDE its key range - every scale track must span the whole
  shot. The check `track` gate measures a Lab-L dip at 22 fixed probes, misses <= 8; baseline 6,
  s393/s394 expect 4. The `pose` gate reads keys.json `pose` DIRECTLY and passes with 3 misses
  (S05 126/134, S15 513), cap 6 - do not chase them. The `extra` line counts a rendered box
  >=1% of the screen where keys.json has no box; the house sliver at S14 f464 spends 1 of 2.**
- **s390: scripts/make-t49-data.mjs / make-t15m-data.mjs REGENERATE src/pose.js / src/riderdata.js
  from keys.json - they wipe hand-typed rows; carry the T86 rows as overrides in them (NOT DONE).**
- **s389: thingH values measured (gift .7363, snowman 1.2335, bauble .8817, stocking .7852, bell
  .8432, wreath 1.0693, beanie .8377, house .7987); the sink block preserves the visible height,
  so scale = H/thingH is exact.**
- **s388: judge a foot/skirt look with MEASURED heights, not eyes at 3x; out/t72/crop2.py (4x
  side-by-side) and stacked sheets are the judging tools. Attribute a blob with a temporary CODE
  gate + raycast before resizing anything. out/t84-sits.js prints the sits ratio AND the mesh
  owning the lowest vertex at 450/454/455/459 in one eval.**
- **s387: a task whose work is DONE and committed but whose box is `[ ]` is still "the first [ ]
  task" - verify its Done-when on CURRENT code and tick it; do not invent new work for it.**
- **s386: before bisecting a shader gate with markers, MEASURE its input in JS first.
  out/t47-sim/sim.mjs runs the real scene.js OBC + the ring wrapper against the real r187 chunks
  with a canvas stub - use it to verify any OBC string patch without Chrome. A flat skirt decal
  gated on at a grazing camera reads as a white wing; gate bands must be checked at EVERY frame.**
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
- **s380: the gold env mirror patches r187 by replacing the exact fragment string in
  meshphysical; a raw texture2D() on an SRGB-tagged CanvasTexture is hardware-decoded.**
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
  tail-recession guard conditional on 465/466/467). out/t86-fit4.log = the s393 rows (reproduced
  exactly by out/t86-fit4-noguard.log), out/t86-fit5.log = the accidental GLOBAL guard,
  out/t86-fit6.log = the conditional-guard rows now typed. out/t86-fit3.mjs = the old seven-window
  fitter.
- **out/t86-sbs.py** - stacked strip: `python3 out/t86-sbs.py <frame> <yc>` -> out/t86-sbsNNN.png
  (original top / remake bottom, crop yc+-70). RE-RENDER THE STILLS FIRST (s377).
- **out/t86-proj.mjs** - projects a window's ribbon locus through the real camera per frame.
  out/t86-groove.mjs - the s391 back-projection proof.
- **out/t86-464-fixedband.jpg/.png, out/t86-465667fixed.png, out/t86-467right4x.png,
  out/t86-467red.png, out/t86-refstack464.png** - the s394/s393 bisect and verification sheets.
- **out/t84-sits.js**, **out/t84-ray.js**, **out/t84-ray454.js**, **out/t72/crop2.py** (4x
  side-by-side), **out/t79/cmp79.py**, **out/t79/lab.py**, **out/t78/cropsnow.py**,
  **out/t47-sim/sim.mjs + loader.mjs** - as in earlier handoffs.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be
  ONE word; window.__dbg = { decorCache, bgCache, scene, camera, THREE, film } after main.js
  ~2487; window.__fx = the effects handle, group.children = spray/.../gmesh/abs0/abs1/glint).
  seek() is ASYNC - await it inside eval before reading post-draw state. Walk `F.objects.house`
  parents for the scene; `await import("three")` for classes.
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min timeout
  300, write out/check-*.log. Reference crops: reference/frames/NNN.jpg (THREE digits).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.
- The `extra` gate's box measure is film.mjs MEASURE (~line 133): boxes CLIPPED to the frame,
  null if <=1 px; `part` = clipped area / (720*1280) * 100, miss if >= 1 and keys.json has no
  box/covered/far for it.

## Residuals accepted, not tasks

- s394: f464/f465/f466/f467 lines read a shade WIDER/softler than the reference's thin streak
  (the settled w 1.6 + wide lilac core of s392); f467's curve now starts at screen x ~171
  (behind rider+house) instead of running under them.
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