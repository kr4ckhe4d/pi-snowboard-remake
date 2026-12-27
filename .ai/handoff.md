# Handoff

## Current state (session 366 end)

**T77 split; T77a is [x] DONE.** Start-of-session check 69/69 (out/check-t77-s366-start.log);
end-of-session check 69/69 (out/check-t77a-p1b.log). T77 (the board as measured + corrections)
was too big for one session and is split into T77a (PART 1 shape, DONE), T77b (PART 2 the shade
that ties the board to the snow), T77c (PART 0 corrections to boots/gift/hat/pompoms/bauble cap).

- **T77a - the board rebuilt to the PART 1 tables in src/models/capybara.js:**
  - halfWidth(x): .114 middle, (x/.312)^2 growth to .133 at .312, then .133*(1-u^2.9)^.66 to the
    tip; boardRise .076*((x-.215)/.225)^2.1 from .215; half thickness .0095 (taper .25+.75*w/.03
    where w<.03 - my call for "thinner"); deck top stays y .047 (mesh.position.y .0375).
  - 111 rings at x = .44 sin(th); 22 places + the 23rd first place with v = 1 (without it the
    picture runs backwards through the wrap strip - the white tick); seam normals averaged after
    computeVertexNormals.
  - TWO materials via geometry groups (strip-major index order): [paint, wall]; the wall = the two
    rim strips either side (strips 8,9 and 19,20) #a87070 rough .6 refl .3 fillT .07 noCut; the
    paint physical rough .55 refl .30 fillT .016 fillCol #560435 noCut, userData.paint = true.
    The canvas paints its cream rim bands WIDE (rows 7/22..11/22 and 18/22..22/22) so the corner
    strips read cream too; no pinstripe, no lit underside; S15 keeps an underside flake.
  - Per-shot crimson via texture cache key style+crimson: S03 #330329 | S05 #44042f | S06 <f148
    #32032a | S09 #40042f | S11 #2f0327 | others #4c0433.
  - GOTCHA that bit once: the seen/rightside/feet gates SWAP rider mesh materials for a single
    ink MeshBasicMaterial during their seeks, so `mesh.material[0]` was undefined - setBoardStyle
    now finds the paint slot with `[].concat(mesh.material).find(m => m.userData.paint)` and
    returns early when absent.
  - Sheets looked at: out/t77/cmp-62/158/291/374/480.png (original top, remake bottom, 3x): thin
    plate, full round ends, cream-brown side wall, plain crimson underside in the jump, no seam
    tick. Board middle medians (out/t77/mid.py, crude mask) within ~15 of the PART 1 table on
    f62/118/291/332, f158 +17 R, f236 -15 R, f462/480 mask contaminated by boots/snow.
  - The board still FLOATS over the snow (T77b owns the shade that ties it down) and the boots'
    colour is the old one (T77c owns PART 0).

## Still open

T77b (the shade) and T77c (the corrections) are the next [ ] tasks, then T78/T79/T80/T81.

## Next step (next session)

1. **T77b** - PART 2 of T77 in .ai/tasks.md: for every picture take 16 rings along the board,
   project all points (under-snow counts at height 0), keep the lowest-in-picture point per ring;
   the 16 pixel places go to the snow shader as a line; dark shade x(.15 .07 .18) + pink shade
   x(1 .72 .76), each strength x (1 - smoothstep(0, reach, dd)), only below the line (ends at .35
   rising to 1 22% of the length in), strengths x (1 - height/.10) in the air; the per-frame
   strength/reach TABLE is in the task text; the T31 line under the footprint (main.js ~1837-1891,
   contact.board*) goes away. The touch gate must keep passing (thin dark line under the lower
   edge in >=60% of frames) - the new shade IS that line; watch tcDark (shade must not reach too
   far in at 7-10% of length below the edge).
2. **T77c** - PART 0 corrections (boots per-channel RGB factors on the upper only, base linear
   (.0110 .0180 .058), shaft #1f2445, sole #1b1c22; gift lid pillow/knot/ribbon specular; beanie
   folds 448/320 sides + word width; pompom height pictures; bauble cap scallop lift). The T74
   per-shot factor machinery is in main.js T74_BOOT_F/applyRiderT74 - the factors become per-
   CHANNEL on the upper's colour AND fill; out/t74/measure.py replays the cloth gate fast.
3. T78 (snow skin + shade ovals) after that.

## Carry-forward gotchas (still apply)

- **s366: the gates swap rider materials for single ink ones mid-seek; any code reading a rider
  mesh's material must tolerate a non-array (use [].concat(...).find(m => m.userData.paint)).**
- **s366: the board mesh is a Material ARRAY [paint, wall] with geometry groups in strip-major
  order; swap paint.map via userData.paint, never material[0] blindly.**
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

## Diagnostic tools (in out/, git-ignored but ON DISK)

- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; t is SECONDS at FPS=30). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>; window.__rig.rider for
  the rider. Filter visible meshes yourself and skip Sprites. NOTE: when projecting points, skip
  v.z > -cam.near.
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM --boxes`
  (sheets in shots/compare/); `object <name>`; `check` authoritative ~2 min, timeout 400, write
  out/check-*.log. Reference crops: reference/frames/NNN.jpg (three-digit zero pad).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json; only SOME frames have keys boxes (the
  named T77 frames are NOT keyframes - project the board bbox via eval for crops, recipe in
  out/t77/cmp.py + mid.py).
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
  PART 1 table under a crude mask (f158 +17 R, f236 -15 R); the board floats until T77b.