# Handoff

## Current state (session 362 end)

**T76 is [~] PARTIAL.** Session-start check (out/check-t76-s362-base.log) FAILED 3 of 69
(front, alike, labels) — the s361 session's baseline claim of 69/69 was STALE (out/check-t76-base.log
is pre-s360-swap). What landed THIS session (committed a88d253):

- **src/models/wreath.js**: needleGeometry vertex colours were broken — every needle triangle pushed
  black for 2 of its 3 vertices (only the last was overwritten), so the whole needle shell rendered
  as a black blob. THAT was the f456 "black box in sky" (far wreath, S13) and also the near wreath's
  occluder at S10 332-338 and the cover of the wreath name at 333 (labels x0.00). Fixed: per-vertex
  factors foot 0.3 / middle 1.0 / tip 1.7 times the tuft brightness. Verified: still f456 shows the
  far wreath as a green ring with band; still f333 shows needles + glowing name.
- **src/models/house.js**: (a) withLabel(g, tag) RE-PARENTED the tag from `model` to the root, so
  the name sank behind the leaned sign — now withLabel(model, tag) + g.userData.label =
  model.userData.label; compare f459 reads "lit label of house: readable, x0.97". (b) inner
  model.position.y = 0.03 raise (the task's .085 with our lean read y+1/+15/+8 px at
  f444/f454/f459; .03 lands all three inside 12 px).
- **src/models/bell.js**: (a) same withLabel re-parent bug — the name cylinder was authored in
  `band` space but passed to `near`, dropping it inside the body (plain band, labels x0.20);
  now withLabel(band, tag) + near.userData.label = band.userData.label; still f291 shows the
  glowing "Qwen3.8-27B" on the band. (b) gold body now uvByHeight(-.040, .660) so the painted
  picture reads top-to-bottom (TURNED's own uv left the body on the bright band). (c) holly
  leafMat #31522b->#27441f, roughness .7->.45 (the render still reads brighter/greener than the
  original's dark glossy leaves — NOT verified, next session's eyes).
- .ai/decisions.md has the s362 block.

## Still failing at session start (must fix before T76 can be ticked)

1. **front** (S10 332 334 336 338, "at 338 wreath hides 35% of him"): the task's wreath place table
   puts our wreath in front of the rider there where the original has none (original: at 333 the
   name peeks RIGHT of the rider with the ring BEHIND him; at 336 only a left fragment behind his
   torso; gone by 339). keys.json has NO wreath box at 330-342 (only the 333 label box
   [336,583,488,621]), so the s10 wreath place z at 332-345 is free to adjust: push the ring behind
   the rider's plane (compare our f333/f336 stills in shots/still against reference/frames) until
   front passes with <=1 frame. The near-wreath needle fix may already have changed the read —
   re-measure before editing.
2. **alike**: s362 start read wreath 49.8 (black shell — now fixed, expect pass), beanie 7.5
   (pre-existing miss, cap 2), house 9.9 (at 459: x25-50% y75-100% #977666 vs #563533 — our lower
   band reads too light/pink, likely snow lumps/sills where the original has dark wall; and
   x25-50% y50-75% #99383a vs #83514b — sign too bright/red). Re-run check first: with wreath fixed
   and the tag+raise landed, house may still miss at 9.9 vs cap 9.5 — then tune the house wall/
   sign albedo or fill (house.js WALL #3e2220, SIGN #30040f, mat(SIGN, .6)).
3. **labels**: bell 291 and wreath 333 should now pass (names render); house 459 passes x0.97.
   Verify with a full check.

## Next step (T76 continued, in this order)

1. Full check (out/check-t76-s362-*.log, timeout 400): see which of front/alike/labels still fail
   after this session's fixes. Nothing that passed at out/check-t76-base.log may fail.
2. front gate: adjust s10 wreath place z (and x if needed) at 332-345 so the ring tucks behind the
   rider like the original (still f332/f336/f338 vs reference/frames); keep the 333 name peeking
   right (labels gate). Re-run check.
3. alike house: re-read the cells; tune house.js albedo/fill if still >9.5.
4. The four done-when 3x sets, looked at and the biggest three differences each fixed and named:
   bell f273/f282/f291/f345/f366 (at f291 the gold still reads pale butter-yellow vs the original's
   warm mirror gold median 160,120,90 — the uvByHeight fix landed but the hue was NOT re-measured;
   holly leaves still too bright/flat; bow loops too rectangular), wreath f315/f321/f327, cuff
   f189/f200, house f444/f454/f459 (roof tiles read blue-grey in shade vs the original's warm brown;
   scalloped barge trim missing on our roof edge; door-wreath bow at the bottom, original's at top).
5. s16/s17: do NOT scale the bell sz; only fit S16/S17 house/wreath/bell if a compare shows the
   boxes off (house.js envelope changed: +.03 raise, tag, bell uv).
6. Optional visual residual: S13 stocking place [0,0,-38] projects onto the far wreath at 455-463
   (white cuff board over the ring). keys has no stocking box in S13 — the track is free to move
   (original shows the passed stocking far right at ~(605-635, 280-302) at 456).

## Carry-forward gotchas (still apply)

- **withLabel(group, mesh) RE-PARENTS the mesh into group.** Authored-in-inner-group tags must be
  passed the inner group and userData.label copied up (house.js, bell.js fixed this session;
  stocking.js always did).
- **s360: the map-things child reset in main.js (~1787) re-shows every direct child of every object
  from its init visibility; any new near/far variant pair must set userData.nearFar on both.** The
  bell/wreath near+far inner groups already do.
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

## Diagnostic tools (in out/, git-ignored but ON DISK)

- Probe recipe: `node tools/film.mjs eval "(async () => { const F = window.__film; await F.seek(t,
  {samples:4}); ... })()" --t T` (ALWAYS seek first; t is SECONDS at FPS=30). THREE from
  window.__dbg.THREE; window.__dbg.{scene,camera,film}; F.objects.<name>. Filter visible meshes
  yourself and skip Sprites.
- `still fN --samples N` (f-prefix REQUIRED; sheets/still/NNNN.jpg, 720x1280); `compare Sxx` /
  `compare fN fM --boxes` (sheets in shots/compare/, not in git); `object <name>`; `check`
  authoritative ~2 min, timeout 400, write out/check-*.log. Reference crops: reference/frames/NNN.jpg
  (three-digit zero pad).
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames/ NOT in git.
- Gated box frames for T76 things: bell 264/272 (S09), 273/282/291/300/327/333 (S10 near),
  345/348/351/354/357/360 (S10 far), 534-546+ (S16); wreath 315/321/327 (S10), 426-463 (S12/S13),
  464-477 (S14), 534+ (S16); house 426-459 (S12/S13), 534+ (S16); stocking 186-240 (S07-S09).
- NEW from outside the loop: **T77** (commit 493c48b) — "the board as measured with the shade at its
  visible lower edge; corrections to boots, gift, hat, bauble, snowman". Not started; read its full
  text in .ai/tasks.md before taking it.

## Residuals accepted, not tasks

- Beanie alike 7.5 (ribs), bauble f163 pattern, snowman box ~5% narrow, thingH contamination ~1 px,
  boot per-shot medians S06/S12 off, S07 186 stocking sweep, S09 far banner ~65 px low, S10 354
  raised arm, S11 361/366 sky top, gift bow loops flatter + card larger, house size (T76 replaces),
  map wreath band, T64 far grains, S15 band/plume, f540 post-tip, f354 rust hem, remake trees denser
  in S04, bell/wreath things clusters (pre-existing), S13 stocking-over-far-wreath visual overlap.