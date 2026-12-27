# Handoff

## Current state (session 388 end)

**T84 is [x] DONE.** The nine discrete snow lumps at the house foot are replaced by ONE
continuous soft skirt in `src/models/house.js`: a dense chain of overlapping flat spheres along
all four walls (front `chainX(D, -0.5, -0.16..0.14..0.5, 3+3)` stopping at the door posts, back
`n=7`, sides `chainZ n=7`, r 0.095, flat 0.65, scale (1.25|0.65, 0.65, 0.65|1.25), sink .02) plus
four corner mounds (r 0.085, flat 0.9, scale 1.05, sink .028). The mounds carry the `sits` share:
measured 6.8% at f450/454/455/459 with `out/t84-sits.js` (gate 3%, cap 20%; the s384 chain's
0.42 caps had left ~2.9%). Height was set by MEASURING the reference band (0.041 m at f444):
chain top +0.030, mounds +0.036. `check` 69/69 exit 0 twice (out/check-t84-s388-final.log,
-final2.log); compare S12 house 0.9% / size 0.94 as baseline, S13 unchanged. 4x and stacked
sheets looked at: out/t72/v-444-final.png, v-435-final.png, out/t84/sbs444.png, sbs454.png,
sbs455.png, h444-435.png. The s388 look iterations and the two attribution findings are in
decisions.md (wings = ring, not mounds; grazing blend accepted).

Only `src/models/house.js` changed this session. Everything else on disk is the s387 end state
(T47's ring gate, T47W smoothstep(0.32, 0.36, y), house ring width 0.15, pile peak 0.24).

## What the next session picks

Open tasks in tasks.md FILE ORDER (the picker rule): **T86** (rider pose S05/S14/S15 + things'
places S05/S07/S09/S14, frame by frame; added from outside the loop by Claude, commit 0347366),
**T87** (the 2027 gate as cloth round two posts + S15 cloud and far balls; commit b27a1fc),
**T83** (hard mauve rectangle S13 f455-463), **T85** (ground/track field-ndc question), **T22**
(final review) LAST. NOTE for the picker: T86/T87 appeared MID-SESSION (s388) from an outside
process - both commits touched .ai/tasks.md only, no src - and both say "before T22"; they have
no dependencies between them or on T83/T85, so the file order stands: T86 first. T22's Done-when
needs every task [x] and every acceptance check - never pick it while anything above it is open.
Both new tasks carry their own measured numbers and a Done-when inside tasks.md; read them in
full before starting (T87 is long: cloth profile, cords, rivets, flat digits, lit switch f507->
f508, posts/balls, gate placement table, S15 cloud ellipses, far crimson domes, lens .007).

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 (elevation sine 0.29-0.32) the house skirt, the door steps and
the ring bank are all white-on-white and the foot reads as wall meeting snow; the original's foot
there is a terrain drift whose shape comes from soft shading gradients our flat ground does not
reproduce. Raising the skirt above the ring-bank crest (flat 1.0/1.3, top +0.049) was tried and
REVERTED: f454 no better, f444 read as a row of snowballs. The untried knob is TONAL (a slightly
darker/bluer skirt albedo, or a grazing-angle shade term on the skirt mat) - it risks the f444
brightness that now matches the original, so it is a look call, not a gate fix. The small white
bumps at the wall EDGES at f454/f455 are the side chain's receding far end (the lean lifts the
back of the house ~4.5 cm) peeking past the silhouette - the original's drift wraps those corners
the same way; do not "fix" them by shrinking the side chains.

## T47 follow-ups (optional polish, NOT tasks yet)

- The f435/f454 skirt is thinner/softer-edged than the reference's at 7x; the next lever if
  anyone asks: pile peak 0.24 -> 0.30 or a softer outer fade (0.55, 0.98) -> (0.45, 0.90), one
  still per change. Do not widen w further (the f454 wing came from width + grazing angle).
- The wedge shape residual (house ct spot's clipped lens at the f444 door step; level matches the
  reference 143 vs 140) is the one visible foot residual left next to T84's corner lumps (now a
  continuous skirt).

## Still open

- **T86**: rider pose in S05/S14/S15 and things' places in S05/S07/S09/S14, frame by frame, with
  the outside-measured numbers in tasks.md (commit 0347366 reworded it: his right arm goes up
  behind his head at 503-507).
- **T87**: the 2027 gate as cloth round two posts (flat board + 8 studs today), S15 cloud and far
  crimson domes, lens .007 - full recipe in tasks.md (commit b27a1fc).
- **T85**: the ground/track field-ndc question (gcoord A/B) and the ring-vs-ground field-factor
  mismatch - unexplained; the ring's field now fades with T47W, the ground's does not.
- **T83**: the hard mauve rectangle on the snow at (45-85, 762-777) in S13 f455-463; PRE-EXISTING;
  find the caster and remove it without moving sits/touch/alike.
- **T22**: final review - README.md, credits, `render --samples 48 --side` from the last commit,
  every acceptance check of project.md, all shots and models looked at once more, then
  goal_complete.

## Carry-forward gotchas (still apply)

- **s388: judge a foot/skirt look with MEASURED heights, not eyes at 3x - six look passes flipped
  both ways until the reference band was measured in metres (0.041 at f444); out/t72/crop2.py (4x
  side-by-side) and stacked sheets (out/t84/sbsNNN.png, ref top / remake bottom) are the judging
  tools; a 3x compare sheet hides a 4 px band.**
- **s388: attribute a blob with a temporary CODE gate + raycast before resizing anything: the
  f444 side "wings" were the RING's bank/decal plus the side chain's receding end, not the corner
  mounds (out/t84-ray.js tags hits RING/HOUSE/OTHER); shrinking mounds for them would have been
  wrong.**
- **s388: out/t84-sits.js prints the sits ratio AND the mesh owning the lowest vertex at
  450/454/455/459 in one eval - use it before and after any foot-geometry change (the gate reads
  min world y over sampled visible vertices; sunk geometry counts, place/size clamp at y 0).**
- **s388: at grazing elevation (sine 0.29-0.32) white skirt + steps + ring bank + ground all
  blend into one white; the original's separation comes from soft shading gradients, so a height
  fix cannot win there - see the T84 residual.**
- **s387: a task whose work is DONE and committed but whose box is `[ ]` is still "the first [ ]
  task" - verify its Done-when on CURRENT code (fresh stills + check) and tick it; do not invent
  new work for it.**
- **s386: before bisecting a shader gate with markers, MEASURE its input in JS first - the s384/
  s385 "broken gate" hunt cost two sessions chasing a miscalculated expectation (elevation sine
  0.93 vs true 0.391; the camera's horizontal distance was forgotten). out/t47-rawy.js prints
  per-ring-vertex elevation sines for any frame list in one eval.**
- **s386: out/t47-sim/sim.mjs runs the real scene.js OBC + the ring wrapper sliced out of main.js
  against the real r187 chunks with a canvas stub and a "three" loader hook - use it to verify any
  OBC string patch without Chrome (register("./loader.mjs") for the bare specifier).**
- **s386: a flat skirt decal gated on at a grazing camera reads as a white wing; gate bands must
  be checked at EVERY frame of the shot, not only the frame that motivated them (f454 0.29-0.32
  vs f444 0.37-0.39).**
- **s385: r187's color_fragment chunk is `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
  diffuseColor *= vColor; #endif` and is resolved AFTER onBeforeCompile - patch the
  `#include <color_fragment>` NAME with the body expanded; a replace on the chunk BODY never
  matches (that is what made the s384 wrapper inert).**
- **s385: r187 calls onBeforeCompile(parameters) where parameters.fragmentShader/vertexShader are
  the unresolved shader strings; the program cache key is computed BEFORE that call and
  acquireProgram caches in a GLOBAL programsMap under it - two materials with identical parameters
  share one program and the first compile wins; customProgramCacheKey differentiates (ringMat
  now carries "t47ring").**
- **s385: to prove a fragment patch reaches the draw, mix to vec3(3,0,0) with factor 1.0 and scan
  the still for pure red (g<45, b<45, r>100); crimson/brown need the tight mask. Canvas drawImage
  readback in eval returns [0,0,0] - use stills, not eval pixels.**
- **s384: `--query noring=1` hides EVERY lips group (applyShot reads location.search) - the clean
  way to attribute ring pixels without code edits. (s388 used the same trick in reverse with a
  `nomound` search flag in house.js, since removed.)**
- **s384: the ring's uv is the thing's LOCAL frame (pos/800), so every ring samples one 7x7 corner
  texel of the 256 normal map (repeat 70): a real latent quirk, PROVEN not the cause of the S12
  grey (maps off changed nothing); maps stay on.**
- **s383: patching src with python/sed replacements once left a dangling tail
  (`}; plain material`) -> SyntaxError before any render ("The page has errors and never set
  window.__film.ready"); after every debug edit, read the patched region back.**
- **s382: compare's banner2027 box is NOT the whole visible-mesh projection of objects.banner2027;
  trust compare/check for the gate, use the probe only for RELATIVE deltas (two probes, Jacobian).**
- **s381: a pose/occlusion flag read on a compare sheet (0.625 scale) can be false - verify on a
  full-res still or an eval projection.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string
  `vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;` in meshphysical;
  varyings go in at `#include <common>` and `#include <fog_vertex>`; a raw texture2D() on an
  SRGB-tagged CanvasTexture is hardware-decoded (WebGL2), so linear values come out.**
- **s380: bell boxes are measured with the eval projection snippet (traverse visible meshes,
  project every 7th vertex, px = (ndc*.5+.5)*720/1280); `compare` only prints a %.**
- **s379: the remake's clouds read sparser/patchier than the original's dense plumes at f150 f246
  f291 f294 f332 - the spray gate's budget owns it; do not raise cloud gains without re-running
  check. The spray gate counts 20 px cells below horizon+45 where the remake is > 4 L brighter than
  the original (outside the thing boxes); S15 authored powder owns frames 512/514.**
- **s379: attribute a suspicious blob with a temporary CODE edit + `still` (e.g. group.visible =
  false), never an in-page toggle.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187 (a
  console.error otherwise - zero errors is a hard rule).**
- **s378: a strip's 73 samples sit ~4 px apart on the long windows; any per-sample noise of a
  period under ~8 px aliases into a sawtooth on a shader edge - low-pass it (1-2-1 pass) or
  stretch it.**
- **s378: eval's canvas drawImage reads a STALE buffer within one task; to bisect "what draws
  this pixel", use a temporary CODE edit plus `still`, or stash/unstash - never in-page toggles.**
- **s378: the f458 rectangle (45-85, 762-777) is pre-existing geometry (T83); do not blame the
  furrows for it and do not "fix" it inside furrows.js.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py -
  stale stills made healthy clouds look absent for a whole sub-session.**
- **s376: clouds.js scratch regions are BASE = [0, 3000, 6000] per class in ONE set of Float32Arrays.**
- **s376: the cloud point sizes are PIXELS and the colours go into the linear scene buffer as-is
  (hex via THREE.Color = sRGB->linear, then x1.3 for the hex lights); compose() applies exposure
  + ACES + sRGB afterwards. No lighting, no fog on the cloud material.**
- **s376: a puff's ray ALWAYS stops at its snow hit (y .015) when the ray runs down into the snow.**
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js onBeforeCompile strings)
  lives inside JS strings - a backtick anywhere in a shader comment terminates the template and
  the page dies with a SyntaxError before any render.**
- **s375: the board-shade line fade in src/scene.js uLineOn uses the TRUE distance `best` to the
  nearest of the 16 points (not the perpendicular bestD); do not revert - that is the string fault.**
- **s374: scripts/solve-snow.mjs is FAST (~61 s) - run it in the foreground as the LAST step of
  any snow-skin/oval change.**
- **s373: T78 ovals are written at the END of applyShot and ONLY for shots in T78_OVALS.**
- **s372: roundedBox(w,h,d,r,bev) = ExtrudeGeometry whose bevel grows the shape plane: solid is
  (w+2bev, h+2bev, d). ExtrudeGeometry bevelSize grows the slab OUTWARD.**
- **s372: the S15 keys cloth dots sample our wide silver strap torus - per-shot S15 keys-dot
  medians are meaningless; use blue-filter region medians.**
- **s366: objects.beanie (and every thing group) carries a HIDDEN map-model subtree with
  MeshBasicMaterial meshes at absurd coordinates - any traverse probe must filter .visible along
  the parent chain and skip Sprites. (s388's skirt probe hit exactly that: a 117-vertex sphere at
  y 58 scale 9; filter or you will read it as a vertex.)**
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
  are SKIPPED entirely. A mapped material's fill colour is frozen at init from the first map.
  clone() may NOT carry userData (moundMat sets nofill explicitly); ringMat has no nofill tag.**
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
  cropped FULL RES (out/t79/cmp79.py, or NEAREST 6-7x) before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek - any code reading a rider
  mesh's material must tolerate a non-array. The board mesh is a Material ARRAY [paint, wall].**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t84-sits.js** - eval: sits ratio + lowest-vertex owner at 450/454/455/459 in one run.
- **out/t84-ray.js / out/t84-ray454.js** - eval raycast tagging first visible hit RING/HOUSE/
  OTHER at given pixels (f444 / f454); the attribution that settled the wings.
- **out/t84/sbsNNN.png, h444-NNN.png, remNNN-foot.png, refNNN-foot.png, spikeL/R.png** - stacked
  ref-top/remake-bottom sheets and 6x crops of the f444/f454/f455 foot.
- **out/t72/crop2.py** - 4x side-by-side crop (original LEFT / remake RIGHT): `python3
  out/t72/crop2.py <frame> <x0> <y0> <x1> <y1> <tag>` -> out/t72/v-<frame>-<tag>.png. Keep crops
  <= ~160x75 px so the read tool shows them at full size.
- **out/t72/crop4x.py** - the old tall L/R window sheets (too tall to judge through the read tool).
- **out/t47-sim/sim.mjs + loader.mjs** - offline OBC string verification (no Chrome): runs the
  real scene.js ground OBC + the ring wrapper sliced verbatim from main.js on the real r187
  chunks; prints the patched vertex/fragment regions and counts. Needs the canvas stub + loader.
- **out/t47-rawy.js** - eval: per-ring-vertex raw elevation sines (min/med/max) for a frame list;
  the gate-threshold table.
- **out/t47-gateprobe.js** - eval: camera position, lips transform, nearest ring vertex to a
  pixel with its true gate value (the probe that exposed the 0.93 miscalculation).
- **out/t47-ray3.js** - eval raycast: first visible mesh hit at pixels (uuid + geometry type),
  distinguishes ring vs ground vs house at a pixel.
- **out/t47-foot.py** - `HB=x1,y1,x2,y2 python3 out/t47-foot.py <frame> <zoom>`: 7x crop of the
  house foot, remake top / reference bottom -> out/t47-foot-<frame>.png.
- **out/t47-housebox.js** - eval projecting the house group's visible meshes to a screen box at
  --t; boxes at f435/f444/f454: [189,589,280,689] / [230,558,365,708] / [261,523,462,735]; the
  foot crops use HB 187,626,300,706 / 228,645,385,725 / 259,672,482,752 at zoom 7/7/6. NOTE s388:
  at f454/f455 the remake's foot sits ~10-20 px off the reference's window - crop a TALLER window
  (y 620-780) or the remake's foot falls out of the crop.
- **out/t47-px.py** - prints RGB of 10 fixed pixels from any still(s).
- **out/t47-s385-444-noring.jpg** - f444 with the lips hidden (the (260,702) 202 reference).
- **out/t47-s385-060-before.jpg / -285-before.jpg** - pre-gate-fix low/other stills; the
  bit-identity check for "low cameras untouched".
- **out/t47-wide-444.png, out/t47-nospot-444.png** - 3x/5x remake-vs-reference crops of the foot.
- **out/t79/cmp79.py** - 3x NEAREST crop-compare: `python3 out/t79/cmp79.py <frame> <x> <y> <w> <h>`
  writes out/t79/c79-<frame>.png (original left / remake right). ONE file per frame. RE-RENDER
  THE STILL FIRST.
- **out/t79/lab.py** - Lab L/A/B of boxes in reference vs still. **out/t78/cropsnow.py** - snow crops.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be
  ONE word - `(() => { ... })()`; async IIFE works); remember the stale-buffer trap for pixel reads
  (s378). window.__dbg is ONLY an error array now - the old {scene,camera,THREE} handle is gone;
  walk `F.objects.house` parents for the scene and `await import("three")` for the classes.
- `still fN --samples N [--query "a=1&b=2"]` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` /
  `compare fN fM --boxes`; `object <name>`; `check` authoritative ~2 min, timeout 400, write
  out/check-*.log. Reference crops: reference/frames/NNN.jpg (THREE digits).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- s388: T84 - the grazing f454/f455 foot blends white-on-white (see T84 residual above); the f444
  skirt band reads a shade brighter/lobed-er than the original's soft band at 4x; the door-step
  grey wedge is the ct spot (s386); the side-chain end bumps at the wall edges are the lean's
  lifted back (see T84 residual).
- s387: T72 re-verified at 4x and re-logged: the map trees' bodies read as regular rows of
  discrete lobes with crease lines where the original's lumps fuse softer; the rim fringe green is
  a shade more saturated than the original's dark olive; a tree can carry one brighter gold-ish
  glint - all T69/T71 lobe-lineage residuals, NOT T72's tops/fringe. Do not re-open T71/T69 for them.
- s386: the f444 door-step wedge is the ct spot's clipped lens shape (level matches the reference
  step 143 vs 140; shape differs at 7x only); the f435/f454 skirt is a shade thinner/
  harder-edged than the reference's soft band; the f454 gate is OFF so its skirt is the raised
  bank's band, not the decal profile.
- s385: none new beyond the open tasks (the ring skirt profile is in and gated correctly now).
- s384: (superseded - the wrapper is live and gated).
- s383: cotton blobs at the house wall corners are T84 (now fixed by the continuous skirt).
- s382: S16 f531 right post + gold ball peek at the frame edge (worst cell 22.2 at x680 y760)
  where the original's posts sit just outside; S14 tree band at the top 476-481 (fix C accept);
  the S12/S13 house cream walls + white lattice roof (T82); S12 merged tree-shade region;
  map things ~15% small/high on the S16 climb leg.
- s381: S14 bauble text side at 483; S14 tree row denser than the original's at 464-471; S15 f525
  digits-zone colour 7.8; S16 f528 things ~15% small/high and one wide groove vs two ruts; S17
  left tree column sparser at 560 and names a shade brighter.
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