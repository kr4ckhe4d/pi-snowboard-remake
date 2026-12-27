# Handoff

## Current state (session 380 end)

**T82 is [x] DONE - all four items coded, looked at and verified** (check 69/69 exit 0 three times:
out/check-t82-base.log before any change, -mid.log after items 1-3, -final.log after the last bow
tweak). **T79 stays [~] ONLY because the guard allows one newly-ticked task per session and the tick
went to T82; its Done-when was verified in s379 and nothing has touched clouds/furrows since - the
next session may tick T79 straight away with no new work, or fold the tick into its first task.**
Open after T82: **T21 (first `[ ]`), T47, T83, T22.**

What s380 did (committed):
1. Baseline check 69/69 (out/check-t82-base.log).
2. **Bell (item 1), src/models/bell.js rewritten**: the gold is ONE material (MeshStandardMaterial
   #54451f, roughness 1, metalness 0, userData.nofill) shared by body + raised-line rings + clapper;
   onBeforeCompile adds varyings vEnvPos/vEnvNrm (assigned at `#include <fog_vertex>`, where
   `transformed`/`objectNormal` are in scope) and replaces the r187 meshphysical line
   `vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;` with
   `mix(totalDiffuse, texture2D(uEnv, equirectUv(reflect(-V, N))).rgb, 0.74)` - the equirect
   picture (512x256, upper edge sky) REFLECTED like a mirror, 74 % over 26 % diffuse-shaded base,
   no lamp highlights, no fill, no glow. Env canvas: the eight typed gradient stops + the typed dark
   patches at full strength to .6 of half size then fading, painted three times 512 apart; the
   painted row of little bells is GONE, replaced by five fine torus line rings (.575/.605 upper rim,
   .115/.145/.095 under the bow). Bow: cushions .238 x .182 with oval section .036->.072, rounded
   outer ends, taller knot (.024/.052/.032 half sizes) closing the V above it, tails hanging IN
   FRONT (width .110), dark crimson berries + one #7d8468 frosted berry, two smooth broad holly
   leaves (typed half-width table, vertex colours rim 1.5 / middle 1.25, bent forward .10 of length).
   **Boxes (eval projection snippet, stride 7): f273 (4,422)-(311,796) vs (8,429)-(302,785); f282
   (31,436)-(289,752) vs (36,443)-(281,750); f291 (108,439)-(345,726) vs (119,451)-(346,725) - all
   edges within 12 px.** Deviations from the typed numbers, forced by the box budget and logged in
   .ai/decisions.md: width stays .874 (the task's 1.06 read x1.11 = 31 px too wide); leaf feet .722
   with lean 1.02 rad (typed .800/.86 put the box top 46 px high).
3. **Wreath band (item 2), src/models/wreath.js**: bandY = CY + .050 + .088 t^2 + .002 t (t = x/.43,
   shallow smile, right end .004 higher), bandZ = .190 - .16 x^2; band strip and bent name span
   -.43..+.43; wings/folds moved to +- .42/.415 with droop rotation.z -s*0.80; the two outside gold
   balls moved to z .140 so NOTHING stands in front of the band.
4. **Stocking cuff (item 3), src/models/stocking.js**: cuff tilt -.02; new fleeceMat - base #b3a3a2
   canvas with 1500 round soft mottles 6-30 px at .045 lightening/darkening alike + a linear relief
   canvas (2600 spots 3-13 px, .42) as bumpMap at bumpScale 1.0; fill .06 (#d9c9cd); stitches stay
   #8f7f7c. (makeRng imported from ../rng.js; mottleTexture import dropped.)
5. **Far bell (item 4)**: bronzeStrip stops now painted from the canvas LOWER edge (height -.02, the
   rim) to the UPPER edge (.812, the knob) - the old mapping was upside down; material: white base,
   userData.noCut, metalness .60, roughness .30, fill .30 with white fill colour, strip as map and
   emissiveMap, **emissiveIntensity .35** (1.0 blew the bell to pale cream with a white knob; .35
   matches the original's copper at f345/f357/f366).
6. All twelve Done-when sheets rendered (--samples 8) and looked at 3x with out/t79/cmp79.py; the
   per-sheet differences are written below (the task requires them here).

## What still differs in each Done-when sheet (T82 requirement)

- **f273/f282/f291 (bell)**: reads as shining gold with dark reflections, not brown clay - but one
  step lighter and more saturated yellow than the original's deeper copper-gold, and the original's
  reflections are crisp vertical tree bands while ours are soft env-patch smudges (the patches are
  soft by the task's spec). Bow loops a shade more angular than the original's plump pillows; tails
  narrower and higher than the original's wide notched flags. Name text proportionally larger than
  the original's; at f291 the original's name is LIT (glowing) while ours is unlit there (the lit
  window per keys is later - pre-existing, glow gate PASS). The original's embossed little-bell row
  above the flare is absent: the task ordered the painted row removed and left fine engraved line
  rings instead. The thin dark-red streak on the right of the body is the env's red patch (120,30,34)
  reflected - it matches the original's dark red right-side reflection (bisect-proven, kept).
- **f189/f200/f211 (stocking)**: cuff one step whiter/cooler and its mottle reads stucco-coarser
  than the original's soft pink fleece; the slab's right edge shows a hard grey side face. f189:
  the remake frames the whole stocking small and central where the original's is huge at the left
  edge - pre-existing camera/place residual (the gates PASS, not T82's).
- **f315/f321/f327 (wreath)**: band in front, shallow smile, .86 wide, nothing in front of it - the
  end tabs are blockier than the original's notched down-hanging flags and the band sits a shade
  higher/wider; at f327 the name's lit halo is stronger than the original's (pre-existing T14b lit
  choice, glow/labels PASS); needles darker/feathery than the original's soft bright green
  (pre-existing).
- **f345/f357/f366 (far bell)**: strip direction now right (pale gold knob, copper rim); the bell is
  one step lighter than the original's (emissive .35 + fill .30 white), the knob lacks the
  original's dark copper core, and the rim copper reads a touch more orange.

## Next step (next session)

**First tick T79 [x] (verified in s379, untouched since - no new work), then take T21** (Review S12
to S17, the first `[ ]` after T82). T47 (the f444 grey slab ring), T83 (the f458 mauve rectangle)
and T22 follow. Before any cloud/furrow polish remember the spray gate's 14-cell budget (512/514
own 2 of the 3 over-budget frames): do not raise cloud gains without re-running check.

## Still open

T79 ([~], verified - tick first), T21, T47, T83, T22.

## Carry-forward gotchas (still apply)

- **s380: the loop guard REFUSES task_complete when more than one task is newly ticked [x] in the
  session; give the tick to the task you worked on (s380 gave it to T82 and put T79 back to [~]).**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string
  `vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;` in meshphysical;
  varyings go in at `#include <common>` and `#include <fog_vertex>`; a raw texture2D() on an
  SRGB-tagged CanvasTexture is hardware-decoded (WebGL2), so linear values come out.**
- **s380: bell boxes are measured with the eval projection snippet (traverse visible meshes,
  project every 7th vertex, px = (ndc*.5+.5)*720/1280); `compare` only prints a % - keep the
  snippet in out/ notes when re-fitting.**
- **s380: the task's typed bell numbers (width 1.06, leaf feet .800/lean .86) break the 12 px box
  budget; the measured box wins, deviations are commented in bell.js and in decisions.md.**
- **s379: the remake's clouds read sparser/patchier than the original's dense plumes at f150 f246
  f291 f294 f332 (as at f285/f328) - the spray gate's budget owns it; do not raise cloud gains
  without re-running check.**
- **s379: attribute a suspicious blob with a temporary CODE edit + `still` (e.g. group.visible =
  false), never an in-page toggle; revert and re-render the still afterwards.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187 (a
  console.error otherwise - zero errors is a hard rule); with the fragment's alpha 1 the
  premultiplied factor pair (DST_COLOR, ONE_MINUS_SRC_ALPHA) gives exactly dst * src.**
- **s378: a strip's 73 samples sit ~4 px apart on the long windows; any per-sample noise of a
  period under ~8 px aliases into a sawtooth on a shader edge - low-pass it (1-2-1 pass) or
  stretch it.**
- **s378: eval's canvas drawImage reads a STALE buffer within one task; to bisect "what draws this
  pixel", use a temporary CODE edit plus `still`, or stash/unstash - never in-page toggles.**
- **s378: the f458 rectangle (45-85, 762-777) is pre-existing geometry (T83); do not blame the
  furrows for it and do not "fix" it inside furrows.js.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping with cmp79.py -
  stale stills made healthy clouds look absent for a whole sub-session.**
- **s377: the spray gate counts 20 px cells below horizon+45 where the remake is > 4 L brighter
  than the original (outside the thing boxes); hex light colours stay at x1.3 or it fails. The
  S15 authored powder owns frames 512/514 (17 cells each, 2 of the 3 allowed over-budget frames).**
- **s376: clouds.js scratch regions are BASE = [0, 3000, 6000] per class in ONE set of Float32Arrays;
  never index the scratch by a per-class counter again.**
- **s376: the cloud point sizes are PIXELS and the colours go into the linear scene buffer as-is
  (hex via THREE.Color = sRGB->linear, then x1.3 for the hex lights); compose() applies exposure +
  ACES + sRGB afterwards. No lighting, no fog on the cloud material.**
- **s376: a puff's ray ALWAYS stops at its snow hit (y .015) when the ray runs down into the snow -
  do not re-add a `tg < dist` condition.**
- **s375: the GLSL in src/scene.js (and clouds.js, furrows.js, bell.js onBeforeCompile strings) lives
  inside JS strings - a backtick anywhere in a shader comment terminates the template and the page
  dies with a SyntaxError before any render.**
- **s375: the board-shade line fade in src/scene.js uLineOn uses the TRUE distance `best` to the
  nearest of the 16 points (not the perpendicular bestD); do not revert - that is the string fault.**
- **s374: scripts/solve-snow.mjs is FAST (~61 s) - run it in the foreground as the LAST step of any
  snow-skin/oval change.**
- **s373: T78 ovals are written at the END of applyShot and ONLY for shots in T78_OVALS.**
- **s372: roundedBox(w,h,d,r,bev) = ExtrudeGeometry whose bevel grows the shape plane: solid is
  (w+2bev, h+2bev, d).**
- **s372: the S15 keys cloth dots sample our wide silver strap torus - per-shot S15 keys-dot medians
  are meaningless; use blue-filter region medians.**
- **s366: objects.beanie (and every thing group) carries a HIDDEN map-model subtree with
  MeshBasicMaterial meshes at absurd coordinates - any traverse probe must filter .visible along
  the parent chain and skip Sprites.**
- **withLabel(group, mesh) RE-PARENTS the mesh into group - pass the group that must keep it.**
- **s360: the map-things child reset re-shows every direct child of every object from its init
  visibility; any new near/far variant pair must set userData.nearFar on both.**
- **s359: TURNED's normals include the rib gradient; a rib function must be defined at th - eps and
  per-rib indices wrap modulo n twice, or NaN normals -> black bloom tiles.**
- **s358: the snowman's world scale is internal (PART 1.08); BASE_SCALE is EMPTY. thingH uses
  Box3.setFromObject which IGNORES .visible. Sink drop = (k-1)*thingH*s.**
- **s356: probes of F.objects[name] MUST filter .visible (walk the parent chain) AND skip Sprites.**
- **s355: SINK_SHARE.bauble .075, snowman .085, bell .03, stocking .045, wreath .09; the sink block
  at the end of applyShot enlarges by 1/(1-share) about the base and lowers by (k-1)*thingH*s.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is placed.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius. paint() applies bg() itself.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps the full albedo; materials that already have emissive are
  SKIPPED entirely. A mapped material's fill colour is frozen at init from the first map.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is a
  miss (cap 2).**
- **withLabel halo is sized from the mesh boundingBox; the labels gate projects userData.label mesh's
  vertices and measures bright pixels INSIDE that projected box against the keys label box.**
- **Bisect trick that works (s362): Object.defineProperty(obj, "visible", {get:()=>false,
  set:()=>{}}) survives applyShot's per-frame visibility resets; re-seek inside the same eval.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; place/size boxes clamp v.y at 0 for the
  eight close things (NOT the wreath). calibrate px/m before converting a px box error to model units.**
- **s363: `compare` and `still` take f-PREFIXED frames; `still` writes shots/still/NNNN.jpg. The
  compare sheet file is moments-<zoom>-1.jpg and OVERWRITTEN by the next compare.**
- **s364: ExtrudeGeometry bevelSize grows the slab OUTWARD. The wreath's `sits` lower bound is
  -0.5%. keys `lit` for the wreath is [323,339] - the name glows at 327 ON PURPOSE.**
- **s365: a canvas picture's canvas axes map to a BoxGeometry face as u->local x, v->local z.
  `alike` cap is 2 misses and wreath 10.3 + beanie 7.4 spend them - run check before believing a
  look win.**
- **s365: the touch gate's boardShade must not be lab-red itself or it moves the measured edge.**
- **s367: `Vector3.applyMatrix4` DIVIDES by w - go world -> matrixWorldInverse -> projectionMatrix
  for NDC. applyShot REWRITES contact.boardLine every seek - judge by stills, not canvas copies.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be cropped
  FULL RES (out/t79/cmp79.py, or NEAREST 6x) before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek - any code reading a rider
  mesh's material must tolerate a non-array. The board mesh is a Material ARRAY [paint, wall].**
- **s375: `node tools/film.mjs eval "<js>"` wraps words[0] in `(async () => (EXPR))()` - words[0]
  must be ONE expression; write statements as `(() => { ...; return x; })()`. THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider;
  window.__contact; window.__clouds; window.__furrows.**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t79/cmp79.py** - 3x NEAREST crop-compare: `python3 out/t79/cmp79.py <frame> <x> <y> <w> <h>`
  writes out/t79/c79-<frame>.png (original left / remake right). ONE file per frame. RE-RENDER THE
  STILL FIRST. Crops used in s380: 273 (0,415,315,380), 282 (25,430,265,330), 291 (100,435,255,300),
  189/211 (330,470,340,280), 200 (350,500,320,150), 315 (0,520,280,380), 321/327 (240,560,400,220),
  345/366 (100,500,500,300), 357 (250,650,140,130).
- **out/t79/lab.py** - Lab L/A/B of boxes in reference vs still. **out/t79/white.py** - spray-gate
  replica. **out/t78/cropsnow.py** - snow crops. **out/t77/band.py, gate.py, gate16.py, prof16.py** -
  board shade. **out/t74/measure.py** - cloth gate replay.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be ONE
  word - `(() => { ... })()`); remember the stale-buffer trap for pixel reads (s378).
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM --boxes`;
  `object <name>`; `check` authoritative ~2 min, timeout 400, write out/check-*.log.
  Reference crops: reference/frames/NNN.jpg (THREE digits).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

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
  thingH contamination ~1 px, boot per-shot medians S06/S12 off AND S10/S15 blue-side 15-19 Lab low
  in G, S07 keys dots absent, S07 186 stocking sweep, S09 far banner ~65 px low, S10 354 raised arm,
  S11 361/366 sky top, S15 band/plume, f540 post-tip, f354 rust hem, remake trees denser in S04,
  bell/wreath things clusters, S13 stocking-over-far-wreath visual overlap, bell head palmette
  ornament missing, bell band wings flat at 180 deg, wreath alike 10.1, wreath needle granularity
  and top bow loops slightly angular, far bell now per s380 above, S16 f540 y+13..+19 on
  house/bell/wreath (f540 is a doubled picture - compare f539/f541), house roof tiles a touch
  coarser than the original's feathery scallops.
- s374: at f330 f375 f378 the close snow mottle reads a touch more directional (accepted skin
  residual, inside the snow gate x1.32).
- s366: board deck prints sparser than the original's flower clusters at f374; s367: board side wall
  pinker; s368: f77 shade mid zone bluer/pinker; s370: contact band a step paler/pinker on some
  frames; s369: touch residuals inside budget (f444 f450 tcDark; 6 tcMat; 13 tcBad; wreath 455
  tcWide); s371: beanie cap ~54 px at f372 vs 45-49.