# Handoff

## Current state (session 370 end)

**T77b is [x] DONE. `check` 69/69, exit 0, 0 FAIL lines, `errors none on the console`
(out/check-t77b-s370.log, CLOTH=1): touch PASS (tcMat 6/68, tcDark 2/68 f444 f450, tcBad 13/48
against a 19 budget, tcWide 1/54 wreath 455), alike 2/8 (wreath 10.3 + beanie 7.5, unchanged).
All 16 Done-when sheets (out/t77/cmp-*.png) were looked at 3x and every one shows the shade
beginning AT the board's lower edge with no light gap; the board reads ON the snow.**

What s370 changed (committed after this handoff):
1. **The shade model was rebuilt around what the original's profile actually is.** out/t77/band.py
   measures, on the ORIGINAL, the median L profile below the lowest lab-red pixel of each board
   key frame + the 16 Done-when frames: a dark core of ~4-8 px (L~30-55) PLUS a mauve band whose
   DEPTH swings per frame (2 px at f174/455, 7 at f501, 18 at f291, 34 at f158, 52 at f62, 76 at
   f374, 90 at f354) and whose darkness (far - band L) is ~20-34 L. No single cap fits that, so
   SHADE_CAP is gone.
2. **src/main.js: BAND_REACH** - per shot `[frame, depth, strength]` from that measurement,
   interpolated like the strengths (bandAt). `rD = min(str[1], 8)` (tight dark core),
   `rP = min(band depth, 0.30 * nPx)`, pink strength `max(table str[2], measured) * hf`. The S10
   strength table's last entry is repeated at f360 so f345-360 (f354 is a Done-when frame) get
   shade. `hf` now fades only height above the 0.018 ground offset.
3. **src/scene.js: the falloff is a PLATEAU** - `1 - smoothstep(0.35*R, R, dd)` instead of
   `1 - smoothstep(0, R, dd)`: full strength over the inner third of each reach, then fade.
4. **src/scene.js: the mix colours re-read against the same profile** - dark (0.16 .03 .13)
   (was .071 .012 .075, which rendered the core L~20 where the original holds L~30-55), pink
   (0.38 .22 .28) (was .52 .30 .36 / .42 .24 .30, which rendered the band L~70 where the original
   holds L~57-66). The core is still lab-red so the touch gate keeps its anchor.
5. Result vs session start: at f62/f374/f158 the shade was a 1-2 px line or absent (the board
   read as floating - the user's one wish); now every frame shows the contact wash from the edge.

## Next step (next session)

**T77c (PART 0 corrections)**, the only `[ ]` child of T77 left: boots per-channel RGB factors on
the upper only (base linear (.0110 .0180 .058), fillT .030, fillCol #3a4170, no cut; per-shot
factors in the T77 text in .ai/tasks.md; the T74 per-shot factor machinery is main.js
T74_BOOT_F/applyRiderT74; out/t74/measure.py replays the cloth gate); gift lid pillow .009 /
knot .072 x .068 / ribbon specularIntensity .25 metalness 0; beanie 448/320 sides broad folds +
the word full width (f372 x 120..365); pompoms fluffy height picture ~900 spots 4-14 px on
512x512 repeated 3x2 strength 2; bauble cap scallop lift every wall point below y 1.0
proportional, .095 x (1 - |cos 6 theta|) at y .93 -> 0 at 1.0. Done when: the four corrections
seen at f54, f163, f200, f321, f372, boot upper medians near the PART 0 table, check passes
everything it passed before (`feet` and `cloth` among them).
After T77c: T78 (snow skin), T79 (powder clouds/furrows), T82 (bell / wreath name band / stocking
cuff / far bell). Read T82 in tasks.md before touching the bell (it merged the old T80/T81; f540
in the original is a doubled picture - compare f539/f541).

## Still open

T77c, T78, T79, T82.

## Carry-forward gotchas (still apply)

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
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30. Boot factors are PER MATERIAL.
  Cloth albedo (capybara.js setRGB) is the hue lever; do not re-inflate T74_BOOT_F without
  out/t74/measure.py.**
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

- **out/t77/band.py** - measures the ORIGINAL's shade [frame, depth D, strength s] per board frame
  (args = extra frames; prints profiles and a ready-to-paste `    [f, D, s],` list).
- **out/t77/gate.py** - numpy replica of the tool's boardShade; **out/t77/gate16.py** runs it with
  box77b.json's box for both images on any of the 16 frames; **out/t77/prof16.py** the L-profile.
- **out/t77/cmp.py** - crops original over remake at 3x from out/t77/box77b.json into
  out/t77/cmp-<frame>.png (regenerate after every still render: `python3 out/t77/cmp.py F F ...`).
- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; t is SECONDS at FPS=30). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider;
  window.__contact = the contact handle (boardLine: .on .pts[16] .centre .dark .pink as Vector2s).
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM --boxes`;
  `object <name>`; `check` authoritative ~2 min, timeout 400, write out/check-*.log; `CLOTH=1
  check` also prints the touch per-frame board list. Reference crops: reference/frames/NNN.jpg.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.

## Residuals accepted, not tasks

- Beanie alike 7.5 (ribs), bauble f163 pattern, snowman box ~5% narrow, thingH contamination ~1 px,
  boot per-shot medians S06/S12 off, S07 186 stocking sweep, S09 far banner ~65 px low, S10 354
  raised arm, S11 361/366 sky top, S15 band/plume, f540 post-tip, f354 rust hem, remake trees denser
  in S04, bell/wreath things clusters, S13 stocking-over-far-wreath visual overlap, bell head
  palmette ornament missing, bell band wings flat at 180 deg, bell gold one step light, wreath
  alike 10.3 (at most 10, one of the two allowed misses), wreath needle granularity and top bow
  loops slightly angular, stocking cuff still a little plate-like, far bell one step pale butter at
  3x + knob lacks the bright specular core + skirt reads pale (T82 item 4), S16 f540 y+13..+19 on
  house/bell/wreath (f540 is a doubled picture - compare f539/f541), house roof tiles a touch
  coarser than the original's feathery scallops.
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