# Handoff

## Current state (session 372 end)

**T77c is [x] DONE and the parent T77's three parts are all verified (s366 a, s370 b, s372 c) -
the parent line is still [~] only because the loop rule says tick one task per session; a later
session may re-verify and tick it.** `check` 69/69 exit 0 twice this session (out/check-t77c-s372.log
pre-gift-fix, out/check-t77c-s372b.log after), baseline out/check-t77c-base.log: only the cloth
detail line moved (boots #41497b vs baseline #3a4377, original #314371) and it PASSES at pooled
4.8 Lab (limit 13; baseline was 10.3). touch/things/alike/labels/colour differ from baseline only
inside their budgets (tcMat list swaps a frame, bauble 9->8%, beanie alike 7.5->7.4, colour worst
13.5->13.6 < 17).

What s372 did (committed):
1. **Verified the five PART 0 corrections at their done-when frames (3x sheets):** f54 gift, f163
   bauble cap (scalloped flare edge, no fold), f200 + f321 boots (blue upper, dark sole #1b1c22,
   shaft #1f2445, silver strap), f372 beanie (word x ~112-347 vs the 120-365 target, broad smooth
   crown folds, fluffy bump-mapped pompom).
2. **Fixed the real gift bug:** roundedBox's ExtrudeGeometry bevel grows the SHAPE PLANE (local x
   and y) by bev while depth stays exact (d-2bev+2bev=d), so the lid's top face is at y .562 and
   the sides at x .368 (lid) / .342 (box). The two lid-top bands (y .55), the five lid-top flakes
   (.5515) and the four side bands (x +- .356/.33) were BURIED in the paper and never rendered -
   that is why "the bands cross the lid top" could not be seen at f54. Moved onto the real faces:
   lid-top bands y .562 (x-band .742 long to wrap the wider lid), sides +- .368/.342, lid-top
   flakes .5635. z-facing bands and decals were already proud (z is not grown). f54 and object
   gift re-rendered and looked at: both bands cross the flat lid top, its flakes show, side bands
   show at 45/90/180.
3. **Boot upper medians measured three ways** (see decisions.md): pooled keys-dot 4.8; per-shot
   keys-dot S08 11.4 / S10 7.5 (inside the gate's 13); blue-filter region medians original-vs-
   remake S07 6.3 / S08 4.7 (faithful) but S10 15.3 / S15 19.5 - ours reads 15-19 Lab low in G
   against the original's warm-lit blue. T74_BOOT_F left as typed (handoff rule: adjust within the
   task's numbers only if a gate fails; none does).

## Next step (next session)

T78 (the snow's skin and the soft shade on it) is the next task in .ai/tasks.md; T79 and T82
follow. Optionally tick the parent T77 [x] first (its done-when is fully covered by T77a/b/c).
Nothing in T77/T77c is left open.

## Still open

T77 (parent tick), T78, T79, T82.

## Carry-forward gotchas (still apply)

- **s372: roundedBox(w,h,d,r,bev) = ExtrudeGeometry whose bevel grows the shape plane: solid is
  (w+2bev, h+2bev, d). Faces sit at x +- (w/2+bev), y +- (h/2+bev), z +- d/2. Anything placed at
  the nominal w/2 or h/2 (decals, ribbon bands) is buried. gift.js now carries the corrected numbers.**
- **s372: the S15 keys cloth dots sample our wide silver strap torus, not the upper (the original's
  straps are thinner) - per-shot S15 keys-dot medians are meaningless; use blue-filter (b-r>25,
  b-g>20, 25<L<85) region medians or hand dots on blue. out/t74/measure.py's per-shot TGT column is
  the OLD T74 table; the PART 0 table is S07 97 109 148, S08 76 80 130, S10 61 63 109, S15 55 68 111.**
- **s371: beanie tag solve - span/cap/width-fill are over-constrained on a brim-glued tag; the probe
  curve in the s371 handoff was the only truth; fill controls the span in the height-limited regime
  and thetaLength controls how much of the canvas width the word fills.**
- **s370: the original's board shade is a tight dark core (L~30-55, ~4-8 px) PLUS a per-frame mauve
  band (depth 2-90 px, darkness 20-34 L). Do not collapse it to one smoothstep reach: the plateau
  falloff (full over the inner 35% of R) and BAND_REACH in main.js are what fit.**
- **s370: out/t77/band.py re-measures [frame, depth, strength] on the ORIGINAL; gate16.py and
  prof16.py run the gate replica / profile with out/t77/box77b.json's box for BOTH images (the 16
  Done-when frames are NOT key frames - the gate never measures them).**
- **s369: the touch gate's budgets are 20% (tcDark/tcMat/tcWide) and 40% (tcBad), NOT zero. CLOTH=1
  check prints every frame's o/m/O/M/so/sm.**
- **s368: the touch gate anchors on the lowest lab-red (a>20, L<60) pixel per column; the shade core
  must render deep crimson lab-red. What must not happen is red BESIDE the board (tcMat) or beyond
  the reaches (tcDark).**
- **s368: the shade line is the lower convex hull of all projected board vertices; monotone chain in
  screen coords pops on cross >= 0. A crimson-only pixel mask underestimates the silhouette.**
- **s368: BOARD_SHADE entries tables can hold ONE entry (S02) - boardShadeAt guards it.**
- **s367: `Vector3.applyMatrix4` DIVIDES by w - never apply a projection matrix twice or read `.w`
  off a Vector3; go world -> matrixWorldInverse -> projectionMatrix (gives NDC directly).**
- **s367: applyShot REWRITES contact.boardLine.on/pts/dark/pink every seek - an eval probe that
  flips a uniform and re-seeks proves nothing; a post-seek uniform flip does not redraw either.
  Judge by stills, not by canvas copies.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be cropped
  FULL RES (out/t77/cmp.py pattern, or a NEAREST 6x crop) before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek; any code reading a rider
  mesh's material must tolerate a non-array (use [].concat(...).find(m => m.userData.paint)).**
- **s366: the board mesh is a Material ARRAY [paint, wall] with geometry groups in strip-major
  order; swap paint.map via userData.paint. The board group's userData.mesh is the single mesh
  (111 rings x 23 vertices).**
- **s366: setBoardStyle's texture cache key is style+crimson; BOARD_VARIANTS has no lit flags.**
- **s366: objects.beanie (and every thing group) carries a HIDDEN map-model subtree with
  MeshBasicMaterial meshes at absurd coordinates - any traverse probe must filter .visible along
  the parent chain and skip Sprites.**
- **withLabel(group, mesh) RE-PARENTS the mesh into group - pass the group that must keep it and
  copy userData.label up.**
- **s360: the map-things child reset re-shows every direct child of every object from its init
  visibility; any new near/far variant pair must set userData.nearFar on both.**
- **s359: TURNED's normals include the rib gradient; a rib function must be defined at th - eps and
  per-rib indices wrap modulo n twice, or NaN normals -> black bloom tiles.**
- **s359: the beanie's alike is 7.4-7.5 on purpose (knit ribs); do not "fix" with albedo.**
- **s358: the snowman's world scale is internal (PART 1.08); BASE_SCALE is EMPTY. thingH uses
  Box3.setFromObject which IGNORES .visible - every thing's thingH is contaminated by its hidden
  map-child. Sink drop = (k-1)*thingH*s.**
- **s356: probes of F.objects[name] MUST filter .visible (walk the parent chain) AND skip Sprites.**
- **s356: bauble parts in parts of R under a scaled group; beanie in parts of B; both leans are
  built into the models. track() (Hermite, clamped) for place arrays; trackLinear ONLY for scalars
  and INSIDE its key range.**
- **s355: SINK_SHARE.bauble .075, snowman .085, bell .03, stocking .045, wreath .09; the sink block
  at the end of applyShot enlarges by 1/(1-share) about the base and lowers by (k-1)*thingH*s.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30. Boot factors are PER MATERIAL
  (s371: per CHANNEL on the upper only). Cloth albedo (capybara.js setRGB) is the hue lever; do not
  re-inflate T74_BOOT_F without out/t74/measure.py.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is placed.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius. paint() applies bg() itself -
  callbacks return DISPLAY 0-255.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; shadeFill runs at init AFTER makeCapybara; MeshBasicMaterial not
  filled. Materials that already have emissive are SKIPPED entirely; very dark materials (lum ~0.01)
  get k>1, clamped cut = 1, albedo zero unless fillT is set small. A mapped material's fill colour
  is frozen at init from the first map - the board paint carries an explicit fillCol.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is
  a miss (cap 2).**
- **withLabel halo is sized from the mesh boundingBox; the labels gate projects userData.label.mesh's
  vertices and measures bright pixels INSIDE that projected box against the keys label box.**
- **Bisect trick that works (s362): Object.defineProperty(obj, "visible", {get:()=>false,
  set:()=>{}}) survives applyShot's per-frame visibility resets; re-seek inside the same eval.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; a raised model must keep its foot lumps
  sunk. place/size boxes clamp v.y at 0 for the eight close things (gift snowman bauble stocking
  bell beanie house - NOT the wreath).**
- **s363: calibrate px/m before converting a px box error to model units.**
- **s363: `compare` and `still` take f-PREFIXED frames; `still` writes shots/still/NNNN.jpg. The
  compare sheet file is moments-<zoom>-1.jpg and OVERWRITTEN by the next compare.**
- **s364: ExtrudeGeometry bevelSize grows the slab OUTWARD - keep 0.02. (s372: and it grows the
  SHAPE PLANE by bev - see the first gotcha.)**
- **s364: the wreath's `sits` lower bound is -0.5%; the hidden back skirt arc keeps the gate.**
- **s364: a knit texture tiles per boot UV - count the columns on screen before trusting a rib change.**
- **s364: keys `lit` for the wreath is [323,339] - the name glows at 327 in the remake ON PURPOSE.**
- **s365: a canvas picture's canvas axes map to a BoxGeometry face as u->local x, v->local z.**
- **s365: `alike` cap is 2 misses and wreath 10.3 + beanie 7.4 spend them - any new look change on
  a THIRD thing must not push its score over the cap; run check before believing a look win.**
- **s365: the touch gate's boardShade must not be lab-red itself or it moves the measured edge -
  with the calibrated colours the CORE is lab-red on purpose (that is the anchor).**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t74/measure.py** - replays the cloth gate's dots()/pct()/lab() on shots/still/NNNN.jpg for
  the 19 cloth frames (pooled median vs #314371, limit 13 Lab; per-shot medians vs the OLD T74
  table - the PART 0 table is in the tasks.md T77 PART 0 text).
- **out/t74/dotsz-<frame>.png** - the keys cloth dots drawn on the remake still at 3x: use it to
  see WHEN a dot is on the upper and when on strap/sole/board (s372 used it for S08/S10/S15).
- **out/t77/cmp.py** - crops original over remake at 3x from out/t77/box77b.json into
  out/t77/cmp-<frame>.png (box77b.json holds only the 16 board frames; for other frames crop by
  hand as out/t77/cmpz-*.png).
- **out/t77/band.py, gate.py, gate16.py, prof16.py** - board shade measurement/replica/profile.
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (ALWAYS seek first; t is SECONDS at
  FPS=30; wrap in `(() => { ... })()` or a leading `const` is a SyntaxError). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider;
  window.__contact. Raycaster: filter to meshes (Sprites raise "Raycaster.camera" errors) and
  remember the hidden map-subtree trap.
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM --boxes`;
  `object <name>`; `check` authoritative ~2 min, timeout 400, write out/check-*.log; `CLOTH=1
  check` also prints the touch per-frame board list. Reference crops: reference/frames/NNN.jpg
  (THREE digits: 372.jpg, 054.jpg does not exist - check with ls).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- Beanie alike 7.4 (ribs), bauble f163 cap reads a shade smaller/narrower than the original's at 3x
  (the edge scallop itself is correct), snowman box ~5% narrow, thingH contamination ~1 px,
  boot per-shot medians: S06/S12 off (pre-T77c) AND S10/S15 blue-side medians 15-19 Lab low in G
  against the original (s372, no gate fails so T74_BOOT_F untouched), S07 keys dots absent (hand
  dots on the lit side read (88,86,128) ~10 Lab from the 97 109 148 target), S07 186 stocking sweep,
  S09 far banner ~65 px low, S10 354 raised arm, S11 361/366 sky top, S15 band/plume, f540 post-tip,
  f354 rust hem, remake trees denser in S04, bell/wreath things clusters, S13 stocking-over-far-wreath
  visual overlap, bell head palmette ornament missing, bell band wings flat at 180 deg, bell gold one
  step light, wreath alike 10.3 (at most 10, one of the two allowed misses), wreath needle granularity
  and top bow loops slightly angular, stocking cuff still a little plate-like, far bell one step pale
  butter at 3x + knob lacks the bright specular core + skirt reads pale (T82 item 4), S16 f540 y+13..+19
  on house/bell/wreath (f540 is a doubled picture - compare f539/f541), house roof tiles a touch
  coarser than the original's feathery scallops.
- s366: board deck prints sparser than the original's dense flower clusters at f374; board middle
  medians up to ~15 off the PART 1 table under a crude mask (f158 +17 R, f236 -15 R).
- s367: the remake board's side wall reads pinker than the original's cream-brown at 3x.
- s368: at f77 the shade's mid zone reads a touch bluer/pinker than the original's mauve.
- s370: the contact band renders a step paler and pinker than the original's grey-mauve on some
  frames; at f158 the T49 spray cloud covers the band's middle; the remake lacks the original's
  left-side spray at f104/f118 (spray density/position = T49/T79).
- s369: touch residuals INSIDE budget, left: f444 f450 tcDark (S12 dive); the 6-7 tcMat frames
  (108 144 384 392 463 483 487 - dark beside the ends, likely the board's shadow or a nearby thing);
  the 13 tcBad (S01 f0-39 which has NO board shade by the task's table, plus 84 204 211 309 315 339
  342 weak-shade frames); wreath 455 tcWide.
- s371: the beanie cap renders ~54 px at f372 vs the original's ~45-49 (span and width-fill were
  chosen over cap height).