# Handoff

## Current state (session 371 end)

**T77c is [~] PARTIAL: all five PART 0 corrections are CODED but NOT VERIFIED - no `check` run,
no done-when sheets, no measure.py since the edits. The page seeks clean at f54/96/163/200/321/372
(one eval, zero errors). The session-start baseline was `check` 69/69 exit 0 (out/check-t77c-base.log)
on the pre-edit tree; that is the bar the next run must match or beat.**

What s371 changed (committed):
1. **Boots** (capybara.js + main.js): the upper's base albedo back to linear (.0110 .0180 .058)
   (was s354's (0.011,0.020,0.040)), fillT .030 / fillCol #3a4170 / noCut unchanged; shaftMat set
   to "#1f2445", soleDarkMat to "#1b1c22" (the task's explicit final values); main.js T74_BOOT_F
   is now the per-shot RED/GREEN/BLUE table (S04 .88 .90 .80 | S05 .55 .45 .65 | S06 .68 .92 .86 |
   S07 2.4 1.9 1.25 | S08 2.1 1.85 1.15 | S09 2.1 1.6 .85 | S10 1.52 1.35 .95 | S11 .85 1.05 .85 |
   S12 .70 .76 .58, from f418 1.70 1.38 .95 | S13 .70 .85 1.0 | S14 1.55 1.65 1.10 | S15 1.45 1.40
   .90, after f508 .60 .42 .62 | others 1 1 1) and applyRiderT74 multiplies the UPPER's colour AND
   fillEm per channel only - shaft and dark keep their bases, the sole light line keeps its
   seven-shot rule. Medians to reach (upper): S07 97 109 148, S08 76 80 130, S10 61 63 109,
   S15 55 68 111.
2. **Gift** (gift.js): the lid's .009 pillow removed - `roundedBox(0.712,0.116,0.652,0.012,0.012)`
   flat, so the two bands crossing the lid top (0.003 proud) show; knot SphereGeometry 0.018 ->
   0.036 (scale (1,0.944,0.888) kept = .072 x .068); rib and silk are MeshPhysicalMaterial with
   metalness 0 and specularIntensity .25 / .30 (the metalness made the right tail glare pink).
   The now-unused `pillow()` helper is left in the file.
3. **Beanie** (beanie.js): brim TURNED sides 448, crown 320 (a rib needs 8 sides of its own -
   kit.js header said so all along); the name tag: widthShare .99, fill .96, thetaLength 2.06
   (thetaStart -1.03), aspect (1.028*2.06)/0.392 - solved from a probe (see Next step numbers) to
   put the word at x ~120..365 at f372 and fill its picture width; the cap then renders ~54 px vs
   the original's ~45-49 (accepted, task gives no cap number). Pompom: smooth 32x24 sphere +
   bumpMap fluffyTexture(77) bumpScale 2 (geometric lumps removed).
4. **Snowman pompom** (snowman.js): smooth 24x18 sphere with its own material (#cfc4c8, roughness
   .9, fillT .12) + fluffyTexture(78) bumpScale 2 (the shared `white` material keeps the stripes).
5. **Bauble cap** (bauble.js + kit.js): TURNED's `edge` now accepts (theta, y) and lifts EVERY row
   for a 2-arg function (1-arg keeps the old first-row-only behaviour; only the bauble used it);
   the cap's edge = 0.095 x (1 - |cos 6 theta|) x clamp((1.0 - y)/0.07, 0, 1) for y < 1.0.
6. **kit.js**: new export `fluffyTexture(seed, spots=900, size=512, rLo=4, rHi=14)` - ~900 soft
   light/dark radial spots, RepeatWrapping, repeat 3x2.

## Next step (next session)

**T77c verification, in this order:**
1. `node tools/film.mjs check > out/check-t77c-sNNN.log 2>&1; tail -3` (timeout 400). Baseline
   69/69. Watch `cloth` (pooled boot median <= 13 Lab vs #314371 - the RGB factors changed every
   boot's colour; measure.py below), `feet`, `alike` (beanie 7.5 is one of the two allowed misses -
   the pompom/word changes must not push snowman or a third thing over), `labels` (the beanie tag
   got wider/taller), `things`, `skin`.
2. Render the 19 cloth frames + the done-when frames and measure: `node tools/film.mjs still
   f21 f39 f49 f90 f162 f222 f258 f300 f309 f321 f399 f471 f477 f483 f492 f498 f504 f507 f510 f54
   f163 f200 f372 --samples 8` then `python3 out/t74/measure.py` for the pooled median and the
   per-shot boot medians (S07 has NO cloth dots in keys.json - place ~8 dots by eye on the upper
   at f204 with the same 8x8/32nd-percentile sampling to check S07 97 109 148).
3. Look at the five done-when corrections at 3x (out/t77/cmp.py pattern or `compare fN --boxes`):
   f54 gift (lid flat + bands crossing + knot + no pink glare on the tails), f163 bauble cap
   (scalloped lower edge flares, no fold), f200 + f321 boots (upper medians, blue not navy-black),
   f372 beanie (word x ~120..365 filling the brim, broad smooth ribs not melon spikes, fluffy
   pompom). Adjust within the task's numbers only if a gate fails.
4. Then tick T77c [x], and T78/T79/T82 remain.

**Beanie word probe numbers (already measured, do not re-probe):** projection of the tag surface
at f372, span px vs edge angle theta (rad): 0.6->165.6, 0.65->177.1, 0.7->188.2, 0.75->198.7,
0.8->208.6, 0.85->217.9, 0.9->226.6, 0.95->234.7, 1.0->242.1, 1.05->248.8, 1.1->254.9, 1.15->260.3,
1.2->265, 1.3->272, 1.5->278.2 (silhouette). w96 = 533.5. Height-limited regime: theta_e =
1.0584 x fill; width-limited needs fill >= 1.0082 x W/1000. Current typed values (fill .96,
thetaLength 2.06) sit at the boundary of both regimes - if the f372 sheet shows the word short,
raise thetaLength a hair (W >= 952 keeps it height-limited) rather than fill.

## Still open

T77c (verification only), T78, T79, T82.

## Carry-forward gotchas (still apply)

- **s371: T77c's five corrections are coded but UNVERIFIED - the first thing the next session does
  is the check and the five sheets; do not add more code changes before that.**
- **s371: beanie tag solve - span/cap/width-fill are over-constrained on a brim-glued tag; the
  probe curve above is the only truth; fill controls the span in the height-limited regime and
  thetaLength controls how much of the canvas width the word fills.**
- **s370: the original's board shade is a tight dark core (L~30-55, ~4-8 px) PLUS a per-frame
  mauve band (depth 2-90 px, darkness 20-34 L). Do not collapse it to one smoothstep reach: the
  plateau falloff (full over the inner 35% of R) and BAND_REACH in main.js are what fit; a
  smoothstep from 0 renders a gradient that brightens by ~10 px and the board reads floating.**
- **s370: out/t77/band.py re-measures [frame, depth, strength] on the ORIGINAL (min L over
  [3..D] as the band, (far-band)/16 as the strength); gate16.py and prof16.py run the gate
  replica / profile with out/t77/box77b.json's box for BOTH images (the 16 Done-when frames are
  NOT key frames - the gate never measures them, only the 88 board key frames).**
- **s369: the touch gate's budgets are 20% (tcDark/tcMat/tcWide) and 40% (tcBad), NOT zero. CLOTH=1
  check prints every frame's o/m/O/M/so/sm. s370's margins: tcMat 6/13, tcDark 2/13, tcBad 13/19.**
- **s368: the touch gate anchors on the lowest lab-red (a>20, L<60) pixel per column; the shade
  core must render deep crimson lab-red (now (0.16 .03 .13) at full strength: L~35-45, a~30-40).
  What must not happen is red BESIDE the board (tcMat) or beyond the reaches (tcDark).**
- **s368: the shade line is the lower convex hull of all projected board vertices (hidden rings
  lie inside it); monotone chain in screen coords pops on cross >= 0. A crimson-only pixel mask
  underestimates the silhouette - judge by eye at full res or by the hull.**
- **s368: BOARD_SHADE entries tables can hold ONE entry (S02) - boardShadeAt guards it.**
- **s367: `Vector3.applyMatrix4` DIVIDES by w - never apply a projection matrix twice or read
  `.w` off a Vector3; go world -> matrixWorldInverse (w=1, near check z > -cam.near) ->
  projectionMatrix (gives NDC directly).**
- **s367: applyShot REWRITES contact.boardLine.on/pts/dark/pink every seek - an eval probe that
  flips a uniform and re-seeks proves nothing; and a post-seek uniform flip does not redraw either
  (the canvas readback came back empty in s370 - judge by stills, not by canvas copies).**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be cropped
  FULL RES (out/t77/cmp.py pattern, or a NEAREST 6x crop like out/t77/z158-edge6x.png) before
  judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek; any code reading a rider
  mesh's material must tolerate a non-array (use [].concat(...).find(m => m.userData.paint)).**
- **s366: the board mesh is a Material ARRAY [paint, wall] with geometry groups in strip-major
  order; swap paint.map via userData.paint, never material[0] blindly. The board group's
  userData.mesh is the single mesh (111 rings x 23 vertices; ring i at vertices i*23..i*23+22).**
- **s366: setBoardStyle's texture cache key is style+crimson; BOARD_VARIANTS has no lit flags.**
- **s366: objects.beanie (and every thing group) carries a HIDDEN map-model subtree with
  MeshBasicMaterial meshes at absurd coordinates - any traverse probe must filter .visible along
  the parent chain and skip Sprites, or it grabs the wrong mesh (s371 lost one probe to this).**
- **withLabel(group, mesh) RE-PARENTS the mesh into group - pass the group that must keep it and
  copy userData.label up.**
- **s360: the map-things child reset re-shows every direct child of every object from its init
  visibility; any new near/far variant pair must set userData.nearFar on both.**
- **s359: TURNED's normals include the rib gradient; a rib function must be defined at th - eps and
  per-rib indices wrap modulo n twice, or NaN normals -> black bloom tiles.**
- **s359: the beanie's alike is 7.5 on purpose (knit ribs); do not "fix" with albedo.**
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
  (s371: now per CHANNEL on the upper only). Cloth albedo (capybara.js setRGB) is the hue lever;
  do not re-inflate T74_BOOT_F without out/t74/measure.py.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is
  placed.**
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
- **withLabel halo is sized from the mesh boundingBox; the labels gate projects
  userData.label.mesh's vertices and measures bright pixels INSIDE that projected box against the
  keys label box.**
- **Bisect trick that works (s362): Object.defineProperty(obj, "visible", {get:()=>false,
  set:()=>{}}) survives applyShot's per-frame visibility resets; re-seek inside the same eval.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; a raised model must keep its foot lumps
  sunk. place/size boxes clamp v.y at 0 for the eight close things (gift snowman bauble stocking
  bell beanie house - NOT the wreath).**
- **s363: calibrate px/m before converting a px box error to model units: at f273 the bell runs
  ~440-500 px/m, NOT the 281 of a 7 m guess.**
- **s363: `compare` and `still` take f-PREFIXED frames; `still` writes shots/still/NNNN.jpg. The
  compare sheet file is moments-<zoom>-1.jpg and OVERWRITTEN by the next compare.**
- **s364: ExtrudeGeometry bevelSize grows the slab OUTWARD - keep 0.02.**
- **s364: the wreath's `sits` lower bound is -0.5%; the hidden back skirt arc keeps the gate.**
- **s364: a knit texture tiles per boot UV - count the columns on screen before trusting a rib
  change; 3x6 tiles mip-averaged the stocking's knit into vinyl.**
- **s364: keys `lit` for the wreath is [323,339] - the name glows at 327 in the remake ON PURPOSE.**
- **s365: a canvas picture's canvas axes map to a BoxGeometry face as u->local x, v->local z.**
- **s365: `alike` cap is 2 misses and wreath 10.3 + beanie 7.5 spend them - any new look change on
  a THIRD thing must not push its score over the cap; run check before believing a look win.**
- **s365: the touch gate's boardShade must not be lab-red itself or it moves the measured edge -
  with the calibrated colours the CORE is lab-red on purpose (that is the anchor).**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t74/measure.py** - replays the cloth gate's dots()/pct()/lab() on shots/still/NNNN.jpg for
  the 19 cloth frames (pooled median vs #314371, limit 13 Lab; per-shot medians vs the T74 table).
- **out/t77/band.py** - measures the ORIGINAL's shade [frame, depth D, strength s] per board frame.
- **out/t77/gate.py / gate16.py / prof16.py** - numpy boardShade replica / profile runs.
- **out/t77/cmp.py** - crops original over remake at 3x from out/t77/box77b.json into
  out/t77/cmp-<frame>.png (regenerate after every still render).
- Probe recipe: `node tools/film.mjs eval "<js>" --t T` (ALWAYS seek first; t is SECONDS at
  FPS=30). THREE from window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>;
  window.__rig.rider; window.__contact. Remember the hidden map-subtree trap when traversing.
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM --boxes`;
  `object <name>`; `check` authoritative ~2 min, timeout 400, write out/check-*.log; `CLOTH=1
  check` also prints the touch per-frame board list. Reference crops: reference/frames/NNN.jpg
  (THREE digits: 372.jpg, 054.jpg does not exist - check with ls).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- Beanie alike 7.5 (ribs), bauble f163 pattern, snowman box ~5% narrow, thingH contamination ~1 px,
  boot per-shot medians S06/S12 off (pre-T77c), S07 186 stocking sweep, S09 far banner ~65 px low,
  S10 354 raised arm, S11 361/366 sky top, S15 band/plume, f540 post-tip, f354 rust hem, remake
  trees denser in S04, bell/wreath things clusters, S13 stocking-over-far-wreath visual overlap,
  bell head palmette ornament missing, bell band wings flat at 180 deg, bell gold one step light,
  wreath alike 10.3 (at most 10, one of the two allowed misses), wreath needle granularity and top
  bow loops slightly angular, stocking cuff still a little plate-like, far bell one step pale
  butter at 3x + knob lacks the bright specular core + skirt reads pale (T82 item 4), S16 f540
  y+13..+19 on house/bell/wreath (f540 is a doubled picture - compare f539/f541), house roof tiles
  a touch coarser than the original's feathery scallops.
- s366: board deck prints sparser than the original's dense flower clusters at f374; board middle
  medians up to ~15 off the PART 1 table under a crude mask (f158 +17 R, f236 -15 R).
- s367: the remake board's side wall reads pinker than the original's cream-brown at 3x.
- s368: at f77 the shade's mid zone reads a touch bluer/pinker than the original's mauve.
- s370: the contact band renders a step paler and pinker than the original's grey-mauve on some
  frames (f158 band L 64-77 vs 57-62); at f158 the T49 spray cloud covers the band's middle; the
  remake lacks the original's left-side spray at f104/f118 (spray density/position = T49/T79).
- s369: touch residuals INSIDE budget, left: f444 f450 tcDark (S12 dive); the 6 tcMat frames
  (60 108 144 392 463 483 - dark beside the ends, likely the board's shadow or a nearby thing);
  the 13 tcBad (S01 f0-39 which has NO board shade by the task's table, plus 84 204 211 309 315
  339 342 weak-shade frames); wreath 455 tcWide.
- s371: the beanie cap renders ~54 px at f372 vs the original's ~45-49 (the span/width-fill/cap
  triple is over-constrained; span and width-fill were chosen over cap height).