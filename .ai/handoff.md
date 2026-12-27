# Handoff

## Current state (session 393 end)

**T86 is [~] PARTIAL and src/ CHANGED this session: the seven hard windows became TWENTY-TWO
single-frame hard windows (464-485) with per-frame LM-fitted rows; effects.js got a +-1e-6
epsilon on the hard-window env and TWO TEMP query flags (nogroove, redgroove) that must be
removed before the final commit. All S14 dips probes pass and the line looks right on the strips
at 469-485, BUT at f464 the ribbon rasterizes ZERO pixels and f467 loses its right end - that is
the one OPEN fault and the first thing to attack. NO full `check` has been run since the
per-frame change (baseline at s391/s392 was 69/69, out/check-t86-s391-base.log). Generator
overrides and the Done-when sheets are untouched.**

### What is typed and measured (s393)

1. **src/shots/s14.js** - `fx.groove.abs` is now 22 hard single-frame windows, one per frame
   464-485, each `{ f0: N, f1: N, xf: 0, w: 1.6, op: 1.0, lilac: true, p: [...] }`. The rows come
   from out/t86-fit4.mjs (LM fit through the real runtime camera; log out/t86-fit4.log). Targets
   per frame: the reference line MEASURED by out/t86-line.py (narrow-dip detector, clean x's only)
   + the task's picture points + the check's track probes at weight 4. Costs 0-107 (worst +-7 px
   at 477 x400; F482 +-5 at x700). Measured reference line per frame (x400/x550/x700 Lab-L dip
   rows): 464-466 650/649/649 (FLAT across three frames while the camera walks), 467 641/639/638,
   468 609/608/608, 469 584/585/586, 470-471 558/559/562, 472 528/531/534, 473 466/473/479,
   474 428/436/443, 475 395/403/410, 476 395/403/-, 477 360/368/378, 478 -/307/313, 479 -/291/294,
   480 -/288/287, 481 -/288/287, 482 -/291/278, 483 (x60/150/250) 359/359/357, 484 406/404/400,
   485 (x60 none, x150) 394. The line steps at (nearly) every frame and is flat across
   464-466/470-471 against a walking camera - the s391 proof per pair - hence one window per frame.
   486/487 get no window (the reference's line is gone; f487's gate probe stays an accepted miss).
2. **src/effects.js** - (a) the hard-window env is now
   `(tf >= sg.f0 - 1e-6 && tf <= sg.f1 + 1e-6 ? 1 : 0)`: N/30*30 lands on N+4e-14 for N in
   {481,483,485,...} and a bare [N,N] window silently missed those frames (measured: lines gone
   at 481/483/485, dips b=0.0 at the 483 probes). (b) TEMP bisect flags, REMOVE BEFORE FINAL
   COMMIT: `const NOGROOVE = ... location.search.includes("nogroove")` (skips the abs loop AND
   the carve) and, in the abs loop, `redgroove=1` sets map=null + red color + needsUpdate.
3. **Measured after the change**: `python3 out/t86-dips.py still 471 477 483 487 459 463` ->
   471 (6.4/9.2, 7.7/10.2), 477 (14.6/8.5, 11.9/8.7, 13.4/8.2), 483 (12.2/8.7, 12.3/9.8) all
   pass; misses exactly the expected 4 (f300, f459, f463, f487). `out/t86-where.py` shows the
   line at its target depth on 469, 471, 473, 476, 477, 480, 481, 482, 483, 484 and weak-but-
   there at 485; 464 and 467 are the open ones.

### The OPEN fault (first thing to attack)

At f464 the ribbon geometry is correct (in-page projection of the drawn mesh: cross-sections
k0..k6 at screen x 158..710, y 639..669; the raycast through (400,650)/(550,655)/(700,650) hits
the ribbon FIRST at y 0.015; uv u along the length, texture alpha 0.9 at v 0.5; opacity 1;
frustumCulled false) but the still shows NO pixels from it: the `nogroove=1` diff is ZERO pixels
and the `redgroove=1` still has only 274 red px (house red + board), while f477 with the same
flags draws 23933 px (the band at y 320-385). f467 loses only its right end (x700 d0.4; x400/550
fine). Same mesh, same material, same texture - so the difference is the window/curve or what
covers it at the low camera (464: cam y 1.04, ribbon 12.7-13.5 m away, grazing) vs f477 (cam y
2.3, 18-25 m). Untried bisects, in order:
1. temp query flag `flatgroove=1` -> `mesh.material.depthTest = false` in the abs loop; still
   f464: if the band appears, something in front depth-writes there (then hunt the occluder:
   candidates are the house's T84 skirt/skirt mounds and ring bank at (-4.6,-14) - the ribbon's
   visible span at 464 runs right through that zone - or a flat decal overlay).
2. if not depth: a per-window y lift (ribbonVerts hardcodes y = 0.015; add `sg.y ?? 0.015`)
   tried at 0.05 for the 464-467 windows only - if it appears, it is a ground/overlay depth fight.
3. if neither: hide candidates one by one with temporary code gates (s388: attribute a blob
   with a temporary CODE gate + raycast; s379: never an in-page toggle) - the house group and
   the shade are the suspects; compare two other shots after any shared change.
Do NOT re-litigate the per-frame window design or the rows: the fit is measured and the probes
pass; only the 464/467 rasterisation is open. If the mechanism turns out to be an occluder that
cannot be moved, the fallback is to accept the 464-467 look (they are NOT gate probes) and say
so in residuals - but try the three bisects first.

### Then, in order (unchanged from s392)

1. In-between strips 465, 468, 470, 472, 473, 475, 478, 480, 482, 485 (`python3 out/t86-sbs.py
   <frame> <yc>`, RE-RENDER THE STILLS FIRST - s377; note 0464.jpg/0477.jpg on disk are RED
   bisect renders): check for hooks or stray bands; W3's p[0] x -12 and the far tails (F465/466
   z -36, F482 p[3] z -37 then p[4] z -20) should stay off-screen - verify by eye.
2. ONE full `check` (timeout 300, out/check-t86-s393.log): expect 69/69 with the track line at
   4 misses. Fix anything else it breaks (the per-frame windows cut 22 times mid-shot: watch the
   `stay` gate and the extra-line counts).
3. Remove the temp nogroove/redgroove flags from effects.js, re-render, dips replica once more.
4. **Generator overrides** (HAZARD, still open): scripts/make-t49-data.mjs and
   scripts/make-t15m-data.mjs rewrite src/pose.js / src/riderdata.js from keys.json and would
   WIPE the T86 rows on a re-run. Add the T86 rows as an explicit override table applied AFTER
   the keys.json generation, run each, `git diff` must be IDENTICAL to the typed files.
5. **The Done-when sheets** (tasks.md T86): f120, f123, f126, f129, f134, f186, f189, f200,
   f211, f240, f250, f252, f264, f268, f272, f464, f467, f469, f477, f484, f492, f494, f496,
   f498, f503, f509, f514, f519 beside the original (compare/still; f494/f495/f496 one by one);
   he and the things stand where the original has them; no frame-to-frame jumps; the task's
   picture boxes (snowman f120/f123/f126, stocking f186/f189/f192/f200/f211 + S09 f240/f246/
   f250/f252, bell f264/f267/f270/f272, house right edge x 148 at f464 / x 140 at f467).
   Then tick T86.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, the door steps and the ring bank are all
white-on-white and the foot reads as wall meeting snow; the original's foot there is a terrain
drift whose shape comes from soft shading gradients our flat ground does not reproduce.
Raising the skirt above the ring-bank crest was tried and REVERTED. The untried knob is TONAL.
The small white bumps at the wall EDGES at f454/f455 are the side chain's receding far end; do
not "fix" them by shrinking the side chains.

## Still open

- **T86** (this session's [~]): the f464/f467 rasterisation (above), the in-between strips, ONE
  full check, the generator overrides, the Done-when sheets.
- **T89** (outside task, commit c0e459e): the hills, the far edge of the snow and the feet of
  the trees, scenes 3 to 15. NOT started. The S14 groove finding and T89's "far edge of the
  snow" are the same family of terrain features our flat ground lacks.
- **T87**: the 2027 gate as cloth round two posts (flat board + 8 studs today), S15 cloud and
  far crimson domes, lens .007 - full recipe in tasks.md (commit b27a1fc). Long task.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained.
- **T22**: final review - README.md, credits, `render --samples 48 --side` from the last commit,
  every acceptance check of project.md, all shots and models looked at once more, then
  goal_complete. Needs every task [x].

## Carry-forward gotchas (still apply)

- **s393: N/30*30 lands on N or N+4e-14 depending on N - any hard [N,N] window needs the +-1e-6
  epsilon (in effects.js now); without it a third of the frames silently lose their groove.**
- **s393: the reference S14 line is a per-frame 2D element (s391) AND steps at nearly every frame
  with flat spans against a walking camera - one static curve per multi-frame window cannot hold
  it; the settled shape is one hard single-frame window per frame, rows from out/t86-fit4.mjs
  against out/t86-line.py measurements. film.jitter dt = 0, so [N,N] covers every sub-sample.**
- **s393: a row-profile or dip detector that does not bracket the line picks up the rider's edges
  and the shade band (the "f468 x250 y579", "f469 x150" artifacts): always use clean x's and
  judge a strip by eye too.**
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
  s393 expects 4. The `pose` gate reads keys.json `pose` DIRECTLY and passes with 3 misses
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
  `alike` cap is 2 misses and wreath 10.3 + beanie 7.4 spend them - run check before believing
  a look win. The touch gate's boardShade must not be lab-red itself or it moves the measured edge.**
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
- **out/t86-fit4.mjs + out/t86-fit4.log** - the per-frame LM fitter (22 windows, targets as
  typed in s14.js) and its last run's rows/costs. out/t86-fit3.mjs = the old seven-window fitter.
- **out/t86-sbs.py** - stacked strip: `python3 out/t86-sbs.py <frame> <yc>` -> out/t86-sbsNNN.png
  (original top / remake bottom, crop yc+-70). RE-RENDER THE STILLS FIRST (s377).
- **out/t86-proj.mjs** - projects a window's ribbon locus through the real camera per frame (the
  sign-typo caution above). out/t86-groove.mjs - the s391 back-projection proof.
- **out/t86-464-groove.jpg / -nogroove.jpg / -477-*.jpg** - the s393 bisect pair (zero / 18k
  changed px). out/t86-refstack464.png - the reference line at 464-471 stacked.
- **out/t84-sits.js**, **out/t84-ray.js**, **out/t84-ray454.js**, **out/t72/crop2.py** (4x
  side-by-side), **out/t79/cmp79.py**, **out/t79/lab.py**, **out/t78/cropsnow.py**,
  **out/t47-sim/sim.mjs + loader.mjs** - as in earlier handoffs.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be
  ONE word; window.__dbg is an error array until main.js ~2487 replaces it); window.__fx is the
  effects handle (group.children: the two abs pool Meshes + the carve gmesh); walk
  `F.objects.house` parents for the scene; `await import("three")` for classes.
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min timeout
  300, write out/check-*.log. Reference crops: reference/frames/NNN.jpg (THREE digits).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.
- The `extra` gate's box measure is film.mjs MEASURE (~line 133): boxes CLIPPED to the frame,
  null if <=1 px; `part` = clipped area / (720*1280) * 100, miss if >= 1 and keys.json has no
  box/covered/far for it.

## Residuals accepted, not tasks

- s393: f464/f467 rasterisation OPEN (above), not accepted; fit residuals up to 7 px at
  non-probe targets (477 x400 -7, 482 x700 +-5, 475 +-2); the 485 line is weak by design (the
  reference's own dip there is s6.5 and absent at x60).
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