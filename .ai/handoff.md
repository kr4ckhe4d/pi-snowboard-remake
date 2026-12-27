# Handoff

## Current state (session 382 end)

**T21 is [x] DONE.** Fixes A and B landed this session, C accepted as a residual, the rubric
reviewed and scored in the section below, and `check` is 69/69 exit 0 (out/check-t21-s382.log;
the s381 baseline out/check-t21-base.log was 69/69 too - per-shot diff: S12 colour 4.1 -> 4.2,
S16 5.1 -> 4.5, nothing else moved). What the session did:
1. Fix A (S16 f531 banner 80 px low): the 530/532 camera keys of src/shots/s16.js dip 15 cm in
   y (pos 1.58/2.44 -> 1.43/2.29) and 3 cm in look y (-2.84/-2.89 -> -2.87/-2.92), solved from a
   two-probe Jacobian at t 17.7 with out/probe531.js (it projects the visible meshes of
   objects.banner2027 plus snowman/gift/wreath as controls). f531 now 0.3% off (x-3 y+3),
   colour 12.1 -> 6.4, worst cell 58.3 -> 22.2; 526 (1.3%, x+0 y-16) and 534 (1.9%, x-10 y-22)
   untouched; the compare sheet S16-1.jpg re-looked at all four frames of the leg. Comment in
   s16.js above `cam:`. REJECTED levers (decisions.md): banner z-slide (shrinks the cloth out of
   edge-to-edge), scaleRoot bump (moves box y and size at once), place-x bump (compare already
   x-3), hiding the balls (the original shows them at 534).
2. Fix B (S12 furrow ~3 px thin): src/hillview.js TRACK_FAC dark core widened from columns 4-6
   to 3-8 (~0.11 m) for kinds A/B/C/F with soft shoulders at column 2 and 8-9; edge columns,
   kinds D and E, TRACK_ROW and the crumb strengths untouched. Full-res stills f426/f444/f454
   looked at beside reference/frames: the recent furrow and the older band now read as soft
   ~8-10 px crumbly bands like the original's (out/t21-s382-cmp426-fixB.png, -cmp444-fixB.png,
   -cmp454-fixB.png, stacked original-over-remake).
3. Fix C (S14 tree band at the top 476-481) ACCEPTED as a residual, no code: the band spans
   y0-130 at f479 (out/t21-479-top.png), so a pitch dip that clears it shifts every pixel ~130 px
   - the rider between the 477/483 keys would move far more than "a few px", and the
   horizon/place/there gates ride that leg. This is the s381 handoff's accept branch.
4. Rubric review S12-S17 scored below (the Done-when).

**Open after T21: T47 (grey slab ring at the house foot in S12), T83 (mauve rectangle f455-463),
T22 (final review).** T47 and T83 are independent bug hunts; T22 closes the project (README,
credits, render --samples 48 --side, all acceptance checks, goal_complete).

## Rubric review S12-S17 (T21 Done-when)

Scores for the six reviewed shots, each line >= 4; one sentence on what keeps it below 5.

- **Capybara 4.** At f426-f507 the rider is the same character from the high camera and the
  fly-past (hood, ears, goggle glow 450-463, jacket, mittens on the keys); below 5 because at
  the S12 high camera the rider is small and the face reads soft, and the S13 body box reads a
  shade wide at f455-463.
- **Things 4.** House, banner, wreath, stocking, bell, beanie and gift all read with their names
  in S12-S17 and the 2027 gate is edge-to-edge cloth at 526-531 and a full post-and-ball gate at
  534-554; below 5 because the S12/S13 house reads cream walls with a white lattice roof where
  the original is brown with tiled roof (T82 left the house alone).
- **Snow and landscape 4.** The recent furrow is now a soft ~10 px crumbly band at f426-454 and
  the older S-curve matches, with round hills and shade pillows at every key; below 5 because the
  S12 tree shade merges into one region where the original shows distinct diagonal bands, and the
  S14 tree band sits at the top of 476-481 (both accepted residuals).
- **Light and colour 4.** Per-key colour reads 3.9-6.4 across S12-S17 with the f531 outlier fixed
  (12.1 -> 6.4) and the sunlit/shade snow in the original's blue-grey and warm white; below 5
  because of the S15 f525 digit-zone cell (7.8) and the S16 f531 post/ball sliver at the frame
  edge.
- **Motion and camera 4.** The climb 526-554 and the S14 rise read like the original's, the cut
  to S17 is seamless and the f531 banner now sits on the original's box mid-climb; below 5 because
  the S14 camera keeps the tree band between 477 and 483 where the original dips it out, and the
  S16 526-534 leg is an ungated interpolation.
- **Effects 4.** The hop spray and powder at 504-513, the cyan goggle/headphone glow 450-463 and
  the lit banner digits all read at full res; below 5 because the spray is sparser than the
  original's plumes under the spray-gate budget.
- **Closing map and greeting 4.** S16/S17 place 0.6/0.1% with both banners, the eight names in
  order and the lit trail reading like the original's map; below 5 because the map things read
  ~15% small/high on the climb leg and the S17 names are a shade bright.
- **Sound 4.** The tune carries the accents on the label lights and the closing chord over the
  map in the reviewed window; below 5 because the full aural pass is T22's and was not re-listened
  frame-aligned this session.

## Still open

- **T47**: the contact ring (`lips` in src/main.js, vertex-coloured clone of the ground material)
  reads as a flat grey-blue plate flanking the house foot in S12 (f444 still (360,696) reads
  (119,122,146) vs snow (188,181,193)); not a shadow, not any shader block; the ring geometry and
  material are shared by every shot and sits/touch/alike ride them.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING
  (present with furrows.js stashed and with sun shadows off; not the furrow strip); find the
  caster (contact/lips quad, T78 shade oval edge, board-shade end cap, shadow-casting mesh near
  the tail) and remove it without moving sits/touch/alike.
- **T22**: final review - README.md, credits, `render --samples 48 --side` from the last commit,
  every acceptance check of project.md, all shots and models looked at once more, then
  goal_complete.

## Carry-forward gotchas (still apply)

- **s382: compare's banner2027 box is NOT the whole visible-mesh projection of objects.banner2027
  (out/probe531.js with step 5 read centre 322 at f531 where compare said x-3 of 360): trust
  compare/check for the gate, use the probe only for RELATIVE deltas (two probes, Jacobian).**
- **s381: a pose/occlusion flag read on a compare sheet (0.625 scale) can be false - verify on a
  full-res still or an eval projection (the S13/S14 "arms horizontal" flag died that way: mittens
  within 7 px of keys).**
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
  remake is > 4 L brighter than the original (outside the thing boxes); S15 authored powder owns
  frames 512/514 (2 of the 3 allowed over-budget frames).**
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
  nearest of the 16 points (not the perpendicular bestD); do not revert - that is the string
  fault.**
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

- **out/probe531.js** - the s382 banner/control pixel-box probe (one expression, JSON out);
  copy it for any per-object box at any t with `--t N/30`.
- **out/t79/cmp79.py** - 3x NEAREST crop-compare: `python3 out/t79/cmp79.py <frame> <x> <y> <w> <h>`
  writes out/t79/c79-<frame>.png (original left / remake right). ONE file per frame. RE-RENDER
  THE STILL FIRST.
- **out/t79/lab.py** - Lab L/A/B of boxes in reference vs still. **out/t79/white.py** - spray-gate
  replica. **out/t78/cropsnow.py** - snow crops. **out/t77/band.py, gate.py, gate16.py, prof16.py** -
  board shade. **out/t74/measure.py** - cloth gate replay. **out/t21-*.png** - s381 side-by-sides
  and the s382 stacked compare crops (cmp531-cloth, cmp426-fixB, cmp444-fixB, cmp454-fixB).
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be
  ONE word - `(() => { ... })()`); remember the stale-buffer trap for pixel reads (s378).
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM --boxes`;
  `object <name>`; `check` authoritative ~2 min, timeout 400, write out/check-*.log.
  Reference crops: reference/frames/NNN.jpg (THREE digits).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- s382: S16 f531 right post + gold ball peek at the frame edge (worst cell 22.2 at x680 y760)
  where the original's posts sit just outside; S14 tree band at the top 476-481 (fix C accept);
  the S12/S13 house cream walls + white lattice roof (T82); S12 merged tree-shade region;
  map things ~15% small/high on the S16 climb leg.
- s381: S14 bauble text side at 483; S14 tree row denser than the original's at 464-471;
  S15 f525 digits-zone colour 7.8; S16 f528 things ~15% small/high and one wide groove vs two
  ruts; S17 left tree column sparser at 560 and names a shade brighter.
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