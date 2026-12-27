# Handoff

## Current state (session 392 end)

**T86 is [~] PARTIAL. src/ CHANGED this session (s14.js seven-window far track, effects.js
trackTexLilac + per-window map swap); the dips replica says all seven S14 track probes PASS,
but NO full `check` has been run since the change, and the generator overrides + Done-when
sheets are untouched. Baseline at session start was 69/69 (out/check-t86-s391-base.log).**

### What is typed and measured (s392)

1. **src/shots/s14.js** - `fx.groove.abs` is now SEVEN hard (xf 0) windows, w 1.6, op 1.0,
   `lilac: true`, rows from out/t86-fit3.mjs (LM fit through the real runtime camera to the
   task's picture points + the gate probes, probes weigh 4x; fit residuals <= 16 px):
   W1 [464,467] p [[-4.41,-14.67],[-1.69,-16.41],[0.31,-16.93],[4.62,-35.3]];
   W2 [468,469] p [[-4.27,-11.47],[-3.78,-19.32],[1.35,-20.1],[1.83,-23.59]];
   W3 [470,471] p [[-12.0,-11.99],[-3.98,-23.46],[1.43,-22.65],[2.0,-22.22]];
   W4 [472,472] p [[-7.37,-18.19],[-3.11,-23.88],[2.29,-23.73],[3.59,-21.87]];
   W5 [473,477] p [[-3.03,-28.15],[-1.32,-25.99],[2.2,-24.49],[4.86,-23.34],[6.74,-21.28]];
   W6 [478,482] p [[-1.46,-23.89],[-0.97,-31.83],[3.86,-29.64],[6.37,-26.39],[8.8,-38.24]];
   W7 [483,485] p [[-3.23,-27.37],[0.0,-26.4],[4.13,-29.09],[4.38,-30.92]].
   Cuts sit at every pair where the original's own line steps (467/468 -29, 469/470 -28,
   471/472 -28, 472/473 -64, 477/478 -67, 482/483 +66 px/frame); in 468-472 the original's walk
   OPPOSES the static curve's camera drift so no single window fits there (decisions s392).
2. **src/effects.js** - `trackTexLilac()` (smooth greyish-lilac: alpha 0 at v 0.06, 0.9 at
   v 0.32, held to 0.68, 0 at 0.94, colour (143,136,164); NO crumbs, NO bright lip, NO tail
   fade - the f477 x600 probe sits at u ~0.9 on W5); `const lmap = trackTexLilac();` next to
   tmap; in the abs loop `mesh.material.map = sg.lilac ? lmap : tmap;` (each pool mesh owns its
   material, no recompile). grooveTex/warmTrailTex untouched.
3. **Measured**: out/t86-dips.py (calibrated python replica of film.mjs window.dips + the track
   rule; reference side matches the baseline log's a values) on fresh `still --samples 4`:
   f471 (560,560) b8.8/a6.4, (680,564) 6.8/7.7; f477 (120,342) 9.3/14.6, (300,350) 8.3/11.9,
   (600,366) 6.9/13.4; f483 (60,360) 6.1/12.2, (200,355) 7.9/12.3 - ALL within [0.4a, 2.5a].
   Expected track misses film-wide: 4 (f300, f459, f463, f487) vs baseline 6.

### Next steps, in order

1. **The W1/W2 look is OPEN**: the f464 and f469 strips (out/t86-sbs464.png, -sbs469.png) show
   the W1/W2 lines faint or tilted versus the original's clear soft band (the fitter hit the
   target x's; the mid-span look is unverified). Levers: per-window op/w (op is a per-window
   field), mid-x targets in out/t86-fit3.mjs (add x 150/550 per frame), or re-place p by hand.
   Then re-render the stills and re-run the dips replica.
2. **In-between strips**: 465, 468, 470, 472, 473, 475, 478, 480, 482, 485 - check for hooks or
   stray bands: W3's p[0] is at x -12 (left hook, believed off-screen), W6's z wobbles
   (-23.9..-38.2), W7's p[3] is a tail hook at (4.38,-30.92) that should land at the line's own
   right end (~x415 at f484). Recipe: out/t86-sbs.py <frame> <yc>.
3. **ONE full `check`** (timeout 300, out/check-t86-s392.log): expect 69/69 with the track line
   at 4 misses. Fix anything else it breaks.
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

At the GRAZING frames f454/f455 (elevation sine 0.29-0.32) the house skirt, the door steps and the
ring bank are all white-on-white and the foot reads as wall meeting snow; the original's foot there
is a terrain drift whose shape comes from soft shading gradients our flat ground does not
reproduce. Raising the skirt above the ring-bank crest was tried and REVERTED. The untried knob
is TONAL (a slightly darker/bluer skirt albedo, or a grazing-angle shade term) - a look call, not
a gate fix. The small white bumps at the wall EDGES at f454/f455 are the side chain's receding
far end (the lean lifts the back of the house ~4.5 cm); do not "fix" them by shrinking the side
chains.

## T47 follow-ups (optional polish, NOT tasks yet)

- The f435/f454 skirt is thinner/softer-edged than the reference's at 7x; the next lever if
  anyone asks: pile peak 0.24 -> 0.30 or a softer outer fade, one still per change. Do not widen
  w further.
- The wedge shape residual (house ct spot's clipped lens at the f444 door step; level matches
  the reference 143 vs 140) is the one visible foot residual left next to T84's corner lumps.

## Still open

- **T86** (this session's [~]): the W1/W2 look, the in-between strips, ONE full check, the
  generator overrides, the Done-when sheets (order above).
- **T89** (outside task, commit c0e459e, tasks.md ~line 4193): the hills, the far edge of the
  snow and the feet of the trees, scenes 3 to 15. NOT started. NOTE s391/s392: the S14 groove
  finding (the original's far line is a per-frame 2D element) and T89's "far edge of the snow"
  are the same family of terrain features our flat ground lacks.
- **T87**: the 2027 gate as cloth round two posts (flat board + 8 studs today), S15 cloud and
  far crimson domes, lens .007 - full recipe in tasks.md (commit b27a1fc). Long task.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING;
  find the caster and remove it without moving sits/touch/alike.
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained; the ring's field now fades with T47W, the ground's does not.
- **T22**: final review - README.md, credits, `render --samples 48 --side` from the last commit,
  every acceptance check of project.md, all shots and models looked at once more, then
  goal_complete. Needs every task [x].

## Carry-forward gotchas (still apply)

- **s392: the s391 three-window rows FAIL the gate when measured (f471 +60 px, f483 -26 px, lines
  4-6x too weak) - their EXPECT line was never measured. Do not re-litigate the single-curve fit
  (s391 stands: the line is a per-frame 2D element); the settled shape is seven hard xf-0 windows
  cut at the original's own line steps. Do not "fix" the f487 probe (49 m back-projection).**
- **s392: out/t86-dips.py replicates the dips gate in python (reference side calibrated against
  the baseline log). Use `python3 out/t86-dips.py still <frames>` after `still --samples 4`
  BEFORE any full check; and `ref` for the reference a values.**
- **s392: a row-profile search window that does not bracket the line picks up noise (the "f469
  rem 575" artifact); always bracket, and judge a strip by eye too.**
- **s392: the lilac core must be WIDE (v 0.32-0.68 of the ribbon) with w 1.6 and op 1.0: the
  ~6 px lens disc turns a narrow core into a ~2 L smear. NO tail fade on trackTexLilac (the
  f477 x600 probe is at u ~0.9 on W5).**
- **s392: out/t86-fit3.mjs fits the window p rows through the real camera (LM, numeric Jacobian,
  probes w4, guards: monotone-x, z > -12, W6 straightness 0.7); its screenY model matches the
  runtime render. Extend its INITS when a window lands in a bad basin.**
- **s391: the check `track` gate (film.mjs ~621, TRACK ~321) measures a Lab-L dip at 22 fixed
  probes, misses <= 8; baseline 6 misses (f300, f459, f463, f477 x2 too-dark, f487 absent);
  s392 expects 4.**
- **s390: the `extra` line counts a rendered box >=1% of the screen at a measured frame where
  keys.json has NO box for that thing. keys.json omits clipped frame-edge slivers: the house at
  S14 f464 (original shows a ~1.2% sliver, no box) and the stocking before f186. The task's house
  row is typed as given and spends 1 of the 2 extra misses - do not "fix" it by hiding the house.**
- **s390: the check `pose` gate reads reference/keys.json `pose` DIRECTLY (film.mjs ~501); the
  T86 pose rows differ from keys.json and the gate PASSES anyway with 3 misses (cap 6):
  S05 126, S05 134, S15 513 (the 513 miss is pre-existing). Do not chase those three.**
- **s390: trackLinear returns 1 OUTSIDE its key range - every scale track must span the whole
  shot (0 or value keys at both ends) or the thing pops in at scale 1.**
- **s390: scripts/make-t49-data.mjs / make-t15m-data.mjs REGENERATE src/pose.js / src/riderdata.js
  from keys.json - they wipe hand-typed rows; carry the T86 rows as overrides in them (NOT DONE).**
- **s389: thingH values measured (gift .7363, snowman 1.2335, bauble .8817, stocking .7852, bell
  .8432, wreath 1.0693, beanie .8377, house .7987); the sink block preserves the visible height
  (s*thingH), so scale = H/thingH is exact for "stands that high above the snow".**
- **s389: keys.json `hands` is what the hands gate measures (S15 504/507 right hand = None,
  S05 126/134 right = None, S14 464 left = None); the task's extra hand pixels there are ungated.**
- **s388: judge a foot/skirt look with MEASURED heights, not eyes at 3x; out/t72/crop2.py (4x
  side-by-side) and stacked sheets are the judging tools; a 3x compare sheet hides a 4 px band.**
- **s388: attribute a blob with a temporary CODE gate + raycast before resizing anything.**
- **s388: out/t84-sits.js prints the sits ratio AND the mesh owning the lowest vertex at
  450/454/455/459 in one eval - use it before and after any foot-geometry change.**
- **s388: at grazing elevation white skirt + steps + ring bank + ground all blend into one white.**
- **s387: a task whose work is DONE and committed but whose box is `[ ]` is still "the first [ ]
  task" - verify its Done-when on CURRENT code and tick it; do not invent new work for it.**
- **s386: before bisecting a shader gate with markers, MEASURE its input in JS first.**
- **s386: out/t47-sim/sim.mjs runs the real scene.js OBC + the ring wrapper against the real r187
  chunks with a canvas stub and a "three" loader hook - use it to verify any OBC string patch
  without Chrome.**
- **s386: a flat skirt decal gated on at a grazing camera reads as a white wing; gate bands must
  be checked at EVERY frame of the shot.**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the `#include
  <color_fragment>` NAME with the body expanded; two materials with identical parameters share
  one program (customProgramCacheKey differentiates).**
- **s385: to prove a fragment patch reaches the draw, mix to vec3(3,0,0) and scan the still for
  pure red; Canvas drawImage readback in eval returns [0,0,0] - use stills, not eval pixels.**
- **s384: `--query noring=1` hides EVERY lips group; the clean way to attribute ring pixels.**
- **s384: the ring's uv is the thing's LOCAL frame (pos/800) - a real latent quirk, PROVEN not
  the cause of the S12 grey; maps stay on.**
- **s383: patching src with python/sed replacements once left a dangling tail -> SyntaxError
  before any render; after every debug edit, read the patched region back.**
- **s382: compare's banner2027 box is NOT the whole visible-mesh projection; trust compare/check
  for the gate, use the probe only for RELATIVE deltas.**
- **s381: a pose/occlusion flag read on a compare sheet (0.625 scale) can be false - verify on a
  full-res still or an eval projection.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string in
  meshphysical; a raw texture2D() on an SRGB-tagged CanvasTexture is hardware-decoded.**
- **s380: bell boxes are measured with the eval projection snippet; `compare` only prints a %.**
- **s379: the remake's clouds read sparser than the original's - the spray gate's budget owns it;
  do not raise cloud gains without re-running check.**
- **s379: attribute a suspicious blob with a temporary CODE edit + `still`, never an in-page
  toggle.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s378: a strip's 73 samples sit ~4 px apart on the long windows; low-pass per-sample noise of
  period under ~8 px.**
- **s378: the f458 rectangle (45-85, 762-777) is pre-existing geometry (T83); do not blame the
  furrows for it.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py.**
- **s376: clouds.js scratch regions are BASE = [0, 3000, 6000] per class in ONE set of
  Float32Arrays; cloud point sizes are PIXELS; colours go into the linear scene buffer as-is.**
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js) lives inside JS strings -
  a backtick anywhere in a shader comment terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST (~61 s) - run it as the LAST step of any snow-skin/oval
  change.**
- **s373: T78 ovals are written at the END of applyShot and ONLY for shots in T78_OVALS.**
- **s372: roundedBox(w,h,d,r,bev) = ExtrudeGeometry whose bevel grows the shape plane: solid is
  (w+2bev, h+2bev, d).**
- **s372: the S15 keys cloth dots sample our wide silver strap torus - per-shot S15 keys-dot
  medians are meaningless; use blue-filter region medians.**
- **s366: objects.<thing> carries a HIDDEN map-model subtree with MeshBasicMaterial meshes at
  absurd coordinates - any traverse probe must filter .visible along the parent chain and skip
  Sprites.**
- **withLabel(group, mesh) RE-PARENTS the mesh into group - pass the group that must keep it.**
- **s360: the map-things child reset re-shows every direct child of every object from its init
  visibility; any new near/far variant pair must set userData.nearFar on both.**
- **s359: TURNED's normals include the rib gradient; a rib function must be defined at th - eps
  and per-rib indices wrap modulo n twice, or NaN normals -> black bloom tiles.**
- **s358: the snowman's world scale is internal (PART 1.08); BASE_SCALE is EMPTY. thingH uses
  Box3.setFromObject which IGNORES .visible. Sink drop = (k-1)*thingH*s.**
- **s356: probes of F.objects[name] MUST filter .visible (walk the parent chain) AND skip Sprites.**
- **s355: SINK_SHARE.bauble .075, snowman .085, bell .03, stocking .045, wreath .09, gift .035,
  house .03, beanie .03; the sink block at the end of applyShot enlarges by 1/(1-share) about the
  base and lowers by (k-1)*thingH*s - the visible height above the snow stays thingH*s.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is
  placed.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius. paint() applies bg() itself.**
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
  a look win.**
- **s365: the touch gate's boardShade must not be lab-red itself or it moves the measured edge.**
- **s367: `Vector3.applyMatrix4` DIVIDES by w - go world -> matrixWorldInverse -> projectionMatrix
  for NDC. applyShot REWRITES contact.boardLine every seek - judge by stills, not canvas copies.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be
  cropped FULL RES before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek - any code reading a rider
  mesh's material must tolerate a non-array. The board mesh is a Material ARRAY [paint, wall].**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t86-dips.py** - the dips-gate replica: `ref` prints all 22 reference a values;
  `still 471 477 483` prints a/b + pass/miss for fresh stills. CALIBRATED against the log.
- **out/t86-fit3.mjs** - the seven-window LM fitter through the real camera (INITS per window,
  shape guards, W6 straightness); prints cost + per-target err. Extend INITS for bad basins.
- **out/t86-sbs.py** - stacked strip: `python3 out/t86-sbs.py <frame> <yc>` -> out/t86-sbsNNN.png
  (original top / remake bottom, crop yc+-70). RE-RENDER THE STILLS FIRST (s377).
- **out/t86-groove.mjs** - back-projects task/probe picture points through the S14 camera onto
  y=0 and prints the scatter (the s391 proof); **out/t86-fit.mjs / fit2.mjs / ctrl.json /
  xs.json** - the abandoned static-curve fitters, record only.
- **out/t84-sits.js**, **out/t84-ray.js**, **out/t84-ray454.js**, **out/t72/crop2.py** (4x
  side-by-side), **out/t79/cmp79.py**, **out/t79/lab.py**, **out/t78/cropsnow.py**,
  **out/t47-sim/sim.mjs + loader.mjs** - as in earlier handoffs.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be
  ONE word); window.__dbg is an error array until main.js ~2487 replaces it; walk
  `F.objects.house` parents for the scene; `await import("three")` for classes.
- `still fN --samples N` (check uses 4), `compare Sxx`, `object <name>`, `check` ~2 min timeout
  300, write out/check-*.log. Reference crops: reference/frames/NNN.jpg (THREE digits).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.
- The `extra` gate's box measure is film.mjs MEASURE (~line 133): boxes CLIPPED to the frame,
  null if <=1 px; `part` = clipped area / (720*1280) * 100, miss if >= 1 and keys.json has no
  box/covered/far for it.

## Residuals accepted, not tasks

- s392: the W1/W2 line look at 464-469 (faint/tilted on the strips) is OPEN, not accepted - see
  next steps; the cuts at 467/468 etc. show the line step in one frame (the original steps too);
  f487's gate probe stays a miss (our curve cannot reach 49 m); fit residuals up to 16 px at
  non-probe targets (473 x400/x700 +18/+15, W2 +-14, W6 +16).
- s391/s390: left-edge task points (f469 x20, f473 x20, f475 x20, f478/480/482 x0) and f482's
  right point stay ~15-40 px off by design; the S14 house sliver at f464 spends 1 of the 2
  `extra` misses; the S07 stocking is hidden 170-183 and ramps in over 184->186; the pose gate's
  3 misses (S05 126/134, S15 513) are the task's rows vs keys.json - accepted, cap 6.
- s388: T84 - the grazing f454/f455 foot blends white-on-white; the f444 skirt band reads a shade
  brighter/lobed-er than the original's soft band at 4x; the door-step grey wedge is the ct spot;
  the side-chain end bumps at the wall edges are the lean's lifted back.
- s387: T72 - map trees' bodies read as regular rows of discrete lobes; rim fringe green a shade
  more saturated; a tree can carry one brighter gold-ish glint. Do not re-open T71/T69.
- s386: the f444 door-step wedge is the ct spot's clipped lens; the f435/f454 skirt a shade
  thinner/harder-edged; the f454 gate is OFF so its skirt is the raised bank's band.
- s382: S16 f531 right post + gold ball peek at the frame edge; S14 tree band at the top 476-481;
  S12/S13 house cream walls + white lattice roof (T82); S12 merged tree-shade region; map things
  ~15% small/high on the S16 climb leg.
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
  is T83.
- s377: f285/f328 clouds weaker; the two hard white dots at f66 are snow.js flakes.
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