# Handoff

## Current state (session 375 end)

**T77 is [x] DONE (parent tick + Claude's one visible fault mended). `node tools/film.mjs check`
is 69/69, exit 0 (out/check-t77fix-s375.log; session-start baseline out/check-t79-s375-base.log
was also 69/69 - nothing that passed at start fails now).** Nothing is `[~]`. The open tasks are
T79, T82, T21, T47, T22 - all `[ ]`.

What s375 did (committed):
1. **Claude's string fault, fixed in src/scene.js (the uLineOn block).** Claude (outside the
   loop) reported two thin straight pinkish-grey strings rising from both board tips to the
   picture edges at f118 f236 f291 f332 f462 at 3x, above the board's tips. Cause as he named
   it: the shade faded with `bestD`, the PERPENDICULAR distance to the nearest of the 16 line
   pieces; beyond the first/last point `bestD` is 0 along the straight extension of the end
   piece, so the shade ran on for ever. Fix as instructed: the fade now uses the TRUE distance
   `best` to the nearest point (already computed in the same loop) and the normal component
   only its SIGN (the side test `bestD >= 0` and its 7 px above-line fade are untouched).
   Mid-line `best == bestD`, so the band under the board is unchanged by construction.
2. **Verified with before/after 3x NEAREST crops**: out/t77fix/cmp.py renders the same five
   frames from the stashed (buggy) code and the fixed code and stacks before-over-after around
   the changed bbox (out/t77fix/cmp-0118/0236/0291/0332/0462.png, before/before.jpg after/):
   at all five the strings are gone and the contact band under the board is intact. The
   between frames f176 f263 f311 f397 were rendered after the fix (shots/still/) and looked
   at: clean, no strings, band in place. Touch gate improved slightly: tcMat 7 -> 6, tcDark 7 /
   tcBad 14 / tcWide 1 unchanged; shade/snow/soft/backdrop all PASS as baseline.
3. **Ticked T77 [x]** (the handoff's "ready to tick" note; s375's one tick). Decision logged in
   .ai/decisions.md s375, including the template-literal gotcha below.

## Next step (next session)

**T79 - the powder spray and the furrows** - the first `[ ]` task whose dependencies are met.
Read its full text in .ai/tasks.md (line ~3940) and .ai/shots.md for the named frames; look at
f66 f76 f104 f110 f154 f158 f198 f206 f230 f252 f261 f285 f294 f328 f345 f351 f357 f382 f458
beside the original at 3x first. It is large (TAKE AWAY + PART 1 CLOUDS + PART 2 FURROWS); if it
does not fit one session, split it (T79a, T79b) in .ai/tasks.md and finish the first part. The
existing spray/burst/groove/glitter/powder windows live in src/effects.js, src/s15fx.js,
src/trail.js and the shot files - TAKE AWAY removes the `spray`/`burst` windows of S03 S04 S06
S07 S08 S10 S11 and the `groove` of S03 S04 S06 only; S10 `glitter`, S15 `powder` and every
`groove` with curves of its own stay. After T79, T82 (bell/wreath name band/stocking cuff/far
bell). T21/T47/T22 are the later review tasks. Run `node tools/film.mjs check` once at session
start to confirm the 69/69 baseline before changing anything.

## Still open

T79, T82, T21, T47, T22 (all `[ ]`).

## Carry-forward gotchas (still apply)

- **s375: the GLSL in src/scene.js lives inside JS TEMPLATE LITERALS - a backtick anywhere in a
  shader comment (even prose like `best`) terminates the template and the page dies with
  "SyntaxError: missing ) after argument list" before any render. `node -e
  "import('./src/scene.js')..."` is the 1-second catch; `node tools/film.mjs eval` also fails
  the same way and the message looks like a page problem, not your edit.**
- **s375: the board-shade line fade in src/scene.js uLineOn uses the TRUE distance `best` to the
  nearest of the 16 points (not the perpendicular bestD) so the shade cannot run on past the
  line's ends; the normal component gives only the sign. Do not revert to bestD - that is the
  string fault (f118 f236 f291 f332 f462).**
- **s374: scripts/solve-snow.mjs is FAST (~61 s for all 3 rounds, renders ~7 s/108-frame pass at
  samples 4) - run it in the foreground, do not fear it. It only writes src/snow-field.js and
  reuses the cached out/t37-orig.json (the original never changes). Run it as the LAST step of
  any snow-skin/oval change, since the field compensates whatever the skin + ovals do.**
- **s374: the close-range snow (S10/S11, f330 f375 f378) reads a touch more directional than the
  original's at 3x - this is the ACCEPTED skin residual (task's own K/A numbers, j=4/5 at v=1
  close in), inside the snow gate. Do not "fix" it by re-typing K/A without re-running check; the
  gates pass as they are.**
- **s373: T78 ovals are written at the END of applyShot and ONLY for shots in T78_OVALS - a
  shot outside the table must NOT call setShadeOvals (S01/S02 write theirs in updateS0102,
  S15 its shadeFrame in applyLight; a stray call would wipe them).**
- **s373: three.js copies material.normalScale into the shader uniforms every frame (vendor
  build ~14961), so per-shot normalScale mutation needs no recompile; receiveShadow DOES change
  program parameters (avoid toggling it - sun.shadow.intensity = 0 was used for S09 instead).**
- **s372: roundedBox(w,h,d,r,bev) = ExtrudeGeometry whose bevel grows the shape plane: solid is
  (w+2bev, h+2bev, d). Faces sit at x +- (w/2+bev), y +- (h/2+bev), z +- d/2. Anything placed at
  the nominal w/2 or h/2 (decals, ribbon bands) is buried. gift.js carries the corrected numbers.**
- **s372: the S15 keys cloth dots sample our wide silver strap torus, not the upper - per-shot
  S15 keys-dot medians are meaningless; use blue-filter region medians. out/t74/measure.py's
  per-shot TGT column is the OLD T74 table; the PART 0 table is S07 97 109 148, S08 76 80 130,
  S10 61 63 109, S15 55 68 111.**
- **s371: the beanie tag solve - span/cap/width-fill are over-constrained on a brim-glued tag;
  the probe curve was the only truth; fill controls the span in the height-limited regime and
  thetaLength controls how much of the canvas width the word fills.**
- **s370: the original's board shade is a tight dark core (L~30-55, ~4-8 px) PLUS a per-frame
  mauve band (depth 2-90 px, darkness 20-34 L). Do not collapse it to one smoothstep reach: the
  plateau falloff (full over the inner 35% of R) and BAND_REACH in main.js are what fit.**
- **s370: out/t77/band.py re-measures [frame, depth, strength] on the ORIGINAL; gate16.py and
  prof16.py run the gate replica / profile with out/t77/box77b.json's box for BOTH images (the
  16 Done-when frames are NOT key frames - the gate never measures them).**
- **s369: the touch gate's budgets are 20% (tcDark/tcMat/tcWide) and 40% (tcBad), NOT zero.**
- **s368: the touch gate anchors on the lowest lab-red (a>20, L<60) pixel per column; the shade
  core must render deep crimson lab-red. What must not happen is red BESIDE the board (tcMat)
  or beyond the reaches (tcDark).**
- **s368: the shade line is the lower convex hull of all projected board vertices; monotone
  chain in screen coords pops on cross >= 0. A crimson-only pixel mask underestimates the
  silhouette.**
- **s368: BOARD_SHADE entries tables can hold ONE entry (S02) - boardShadeAt guards it.**
- **s367: `Vector3.applyMatrix4` DIVIDES by w - never apply a projection matrix twice or read
  `.w` off a Vector3; go world -> matrixWorldInverse -> projectionMatrix (gives NDC directly).**
- **s367: applyShot REWRITES contact.boardLine.on/pts/dark/pink every seek - an eval probe that
  flips a uniform and re-seeks proves nothing; a post-seek uniform flip does not redraw either.
  Judge by stills, not by canvas copies.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be
  cropped FULL RES (out/t77/cmp.py pattern, or a NEAREST 6x crop) before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek; any code reading a rider
  mesh's material must tolerate a non-array.**
- **s366: the board mesh is a Material ARRAY [paint, wall]; swap paint.map via userData.paint.
  The board group's userData.mesh is the single mesh.**
- **s366: setBoardStyle's texture cache key is style+crimson; BOARD_VARIANTS has no lit flags.**
- **s366: objects.beanie (and every thing group) carries a HIDDEN map-model subtree with
  MeshBasicMaterial meshes at absurd coordinates - any traverse probe must filter .visible
  along the parent chain and skip Sprites.**
- **withLabel(group, mesh) RE-PARENTS the mesh into group - pass the group that must keep it.**
- **s360: the map-things child reset re-shows every direct child of every object from its init
  visibility; any new near/far variant pair must set userData.nearFar on both.**
- **s359: TURNED's normals include the rib gradient; a rib function must be defined at th - eps
  and per-rib indices wrap modulo n twice, or NaN normals -> black bloom tiles.**
- **s359: the beanie's alike is 7.4-7.5 on purpose (knit ribs); do not "fix" with albedo.**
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
  MATERIAL. Cloth albedo (capybara.js setRGB) is the hue lever; do not re-inflate T74_BOOT_F
  without out/t74/measure.py.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is
  placed.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius. paint() applies bg() itself -
  callbacks return DISPLAY 0-255.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0
  kills fill; userData.nofill skips; shadeFill runs at init AFTER makeCapybara; MeshBasicMaterial
  not filled. Materials that already have emissive are SKIPPED entirely; very dark materials get
  k>1, clamped cut = 1, albedo zero unless fillT is set small. A mapped material's fill colour
  is frozen at init from the first map - the board paint carries an explicit fillCol.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame
  is a miss (cap 2).**
- **withLabel halo is sized from the mesh boundingBox; the labels gate projects userData.label.
  mesh's vertices and measures bright pixels INSIDE that projected box against the keys label
  box.**
- **Bisect trick that works (s362): Object.defineProperty(obj, "visible", {get:()=>false,
  set:()=>{}}) survives applyShot's per-frame visibility resets; re-seek inside the same eval.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; a raised model must keep its foot
  lumps sunk. place/size boxes clamp v.y at 0 for the eight close things (gift snowman bauble
  stocking bell beanie house - NOT the wreath).**
- **s363: calibrate px/m before converting a px box error to model units.**
- **s363: `compare` and `still` take f-PREFIXED frames; `still` writes shots/still/NNNN.jpg. The
  compare sheet file is moments-<zoom>-1.jpg and OVERWRITTEN by the next compare.**
- **s364: ExtrudeGeometry bevelSize grows the slab OUTWARD - keep 0.02. (s372: and it grows the
  SHAPE PLANE by bev.)**
- **s364: the wreath's `sits` lower bound is -0.5%; the hidden back skirt arc keeps the gate.**
- **s364: a knit texture tiles per boot UV - count the columns on screen before trusting a rib
  change.**
- **s364: keys `lit` for the wreath is [323,339] - the name glows at 327 in the remake ON
  PURPOSE.**
- **s365: a canvas picture's canvas axes map to a BoxGeometry face as u->local x, v->local z.**
- **s365: `alike` cap is 2 misses and wreath 10.3 + beanie 7.4 spend them - any new look change
  on a THIRD thing must not push its score over the cap; run check before believing a look win.**
- **s365: the touch gate's boardShade must not be lab-red itself or it moves the measured edge -
  with the calibrated colours the CORE is lab-red on purpose (that is the anchor).**
- **s375: `node tools/film.mjs eval "<js>"` wraps words[0] in `(async () => (EXPR))()` - words[0]
  must be ONE expression (a single quoted argv word may contain spaces, but no top-level `;`
  or `return`): write statements as `(() => { ...; return x; })()`. A broken expression dies
  with the same "SyntaxError: missing ) after argument list" as the template-literal trap.**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t77fix/cmp.py** - s375's before/after of the string fix: needs out/t77fix/before/ and
  after/ JPEGs of the same frames; diffs them, crops the changed bbox at 3x NEAREST, before on
  top / after below -> out/t77fix/cmp-<frame>.png. The string-fault proof.
- **out/t77fix/cmp-*.png, before/, after/** - the five frames' before/after crops (s375).
- **out/t78/cropsnow.py** - s374's 3x NEAREST snow crop-compare: `python3 out/t78/cropsnow.py
  <frame> <x> <y> <w> <h>` writes out/t78/snow-<frame>.png (original left / remake right) from
  reference/frames/NNN.jpg over shots/still/NNNN.jpg. The T78 Done-when look.
- **out/t78/snow-<frame>.png** - the 14 T78 Done-when snow crops (s374).
- **out/t74/measure.py** - replays the cloth gate's dots()/pct()/lab() for the 19 cloth frames.
- **out/t77/cmp.py** - crops original over remake at 3x from out/t77/box77b.json (board frames).
- **out/t77/band.py, gate.py, gate16.py, prof16.py** - board shade measurement/replica/profile.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (ALWAYS seek first; t is SECONDS at
  FPS=30; the js must be ONE word - `(() => { ... })()`). THREE from window.__dbg.THREE;
  window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider; window.__contact.
  Raycaster: filter to meshes and remember the hidden map-subtree trap.
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM
  --boxes`; `object <name>`; `check` authoritative ~2 min, timeout 400, write out/check-*.log.
  Reference crops: reference/frames/NNN.jpg (THREE digits: 375.jpg exists, 054.jpg does not).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- Beanie alike 7.4 (ribs), bauble f163 cap reads a shade smaller/narrower at 3x, snowman box
  ~5% narrow, thingH contamination ~1 px, boot per-shot medians: S06/S12 off AND S10/S15
  blue-side medians 15-19 Lab low in G (s372, no gate fails so T74_BOOT_F untouched), S07 keys
  dots absent, S07 186 stocking sweep, S09 far banner ~65 px low, S10 354 raised arm, S11 361/366
  sky top, S15 band/plume, f540 post-tip, f354 rust hem, remake trees denser in S04, bell/wreath
  things clusters, S13 stocking-over-far-wreath visual overlap, bell head palmette ornament
  missing, bell band wings flat at 180 deg, bell gold one step light, wreath alike 10.1, wreath
  needle granularity and top bow loops slightly angular, stocking cuff still a little plate-like,
  far bell one step pale butter at 3x + knob lacks the bright specular core + skirt reads pale
  (T82 item 4), S16 f540 y+13..+19 on house/bell/wreath (f540 is a doubled picture - compare
  f539/f541), house roof tiles a touch coarser than the original's feathery scallops.
- s374: at the three closest snow shots (f330 f375 f378, S10/S11) the remake's mottle reads a
  touch more directional (soft diagonal banding) than the original's rounder mottles at 3x - the
  accepted close-range skin residual (task's K/A numbers, j=4/5 at v=1 close in), inside the
  snow gate (x1.31), all snow/soft/shade gates PASS. Left as typed.
- s366: board deck prints sparser than the original's dense flower clusters at f374; board
  middle medians up to ~15 off the PART 1 table under a crude mask.
- s367: the remake board's side wall reads pinker than the original's cream-brown at 3x.
- s368: at f77 the shade's mid zone reads a touch bluer/pinker than the original's mauve.
- s370: the contact band renders a step paler and pinker on some frames; at f158 the T49 spray
  cloud covers the band's middle; the remake lacks the original's left-side spray at f104/f118
  (spray density/position = T49/T79).
- s369: touch residuals INSIDE budget, left: f444 f450 tcDark (S12 dive); the 6-7 tcMat frames
  (108 144 384 392 463 483 487); the 13 tcBad; wreath 455 tcWide.
- s371: the beanie cap renders ~54 px at f372 vs the original's ~45-49.