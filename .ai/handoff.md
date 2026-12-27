# Handoff

## Current state (session 367 end)

**T77b is [~] PARTIAL: the code is all in, but the shade does not show in the renders yet.**
Start-of-session check 69/69 (out/check-t77b-start.log). NO end-of-session check was run (context
ran out) - run `node tools/film.mjs check` FIRST; with the T31 line gone and the new shade not
landing, the `touch` gate very likely FAILS now (the new shade was meant to BE that line).

What is in the tree (committed):
- **src/main.js**: `BOARD_SHADE` table (the PART 2 per-shot [frame, darkS, darkR, pinkS, pinkR]
  entries, typed verbatim from the task) + `boardShadeAt(id, tf)` (straight lines inside a shot's
  entries, null outside); in applyShot the T31 five-point block is REPLACED by: 16 rings
  (ring = round(110k/15), k 0..15) of the board mesh, every ring vertex projected (world y clamped
  to 0 under the snow; view-space near check `_lp.z > -camera.near`), keeping the picture-lowest
  point per ring into `contact.boardLine.pts`; the board's middle (local 0,.047,0) into
  `contact.boardLine.centre`; strengths x `hf = max(0, 1 - max(0, boardA)/0.10)` (boardA = the
  post-trick lowest point, stored next to contactFade); `contact.boardLine.on.value = 1` only when
  a ring point or the centre failed nowhere; `on = 0` when the rider is off or the table is empty.
  `_bp` (the old five scratch vectors) is gone, `_lp` is the new scratch. contactFade is still
  computed (now unused except its own reset) - left in place on purpose, remove only with care.
- **src/scene.js**: `contact.boardLine = { on:{value}, pts:[16 Vector2], centre:Vector2,
  dark:Vector2(strength,reach), pink:Vector2 }`; uniforms uLineOn/uLine[16]/uLineC/uDark/uPink;
  the fragment block computes per snow fragment p = ((vClip.x/vClip.w+1)*360, (1-vClip.y/vClip.w)*640),
  the distance best/bestS/bestD to the 15-segment line (bestD + = the side AWAY from uLineC),
  lenF = .35 + .65 smoothstep(0,.22,min(s,1-s)), above = 1 below / smoothstep(-7,0,.) above,
  cb/cp = strength x lenF x above x (1 - smoothstep(0, reach, max(bestD,0))), and
  `diffuseColor.rgb *= mix(1,(.15,.07,.18),cb) * mix(1,(1,.72,.76),cp) * mix(1,(.09,.08,.14),ct)`;
  the things loop (ct) is unchanged; the old uBoard*/board stadium code is GONE.
- Still on disk (not in git): out/t77/box77b.json (board pixel boxes for the 16 Done-when frames),
  out/t77/cmp.py (patched to read that json), the 16 stills in shots/still/ (rendered WITH the new
  code), out/check-t77b-start.log.

## The open bug (next session, first thing)

The shade is computed on the CPU side correctly (eval at f62: on=1, pts e.g. p0 (399,712) p8
(466,790) p15 (558,768), centre (478,746) above the line) but NOTHING shows: cmp-62/dbg-77 crops
show bright snow under the board edge even at f77 where the table gives dark strength 1.0.
Debug chain already run (all reverted, `grep DEBUG src/scene.js` is empty):
1. `if (uLineOn > 0.5) diffuseColor.rgb = vec3(0,1,0);` -> the WHOLE ground turned green: the
   branch runs, uLineOn arrives.
2. gradient `vec3(fract(p.x/720), fract(p.y/1280), 0)` -> smooth monotone field: p (the per-fragment
   pixel from vClip) is a correct screen-space projection.
3. `vec3(uLine[8].x/720, uLine[8].y/1280, 0)` -> flat albedo ~(0.65-0.7, 0.62-0.7) rendered:
   uLine[8] holds a valid pixel on the GPU.
So p and uLine are both good, yet `if (best < 6.0) red` never appeared IN THE HALF-RES JPEG SHEETS
I looked at, and the real shade never appears. Two live hypotheses, in order:
- **the red band WAS there and I missed it at 360x640** (a 6 px full-res band at the board's lower
  edge, partly hidden by spray/JPEG): re-add the red debug, render `still f77 --samples 4`, crop
  FULL RES 3x around the board's lower edge (out/t77/box77b.json "77" ~ [419,710,513,813] + pad)
  and LOOK.
- **bestD sign or bestS is wrong so cb/cp collapse** (e.g. above=0 below the line): re-add a debug
  `diffuseColor.rgb = vec3(clamp(best/120.0,0.0,1.0), 0.0, 0.0)` (best as red brightness: dark
  near the line if the line is on the snow) AND `= vec3(0.0, clamp(bestD/60.0+0.5,0.0,1.0), 0.0)`
  for the sign; full-res crops again.
If the red band shows and cb stays 0, the bug is in lenF/above/cb, not in the line. If no red band
shows at all with valid p and uLine, suspect the 15-segment loop itself (try `best = min over
segments of distance to the INFINITE line` as a fallback, or 16 uniform floats instead of vec2[16]).
Do NOT trust half-res JPEG sheets for a 6 px feature - always crop full res.

## Still open

T77b (the bug above, then the Done-when sheets), T77c (PART 0 corrections), T78/T79/T80/T81.

## Next step (next session)

1. `node tools/film.mjs check > out/check-t77b-start2.log 2>&1; tail -1 ...` FIRST (expect touch to
   fail until the shade lands; everything else should hold).
2. Fix the bug per the two hypotheses above (debug renders, full-res crops, then remove debug).
3. When the shade shows: `still f62 f76 f104 f118 f158 f206 f236 f258 f291 f306 f332 f354 f374
   f462 f480 f501 --samples 16`, `python3 out/t77/cmp.py 62 76 104 158 206 258 291 306 354 374 462
   480 501`, look at every sheet: the dark shade must begin AT the board's lower edge without a
   light gap, reach not too far in (watch tcDark: at 7-10% of the board box below the edge the snow
   may not be > max(10, O+8) L darker than 36-50% further down), no dark mat BESIDE the board
   (tcMat/side metric), and the pink shade not reading as "red" (the gate's red test is lab a>20 and
   L<60 - (1,.72,.76) at high strength on bright snow stays L>60, verified by eye in dbg-77).
4. Full check; touch must pass (thin dark line under the lower edge in >=60% of frames, tcDark and
   tcMat within 20% misses); colour/alike must not regress (the alike cap has 2 misses already -
   wreath 10.4 and beanie 7.5 spend them: a thing's cells must not go over their caps because the
   new shade darkens snow inside a thing's box).
5. Then T77c (PART 0: boots per-channel RGB factors on the upper only - base linear (.0110 .0180
   .058), fillT .030 fillCol #3a4170 noCut, shaft #1f2445, sole #1b1c22, the per-shot factors in
   the task text; gift lid pillow .009 / knot .072x.068 / ribbon specularIntensity .25 metalness 0;
   beanie 448/320 sides broad folds + word full width (f372 x 120..365); pompoms fluffy height
   picture ~900 spots 4-14 px on 512x512 repeated 3x2 strength 2; bauble cap scallop lift every
   wall point below y 1.0 proportional, .095 x (1 - |cos 6 theta|) at y .93 -> 0 at 1.0). The T74
   per-shot factor machinery is main.js T74_BOOT_F/applyRiderT74; out/t74/measure.py replays the
   cloth gate.

## Carry-forward gotchas (still apply)

- **s367: `Vector3.applyMatrix4` DIVIDES by w - never apply a projection matrix twice or read
  `.w` off a Vector3; go world -> matrixWorldInverse (w=1, near check z > -cam.near) ->
  projectionMatrix (gives NDC directly).**
- **s367: applyShot REWRITES contact.boardLine.on/pts/dark/pink every seek - an eval probe that
  flips a uniform and re-seeks to compare on/off proves nothing (the flip is overwritten). Compare
  against a render with the code path disabled in the source, or probe one state only.**
- **s367: a 6 px shader feature is invisible in 360x640 JPEG sheets - debug renders must be cropped
  FULL RES (out/t77/cmp.py pattern) before judging.**
- **s366: the gates swap rider materials for single ink ones mid-seek; any code reading a rider
  mesh's material must tolerate a non-array (use [].concat(...).find(m => m.userData.paint)).**
- **s366: the board mesh is a Material ARRAY [paint, wall] with geometry groups in strip-major
  order; swap paint.map via userData.paint, never material[0] blindly. The board group's
  userData.mesh is the single mesh (111 rings x 23 vertices, ring i at vertices i*23..i*23+22,
  bottom face j=0..7 at y -ht).**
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
- **s367: the touch gate's boardShade finds the lowest lab-red (a>20, L<60) pixel per column in the
  board box and measures (lightness 36-50% of the box below) minus (lightness 1-3% below that):
  the new shade must not be lab-red itself or it moves the measured edge; dark (.15,.07,.18) on
  snow is blue-purple (safe), pink (1,.72,.76) stays L>60 at strength 1 on bright snow (safe,
  verified by eye in out/t77/dbg-77.png).**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; t is SECONDS at FPS=30). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider for
  the rider; window.__contact = the contact handle (boardLine now). Filter visible meshes yourself
  and skip Sprites. When projecting points, go matrixWorldInverse then projectionMatrix (NDC out).
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM --boxes`
  (sheets in shots/compare/); `object <name>`; `check` authoritative ~2 min, timeout 400, write
  out/check-*.log. Reference crops: reference/frames/NNN.jpg (three-digit zero pad).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; only SOME frames have keys boxes (the
  named T77 frames are NOT keyframes - out/t77/box77b.json holds the board pixel boxes for the 16
  Done-when frames, measured by eval; out/t77/cmp.py crops original over remake at 3x from it).
- shots/ and reference/frames/ NOT in git.
- Keys boxes: bell 273 [14,416,299,783], 282 [39,440,279,742], 291 [118,440,334,719], 345
  [669,419,720,492] (clipped right), 354 [310,753,392,852], 366 none; wreath 315 [1,540,220,914],
  321 [255,517,595,818], 327 [354,509,659,772]; stocking 192 [284,550,622,820], 198 [339,545,632,777],
  212 [253,553,658,884]; house 540 [1,541,165,740].
- Colour measurement recipe that worked (s365): PIL crop of the keys box (or a cell of it) from
  reference/frames/NNN.jpg vs shots/still/0NNN.jpg, median or per-cell mean; the alike gate's own
  worst cells are printed by check and can be re-measured the same way.

## Residuals accepted, not tasks

- Beanie alike 7.5 (ribs), bauble f163 pattern, snowman box ~5% narrow, thingH contamination ~1 px,
  boot per-shot medians S06/S12 off, S07 186 stocking sweep, S09 far banner ~65 px low, S10 354
  raised arm, S11 361/366 sky top, gift bow loops flatter + card larger, house size (T76 replaced),
  map wreath band, T64 far grains, S15 band/plume, f540 post-tip, f354 rust hem, remake trees denser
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