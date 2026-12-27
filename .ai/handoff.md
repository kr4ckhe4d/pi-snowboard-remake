# Handoff

## Current state (session 373 end)

**T78 is [~] PARTIAL: PART 1 (the snow's skin) and PART 2 (the shade ovals + S09's no-sun-shadow)
are CODED and smoke-clean; PART 3 (the picture-space field refit, scripts/solve-snow.mjs) IS NOT
RUN and the check fails two lines until it is (out/check-t78-p12.log: 67/69 - only `shade`
(4 of 15 shots: S04 b -21, S05 darkest tenth 81, S07 b -23, S13 tenth 52/b -23) and `soft`
(15 of 90 frames, the ovals' dark patches) FAIL; everything else that passed at session start
still passes).** Baseline at session start: out/check-t78-base.log 69/69 exit 0.

What s373 did (committed):
1. **PART 1, the skin** (src/scene.js + src/main.js): new uniforms uSkinOn/uSkinK/uSkinA[6] on
   the ground shader; the six-size mottle block verbatim from the task (Q = (x, K z), rotate
   .7+1.9j, f = 5*2.05^j, +37.3j, d = quarter cell of (-.86,.5) turned by the same angle,
   px = 1758*cameraPosition.y/(K*f*dcam^2), v = smoothstep(1.5,3.5,px), e += A_j*v*(noise(q+d)
   - noise(q-d)), colour x (1+e*(1 1 .93)) / (1+e*(1.06 1 .84))); the old grain g is gated by
   (1 - uSkinOn) and the uLump block by uSkinOn < 0.5; ground.material.normalScale is set to
   (0,0) per skin shot and back to (0.55,0.55) otherwise in applyLight (three.js copies
   normalScale into the uniforms EVERY frame - vendor/three/build/three.module.js ~line 14961 -
   so no recompile). SKIN table in main.js next to LUMP/GLINT with the task's K and six A per
   shot; S10 swaps A at f301 (swap: 301). S01, S02, S12, S16, S17 keep the old three.
2. **PART 2, the ovals** (src/main.js): T78_OVALS table (13 windows over S03-S11, S13, S14;
   w = world oval [x z angle L W s], b = board oval [dx dz angle L W s dxEnd dzEnd]) +
   t78Ovals(mod, tf, bx, bz): window crossfade linear over the overlap span, b ovals lerp dx dz
   over the window and add the board's world x/z; called at the END of applyShot (board
   matrixWorld fresh from the riderOn block; rider.board.updateWorldMatrix(true,false) then
   matrixWorld.elements[12]/[14]). Shots WITHOUT a table skip the call entirely so S01/S02
   (updateS0102) and S15 (shadeFrame) keep their shade. S09 extras in t78Ovals: stocking oval
   (off .95, L .85, W .085, s .6) and bell oval (off .75, L .75, W .15, s .4) at the thing's
   foot + off*sz in world +x, angle 0, sz = the thing's mod.scale track value (only while
   > 0.01); strength NOT scaled (decisions.md). S09 sun: sun.shadow.intensity = 0 in applyLight.
3. **Verified**: 22-frame smoke seek across all shots clean; compare f76/f258 sheets looked at
   (the S09 wide band lands where the original's lies); 3x snow crops out/t78/snow-{76,258,375}
   .png looked at; snow-region texture std ratios original/remake: f76 1.29, f258 1.12, f375
   1.09, f108 0.74 (snow gate wants 0.4-2.5 - the skin's amplitude is fine as typed).

## Next step (next session)

**T78 PART 3, then the Done-when sheets, then check.**
1. Run `node scripts/solve-snow.mjs` (foreground; it is ~8 render passes of 108 frames at
   samples 4 - renders measured ~10 ms/seek this session, so expect a few minutes, NOT an hour;
   it writes src/snow-field.js and prints the mean Lab distance per shot per round). It re-fits
   the picture-space field on top of the new skin + ovals; that is what pulls `shade` and `soft`
   back (the stale field is why they fail now). Expected means: S03 2.4, S04 2.7, S06 2.5, S07
   1.9, S08 2.0, S09 2.0, S10 2.4, S11 2.7, S13 2.6, S14 1.7, S15 3.2. out/t37-orig.json is
   cached and the original never changes - it is reused, correct.
2. If `shade`/`soft` still fail after the refit: the ovals' strength/colour is the lever (the
   task's numbers were tried and passed WITH the refit, so first make sure the refit actually
   ran to 3 rounds and re-rendered); do not re-type the table before that.
3. Then the Done-when: at f57, f76, f92, f108, f148, f150, f184, f202, f246, f258, f291, f330,
   f375, f378 the snow looks like the original's at 3x (soft round mottles, no streaks, no net,
   wide soft shade in the same places) - crop-compare pattern out/t78/snow-*.png (reference/
   frames/NNN.jpg over shots/still/NNNN.jpg, 3x NEAREST); then `node tools/film.mjs check`
   (69/69, exit 0) and tick T78.
4. Optionally tick parent T77 [x] in the same session if T78 closes (its parts are all [x]).

## Still open

T78 (PART 3 + sheets + check), T79, T82.

## Carry-forward gotchas (still apply)

- **s373: T78 ovals are written at the END of applyShot and ONLY for shots in T78_OVALS - a
  shot outside the table must NOT call setShadeOvals (S01/S02 write theirs in updateS0102,
  S15 its shadeFrame in applyLight; a stray call would wipe them).**
- **s373: the shade/soft gates fail while the picture-space field is stale (it was fitted to
  the old grain+lump snow); only the solve-snow refit compensates the ovals' darkness.**
- **s373: three.js copies material.normalScale into the shader uniforms every frame (vendor
  build ~14961), so per-shot normalScale mutation needs no recompile; receiveShadow DOES change
  program parameters (avoid toggling it - sun.shadow.intensity = 0 was used for S09 instead).**
- **s373: solve-snow renders are ~10 ms/seek at samples 4 on this machine (measured); the whole
  3-round solve is minutes, not hours - do not fear running it in the foreground.**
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
- **s356: probes of F.objects[name] MUST filter .visible (walk the parent chain) AND skip
  Sprites.**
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

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t78/snow-<frame>.png** - s373's 3x NEAREST snow crops, original left / remake right,
  from reference/frames/NNN.jpg over shots/still/NNNN.jpg (the T78 Done-when look).
- **out/t74/measure.py** - replays the cloth gate's dots()/pct()/lab() for the 19 cloth frames.
- **out/t77/cmp.py** - crops original over remake at 3x from out/t77/box77b.json (board frames).
- **out/t77/band.py, gate.py, gate16.py, prof16.py** - board shade measurement/replica/profile.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (ALWAYS seek first; t is SECONDS at
  FPS=30; wrap in `(() => { ... })()`). THREE from window.__dbg.THREE; window.__dbg.
  {scene,camera,film}; F.objects.<name>; window.__rig.rider; window.__contact. Raycaster:
  filter to meshes and remember the hidden map-subtree trap.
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
  missing, bell band wings flat at 180 deg, bell gold one step light, wreath alike 10.3, wreath
  needle granularity and top bow loops slightly angular, stocking cuff still a little plate-like,
  far bell one step pale butter at 3x + knob lacks the bright specular core + skirt reads pale
  (T82 item 4), S16 f540 y+13..+19 on house/bell/wreath (f540 is a doubled picture - compare
  f539/f541), house roof tiles a touch coarser than the original's feathery scallops.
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
- s373: at f375 the remake's mottle reads finer-grained than the original's at 3x (the j=4/5
  sizes sit at v=1 at close range per the task's own fade formula); texture std ratios are
  inside the snow gate, left as typed.