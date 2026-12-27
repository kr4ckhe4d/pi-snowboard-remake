# Handoff

## Current state (session 376 end)

**T79 was SPLIT and T79a is [~] PARTIAL. `node tools/film.mjs check` was 69/69 exit 0 at session
start (out/check-t79-base.log) and has NOT been run since the code changes - the first thing the
next session must do is run it (the TAKE AWAY removed spray/burst/groove windows; the clouds are
new).** Nothing else is `[~]`; open: T79a `[~]`, T79b `[ ]`, T79 parent `[~]`, T82, T21, T47, T22.

What s376 did (committed):
1. **Split T79** into T79a (TAKE AWAY + PART 1 CLOUDS) and T79b (PART 2 FURROWS) in .ai/tasks.md;
   the tables stay in the T79 block. Decision logged in .ai/decisions.md s376.
2. **TAKE AWAY done**: the `spray`/`burst` windows of S03 S04 S06 S07 S08 S10 S11 and the
   `groove` of S03 S04 S06 are removed from src/shots/s03..s11.js (each fx block now `fx: {}`
   except S10, which keeps its authored groove.abs and glitter). S15 powder, S01 mist, S02
   groove/glint, S09/S10/S14 authored grooves untouched.
3. **src/clouds.js created** (T79 PART 1): the 23-window picture-space ellipse table exactly as
   typed in T79 (x y RX RY S, slope as 6th number in the two S09 banks; front; light/shade
   colours - hex through THREE.Color (sRGB->linear), the S10 burst/drift triples as linear;
   bright/low/clumps/puffs/size/life/grains/grainsize/spots/spatter), the filling algorithm as
   typed (clumps cycling on `life` with new places per birth, puffs bell-shaped round the clump,
   light/shade test -.55 gx + .83 gy + bright - low h, opacity -ln(1-S) pi RX RY .8/(N s0^2 .105)
   capped .8 x fade, shade x1.2, grains 1.5+2.6 c^3 px with rise .3 RY 4u(1-u) x spatter above
   the middle), ONE Points object (MAX 9000) with its own shader (puff picture (1-r)^1.15 x a
   baked 128 px three-octave cloudy noise turned per point; grains sharp dots), points standing
   on the ray of their pixel at boardDepth - front, stopped y .015 where the ray runs into the
   snow, buffer written shade->light->grains, renderOrder 6, depthWrite false.
4. **Wired in main.js**: `makeClouds()` group added after effects.group; inside the applyShot
   effects block, after effects.update, `clouds.update({ tf, mod, camera, riderOn, boardDepth })`
   with boardDepth = distance camera->board world position (`_bd`, new Vector3). Debug handle
   window.__clouds.
5. **One real bug found and fixed**: the scratch px/py/sz/op/ro/cr/dep arrays were indexed by
   per-class counter, so the light and grain fills overwrote the shade puffs (the first render
   showed 3-4 px grain-sized "puffs"). Fixed with per-class BASE offsets [0, 3000, 6000] in
   clouds.js; placeDepth adds BASE[cls] to its index.
6. **Verified so far**: draw counts per frame (f66 543, f104 1340, f261 2023, f345 2426,
   f458 978, f15 0 - nothing outside a window); probe at f66 showed shade puffs at the right
   pixels (496,670 / 557,641 ...) after the fix; stills f66 f104 f345 rendered (shots/still/)
   and out/t79/cmp79.py crops made (c79-0066.png looked at: a soft powder mass now sits behind
   the board like the original's, but coverage/clumpiness need tuning and one stray puff dot
   lands on the jacket; c79-0104.png and c79-0345.png rendered but NOT looked at).

## Next step (next session)

**T79a, finish it.** In order:
1. `node tools/film.mjs check > out/check-t79a-base.log 2>&1; tail -1` FIRST (baseline 69/69;
   the TAKE AWAY may move spray/seen/soft - find out).
2. Look at out/t79/c79-0104.png and c79-0345.png (3x crops, original left / remake right) and
   the f66 crop again; then render stills of f154 f198 f230 f252 f285 f328 f382 f458 and crop
   them with `python3 out/t79/cmp79.py <f> <x> <y> <w> <h>` (regions: the cloud ellipses of the
   table tell you x y RX RY). Name the three biggest differences each, fix the biggest.
   Expected tuning knobs: puff opacity/coverage (aBase formula is typed - do not change it
   before looking), clump count/size, the stray-puff-on-jacket case (a puff whose ray's ground
   hit is beyond `dist` floats in front of the body - consider clamping puffs whose pixel is
   above the snow line to the snow as well, or accept), grain brightness (the spray gate counts
   20 px cells with L>87 and remake-original L diff >4 below y0+45: f110 f153 f154 f168 f169
   f190 f196 f232 f345 f348-351 f363 f375 are gate frames).
3. When the sheets look right: re-run check; then tick T79a [x] and hand off to T79b.
**T79b (after T79a): the furrows.** Design decided in decisions.md s376: a 72-piece strip mesh
on the ground at y .006, THREE.MultiplyBlending (frag = mix(vec3(1), factor, m), alpha 1),
vertices by unprojecting each picture point (and the point h px above it) onto the ground plane,
73 samples resampled by arc length from a Catmull-Rom through the typed points, per-fragment
m = strength x (1 - smoothstep(.6, 1.3, v/top)), top = 1 + bumps x noise of 19 and 7 px along
the strip, end fades 26 px left / 18 px right (130 px right for the two S09 banks), renderOrder
1 (before the clouds at 6), depthTest on so rider and things cover it. Table: the PART 2 block
of T79 (S04 foot 107-119, S07 take-off 168-188, S09 bank body 247-272 + bank foot 248-272,
S10 hollow 329-344 + jump 344-360, S13 hollow 455-463, S14 groove 464-472).

## Still open

T79a `[~]`, T79b `[ ]`, T79 `[~]` (parent), T82, T21, T47, T22.

## Carry-forward gotchas (still apply)

- **s376: clouds.js scratch regions are BASE = [0, 3000, 6000] per class (shade/light/grains) in
  ONE set of Float32Arrays - placeDepth adds BASE[cls]; never index the scratch by a per-class
  counter again (that was the overwrite bug: light and grains clobbered the shade puffs).**
- **s376: the cloud point sizes are PIXELS (gl_PointSize = aSize, canvas is 720x1280 at
  pixelRatio 1) and the colours go into the linear scene buffer as-is (hex via THREE.Color =
  sRGB->linear; the S10 burst/drift triples are already linear); compose() applies exposure +
  ACES + sRGB afterwards. No lighting, no fog on the cloud material.**
- **s376: a puff whose pixel's ray hits the snow BEYOND `dist` floats in the air at
  boardDepth - front and can land in front of the jacket (the stray dot at f66); the .015 snow
  clamp only fires when tg < dist. Judge whether to clamp more or accept.**
- **s375: the GLSL in src/scene.js lives inside JS TEMPLATE LITERALS - a backtick anywhere in a
  shader comment terminates the template and the page dies with "SyntaxError: missing ) after
  argument list" before any render. clouds.js keeps the same rule for its own shaders.**
- **s375: the board-shade line fade in src/scene.js uLineOn uses the TRUE distance `best` to the
  nearest of the 16 points (not the perpendicular bestD) so the shade cannot run on past the
  line's ends; the normal component gives only the sign. Do not revert to bestD - that is the
  string fault (f118 f236 f291 f332 f462).**
- **s374: scripts/solve-snow.mjs is FAST (~61 s all 3 rounds) - run it in the foreground; it only
  writes src/snow-field.js and reuses out/t37-orig.json. Run it as the LAST step of any
  snow-skin/oval change.**
- **s374: the close-range snow (S10/S11, f330 f375 f378) reads a touch more directional than the
  original's at 3x - ACCEPTED skin residual, inside the snow gate. Do not re-type K/A without
  re-running check.**
- **s373: T78 ovals are written at the END of applyShot and ONLY for shots in T78_OVALS - a shot
  outside the table must NOT call setShadeOvals.**
- **s373: three.js copies material.normalScale into uniforms every frame; receiveShadow DOES
  change program parameters (avoid toggling it - sun.shadow.intensity = 0 was used for S09).**
- **s372: roundedBox(w,h,d,r,bev) = ExtrudeGeometry whose bevel grows the shape plane: solid is
  (w+2bev, h+2bev, d). gift.js carries the corrected numbers.**
- **s372: the S15 keys cloth dots sample our wide silver strap torus - per-shot S15 keys-dot
  medians are meaningless; use blue-filter region medians (PART 0 table: S07 97 109 148, S08 76
  80 130, S10 61 63 109, S15 55 68 111).**
- **s371: the beanie tag solve - span/cap/width-fill are over-constrained on a brim-glued tag;
  the probe curve was the only truth.**
- **s370: the original's board shade is a tight dark core (L~30-55, ~4-8 px) PLUS a per-frame
  mauve band (depth 2-90 px, darkness 20-34 L). Do not collapse it to one smoothstep reach.**
- **s370: out/t77/band.py re-measures [frame, depth, strength] on the ORIGINAL; gate16.py and
  prof16.py run the gate replica / profile with out/t77/box77b.json's box for BOTH images.**
- **s369: the touch gate's budgets are 20% (tcDark/tcMat/tcWide) and 40% (tcBad), NOT zero.**
- **s368: the touch gate anchors on the lowest lab-red (a>20, L<60) pixel per column; the shade
  core must render deep crimson lab-red.**
- **s368: the shade line is the lower convex hull of all projected board vertices; a crimson-only
  pixel mask underestimates the silhouette. BOARD_SHADE entries tables can hold ONE entry (S02).**
- **s367: `Vector3.applyMatrix4` DIVIDES by w - go world -> matrixWorldInverse -> projectionMatrix
  for NDC. applyShot REWRITES contact.boardLine every seek - judge by stills, not canvas copies.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be
  cropped FULL RES (out/t79/cmp79.py, out/t77/cmp.py pattern, or NEAREST 6x) before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek - any code reading a rider
  mesh's material must tolerate a non-array. The board mesh is a Material ARRAY [paint, wall];
  swap paint.map via userData.paint; the board group's userData.mesh is the single mesh.**
- **s366: objects.beanie (and every thing group) carries a HIDDEN map-model subtree with
  MeshBasicMaterial meshes at absurd coordinates - any traverse probe must filter .visible along
  the parent chain and skip Sprites.**
- **withLabel(group, mesh) RE-PARENTS the mesh into group - pass the group that must keep it.**
- **s360: the map-things child reset re-shows every direct child of every object from its init
  visibility; any new near/far variant pair must set userData.nearFar on both.**
- **s359: TURNED's normals include the rib gradient; a rib function must be defined at th - eps
  and per-rib indices wrap modulo n twice, or NaN normals -> black bloom tiles. The beanie's
  alike is 7.4-7.5 on purpose (knit ribs).**
- **s358: the snowman's world scale is internal (PART 1.08); BASE_SCALE is EMPTY. thingH uses
  Box3.setFromObject which IGNORES .visible - every thing's thingH is contaminated by its hidden
  map-child. Sink drop = (k-1)*thingH*s.**
- **s356: probes of F.objects[name] MUST filter .visible (walk the parent chain) AND skip Sprites.**
- **s356: bauble parts in parts of R under a scaled group; beanie in parts of B; both leans are
  built into the models. track() (Hermite, clamped) for place arrays; trackLinear ONLY for
  scalars and INSIDE its key range.**
- **s355: SINK_SHARE.bauble .075, snowman .085, bell .03, stocking .045, wreath .09; the sink
  block at the end of applyShot enlarges by 1/(1-share) about the base and lowers by
  (k-1)*thingH*s.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30. Boot factors are PER
  MATERIAL. Cloth albedo (capybara.js setRGB) is the hue lever.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is
  placed.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius. paint() applies bg() itself -
  callbacks return DISPLAY 0-255.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0
  kills fill; userData.nofill skips; shadeFill runs at init AFTER makeCapybara; MeshBasicMaterial
  not filled. Materials that already have emissive are SKIPPED entirely; very dark materials get
  k>1, clamped cut = 1, albedo zero unless fillT is set small. A mapped material's fill colour is
  frozen at init from the first map - the board paint carries an explicit fillCol.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame
  is a miss (cap 2).**
- **withLabel halo is sized from the mesh boundingBox; the labels gate projects userData.label
  mesh's vertices and measures bright pixels INSIDE that projected box against the keys label box.**
- **Bisect trick that works (s362): Object.defineProperty(obj, "visible", {get:()=>false,
  set:()=>{}}) survives applyShot's per-frame visibility resets; re-seek inside the same eval.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; a raised model must keep its foot
  lumps sunk. place/size boxes clamp v.y at 0 for the eight close things (NOT the wreath).
  calibrate px/m before converting a px box error to model units.**
- **s363: `compare` and `still` take f-PREFIXED frames; `still` writes shots/still/NNNN.jpg. The
  compare sheet file is moments-<zoom>-1.jpg and OVERWRITTEN by the next compare.**
- **s364: ExtrudeGeometry bevelSize grows the slab OUTWARD - keep 0.02 (and it grows the SHAPE
  PLANE by bev). The wreath's `sits` lower bound is -0.5%. A knit texture tiles per boot UV.
  keys `lit` for the wreath is [323,339] - the name glows at 327 ON PURPOSE.**
- **s365: a canvas picture's canvas axes map to a BoxGeometry face as u->local x, v->local z.
  `alike` cap is 2 misses and wreath 10.3 + beanie 7.4 spend them - run check before believing a
  look win.**
- **s365: the touch gate's boardShade must not be lab-red itself or it moves the measured edge.**
- **s375: `node tools/film.mjs eval "<js>"` wraps words[0] in `(async () => (EXPR))()` - words[0]
  must be ONE expression (no top-level `;` or `return`): write statements as
  `(() => { ...; return x; })()`. THREE from window.__dbg.THREE; window.__dbg.{scene,camera,film};
  F.objects.<name>; window.__rig.rider; window.__contact; window.__clouds (s376).**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t79/cmp79.py** - s376's 3x NEAREST crop-compare: `python3 out/t79/cmp79.py <frame> <x> <y>
  <w> <h>` (or `--full`) writes out/t79/c79-<frame>.png (original left / remake right) from
  reference/frames/NNN.jpg over shots/still/NNNN.jpg. The T79a Done-when look.
- **out/t79/c79-*.png** - the crops made so far (0066 looked at; 0104, 0345 rendered, NOT looked
  at; 0154, 0198, 0261, 0345 full-frame sheets from earlier).
- **out/t78/cropsnow.py** - 3x NEAREST snow crop-compare (T78 Done-when look).
- **out/t77fix/cmp.py** - before/after of the s375 string fix. **out/t78/snow-*.png** - T78 crops.
- **out/t74/measure.py** - replays the cloth gate's dots()/pct()/lab() for the 19 cloth frames.
- **out/t77/cmp.py** - crops original over remake at 3x from out/t77/box77b.json (board frames).
- **out/t77/band.py, gate.py, gate16.py, prof16.py** - board shade measurement/replica/profile.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (t is SECONDS at FPS=30; the js must be
  ONE word - `(() => { ... })()`). Raycaster: filter to meshes and remember the hidden
  map-subtree trap.
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM
  --boxes`; `object <name>`; `check` authoritative ~2 min, timeout 400, write out/check-*.log.
  Reference crops: reference/frames/NNN.jpg (THREE digits: 375.jpg exists, 054.jpg does not).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- Beanie alike 7.4 (ribs), bauble f163 cap reads a shade smaller/narrower at 3x, snowman box
  ~5% narrow, thingH contamination ~1 px, boot per-shot medians: S06/S12 off AND S10/S15
  blue-side medians 15-19 Lab low in G, S07 keys dots absent, S07 186 stocking sweep, S09 far
  banner ~65 px low, S10 354 raised arm, S11 361/366 sky top, S15 band/plume, f540 post-tip,
  f354 rust hem, remake trees denser in S04, bell/wreath things clusters, S13 stocking-over-far-
  wreath visual overlap, bell head palmette ornament missing, bell band wings flat at 180 deg,
  bell gold one step light, wreath alike 10.1, wreath needle granularity and top bow loops
  slightly angular, stocking cuff still a little plate-like, far bell one step pale butter at 3x
  + knob lacks the bright specular core + skirt reads pale (T82 item 4), S16 f540 y+13..+19 on
  house/bell/wreath (f540 is a doubled picture - compare f539/f541), house roof tiles a touch
  coarser than the original's feathery scallops.
- s374: at the three closest snow shots (f330 f375 f378, S10/S11) the remake's mottle reads a
  touch more directional than the original's - the accepted close-range skin residual, inside the
  snow gate (x1.31), all snow/soft/shade gates PASS. Left as typed.
- s366: board deck prints sparser than the original's dense flower clusters at f374; board middle
  medians up to ~15 off the PART 1 table under a crude mask.
- s367: the remake board's side wall reads pinker than the original's cream-brown at 3x.
- s368: at f77 the shade's mid zone reads a touch bluer/pinker than the original's mauve.
- s370: the contact band renders a step paler and pinker on some frames; at f158 the T49 spray
  cloud covers the band's middle (T79a clouds should now cover it better - re-look).
- s369: touch residuals INSIDE budget, left: f444 f450 tcDark (S12 dive); the 6-7 tcMat frames
  (108 144 384 392 463 483 487); the 13 tcBad; wreath 455 tcWide.
- s371: the beanie cap renders ~54 px at f372 vs the original's ~45-49.