# Handoff

## Current state (session 369 end)

**T77b is [~] PARTIAL but the GATE NOW PASSES: `check` is 69/69 (out/check-t77b-s369-cap.log,
exit 0, 0 FAIL lines, `errors none on the console`, `touch` PASS). What s369 fixed was the SHADE
REACH. What is left is only the Done-when VISUAL sheets (look at them first next session).**

What s369 did (committed after this handoff):
1. **The reach was the whole problem.** At session start `check` was 68/69 with only `touch`
   failing: tcDark (shade still dark 7-10% of the board's box below its lower edge) missed 18/68
   and tcMat (dark patch beside the board's ends) 15/68; the code allows each a 20% budget
   (<=13), so both failed. (The old handoff's "0 misses allowed" was WRONG - see the gate below.)
2. **Diagnosis.** Built `out/t77/gate.py` - a faithful numpy replica of the tool's `boardShade`
   (verified: its `line`/`left` match the gate's CLOTH numbers to <1 on f72/f77/f488; its `side`
   is only a proxy because the gate uses the remake's OWN box while the replica uses the keys box)
   and `out/t77/profile.py` (the L-profile below the lowest lab-red pixel). The ORIGINAL's board
   shade is a THIN contact line: L recovers from ~45 at the anchor to ~85 (bright snow) by 8-14 px
   below the edge, on every board size (n 87-156). The remake's was a BROAD gradient (still ~40 L
   down at 14 px, bright only by 55-70 px) because the task table's reaches (37-62 px) are ~4x the
   original's. A uniform scale could NOT fix it: the table's reaches vary 7-62 with no pattern (the
   small ones at small n already matched the original), so f405 (table reach 7) needed a LONG reach
   for tcBad while f77 (table 62) needed a SHORT one for tcDark.
3. **The fix (src/main.js).** `const SHADE_CAP = 0.09;` above BOARD_SHADE. In applyShot, while
   projecting the board's vertices the code now also tracks their bounding box and computes
   `nPx = max(xExtent, yExtent)` (the board's own pixel size = the gate's n = max box w/h); then
   `reach = min(tableReach, SHADE_CAP * nPx)` for BOTH the dark and the pink reach
   (`L.dark.set(dS, rD)`, `L.pink.set(pS, rP)`). This keeps the table's small reaches (already
   ~0.08-0.09 n) and pulls the large ones to a thin line on every board size. The strengths, the
   s368 mix colours and the s368 hull line are UNTOUCHED.
4. **Result.** `check` 69/69, touch PASS: tcDark 1/68 (f444 19 vs thr 15), tcMat 8/68 (114 339 342
   372 405 414 463 483), tcBad 9/48 (0 9 21 31 32 39 60 315 384), tcWide 1/54 (wreath 455) - all
   inside their budgets.

## The touch gate, decoded (tools/film.mjs window.boardShade ~line 193, rule ~line 547)

Per board key frame it runs boardShade() on the ORIGINAL frame (with the KEYS box) and on our
render (with OUR measured box); both must return non-null. Per column x in [box.x0+0.12w,
box.x2-0.12w] step 2 it finds the **lowest pixel with lab a>20 AND lab L<60** ("red", needs >=3 red
pixels in the column or the column is skipped) and measures L (CIE lightness):
- `line` = L(far: 36-50% of n below that red pixel) - mean(L(1-3% below it)) -> o / m
- `left` = L(far) - mean(L(7-10% below it)) -> O / M
- `sides` = at edge height (box.y1-0.45h .. box.y1-0.08h), per side the row difference
  median(L(30-45% of n away)) - median(L(4-10% away)) from the last red pixel; take the MIN over
  the two sides -> so / sm.  n = max(box w,h).
Rules (LIMIT.touchFrom=12, touch=0.35, touchShare=0.6, touchLeft=10, touchWideMiss=0.2):
- tcLine = frames with o >= 12.  tcBad = of those, m < 0.35*o.  Budget: tcBad <= 0.4*tcLine (~19).
- tcDark = M > max(10, O+8).  Budget: <= 0.2 * (board frames) (~13).
- tcMat = sm > max(10, so+6).  Budget: <= 0.2 * (board frames) (~13).
- tcWide (things' feet, fn "under") = M > max(10, O+4).  Budget: <= 0.2 * (thing frames) (~10).
So the budgets are 20%/40%, NOT zero. `CLOTH=1 node tools/film.mjs check` prints
`board <f> line o/m left O/M side so/sm` for every board frame (line ~545) - USE THIS to tune.

## Next step (next session, in order)

1. **Look at the Done-when VISUAL sheets first** (the gate passes; this is the only T77b item
   left). `node tools/film.mjs still f62 f76 f104 f118 f158 f206 f236 f258 f291 f306 f332 f354
   f374 f462 f480 f501 --samples 16`, then `python3 out/t77/cmp.py 62 76 104 158 206 258 291 306
   354 374 462 480 501` and LOOK at every out/t77/cmp-*.png at 3x. The shade must BEGIN AT the
   board's lower edge with NO light gap, reach not too far in, and the board must NOT read as
   floating (the user's one wish). SHADE_CAP=0.09 is gate-driven, not yet eye-verified: if the thin
   shade reads too thin / the board floats, raise SHADE_CAP a little (0.10-0.12) and re-run
   `CLOTH=1 node tools/film.mjs check` (tcDark/tcMat have budget to absorb a longer reach; keep
   tcDark <= 13 and tcMat <= 13). Also glance 2-3 other shots (compare S06, S10) - the shade
   darkens snow inside thing boxes too and the `alike` cap (2 misses, wreath 10.4 + beanie 7.5
   spent) must not be pushed over.
2. When the sheets are happy: tick T77b [x] and go to **T77c** (PART 0 corrections: boots
   per-channel RGB factors on the upper only - base linear (.0110 .0180 .058), fillT .030 fillCol
   #3a4170 noCut, shaft #1f2445, sole #1b1c22, per-shot factors in the task text; gift lid pillow
   .009 / knot .072x.068 / ribbon specularIntensity .25 metalness 0; beanie 448/320 sides broad
   folds + word full width (f372 x 120..365); pompoms fluffy height picture ~900 spots 4-14 px on
   512x512 repeated 3x2 strength 2; bauble cap scallop lift every wall point below y 1.0
   proportional, .095 x (1 - |cos 6 theta|) at y .93 -> 0 at 1.0). The T74 per-shot factor
   machinery is main.js T74_BOOT_F/applyRiderT74; out/t74/measure.py replays the cloth gate.

## Still open

T77b (the visual sheets above), T77c (PART 0), T78, T79, T82. (An outside commit during s369
merged the old T80 far-bell and T81 f540 into a new **T82** - bell / wreath name band / stocking
cuff / far bell, and says T81 needs NO work: f540 in the original is a doubled picture, compare
f539/f541 instead. Read T82 in tasks.md before touching the bell.)

## Carry-forward gotchas (still apply)

- **s369: the board shade's REACH must be a fraction of the board's own pixel size (SHADE_CAP*nPx
  in main.js), not the task table's fixed px - the table's 37-62 px renders a broad gradient that
  fails tcDark/tcMat; the original's shade is bright again by ~10-14 px. Tune with out/t77/gate.py
  (numpy replica of boardShade) before burning a full check.**
- **s369: the touch gate's budgets are 20% (tcDark/tcMat/tcWide) and 40% (tcBad), NOT zero. CLOTH=1
  check prints every frame's o/m/O/M/so/sm.**
- **s368: the touch gate anchors on the lowest lab-red (a>20, L<60) pixel per column; the shade
  core must render deep crimson. Under our blown-out exposure albedo multipliers of 0.05-0.08 are
  needed, not the task's 0.15 - the calibrated colours are in src/scene.js.**
- **s368: a per-ring "lowest vertex" line fails when a ring is hidden behind the board's body
  (rocker tips pointing away): use the lower convex hull of all projected vertices (hidden ones lie
  inside it). Monotone chain in screen coords pops on cross >= 0.**
- **s368: a crimson-only pixel mask underestimates the board silhouette (it misses the pinkish
  side-wall band); judge the silhouette by eye at full res or by the hull, not by a colour mask.**
- **s368: BOARD_SHADE entries tables can hold ONE entry (S02) - boardShadeAt guards it.**
- **s367: `Vector3.applyMatrix4` DIVIDES by w - never apply a projection matrix twice or read
  `.w` off a Vector3; go world -> matrixWorldInverse (w=1, near check z > -cam.near) ->
  projectionMatrix (gives NDC directly).**
- **s367: applyShot REWRITES contact.boardLine.on/pts/dark/pink every seek - an eval probe that
  flips a uniform and re-seeks to compare on/off proves nothing. Compare against a render with the
  code path disabled in the source, or probe one state only.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be cropped
  FULL RES (out/t77/cmp.py pattern) before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek; any code reading a rider
  mesh's material must tolerate a non-array (use [].concat(...).find(m => m.userData.paint)).**
- **s366: the board mesh is a Material ARRAY [paint, wall] with geometry groups in strip-major
  order; swap paint.map via userData.paint, never material[0] blindly. The board group's
  userData.mesh is the single mesh (111 rings x 23 vertices, ring i at vertices i*23..i*23+22;
  cross-section j=0..7 bottom face, 8..13 +z rim, 14..21 top face, 22 = seam copy of j=0; the
  tip rings collapse so j=0 there is the tip apex at local y +0.074).**
- **s366: setBoardStyle's texture cache key is style+crimson ("dash#44042f"); BOARD_VARIANTS has
  no lit flags any more.**
- **withLabel(group, mesh) RE-PARENTS the mesh into group** - pass the group that must keep it
  (stocking cuff group, house/bell inner groups) and copy userData.label up.
- **s360: the map-things child reset in main.js re-shows every direct child of every object
  from its init visibility; any new near/far variant pair must set userData.nearFar on both.**
- **s360: RIBBON's bulge is real now. Judge bows against the reference, not against old flat strips.**
- **s359: TURNED's normals include the rib gradient; a rib function must be defined at th - eps and
  per-rib indices wrap modulo n twice, or NaN normals -> black bloom tiles.**
- **s359: the beanie's alike is 7.5 on purpose (knit ribs); do not "fix" with albedo.**
- **s358: the snowman's world scale is internal (PART 1.08); BASE_SCALE is EMPTY. thingH uses
  Box3.setFromObject which IGNORES .visible - every thing's thingH is contaminated by its hidden
  map-child. Sink drop = (k-1)*thingH*s.**
- **s356: probes of F.objects[name] MUST filter .visible (walk the parent chain) AND skip Sprites.**
- **s356: bauble parts in parts of R under a scaled group; beanie in parts of B; both leans (gift
  .09 about z .30, beanie .15 about z .33) are built into the models. track() (Hermite, clamped)
  for place arrays; trackLinear ONLY for scalars and INSIDE its key range.**
- **s355: SINK_SHARE.bauble .075, snowman .085, bell .03, stocking .045, wreath .09. The sink block
  at the end of applyShot enlarges by 1/(1-share) about the base and lowers by (k-1)*thingH*s.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30. Boot factors are PER MATERIAL.
  Cloth albedo (capybara.js setRGB) is the hue lever; do not re-inflate T74_BOOT_F without
  out/t74/measure.py.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is placed.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius (mapthings wreath, untouched by T76).
  paint() applies bg() itself - callbacks return DISPLAY 0-255.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; shadeFill runs at init AFTER makeCapybara; MeshBasicMaterial not
  filled. shadeFill ALSO cuts albedo of every new material unless noCut. s365: materials that
  already have emissive (lit panes, the far bell's emissiveMap bronze) are SKIPPED entirely - their
  fillT/fillCol userData is inert; and very dark materials (lum ~0.01) get k>1, clamped cut = 1,
  albedo zero and a flat emissive look unless fillT is set small. s366: a mapped material's fill
  colour is frozen at init from the first map - the board paint therefore carries an explicit
  fillCol so the per-shot crimson swap does not move the fill.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is
  a miss (cap 2).**
- **withLabel halo is sized from the mesh boundingBox; the labels gate projects
  userData.label.mesh's vertices and measures bright pixels INSIDE that projected box against the
  keys label box - a hidden or displaced tag reads x~0.**
- **Bisect trick that works (s362): Object.defineProperty(obj, "visible", {get:()=>false,
  set:()=>{}}) survives applyShot's per-frame visibility resets; re-seek inside the same eval and
  read pixels from a 2D canvas copy of the WebGL canvas. applyShot RESETS objects[name].visible
  and the near/far children every seek - overrides on those do not stick.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; a raised model must keep its foot lumps
  sunk. place/size boxes clamp v.y at 0 for the eight close things (gift snowman bauble stocking
  bell beanie house - NOT the wreath), so sub-snow geometry is free ONLY for those.**
- **s363: calibrate px/m before converting a px box error to model units: at f273 the bell runs
  ~440-500 px/m, NOT the 281 of a 7 m guess.**
- **s363: `compare` and `still` take f-PREFIXED frames; `still` writes shots/still/NNNN.jpg
  (three-digit zero pad). The compare sheet file is moments-<zoom>-1.jpg and OVERWRITTEN by the
  next compare - regenerate before reading.**
- **s364: ExtrudeGeometry bevelSize grows the slab OUTWARD (cuff bevel 0.05 put its box +19 px);
  keep 0.02.**
- **s364: the wreath's `sits` lower bound is -0.5%: it may not float; with nothing buried under y0
  (trimmed needles, no snow torus) the hidden back skirt arc is what keeps the gate.**
- **s364: a knit texture tiles per boot UV - count the columns on screen before trusting a bump or
  rib change; 3x6 tiles mip-averaged the stocking's knit into vinyl.**
- **s364: keys `lit` for the wreath is [323,339] - the name glows at 327 in the remake ON PURPOSE.**
- **s365: a canvas picture's canvas axes map to a BoxGeometry face as u->local x, v->local z: draw
  a roof pattern so its stacking direction lands on the face axis that means "ridge-to-eave", or
  measure the rendered pitch before trusting the canvas.**
- **s365: `alike` cap is 2 misses and wreath 10.4 + beanie 7.5 spend them - any new look change on
  a THIRD thing must not push its score over the cap; run check before believing a look win.**
- **s367: the touch gate's boardShade must not be lab-red itself or it moves the measured edge -
  with the calibrated colours the CORE is lab-red on purpose (that is the anchor); what must not
  happen is red BESIDE the board (tcMat) or beyond the reaches (tcDark).**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t77/gate.py** - numpy replica of the tool's boardShade. `python3 out/t77/gate.py F1 F2 ...`
  prints `line o/m left O/M side so/sm` for ORIGINAL and REMAKE (keys.json board box for both; the
  remake's `side` is a proxy - the gate uses the remake's own box). line/left match the gate to <1.
  USE THIS to tune SHADE_CAP / the table without a full check; confirm with CLOTH=1 check.
- **out/t77/profile.py** - the L-profile below the lowest lab-red pixel (depths 0..120 px) for
  ORIGINAL and REMAKE; shows where the shade is too dark / too wide.
- **out/t77/cmp.py** - crops original over remake at 3x from out/t77/box77b.json (the board pixel
  boxes for the 16 Done-when frames, measured by eval). `python3 out/t77/cmp.py 62 76 ...`.
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; t is SECONDS at FPS=30). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider for
  the rider; window.__contact = the contact handle (boardLine now). Filter visible meshes yourself
  and skip Sprites. When projecting points, go matrixWorldInverse then projectionMatrix (NDC out).
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM --boxes`
  (sheets in shots/compare/); `object <name>`; `check` authoritative ~2 min, timeout 400, write
  out/check-*.log; `CLOTH=1 check` also prints the touch per-frame board list. Reference crops:
  reference/frames/NNN.jpg (three-digit zero pad).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; only SOME frames have keys boxes (the
  named T77 frames are NOT keyframes - out/t77/box77b.json holds the board pixel boxes for the 16
  Done-when frames).
- shots/ and reference/frames/ NOT in git.
- Keys boxes: bell 273 [14,416,299,783], 282 [39,440,279,742], 291 [118,440,334,719], 345
  [669,419,720,492] (clipped right), 354 [310,753,392,852], 366 none; wreath 315 [1,540,220,914],
  321 [255,517,595,818], 327 [354,509,659,772]; stocking 192 [284,550,622,820], 198 [339,545,632,777],
  212 [253,553,658,884]; house 540 [1,541,165,740].
- Colour measurement recipe that worked (s365/s368/s369): PIL crop of the keys box (or a cell of
  it) from reference/frames/NNN.jpg vs shots/still/0NNN.jpg, median or per-cell mean; lab per
  pixel as in out/t77/gate.py (the touch gate uses lab a>20 & L<60 for its red anchor).

## Residuals accepted, not tasks

- Beanie alike 7.5 (ribs), bauble f163 pattern, snowman box ~5% narrow, thingH contamination ~1 px,
  boot per-shot medians S06/S12 off, S07 186 stocking sweep, S09 far banner ~65 px low, S10 354
  raised arm, S11 361/366 sky top, S15 band/plume, f540 post-tip, f354 rust hem, remake trees denser
  in S04, bell/wreath things clusters (pre-existing), S13 stocking-over-far-wreath visual overlap,
  bell head palmette ornament missing, bell band wings flat at 180 deg, bell gold one step light,
  wreath alike 10.4 (at most 10, one of the two allowed misses), wreath needle granularity and top
  bow loops slightly angular (s364), stocking cuff still a little plate-like (s364),
  far bell one step pale butter at 3x + knob lacks the original's bright specular core + skirt
  reads pale (s365; now T82 item 4 owns the env-reflection / strip-fix), S16 f540 y+13..+19 on
  house/bell/wreath (s365; T81 needs no work - f540 is a doubled picture, compare f539/f541),
  house roof tiles a touch coarser than the original's feathery scallops (s365).
- s366: board deck prints sparser than the original's dense flower clusters at f374 (the task says
  "flakes and dashes where they are now" - kept as-is); board middle medians up to ~15 off the
  PART 1 table under a crude mask (f158 +17 R, f236 -15 R).
- s367: the remake board's side wall reads pinker than the original's cream-brown at 3x (dbg-77);
  not owned by T77b - glance at it when T77c or T78 next touches the board materials.
- s368: at f77 the shade's mid zone (12-32 px below the line) reads a touch bluer/pinker than the
  original's mauve and there is a pale pink glow within the 7 px `above` fade above the line.
- s369: touch residuals INSIDE budget, left: f444 tcDark (the one reach miss, S12 dive - may be the
  board's own shadow/underside, not the shader shade); the 8 tcMat frames (dark beside the ends -
  f372/f405/f414 have small reaches so their side dark is likely the board's shadow or a nearby
  thing, not the reach); the 9 tcBad (mostly S01 f0-39 which has NO board shade by the task's
  table, plus f60/f315/f384 weak-shade frames); wreath 455 tcWide.