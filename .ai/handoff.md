# Handoff

## Current state (session 368 end)

**T77b is [~] PARTIAL. The shade NOW LANDS at f77 (deep crimson lab-red core on the board's lower
edge) but `check` has NOT been re-run since the colour calibration and the Done-when sheets have
NOT been looked at. Start the next session with `node tools/film.mjs check > out/check-t77b-s369.log 2>&1; tail -1 out/check-t77b-s369.log` (timeout 400) and read the `touch` line.**

What s368 fixed (committed b8e8c04):
1. **Crash**: `boardShadeAt` died on S02 (its table has ONE entry: `T[1]` undefined) and took the
   whole check down with it (session-start check was an error, not 68/69). Fix:
   `if (T.length === 1) return T[0].slice(1);` in boardShadeAt (src/main.js).
   After the fix the session-start check was 68/69 with only `touch` failing
   (out/check-t77b-start2.log) - that was BEFORE the hull fix below.
2. **The line was wrong**: the per-ring "lowest projected vertex" rule (what the s367 code and the
   task text describe) picks, at frames like f77, the rocker TIP APEX of the nose and tail: those
   tips point away from the camera and are hidden behind the board's body, so their vertices
   project INSIDE the silhouette and the 16-point line came out as a hairpin across the deck
   (eval at f77 gave pts like [474,741],[466,751]...[417,814],[419,804],[433,788],[442,777]).
   FIXED in main.js applyShot: the line is now the **lower convex hull of ALL projected board
   vertices** (world y clamped to 0 under the snow, vertices behind the near plane skipped),
   resampled to 16 by arc length; module scratch `_hp/_hi/_hx/_hy` (Float64Array/Int32Array,
   grown if pos.count exceeds 4096). Monotone chain, screen coords y down: sort by (x,y),
   pop while `cross(h[k-2],h[k-1],p) >= 0`. f77 pts now
   [[415,811],[421,814],[430,812],[439,810],[447,806],[455,801],[463,796],[470,791],[478,786],
   [486,781],[493,776],[501,770],[506,763],[511,756],[516,748],[518,739]] - a smooth curve on the
   visible lower silhouette. Centre (0,0.047,0) projection and the on/dark/pink writes unchanged.
3. **The colours could never show**: with the correct line the task's mix colours
   (.15 .07 .18) dark / (1 .72 .76) pink multiply the snow albedo but our snow is blown out
   (sun 6.7, ACES 1.1), so they render PALE lavender / pale pink (lab L ~75-80, a ~10) - never the
   lab-red (a>20, L<60) the touch gate anchors on, and not the original's line (85-100, 0-20,
   45-60 sRGB; measured at reference/frames/077.jpg depths 0-8 px below the line). Calibrated in
   src/scene.js: dark mix **(0.071, 0.012, 0.075)**, pink mix **(0.52, 0.30, 0.36)**; falloff
   `1 - smoothstep(0, reach, dd)`, strengths, reaches, lenF (.35 ends -> 1 at 22% in), the 7 px
   `above` fade and the air fade all stay the task's. Measured at f77 on the hull line: core
   (80,0,30) lab L~14 a~35 (red anchor ✓), mauve zone (61-96, 20-60, 38-66) at 12-32 px,
   bright (180-210) by 44-60 px - same shape as the original.
4. All debug lines removed (`grep -n "DBG\|DEBUG" src/scene.js src/main.js` is empty).

## The touch gate, decoded (tools/film.mjs, window.boardShade, line ~193 + rule ~543)

Per board key frame it runs boardShade() on the ORIGINAL frame and on our render with the board
box; both must return non-null. Per column x in [box.x0+0.12w, box.x2-0.12w] step 2 it finds the
**lowest pixel with lab a>20 AND lab L<60** ("red", needs s>=3 red pixels in the column, else the
column is skipped) and measures:
- `line` = L(far: 36-50% of n below that red pixel) - mean(L(1-3% below it))  -> o (original) / m (remake)
- `left` = L(far) - mean(L(7-10% below it)) -> O / M
- `sides` = at edge height (box.y1-0.45h .. box.y1-0.08h), the darkest-side row difference between
  30-45% and 4-10% of n away from the last red pixel -> so / sm
Rules: tcBad = frames with m < 0.35*o, at most 40% of tcLine (tcLine = frames with o >= 12);
tcDark = frames with M > max(10, O+8) - **0 misses allowed**; tcMat = frames with sm > max(10, so+6)
- **0 misses allowed**; things' foot spots: tcWide = M > max(10, O+4) - 0 misses allowed.
So: our shade core MUST contain lab-red pixels (deep crimson, not mauve/pale), the band 1-3% below
them must be >= 35% of the original's depth, and nothing dark may sit beside the board or beyond
the reaches. n = max(box w,h); the original's f77 values are o~50-60, O~45-55.
`check` prints every per-frame value with `CLOTH=1` env? - no: line 545 prints the board list when
`process.env.CLOTH` is set: `CLOTH=1 node tools/film.mjs check` prints `board <f> line o/m left O/M side so/sm` for every board frame - USE THIS to tune.

## Next step (next session, in order)

1. `CLOTH=1 node tools/film.mjs check > out/check-t77b-s369.log 2>&1; tail -3 out/check-t77b-s369.log`
   (timeout 400). Read the touch line AND the per-frame board list it prints. If tcBad frames remain:
   measure our profile at those frames against reference/frames/<f>.jpg at the same depths
   (the hull pts from an eval of window.__contact.boardLine.pts at that frame; remember the line
   CURVES - interpolate the polyline, not a straight chord) and tune the two mix colours once more
   (core R/G/B scale ~ linear ratios; keep lab a>20, L<60 in the core). If tcDark/tcMat fail: the
   reaches (uDark.y/uPink.y from the table) or lenF/side falloff are the levers, but prefer colour
   fixes first - the gate's M/O comparison is against the ORIGINAL's own residual, so matching the
   original's profile is what passes.
2. When touch passes: the Done-when sheets: `node tools/film.mjs still f62 f76 f104 f118 f158 f206
   f236 f258 f291 f306 f332 f354 f374 f462 f480 f501 --samples 16`, then `python3 out/t77/cmp.py
   62 76 104 158 206 258 291 306 354 374 462 480 501` and LOOK at every out/t77/cmp-*.png at 3x:
   the shade must begin AT the board's lower edge without a light gap, reach not too far in, no
   dark mat beside the board. Also glance 2-3 other shots (compare S06, S10) - the shade darkens
   snow inside thing boxes too and the `alike` cap (2 misses, wreath 10.4 + beanie 7.5 spent) must
   not be pushed over.
3. Full check must end 69/69 (or the same 68/69-with-touch-only-fail as session start improved to
   touch passing). Then tick T77b [x] and go to T77c (PART 0 corrections: boots per-channel RGB
   factors on the upper only - base linear (.0110 .0180 .058), fillT .030 fillCol #3a4170 noCut,
   shaft #1f2445, sole #1b1c22, per-shot factors in the task text; gift lid pillow .009 / knot
   .072x.068 / ribbon specularIntensity .25 metalness 0; beanie 448/320 sides broad folds + word
   full width (f372 x 120..365); pompoms fluffy height picture ~900 spots 4-14 px on 512x512
   repeated 3x2 strength 2; bauble cap scallop lift every wall point below y 1.0 proportional,
   .095 x (1 - |cos 6 theta|) at y .93 -> 0 at 1.0). The T74 per-shot factor machinery is main.js
   T74_BOOT_F/applyRiderT74; out/t74/measure.py replays the cloth gate.

## Still open

T77b (the above), T77c (PART 0), T78/T79/T80/T81.

## Carry-forward gotchas (still apply)

- **s368: the touch gate anchors on the lowest lab-red (a>20, L<60) pixel per column; the shade
  core must render deep crimson. Under our blown-out exposure albedo multipliers of 0.05-0.08 are
  needed, not the task's 0.15 - see the calibrated colours in src/scene.js and the decision in
  .ai/decisions.md. CLOTH=1 check prints every frame's o/m/O/M/so/sm.**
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
  Done-when frames, measured by eval; out/t77/cmp.py crops original over remake at 3x from it).
- shots/ and reference/frames/ NOT in git.
- Keys boxes: bell 273 [14,416,299,783], 282 [39,440,279,742], 291 [118,440,334,719], 345
  [669,419,720,492] (clipped right), 354 [310,753,392,852], 366 none; wreath 315 [1,540,220,914],
  321 [255,517,595,818], 327 [354,509,659,772]; stocking 192 [284,550,622,820], 198 [339,545,632,777],
  212 [253,553,658,884]; house 540 [1,541,165,740].
- Colour measurement recipe that worked (s365/s368): PIL crop of the keys box (or a cell of it)
  from reference/frames/NNN.jpg vs shots/still/0NNN.jpg, median or per-cell mean; lab per pixel as
  in s368's measurement snippet (the touch gate uses lab a>20 & L<60 for its red anchor).

## Residuals accepted, not tasks

- Beanie alike 7.5 (ribs), bauble f163 pattern, snowman box ~5% narrow, thingH contamination ~1 px,
  boot per-shot medians S06/S12 off, S07 186 stocking sweep, S09 far banner ~65 px low, S10 354
  raised arm, S11 361/366 sky top, S15 band/plume, f540 post-tip, f354 rust hem, remake trees denser
  in S04, bell/wreath things clusters (pre-existing), S13 stocking-over-far-wreath visual overlap,
  bell head palmette ornament missing, bell band wings flat at 180 deg, bell gold one step light,
  wreath alike 10.4 (at most 10, one of the two allowed misses), wreath needle granularity and top
  bow loops slightly angular (s364), stocking cuff still a little plate-like (s364),
  far bell one step pale butter at 3x + knob lacks the original's bright specular core + skirt
  reads pale (s365; T80 owns the env-reflection fix), S16 f540 y+13..+19 on house/bell/wreath
  (s365; T81), house roof tiles a touch coarser than the original's feathery scallops (s365).
- s366: board deck prints sparser than the original's dense flower clusters at f374 (the task says
  "flakes and dashes where they are now" - kept as-is); board middle medians up to ~15 off the
  PART 1 table under a crude mask (f158 +17 R, f236 -15 R).
- s367: the remake board's side wall reads pinker than the original's cream-brown at 3x (dbg-77);
  not owned by T77b - glance at it when T77c or T78 next touches the board materials.
- s368: at f77 the shade's mid zone (12-32 px below the line) reads a touch bluer/pinker than the
  original's mauve and there is a pale pink glow within the 7 px `above` fade above the line;
  check both at 3x on the Done-when sheets before deciding whether to tune pc.