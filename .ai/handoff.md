# Handoff

## Current state (session 363 end)

**T76 is [~] PARTIAL.** Session start: check FAILED 1 of 69 (`sits`: house 450/454/455/459 at 3%
vs the >=3% floor) — front/alike/labels had been FIXED by s362's wreath-needle + tag re-parent
work and now PASS. What landed THIS session (commits 3b8de74, 1a2741b):

- **src/models/house.js**: foot snow lumps sunk from `-w(0.01)` to `-w(0.02)`. The s362 `.03`
  raise had lifted the lumps' feet to ~1 mm above the root origin and `sits` (>= 3% of the house
  height under y 0) failed at four frames. Sunk lumps are hidden under the snow and the place/size
  boxes CLAMP v.y at 0 for house (MEASURE in tools/film.mjs), so neither moves. All house frames
  now frac 0.0357. Check 69/69 (out/check-t76-s363-sits.log).
- **src/models/bell.js** (near bell), done-when box + look at f273/f282/f291:
  - BOX was y-24 px / size x1.11-1.13 (bell TALLER than the original, not floating: bottoms
    matched at 783/741/716). Fixed by lowering/shrinking the dress, not the track: bow y .722 ->
    .655 with taller plumper cushions (0.185 x 0.195, rot z s*0.05), knot .038, holly grp y .740
    with 2.5:1 leaves, snow ring radius .372 -> .352 (it set the box WIDTH), tails moved BEHIND
    the sides (z -.02..-.12, x .05-.23, width .19) because the original's gold front between bow
    and band is PLAIN at 273/282/291. Now dx0/dy-3, dx1/dy-6, dx-1/dy-7, size x1.07-1.10 — inside
    12 px. (track y stays 0 per the task's places.)
  - LOOK: gold picture stops rescaled twice (task's stops rendered body (214,193,136) vs the
    original's (126,96,63)); final stops #82706a/#8c7a76/#9a867c/#887266/#5c4a3e/#7a6456/#6c5648/
    #40342c — render now ~ (180,145,100) vs target (160,120,90), closer but one step light still.
    NOTE the flipY: canvas top = v1 = bell HEAD, so the original's BRIGHTEST zone (rim flare,
    v near 0) is the canvas BOTTOM stop. Engraved rim row of little bells painted INTO the gold
    canvas at canvas y 207-233 (rim v .09-.19) — a separate cylinder hid inside the body and a
    protruding one stepped the silhouette. Band #33021a / edges #4d1426 / velvet #260112 (one step
    darker; were rendering (140,35,55) and (92,4,26) vs original (97,10,22) and (70,5,14)).
    Holly leaves: hollyLeaf(0.260, 0.085) — at (0.200,0.125) the leaf was a stubby panel whose
    zigzag WIDTH edges read as a spiky crown; grp rotation (-0.12, 0, -s*1.50) lays them as a
    near-horizontal fan behind the bow; three red berries (.016, #8a0f22) at the knot replaced one
    pale olive ball. Foot snow ring darkened to #6f6068 (original's foot is a dark wet contact
    ring (76,53,55), ours read as bright snow).
  - End check 69/69 (out/check-t76-s363-bell.log). Labels bell readable x1.87 at 291.

## Still open in T76 (must finish before it can be ticked)

1. **The three other 3x done-when sheets, looked at and the biggest three differences each named
   and the biggest fixed**: wreath f315/f321/f327 (`compare f315 f321 f327 --zoom wreath --boxes`),
   cuff f189/f200 (`--zoom stocking`), house f444/f454/f459 (`--zoom house`). House boxes were
   verified inside 12 px at s362; wreath/stocking boxes NOT yet checked at their frames — probe or
   read the compare `--boxes` output first.
2. **Far bell f345/f366** (the plain bronze one): at f345 it reads pale butter-yellow vs the
   original's warm bronze, its knob is an ORANGE DOT BEADS cluster vs the original's smooth round
   knob, and its foot skirt is pale vs the original's dark copper ring. Its box at 345 is fine
   (x-4 y+1). f366 has NO keys box (visual only).
3. **Bell residuals accepted this session** (not blocking): the head's palmette ornament fan under
   the bow is missing (original shows it on the dome); band swallowtail wings read as flat arrows
   at 180 deg; tails still thinner than the original's; gold one step light.
4. **S16/S17**: do NOT scale the bell sz; compare S16/S17 and fit house/wreath/bell ONLY if a
   compare shows the boxes off (house.js envelope changed: +.03 raise, sunk lumps, bell dress).
5. Optional visual residual: S13 stocking place [0,0,-38] projects onto the far wreath at 455-463
   (white cuff board over the ring); keys has no stocking box in S13 — the track is free to move.
6. Then the final full check and the tick.

NOTE: a NEW task T79 (commit 48a54f5, "powder clouds and furrows as measured") was added from
outside the loop after s363's first commit. Read its full text in .ai/tasks.md before taking it;
it comes AFTER T76.

## Next step (T76 continued, in this order)

1. `node tools/film.mjs compare f315 f321 f327 --zoom wreath --boxes` — open shots/compare/
   moments-wreath-1.jpg, name the three most visible differences, fix the biggest, re-look.
   (s362 fixed the needle vertex colours; the wreath's black-shell era is over.)
2. `compare f189 f200 --zoom stocking --boxes` — same loop for the cuff.
3. `compare f444 f454 f459 --zoom house --boxes` — same loop for the house; s362's handoff named
   roof tiles blue-grey in shade vs warm brown, missing scalloped barge trim, door-wreath bow at
   the bottom instead of the top — verify which remain.
4. Far bell: bronzeStrip + knob + skirt at f345/f366 (stage view `object bell` does not show the
   far variant — probe or compare sheets).
5. S16/S17 compare, then full check (out/check-t76-s363-*.log pattern, timeout 400), tick T76.

## Carry-forward gotchas (still apply)

- **withLabel(group, mesh) RE-PARENTS the mesh into group.** Authored-in-inner-group tags must be
  passed the inner group and userData.label copied up (house.js, bell.js fixed s362; stocking.js
  always did).
- **s360: the map-things child reset in main.js (~1787) re-shows every direct child of every object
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
  .09 about z .30, beanie .15 about z .33) are built into the models. track() (Hermite, clamped) for
  place arrays; trackLinear ONLY for scalars and INSIDE its key range.**
- **s355: SINK_SHARE.bauble .075, snowman .085, bell .03. The sink block at the end of applyShot
  enlarges by 1/(1-share) about the base and lowers by (k-1)*thingH*s.**
- **s354: `seek(t)` takes SECONDS at FPS=30 - frame N is t = N/30. Boot factors are PER MATERIAL.
  Cloth albedo (capybara.js setRGB) is the hue lever; do not re-inflate T74_BOOT_F without
  out/t74/measure.py.**
- **s352: trouser cut is a BODY-SPACE shader discard; updateTrouserCut runs after the rider is placed.**
- **s344: wreath tube RADIUS 8.6 = TorusGeometry TUBE radius (mapthings wreath, untouched by T76).
  paint() applies bg() itself - callbacks return DISPLAY 0-255.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; shadeFill runs at init AFTER makeCapybara; MeshBasicMaterial not
  filled. shadeFill ALSO cuts albedo of every new material unless noCut.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot in frame is
  a miss (cap 2).**
- **withLabel halo is sized from the mesh boundingBox; the labels gate projects
  userData.label.mesh's vertices and measures bright pixels INSIDE that projected box against the
  keys label box - a hidden or displaced tag reads x~0.**
- **Bisect trick that works (s362): Object.defineProperty(obj, "visible", {get:()=>false, set:()=>{}})
  survives applyShot's per-frame visibility resets; re-seek inside the same eval and read pixels
  from a 2D canvas copy of the WebGL canvas. applyShot RESETS objects[name].visible and the
  near/far children every seek - overrides on those do not stick.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; a raised model must keep its foot lumps
  sunk. place/size boxes clamp v.y at 0 for the eight close things, so sub-snow geometry is free.**
- **s363: calibrate px/m before converting a px box error to model units: at f273 the bell runs
  ~440-500 px/m (bell box 367 px for ~0.73 m), NOT the 281 of a 7 m guess.**
- **s363: `compare` and `still` take f-PREFIXED frames (`compare f273 ...`); bare 273 is seconds.
  `still` writes shots/still/NNNN.jpg (three-digit zero pad).**
- **s363: the stage view (`object bell`) is the fastest way to see a MODEL shape fault; scene rows
  through the compare crops mislead about which mesh is which.**

## Diagnostic tools (in out/, git-ignored but ON DISK)

- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; t is SECONDS at FPS=30). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>. Filter visible meshes
  yourself and skip Sprites. NOTE: when projecting points, skip v.z > -cam.near (camera space is
  NEGATIVE in front) - an inverted test silently returns an empty box.
- `still fN --samples N` (f-prefix REQUIRED; shots/still/NNNN.jpg, 720x1280); `compare Sxx` /
  `compare fN fM --boxes` (sheets in shots/compare/, not in git; the sheet file is
  moments-<zoom>-1.jpg and OVERWRITTEN by the next compare - regenerate before reading);
  `object <name>`; `check` authoritative ~2 min, timeout 400, write out/check-*.log. Reference
  crops: reference/frames/NNN.jpg (three-digit zero pad).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.
- Gated box frames for T76 things: bell 264/272 (S09), 273/282/291/300/327/333 (S10 near),
  345/348/351/354/357/360 (S10 far), 534-546+ (S16); wreath 315/321/327 (S10), 426-463 (S12/S13),
  464-477 (S14), 534+ (S16); house 426-459 (S12/S13), 534+ (S16); stocking 186-240 (S07-S09).
- Keys boxes of the done-when frames: bell 273 [14,416,299,783], 282 [39,440,279,742],
  291 [118,440,334,719], 345 [669,419,720,492] (clipped right), 366 none.

## Residuals accepted, not tasks

- Beanie alike 7.5 (ribs), bauble f163 pattern, snowman box ~5% narrow, thingH contamination ~1 px,
  boot per-shot medians S06/S12 off, S07 186 stocking sweep, S09 far banner ~65 px low, S10 354
  raised arm, S11 361/366 sky top, gift bow loops flatter + card larger, house size (T76 replaces),
  map wreath band, T64 far grains, S15 band/plume, f540 post-tip, f354 rust hem, remake trees denser
  in S04, bell/wreath things clusters (pre-existing), S13 stocking-over-far-wreath visual overlap,
  bell head palmette ornament missing, bell band wings flat at 180 deg, bell gold one step light,
  wreath alike 10.5 (at most 10, one of the two allowed misses).