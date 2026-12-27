# Handoff

## Current state (session 365 end)

**T76 is [x] DONE.** Start of session: check 69/69 (out/check-t76-s365-start.log). End: 69/69
(out/check-t76-s365-final2.log). This session closed T76's remaining list in the handed order:

- **HOUSE (f444/454/459 looked at four times, fixed):** src/models/house.js
  - tileCanvas INVERTED in emphasis: brown is now the base with thin wavy white seams between the
    rows and the staggered column dashes (the original is brown-dominant scalloped shingles);
    rows STACK ALONG THE SLOPE (the slab box's u runs ridge-to-eave, so rows vary in canvas x;
    the old canvas stacked them along the depth and read as dashes running ridge-to-eave).
    Isolated ovals on white cap near 78% coverage at any radius - do not retry ovals.
  - TILE #5f3d31 / TILE_MID #77523e, bumpScale 0.10.
  - SIGN and DOOR: shadeFill's k = FILL_T/lum clamps the albedo cut to 1 for any material whose
    linear luminance is ~0.01 (k>1.4 clamps), so they rendered as flat emissive plates (the sign
    bright crimson, the door mid-brown). userData.fillT .012 (sign) / .010 (door).
  - Panes emissiveIntensity .62 -> .30 (they read blown saturated yellow at 3x).
  - The gingerbread board is now TWO DIAGONAL barge bands (one per roof line) with 6 scallops a
    side and a thin icing line below, on the wall face at FZ; the old horizontal board sat behind
    the sign and the gable window and read as nothing. Watch w(L) - a raw L in BoxGeometry made a
    1.4x-W band that blew the f444 size box to x1.21.
  - Snow rolls a third over the task radii (.068 ridge / .060 eaves / .072 barge).
  - Wreath bow on the door moved to the TOP of the wreath (s362 complaint).
  - Boxes after: x+4 y-1 / x+4 y+11 / x+0 y+4 (444/454/459), sizes 1.07/0.92/0.97.
- **FAR BELL (f345/f366 looked at; knob softened; strip/material REVERTED):** src/models/bell.js
  - knob TURNED sides 48->32, rows 40->24; bronze roughness .30 -> .40 (the dot-bead aliasing was
    sub-pixel facet glints at metal .60/rough .30).
  - The deepened/warmed strip + emissive .15 + metal .35 + fillT .10 warm-fill was tried three
    times and REVERTED to the session-start values (stops as the task lists them, emissiveMap
    .45, metal .60, rough .30): the shade-side cells the `alike` gate reads at f354 collapse
    (88,57,46 vs the original's 163,133,108) because the original's shade-side bronze is bright
    metal reflecting a sky the rig has no env map for; every shade-side lift over-lifts the lit
    side and the bell became the 3rd alike miss (cap 2, wreath 10.4 + beanie 7.5 already spend
    them). f345 median went (205,186,158) start -> (189,156,132) deep -> reverted (205,186,158).
    T80 owns the env-reflection fix; until then the far bell stays one step pale at 3x.
- **FAR WREATH regression:** boxes inside 12 px everywhere checked: 426 y+4, 444 y+10, 454 y+6,
  459 y+7 (the CY .423 raise and trimmed needles did not break S12-S14).
- **S16/S17:** compare S16 S17 --boxes after the house change: every gated frame inside 12 px
  except f540 (house y+19, bell y+14, wreath y+13) - one key, all three map props at once, on
  smooth tracks = the 540 camera key's jitter, not the things (bell/wreath place are constant
  over the shot). T81 owns it. Nothing scaled (the handoff's "do NOT scale the bell sz" kept).

## Still open

Nothing in T76. T77/T78/T79 are the next [ ] tasks (T77 board-on-snow + corrections, T78 snow
skin + shade ovals, T79 powder + furrows), plus the two new ones: T80 (far bell env reflection),
T81 (S16 f540 camera key).

## Next step (next session)

1. T77 or T78 per .ai/tasks.md order (T77 first unless dependencies say otherwise).
2. If a session lands on T80: the env map is the whole fix - without it the far bell's shade side
   cannot be warmed without failing alike; with it, re-warm the stops and re-measure f345 median
   (181,147,125) and the f354 alike cells.

## Carry-forward gotchas (still apply)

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
  albedo zero and a flat emissive look unless fillT is set small.**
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
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>. Filter visible meshes
  yourself and skip Sprites. NOTE: when projecting points, skip v.z > -cam.near.
- `still fN --samples N` (shots/still/NNNN.jpg, 720x1280); `compare Sxx` / `compare fN fM --boxes`
  (sheets in shots/compare/); `object <name>`; `check` authoritative ~2 min, timeout 400, write
  out/check-*.log. Reference crops: reference/frames/NNN.jpg (three-digit zero pad).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.
- Gated box frames for T76 things: bell 264/272 (S09), 273/282/291/300/327/333 (S10 near),
  345/348/351/354/357/360 (S10 far), 534-546+ (S16); wreath 315/321/327 (S10), 426-463 (S12/S13),
  464-477 (S14), 534+ (S16); house 426-459 (S12/S13), 534+ (S16); stocking 186/192/198/212/222/
  231/239/240 (S07-S09) and 534-560 (S16).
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
  raised arm, S11 361/366 sky top, gift bow loops flatter + card larger, house size (T76 replaces),
  map wreath band, T64 far grains, S15 band/plume, f540 post-tip, f354 rust hem, remake trees denser
  in S04, bell/wreath things clusters (pre-existing), S13 stocking-over-far-wreath visual overlap,
  bell head palmette ornament missing, bell band wings flat at 180 deg, bell gold one step light,
  wreath alike 10.4 (at most 10, one of the two allowed misses), wreath needle granularity and top
  bow loops slightly angular (s364), stocking cuff still a little plate-like (s364),
  far bell one step pale butter at 3x + knob lacks the original's bright specular core + skirt
  reads pale (s365; T80 owns the env-reflection fix), S16 f540 y+13..+19 on house/bell/wreath
  (s365; T81), house roof tiles a touch coarser than the original's feathery scallops (s365).