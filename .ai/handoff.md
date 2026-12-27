# Handoff

## Current state (session 381 end)

**T79 is [x] TICKED with no new work** (Done-when verified in s379, nothing touched clouds/
furrows since; s381 baseline 69/69 exit 0, out/check-t21-base.log). **T21 is [~] PARTIAL -
the review of S12 to S17 is DONE and written below, but NO src change was made** (context
ran out before the first fix): the remaining work is fix A + fix B below, then the rubric
scores and the tick. The guard allows ONE newly-ticked [x] per session and s381 gave it to
T79, so T21 could not be ticked even had it finished - the session that finishes A + B
takes T21's tick. Open after T21: **T47, T83, T22.**

What s381 did (committed 2c9f3f5):
1. Baseline `check` 69/69 exit 0 (out/check-t21-base.log) before any change.
2. Ticked T79 [x] (zero work, per the s380 handoff note).
3. Reviewed S12-S17: `compare` sheets for all six (shots/compare/S12-*.jpg ... S17-*.jpg),
   full-res stills f426 f444 f455 f459 f463 f464 f471 f479 f504 f507 f528 f531 (16 samples),
   side-by-side crops in out/t21-*.png, and an eval projection of the mittens at f455.
4. Verified every external flag of T21 (list in .ai/tasks.md T21 note): FIVE are RESOLVED in
   the current build (do not re-chase): S15 head-behind-banner 504-510 (at full res f504/f507
   the head and ears ARE in front of the cloth in both), S15 hop board y-59 at 504/507
   (boards aligned, spray masks 513), S13/S14 arms-horizontal (A SHEET-SCALE MISREAD: the
   mittens project to (82,599)/(233,626) at f455 vs keys (75,594)/(232,624) - the hands gate
   passes; at 0.625 sheet scale a straight arm reads horizontal), S12 "hard straight edges"
   426-454 (the shade is soft at full res, out/t21-479-top.png style crops), S16 f528 cloth
   (edge-to-edge matte-gold cloth now, y265-520 vs the original's 275-550).
5. THREE flags REPRODUCE and are the remaining work (fixes A and B below; C optional):
   (A) S16 f531: the 2027 cloth is ~80 px LOW (compare S16 frame 531: "6.3% off (x-11
   y+80)", the only 6%+ miss in the shot; size x0.98 is in band) and that one offset is the
   whole f531 colour 12.1 (worst cell 58.3 at x40 y600 = snow where the original has cloth);
   the remake also shows both posts WITH gold balls where the original shows plain post
   slivers, and the map things read ~15-20% smaller and higher (place gate passes - leave).
   (B) S12 f426-454: the recent track behind the rider is a ~3 px thin straight line where
   the original has a soft ~10 px crumbly furrow (out/t21 crops of reference/frames/426.jpg
   vs shots/still/0426.jpg); the older S-curve from the wreath matches.
   (C) S14 f476-481: a tree band sits at the top of frame (y0-130 at f479, out/t21-479-top.png)
   where the original is pure snow; at f477 and f483 both show the band, so the original's
   camera dips between them.

## The two fixes (exact pointers)

**A. S16 f531 banner, ~80 px up.** src/shots/s16.js: the camera pos/look tracks have keys at
526/528/530/532/534/537 (lines ~129-136) and the banner2027 scaleRoot track is line ~112,
digitScale ~118, clothEm ~117; T15h1 solved 534-550 and T58 put the house/stocking mapOff in -
do not touch those. 526-534 is the ungated leg but 531 IS a key frame: move the 530/532 keys
(a few cm of z or y on the camera, or the banner's own z-slide) until `compare S16` prints the
531 banner2027 box within ~20 px and f531 colour drops from 12.1 toward ~6; 526 and 534 must
not move (526 cloth edge-to-edge is right, 534 is the solved leg). Then a full check.

**B. S12 track furrow, widen the dark core.** src/hillview.js: TRACK_COLS = 12 columns
(-0.13..0.15 m), TRACK_FAC per kind holds the dark core at columns 4-6 (factors 0.47-0.68)
with the edges at 1.0 (invisible). Widen the core to ~columns 3-8 (keep the edge columns at
1.0 and the crumb strengths) so the furrow reads ~8-10 px at f426-454; TRACK_ROW 0.015 and
the 66 TRACK_SPOTS stay (the centre line is measured). Verify on a full-res still of f426
beside reference/frames/426.jpg (the furrow must stay SOFT - the original's edge is crumbly,
not a hard line) and a full check (smooth/touch/snow/track gates ride the band).

**C. (optional) S14 band 476-481.** A camera pitch dip between the 477 and 483 keys would
take the band out of the top; the horizon gate (477/483), the place gate and `there` (the
rider between keys) all ride it - if a probe shows the dip moves the rider more than a few px
at 479-481, ACCEPT the band as a residual instead and say so in the handoff.

## Then: the Done-when (T21)

Score the eight rubric lines for S12-S17 >= 4 with one sentence of reason each into the
handoff (the T19 pattern: "Rubric review S12-S17"), after A + B (and C if attempted). What
the review found, per shot, for the scores - all six read strong: colour 3.3-7.8 per key
(except f531 12.1 = fix A), place <= 1% per shot, every gate passing at baseline:
- S12: pose/boxes good; residuals = thin furrow (fix B), merged tree shade vs the original's
  distinct diagonal bands (accepted), house cream + white lattice roof vs the original's
  brown (accepted, T82 left the house alone), the 2026 banner sliver top-right matches.
- S13: reads well; mittens verified at the keys; house front pale (accepted); roof lattice
  (accepted).
- S14: reads well; band 476-481 (fix C); bauble's text side faces the camera at 483 where
  the original shows plain red (accepted); tree row denser than the original's at 464-471.
- S15: reads well; f525 colour 7.8 top a-7 = the banner digits zone (accepted residual);
  hop and fly-past good.
- S16: f526-554 read well after fix A; f528 residuals = things ~15% small/high (accepted,
  ungated leg), groove one wide blue band vs the original's two ruts (accepted).
- S17: trail light, the eight names in order, trees both sides, both banners - all present
  and placed; residuals = left tree column a shade sparser at 560, names a shade brighter.

## Still open

T21 ([~], fixes A + B + rubric scores), T47 (grey slab ring at the house foot in S12),
T83 (mauve rectangle f455-463), T22 (final review).

## Carry-forward gotchas (still apply)

- **s381: a pose/occlusion flag read on a compare sheet (0.625 scale) can be false - verify
  on a full-res still or an eval projection (the S13/S14 "arms horizontal" flag died that
  way: mittens within 7 px of keys).**
- **s381: the loop guard allows ONE newly-ticked [x] per session; s381 gave it to T79 so T21
  stays [~]. The session that finishes T21 takes its tick.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string
  `vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;` in meshphysical;
  varyings go in at `#include <common>` and `#include <fog_vertex>`; a raw texture2D() on an
  SRGB-tagged CanvasTexture is hardware-decoded (WebGL2), so linear values come out.**
- **s380: bell boxes are measured with the eval projection snippet (traverse visible meshes,
  project every 7th vertex, px = (ndc*.5+.5)*720/1280); `compare` only prints a % - keep the
  snippet in out/ notes when re-fitting.**
- **s380: the task's typed bell numbers (width 1.06, leaf feet .800/lean .86) break the 12 px
  box budget; the measured box wins, deviations are commented in bell.js and in decisions.md.**
- **s379: the remake's clouds read sparser/patchier than the original's dense plumes at f150
  f246 f291 f294 f332 (as at f285/f328) - the spray gate's budget owns it; do not raise cloud
  gains without re-running check. The spray gate counts 20 px cells below horizon+45 where the
  remake is > 4 L brighter than the original (outside the thing boxes); S15 authored powder
  owns frames 512/514 (2 of the 3 allowed over-budget frames).**
- **s379: attribute a suspicious blob with a temporary CODE edit + `still` (e.g. group.visible =
  false), never an in-page toggle; revert and re-render the still afterwards.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187 (a
  console.error otherwise - zero errors is a hard rule); with the fragment's alpha 1 the
  premultiplied factor pair (DST_COLOR, ONE_MINUS_SRC_ALPHA) gives exactly dst * src.**
- **s378: a strip's 73 samples sit ~4 px apart on the long windows; any per-sample noise of a
  period under ~8 px aliases into a sawtooth on a shader edge - low-pass it (1-2-1 pass) or
  stretch it.**
- **s378: eval's canvas drawImage reads a STALE buffer within one task; to bisect "what draws
  this pixel", use a temporary CODE edit plus `still`, or stash/unstash - never in-page toggles.**
- **s378: the f458 rectangle (45-85, 762-777) is pre-existing geometry (T83); do not blame the
  furrows for it and do not "fix" it inside furrows.js.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py -
  stale stills made healthy clouds look absent for a whole sub-session.**
- **s376: clouds.js scratch regions are BASE = [0, 3000, 6000] per class in ONE set of
  Float32Arrays; never index the scratch by a per-class counter again.**
- **s376: the cloud point sizes are PIXELS and the colours go into the linear scene buffer as-is
  (hex via THREE.Color = sRGB->linear, then x1.3 for the hex lights); compose() applies exposure
  + ACES + sRGB afterwards. No lighting, no fog on the cloud material.**
- **s376: a puff's ray ALWAYS stops at its snow hit (y .015) when the ray runs down into the
  snow - do not re-add a `tg < dist` condition.**
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js onBeforeCompile strings)
  lives inside JS strings - a backtick anywhere in a shader comment terminates the template and
  the page dies with a SyntaxError before any render.**
- **s375: the board-shade line fade in src/scene.js uLineOn uses the TRUE distance `best` to the
  nearest of the 16 points (not the perpendicular bestD); do not revert - that is the string fault.**
- **s374: scripts/solve-snow.mjs is FAST (~61 s) - run it in the foreground as the LAST step of
  any snow-skin/oval change.**
- **s373: T78 ovals are written at the END of applyShot and ONLY for shots in T78_OVALS.**
- **s372: roundedBox(w,h,d,r,bev) = ExtrudeGeometry whose bevel grows the shape plane: solid is
  (w+2bev, h+2bev, d).**
- **s372: the S15 keys cloth dots sample our wide silver strap torus - per-shot S15 keys-dot
  medians are meaningless; use blue-filter region medians.**
- **s366: objects.beanie (and every thing group) carries a HIDDEN map-model subtree with
  MeshBasicMaterial meshes at absurd coordinates - any traverse probe must filter .visible along
  the parent chain and skip Sprites.**
- **withLabel(group, mesh) RE-PARENTS the mesh into group - pass the group that must keep it.**
- **s360: the map-things child reset re-shows every direct child of every object from its init
  visibility; any new near/far variant pair must set userData.nearFar on both.**
- **s359: TURNED's normals include the rib gradient; a rib function must be defined at th - eps
  and per-rib indices wrap modulo n twice, or NaN normals -> black bloom tiles.**
- **s358: the snowman's world scale is internal (PART 1.08); BASE_SCALE is EMPTY. thingH uses
  Box3.setFromObject which IGNORES .visible. Sink drop = (k-1)*thingH*s.**
- **s356: probes of F.objects[name] MUST filter .visible (walk the parent chain) AND skip Sprites.**
- **s355: SINK_SHARE.bauble .075, snowman .085, bell .03, stocking .045, wreath .09; the sink
  block at the end of applyShot enlarges by 1/(1-share) about the base and lowers by
  (k-1)*thingH*s.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is placed.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius. paint() applies bg() itself.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps the full albedo; materials that already have emissive
  are SKIPPED entirely. A mapped material's fill colour is frozen at init from the first map.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame
  is a miss (cap 2).**
- **withLabel halo is sized from the mesh boundingBox; the labels gate projects userData.label
  mesh's vertices and measures bright pixels INSIDE that projected box against the keys label box.**
- **Bisect trick that works (s362): Object.defineProperty(obj, "visible", {get:()=>false,
  set:()=>{}}) survives applyShot's per-frame visibility resets; re-seek inside the same eval.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; place/size boxes clamp v.y at 0 for
  the eight close things (NOT the wreath). calibrate px/m before converting a px box error to
  model units.**
- **s363: `compare` and `still` take f-PREFIXED frames; `still` writes shots/still/NNNN.jpg. The
  compare sheet file is moments-<zoom>-1.jpg and OVERWRITTEN by the next compare.**
- **s364: ExtrudeGeometry bevelSize grows the slab OUTWARD. The wreath's `sits` lower bound is
  -0.5%. keys `lit` for the wreath is [323,339] - the name glows at 327 ON PURPOSE.**
- **s365: a canvas picture's canvas axes map to a BoxGeometry face as u->local x, v->local z.
  `alike` cap is 2 misses and wreath 10.3 + beanie 7.4 spend them - run check before believing
  a look win.**
- **s365: the touch gate's boardShade must not be lab-red itself or it moves the measured edge.**
- **s367: `Vector3.applyMatrix4` DIVIDES by w - go world -> matrixWorldInverse -> projectionMatrix
  for NDC. applyShot REWRITES contact.boardLine every seek - judge by stills, not canvas copies.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be
  cropped FULL RES (out/t79/cmp79.py, or NEAREST 6x) before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek - any code reading a rider
  mesh's material must tolerate a non-array. The board mesh is a Material ARRAY [paint, wall].**
- **s375: `node tools/film.mjs eval "<js>"` wraps words[0] in `(async () => (EXPR))()` - words[0]
  must be ONE expression; write statements as `(() => { ...; return x; })()`. THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider;
  window.__contact; window.__clouds; window.__furrows.**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t79/cmp79.py** - 3x NEAREST crop-compare: `python3 out/t79/cmp79.py <frame> <x> <y> <w> <h>`
  writes out/t79/c79-<frame>.png (original left / remake right). ONE file per frame. RE-RENDER
  THE STILL FIRST.
- **out/t79/lab.py** - Lab L/A/B of boxes in reference vs still. **out/t79/white.py** - spray-gate
  replica. **out/t78/cropsnow.py** - snow crops. **out/t77/band.py, gate.py, gate16.py, prof16.py** -
  board shade. **out/t74/measure.py** - cloth gate replay. **out/t21-*.png** - s381 side-by-sides
  (479-top, 504, 507, 528, 531, arm-455/463/464/471).
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be
  ONE word - `(() => { ... })()`); remember the stale-buffer trap for pixel reads (s378).
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM --boxes`;
  `object <name>`; `check` authoritative ~2 min, timeout 400, write out/check-*.log.
  Reference crops: reference/frames/NNN.jpg (THREE digits).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- s381: S12 merged tree-shade region vs the original's distinct diagonal bands; house cream
  walls + white lattice roof in S12/S13 (T82 left the house alone); S14 bauble text side at 483;
  S14 tree row denser than the original's at 464-471; S15 f525 digits-zone colour 7.8;
  S16 f528 things ~15% small/high and one wide groove vs two ruts; S17 left tree column sparser
  at 560 and names a shade brighter; S16 f531 map things ~15% small/high (gate passes).
- s380: bell gold one step lighter/more saturated yellow than the original's deeper copper-gold,
  with soft (not crisp) reflection bands; bow loops a shade angular; tails narrower than the
  original's; name text proportionally larger; f291's name unlit where the original's is lit
  (pre-existing lit window); no embossed little-bell row (task removed it); the red streak on the
  right is the intended env-patch reflection.
- s380: stocking cuff whiter/stucco-coarser than the original's soft pink fleece, hard grey right
  side; f189 framing residual (pre-existing, gates PASS).
- s380: wreath band end tabs blockier than the original's notched flags, band a shade higher/wider;
  f327 lit halo stronger (pre-existing T14b); needles feathery-darker (pre-existing).
- s380: far bell one step lighter, knob lacks the dark copper core, rim copper a touch orange.
- s379: clouds sparser/patchier than the original at f150 f246 f291 f294 f332 (spray gate budget);
  the f110 dark smudge is a cloud shade puff; f338 furrow band tighter, f357 top smoother.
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