# Handoff

## Current state (session 391 end)

**T86 is [~] PARTIAL. src/ is UNTOUCHED this session - the pose/hands/things typing of s390 stands
(check 69/69 exit 0 re-verified at session start: out/check-t86-s391-base.log). This session was
ANALYSIS + DESIGN ONLY for T86 item 4 (the S14 far track): the back-projection, the scatter proof
and the final window design, all in .ai/decisions.md (s391 entry) and below. Nothing is typed yet.**

### The settled design for the S14 far track (TYPE THIS NEXT)

The task wants ONE thin, soft, greyish-lilac line at about half the present strength through 11
frames x 3 picture points. s391 PROVED no static world curve in our flat y=0 world collects those
points under our (verified-correct) camera - see decisions s391. The old three xf-2 windows have
the right geometry at the gate frames but the wrong LOOK (dark blue, hard, dips 30/38 vs original
12/13 at f477), NO line at f464 (xf 2 fades in from 0 at the cut) and TWO simultaneous dark lines
in the cross-fades. Design: THREE HARD (xf 0) contiguous windows, one line per frame, cuts where
the original's own line moves 65-90 px/frame.

1. **src/shots/s14.js** - REPLACE the three windows in `fx.groove.abs` with exactly:
   ```js
   abs: [
     { f0: 464, f1: 472, xf: 0, w: 0.45, op: 0.65, lilac: true,
       p: [[-4.3, -15.2], [-1.6, -16.2], [0.6, -20.9], [1.6, -22.7]] },
     { f0: 473, f1: 477, xf: 0, w: 0.45, op: 0.65, lilac: true,
       p: [[-3.4, -28.6], [-0.5, -26.2], [2.3, -24.6], [5.0, -23.4]] },
     { f0: 478, f1: 485, xf: 0, w: 0.45, op: 0.65, lilac: true,
       p: [[-1.6, -31.0], [-0.6, -29.5], [0.329, -26.786], [2.557, -27.4], [3.403, -28.71]] },
   ],
   ```
   (C's p[2..4] are old C's unchanged so the f483 gate probes stay on the line; C's p[0..1] moved
   out to the f480/482 back-projections. A's near end now lands y~650 at f464-467 where old A
   rendered y~596. Keep the comment block honest: one line per frame, cuts at the original's
   65-90 px/frame motion.)
2. **src/effects.js** - (a) add `trackTexLilac()` next to `trackTex()` (~line 130): same 512x128
   canvas structure but SMOOTH and greyish-lilac: vertical gradient with alpha 0 at v 0.15, 0.9 at
   v 0.45, hold to v 0.55, 0 at v 0.85, colour ~(143,136,164) sRGB in the core (blend maths:
   out = snow + A*(tex-snow), A = texAlpha*op; target line (169,160,181) on snow (190,180,195) at
   A~0.6 gives tex ~(143,136,164)); NO crumbs, NO bright lip; tail fade destination-in starting at
   u 0.75. (b) next to `const tmap = trackTex();` add `const lmap = trackTexLilac();`. (c) in the
   abs loop (~line 723, `const mesh = absPool[used++];`) add
   `mesh.material.map = sg.lilac ? lmap : tmap;` - each pool mesh owns its material, so a per-window
   map swap needs no recompile (both textures present). Do NOT touch grooveTex/warmTrailTex.
3. **Verify the track gate WITHOUT a full check first** - a python `dips` replica: for each probe
   take the 40x92 box at (x-20,y-46) from still and reference, per-row mean Lab L over 8 px columns,
   best = max over i in [23,68] of min(mean L rows i-21..i-7, i+8..i+22) - mean L rows i-2..i+3
   (film.mjs ~line 199). Probes (TRACK, film.mjs ~line 321): f471 (560,560),(680,564); f477
   (120,342),(300,350),(600,366); f483 (60,360),(200,355); f487 (180,502). Gate: b in [0.4a,2.5a]
   else miss, misses <= 8 film-wide. BASELINE misses (6): f300 (200,598), f459 (660,430), f463
   (640,450), f477 (300,350) 30v12, f477 (600,366) 38v13, f487 (180,502) 0v14. EXPECT after the
   change: f477 x2 become passes (dips ~9-12 vs 12/13), f487 stays a miss (our curve cannot reach
   the 49 m back-projection), total 4. If f471/483 probes fall below 0.4a, raise op (0.65 -> 0.8)
   before touching p.
4. **Then look**: `still f464 f467 f469 f471 f477 f483 f484 --samples 8` and the stacked strips
   (recipe in out/t86-sbs*.png generation below); tune w (0.45 start; the original's core is 2-4 px)
   and op until the line reads like the original's on the strips; then ONE full `check`.

### The rest of T86, in order

**B. Generator overrides (HAZARD - still open).** scripts/make-t49-data.mjs (rewrites src/pose.js
from keys.json) and scripts/make-t15m-data.mjs (rewrites src/riderdata.js) would WIPE the T86 rows
on a re-run. Add the T86 rows as an explicit override table in both scripts (applied AFTER the
keys.json generation), run each, and `git diff` - the output must be IDENTICAL to the typed files
(idempotent). If a script also patches other files, revert unintended changes.

**C. The Done-when (tasks.md T86).** Sheets at f120, f123, f126, f129, f134, f186, f189, f200,
f211, f240, f250, f252, f264, f268, f272, f464, f467, f469, f477, f484, f492, f494, f496, f498,
f503, f509, f514, f519 beside the original (compare/still; f494/f495/f496 one by one); he and the
things stand where the original has them; no frame-to-frame jumps; full `check` passes everything
the baseline passed (69/69). The task's picture boxes (snowman f120/f123/f126, stocking f186/f189/
f192/f200/f211 + S09 f240/f246/f250/f252, bell f264/f267/f270/f272, house right edge x 148 at f464
/ x 140 at f467) are the look targets - check them on the sheets. Then tick T86.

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

- **T86** (this session's [~]): the S14 far track typing + dips/look verification (recipe above),
  the generator overrides, the Done-when sheets. The pose/hands/things typing is DONE (s390) and
  the check is 69/69.
- **T89** (outside task, commit c0e459e, tasks.md line ~4193): the hills, the far edge of the
  snow and the feet of the trees, scenes 3 to 15. NOT started, no analysis done. NOTE s391: the
  S14 groove scatter finding (the original's far line is a per-frame 2D element, and T89's "far
  edge of the snow" is the same family of terrain features our flat ground lacks) may inform T89.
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

- **s391: the S14 far line is NOT reproducible as one static world curve under our (verified)
  camera - the three points of one frame run ACROSS the picture (6 m of x at constant z) and that
  z walks -15 -> -33 over the shot; free or z-monotone Catmull-Rom fits fold (LM ctrl zigzag).
  The settled fix is three HARD xf-0 windows (one line per frame), cuts at 472/473 and 477/478
  where the original's own line jumps 65-90 px/frame. Do not re-litigate the single-curve fit;
  do not "fix" the f487 probe (49 m back-projection) either.**
- **s391: the check `track` gate (film.mjs ~621, TRACK ~321) measures a Lab-L dip at 22 fixed
  probes, misses <= 8; baseline 6 misses (f300, f459, f463, f477 x2 too-dark, f487 absent).
  A python dips replica on stills predicts it without a full check.**
- **s390: the `extra` line counts a rendered box >=1% of the screen at a measured frame where
  keys.json has NO box for that thing (MEASURE clips boxes to the frame). keys.json omits clipped
  frame-edge slivers: the house at S14 f464 (original shows a ~1.2% sliver, no box) and the
  stocking before f186. The task's house row is typed as given and spends 1 of the 2 extra misses
  - do not "fix" it by hiding the house; hide things only where keys.json truly shows nothing and
  the task gives no row (as done for the S07 stocking before 186).**
- **s390: the check `pose` gate reads reference/keys.json `pose` DIRECTLY (film.mjs ~501); the
  T86 pose rows differ from keys.json and the gate PASSES anyway with 3 misses (cap 6): S05 126,
  S05 134, S15 513 (the 513 miss is pre-existing). Do not chase those three.**
- **s390: trackLinear returns 1 OUTSIDE its key range (`if (t < keys[0][0] || t > keys[n-1][0])
  return 1`) - every scale track must span the whole shot (0 or value keys at both ends) or the
  thing pops in at scale 1.**
- **s390: scripts/make-t49-data.mjs / make-t15m-data.mjs REGENERATE src/pose.js / src/riderdata.js
  from keys.json - they wipe hand-typed rows; carry the T86 rows as overrides in them (NOT DONE).**
- **s389: thingH values measured (gift .7363, snowman 1.2335, bauble .8817, stocking .7852, bell
  .8432, wreath 1.0693, beanie .8377, house .7987); the sink block preserves the visible height
  (s*thingH), so scale = H/thingH is exact for "stands that high above the snow".**
- **s389: keys.json `hands` is what the hands gate measures (S15 504/507 right hand = None, S05
  126/134 right = None, S14 464 left = None); the task's extra hand pixels there are ungated -
  the behind mark is safe to type (typed and check passes).**
- **s388: judge a foot/skirt look with MEASURED heights, not eyes at 3x; out/t72/crop2.py (4x
  side-by-side) and stacked sheets are the judging tools; a 3x compare sheet hides a 4 px band.**
- **s388: attribute a blob with a temporary CODE gate + raycast before resizing anything.**
- **s388: out/t84-sits.js prints the sits ratio AND the mesh owning the lowest vertex at 450/454/
  455/459 in one eval - use it before and after any foot-geometry change.**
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

- **out/t86-groove.mjs** - back-projects the task's S14 groove points + the track probes through
  the S14 camera onto y=0 and prints the scatter (the s391 proof).
- **out/t86-fit.mjs / out/t86-fit2.mjs / out/t86-ctrl.json / out/t86-xs.json** - the (abandoned)
  static-curve screen-space LM fitters; keep for the record, do not rerun as truth.
- **out/t86-sbsNNN.png** - stacked strips (original top / remake bottom) around a frame's line:
  `python3` crop (0,yc-70,720,yc+70) of reference/frames/NNN.jpg and shots/still/NNNN.jpg, 146 px
  apart. RE-RENDER THE STILLS FIRST (s377).
- **out/t86-refNNN-line.png / out/t86-fullNNN.png** - original crops of the line / half-size full
  frames (464/471/472/477/482/484/487).
- **out/t84-sits.js** - eval: sits ratio + lowest-vertex owner at 450/454/455/459 in one run.
- **out/t84-ray.js / out/t84-ray454.js** - eval raycast tagging first visible hit at given pixels.
- **out/t72/crop2.py** - 4x side-by-side crop (original LEFT / remake RIGHT): `python3
  out/t72/crop2.py <frame> <x0> <y0> <x1> <y1> <tag>` -> out/t72/v-<frame>-<tag>.png. Keep crops
  <= ~160x75 px so the read tool shows them at full size.
- **out/t47-sim/sim.mjs + loader.mjs** - offline OBC string verification (no Chrome).
- **out/t79/cmp79.py** - 3x NEAREST crop-compare (original left / remake right); RE-RENDER THE
  STILL FIRST. **out/t79/lab.py** - Lab L/A/B of boxes. **out/t78/cropsnow.py** - snow crops.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be
  ONE word - `(() => { ... })()`; async IIFE works); remember the stale-buffer trap for pixel
  reads (s378). window.__dbg is an error array UNTIL main.js line ~2487 replaces it with an
  object (then .length is undefined - use check's errors line instead); walk `F.objects.house`
  parents for the scene and `await import("three")` for the classes.
- `still fN --samples N [--query "a=1&b=2"]` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` /
  `compare fN fM --boxes`; `object <name>`; `check` authoritative ~2 min, timeout 300, write
  out/check-*.log. Reference crops: reference/frames/NNN.jpg (THREE digits).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.
- The `extra` gate's box measure is film.mjs MEASURE (~line 133): vertices subsampled, v.y clamped
  at 0 for the eight close things, box CLIPPED to the frame, null if <=1 px wide/high; `part` =
  clipped area / (720*1280) * 100, miss if >= 1 and keys.json has no box/covered/far for it.

## Residuals accepted, not tasks

- s391: the S14 groove design's accepted offsets: left-edge task points (f469 x20, f473 x20, f475
  x20, f478/480/482 x0) and f482's right point stay ~15-40 px off; f487's gate probe stays a miss;
  the cut at 472/473 and 477/478 shows the line move in one step (the original does too).
- s390: T86 half-typed: the S14 house sliver at f464 spends 1 of the 2 `extra` misses (keys.json
  omits the clipped sliver; the task's row is the measured truth - see decisions). The S07
  stocking is hidden 170-183 and ramps in over 184->186 at the frame edge (keys.json's first
  stocking box is 186, clipped). The pose gate's 3 misses (S05 126/134, S15 513) are the task's
  rows vs keys.json - accepted, cap 6.
- s388: T84 - the grazing f454/f455 foot blends white-on-white (see T84 residual above); the f444
  skirt band reads a shade brighter/lobed-er than the original's soft band at 4x; the door-step
  grey wedge is the ct spot (s386); the side-chain end bumps at the wall edges are the lean's
  lifted back (see T84 residual).
- s387: T72 re-verified at 4x: the map trees' bodies read as regular rows of discrete lobes with
  crease lines where the original's lumps fuse softer; the rim fringe green is a shade more
  saturated than the original's dark olive; a tree can carry one brighter gold-ish glint - all
  T69/T71/T72 lobe-lineage residuals. Do not re-open T71/T69 for them.
- s386: the f444 door-step wedge is the ct spot's clipped lens shape; the f435/f454 skirt is a
  shade thinner/harder-edged than the reference's soft band; the f454 gate is OFF so its skirt is
  the raised bank's band, not the decal profile.
- s382: S16 f531 right post + gold ball peek at the frame edge (worst cell 22.2 at x680 y760);
  S14 tree band at the top 476-481 (fix C accept); the S12/S13 house cream walls + white lattice
  roof (T82); S12 merged tree-shade region; map things ~15% small/high on the S16 climb leg.
- s381: S14 bauble text side at 483; S14 tree row denser than the original's at 464-471; S15 f525
  digits-zone colour 7.8; S16 f528 things ~15% small/high and one wide groove vs two ruts; S17
  left tree column sparser at 560 and names a shade brighter.
- s380: bell gold one step lighter/more saturated yellow than the original's deeper copper-gold,
  with soft reflection bands; bow loops a shade angular; tails narrower; name text proportionally
  larger; f291's name unlit where the original's is lit (pre-existing lit window); no embossed
  little-bell row; the red streak on the right is the intended env-patch reflection.
- s380: stocking cuff whiter/stucco-coarser than the original's soft pink fleece, hard grey right
  side; f189 framing residual (pre-existing, gates PASS).
- s380: wreath band end tabs blockier than the original's notched flags, band a shade higher/
  wider; f327 lit halo stronger (pre-existing T14b); needles feathery-darker (pre-existing).
- s380: far bell one step lighter, knob lacks the dark copper core, rim copper a touch orange.
- s379: clouds sparser/patchier than the original at f150 f246 f291 f294 f332 (spray gate
  budget); the f110 dark smudge is a cloud shade puff; f338 furrow band tighter, f357 top smoother.
- s378: furrow bands a touch bumpier/grainier at 3x on f172 f348 (DoF look call); the f458 hard
  mauve rectangle is T83.
- s377: f285/f328 clouds weaker (budget); the two hard white dots at f66 are snow.js flakes.
- Beanie alike 7.4 (ribs), bauble f163 cap a shade smaller/narrower, snowman box ~5% narrow,
  thingH contamination ~1 px, boot per-shot medians S06/S12 off AND S10/S15 blue-side 15-19 Lab
  low in G, S07 keys dots absent, S07 186 stocking sweep, S09 far banner ~65 px low, S10 354
  raised arm, S11 361/366 sky top, S15 band/plume, f540 post-tip, f354 rust hem, remake trees
  denser in S04, bell/wreath things clusters, S13 stocking-over-far-wreath visual overlap, bell
  head palmette ornament missing, bell band wings flat at 180 deg, wreath alike 10.1, wreath
  needle granularity and top bow loops slightly angular, far bell per s380 above, S16 f540
  y+13..+19 on house/bell/wreath (f540 is a doubled picture - compare f539/f541), house roof
  tiles a touch coarser than the original's feathery scallops.
- s374: at f330 f375 f378 the close snow mottle reads a touch more directional (accepted skin
  residual, inside the snow gate x1.32).
- s366: board deck prints sparser than the original's flower clusters at f374; s367: board side
  wall pinker; s368: f77 shade mid zone bluer/pinker; s370: contact band a step paler/pinker on
  some frames; s369: touch residuals inside budget (f444 f450 tcDark; 6 tcMat; 13 tcBad; wreath
  455 tcWide); s371: beanie cap ~54 px at f372 vs 45-49.