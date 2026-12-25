# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T05b (colour-only material fixes) is **DONE and split**: the colour-only half is `[x]`, its old
done-when (mean <= 12, no key frame > 17) is now **T05c `[ ]`**, owned by T15/T19/T20/T21's work.
Session 40 changed MATERIALS ONLY (the outside note forbids lights/shade walls/sky): every named
surface pulled back to the original's rendered colour by the pipe.py inverse ratio of measured
render pairs, then verified by re-render + the check's own cell diff. New albedos (do not revert):
rider `capybara.js` hood #272a69, jacket #212668, jacketDark #1c215e, face #9e7366, muzzle #a87369,
boots #2e438c, bootLite #5467a5, board #952355, gold #c9a468, ear #80533b, tuft #663f2f;
crimson family #8c1226->#510f2b (banner cloth, house sign, bell bow, wreath bow), knit base and
gift ribbon #a8103a->#560b2d, stocking #96122a->#570f30, wreath ribbon #a01828->#5d142e, bauble
crimson #a8123c->#620f44, beanie red #b81430->#6c1036; golds: banner digits #ceb16e (and the
withLabel unlit arg!), banner lines/studs/balls + bauble cap #c29f33 with metalness <= 0.4, wreath
balls #baa486, bell gradient #d8cdb4/#c2b771/#ae9f57/#a08f4a with metalness 0.7->0.3 (shade stays
warm), bauble motifs #c9b285, bauble green #3a6b3e; trees: needle base #56685c + dashes
#425847/#6b7f70/#364c3b/#7c8d80/#47644e, snowy fir tint #aab4ad + snow pillows #dbe2e9, dark look
fir #24291e + snow #4b4e52 + wood #2a2018. Geometry untouched: place/size/horizon/ground/boots
identical to session 39.

## Last session
Session 40 = T05b. Order: baseline check (colour 13.1 worst 26.0, rest PASS) -> measured every named
surface in the originals and the remake (threshold masks, then fixed patches, then the check's
90x160 10x10-cell Lab diff which is the only unbiased reader) -> computed albedo corrections with
`python3 scripts/pipe.py inv` ratios -> edited capybara/banner/house/bell/wreath/stocking/gift/
bauble/canvas/beanie/tree -> found and fixed the banner-digit bug (withLabel overwrote the digits'
champagne with the GOLD line colour) -> tree pass 1 (fir #b6c1b8, pillows #e2e8ee) -> check 12.4 ->
per-cell maps showed S04's background spruce WALL is missing (decor, not colour) and S05/S01
residuals are pose/shade-band/sky -> tree pass 2 (fir #aab4ad, base #56685c, pillows #dbe2e9;
f258 fir now #4e623a vs orig #494f40, stopped there) -> final check mean 12.3 worst 24.9 -> split
T05b/T05c, decisions, tasks notes, this handoff, commit.

## Measured numbers
- check at session 40 end, OLD tool (the gates below are from it): ground 242/242, boots 259/259,
  place p50 1.8 p90 5.4, size 92%, horizon/glow/texts/player/own-work/errors PASS; colour FAIL
  (pre-existing line) mean 12.3 (was 13.1), worst f134 24.9 (was 26.0).
- **MID-SESSION EXTERNAL COMMIT 61d196b** (Claude) changed tools/film.mjs: new `slope` and `side`
  lines, `ground` now also forbids >7 deg tilt along the board, keys.json gained `slope`/`side`,
  and task **T10c** was added. A check with the NEW tool at session 40 end (after the material
  edits, geometry untouched by them): place/size/horizon/boots/colour as above, but
  **ground FAIL 55/242** (worst S08 222 45 deg steep, S06 150 36, S14 478 20, S07 198 17,
  S15 500 11, S11 372 10), **side FAIL 18/46**, **slope FAIL 22/68** (454 -51 vs +42, 169 -56 vs
  +22, 231 -34 vs +40, 120 -26 vs +42, 134 -23 vs +34, ...). These are the PRE-EXISTING pose state
  T10c was written for (its frame list matches); they are NOT caused by the material edits and are
  not T05b's. T10c owns them; until then every `check` run exits 1 on four lines. By shot: S01 17.8, S02 16.8, S03 14.0, S04 15.3, S05 24.1,
  S06 11.7, S07 11.8, S08 12.5, S09 10.9, S10 11.8, S11 9.5, S12 10.7, S13 14.6, S14 8.5,
  S15 10.4, S16 11.1, S17 11.0.
- Frames still > 17 (T05c's list, with owners): 0/21/31 S01 (foreground shade band + sky top,
  T06/T15, sky NOT to be touched), 49 S02 (black rider + missing sun/long shadow, T19/T15),
  54 S03 (framing/head offset, T21), 96/108 S04 (missing background spruce wall, T19 decor),
  120/126/134 S05 (upright pose vs lean, T19).
- Rendered colours after the fix (remake vs original): banner #77131f vs #6c0020, snowman knit
  #861630 vs #650023, bell gold #d3b05e vs #b99d76, bauble gold #d6b76d vs #bf9f7c, f258 fir
  #4e623a vs #494f40, f0 fir #606d47 vs #29392c (original's S01 trees stand in SHADE - shade band,
  not albedo).

## Rubric scores
Not reviewed (T05b is a material task; rubric scored in T18-T22).

## Calibration (how the colours were chosen - reuse this)
`python3 scripts/pipe.py inv <rendered hex>` gives the scene radiance that renders as it (ignores
bloom); `fwd` the other way. Chain: exposure 1.1 -> per-channel ACES fit -> contrast 1.02 ->
sat 1.05 -> sRGB (src/film.js COMP_FRAG). **Material correction recipe (session 40): new_albedo =
l2s(lin(albedo) * lin(inv(target_rendered)) / lin(inv(current_rendered))) per channel** - valid
per frame's lighting; verify by re-render + measurement, never trust one frame's pair alone.
Per-shot `sky.top` hexes in the shot files are scene hexes: keep in sync if film.js post knobs
change. Snow albedo is a WEAK lever alone; sunInt moves sunlit snow predictably. Montserrat 800
text metrics: "Qwen3.x" w/cap = 5.03 (PIL getbbox at 96 px); textTexture canvas is 152 px tall
with cap 80 px, so plane height = text width / 3.01 for a flat plane, and curved text needs
textCanvas(text, {aspect: arc/height}). Banner digits: the glyph fills ~62% of the textCanvas
height, so a glyph ~0.27 tall on the 0.42 cloth needs plane size 0.44.
**Colour forensics: reproduce the check's metric in Python** - resize original frame and remake
still to 90x160 (LANCZOS), 10x10 cells, mean Lab per cell, diff; threshold masks (R>110 etc.) are
BIASED once a surface darkens (fewer pixels pass) and fixed patches land on different features in
the two pictures. `still` only overwrites the frames you list - measure only frames rendered AFTER
your last edit (a stale f60 still once fooled me into thinking the gift edit failed).

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room). **Never run two
  film.mjs commands in parallel** (a second run hangs while the first runs).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box IS counted but its
  centre is biased inward; some place error is unavoidable, don't chase below ~2%.
- **A covered box is trimmed where the rider hides it: only the centre row is true - never its centre-x or height.**
  (a covered BOARD box leaves boardOff unconstrained - the recenter fitter parks the board behind the boots there.)
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot`; add new ones there too or `repeat` will fail.
- **applyLight must reset every light position it touches (sun AND sky) each applyShot** (film.js lens()
  re-derives the wobble base from the positions).
- Never start `Audio.play()` at page load; the page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips toward -x; headTilt + tips head top toward -x; headTurn + turns the
  face toward picture-right; arm pitch negative swings the arm FORWARD; armL is body-local x -0.17.
- **Arm sides rotate with yaw**: at yaw ~-0.7 armL extends picture-LEFT-away; at yaw ~pi (BACK to camera) the
  original's raised arm at picture-LEFT is armR. Project local +/-x through the yaw before assigning.
- **The rig has NO elbow/ankle/knee** (legs are stretched capsules, boots rigid on the board); a CROUCHED rider
  cannot be represented; riderScale pivots at the body centre. Straight T-pose arms read x1.4-1.7.
- **Arm angle reads**: spread 0.8 ~45 deg below horizontal; 1.2-1.5 pitch ~0 = balance arms; ~1.9-2.3 with
  pitch -0.3..-0.5 on ONE arm = that arm up; BOTH [~2.0,-0.4,0] = the V raise of the S15 hop.
- **Changing lean at a key slides the fitted head/body ~0.74*Delta-lean world units**; re-centre root pos by hand.
- **boardOff is root-local**: re-rotate by -(new-old) yaw when yaw changes; boardOff.z stays ~0 under the boots.
- **boardPitch alone reads the board EDGE-ON**; wide carves also need boardRoll; check the compare size line.
- **The fitter's numbers compensate whatever orientation the pose had**: when a yaw/orientation is fixed by eye,
  re-centre the boxes by hand afterwards. **fitLock only constrains the offline fitter, never applyShot.**
- **Strip/compare sheets on disk can be STALE.** Regenerate after visual changes; `still` is ground truth.
- **`strip` samples frames EVENLY SPACED across the shot**, not the key frames.
- **Depth order against props is part of the read**: check occlusion edges on sheets.
- `compare` prints per-box dx/dy and size; By-shot place in `check` is the MEAN over the shot's boxes.
  Compare sheet panels are HALF the sheet width: measure inside a panel, not across the sheet.
- **The size gate and the horizon gate sample ONLY the keys.json key frames**; horizon is geometric.
- **Scaling a group about its own origin does not move its projected box centre** (headScale).
- **riderScale moves the boots whenever rk != 1**; headScale does not.
- **The fitter will use any free channel to fake sizes.** Lock pose channels set by eye in fitLock.
  `--recenter` is the safe mode (only root pos + boardOff move).
- The fitter's yaw/lean are untrustworthy: read facing from the sheets (goggle/muzzle visibility decides).
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame; for the
  recenter type a shot's pos+boardOff at ALL its fitted keys or NONE.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- `keys.json` box names can be wrong (S09/S10 "bell" at 327/333 are wreath balls; 264/300/345 bell clipped).
  (S03 f54 "board" box actually contains the gift's bow - the board pair measured there is garbage.)
- Stand-in/real prop origins: bell bottom rides at track y 0.30 on a decor snow heap; wreath/beanie/house sit on
  y 0. Real heights: beanie ~0.78, house ~0.75, banner cloth 1.81x0.42 centred y 1.36, tree 2.0 at s=1.
- **T03d: rider rig scaled 1.15 (RIDER_SCALE); board long axis local +X, width +Z, top +Y.**
- **DECOR: per-shot arrays `decor` drawn by `decorGroup`; `d.y` sinks/lifts, `d.sx` narrows, `d.f` frame window,
  `d.nosh` stops shadow casting, `t: "bank"`/`"hill"`/`"tree"`. Instanced per (look|nosh|variant).**
- **A decor tree between the camera and the rider hides the rider at far keys** (S01).
- **Lifting a decor row with +y exposes brown trunk cylinders** (S12 f450): keep rows at y <= ~0.9.
- Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525; 488-492 is a PAN (banner out of picture).
- `node_modules/three` symlink exists for Node-side three imports; gitignored.
- **T04/film.js**: scene renders LINEAR into a half-float target; post shader tone maps; stage() unaffected.
- GLSL: `half` reserved; `makeRng()` not `mulberry32()`.
- **three.js: `visible=false` objects do NOT cast shadows.**
- **Shade casters with `f` are switched off outside the window by shadeWindow() in applyShot.**
- **Decor trees cast shadows by default**: set `nosh: true` where the original's trees stand lit.
- **The original's tree look changes with distance**: 45% cap + shoulder pillow is the compromise.
- **HEAD (session 25, do not regress)**: goggle lens a shallow visor in FRONT of the face, opacity ~0.16 +
  depthWrite false; hood rim hole wide; NO strap over the crown; carved T = two dark capsules; eyes thin dashes.
- **BOARD (session 26, do not regress)**: span 0.88, width 0.22, rocker `4.0*(|x|-0.26)^2`; UV bands LAND INVERTED
  vs the code comment (snowflakes/gold on geometric BOTTOM). Use the normals, do not repaint.
- **T11 (session 33, do not regress)**: snowman/bauble carry INNER groups at 0.72/0.83; measure a rendered box with
  eval (Box3().setFromObject + corner.project(camera)) before trusting file dimensions. Gift bow loops are solid
  flattened spheres. Bauble/snowman names are cylinder-section meshes at +z with textCanvas aspect = arc/height.
- **T12 (sessions 34-36, do not regress)**: bell STANDS SUNK IN A SNOW HEAP (track y 0.30 on decor hills); wreath
  loose balls live in extras.wreath; stocking toe points picture-LEFT; bell gold engraved row at canvas y
  0.62-0.71; ribbon ends are horizontal swallowtail ExtrudeGeometry at band height (no z tilt); gold crown stays.
- **The measured boxes, not the project.md size table, decide model scale.** A reshape that shortens a model's
  envelope moves every gated box's centre DOWN and its size down - re-derive track y / inner scale from compare.
- **T10b gotchas (carry all)**: ground trick NOT idempotent (reset rider.root.scale to RIDER_BASE every applyShot);
  fitter measures body WITH boots, board WITHOUT; fit-t02.mjs needs its canvas shim; LIM y [-0.1,2.6] binds on
  S04/S05/S07/S08; S02 camera at y 0.2 so k ~1.6-1.9; leg-bridge anchor MUST stay at boot top (boot-local y
  0.185) in main.js AND fit-t02.mjs; stretched legs cover part of the boot top (accepted); test pre-existing
  outliers with a git worktree at a pre-commit before "fixing".
- **T13 (session 39)**: props.js is mat/withLabel + re-exports only (beanie/house/banner live in their own
  files; the offline fitters import them from props.js). The house roof must stay thin brown tiles with snow on
  the UPPER slope only (a full-snow slab reads as a white tent). Banner digits are a gold MeshStandardMaterial
  with the text canvas as map+bump at plane 0.44; posts/balls/heaps are extras. If you change a model's
  envelope, re-run `check` and the `places` list in out/check.json before trusting it.
- **T05b (session 40, do not regress)**: **`withLabel(group, mesh, unlit)` sets `mesh.material.color` to its
  third argument** - the unlit label colour IS the mesh's normal colour, so pass the surface's own hex
  (the banner digits once rendered as the GOLD line colour because of this). Golds stay warm in shade
  because metalness is now <= 0.4 everywhere (bell 0.7 -> 0.3): keep it, the original's brass does not go
  olive in shade. Tree fir must stay desaturated grey-green (#aab4ad tint over #56685c needles): the
  original's needles read #494f40 sunlit and #29392c in shade, never the saturated mid-green.
- **Stale stills lie**: `node tools/film.mjs still fX` overwrites only the frames listed; always re-render
  the frames you measure after the last code edit.
- **The tool changed mid-session-40 (external commit 61d196b)**: `check` now has `slope` and `side`
  lines and `ground` forbids >7 deg tilt; they FAIL on the pre-existing pose (T10c's baseline). A
  FAIL on those three is expected until T10c runs - do not "fix" it inside another task, and do not
  read it as a regression from material work.

## Known problems / blockers
- Colour mean 12.3 vs limit 10, worst f134 24.9 vs 17 - now **T05c**, reached by T15/T19/T20/T21:
  S05 24.1 (pose upright vs lean, T19), S04 15.3 (missing background spruce wall at f96/108, T19
  decor), S01 17.8 (foreground shade band T06/T15 + sky top which the note forbids touching),
  S02 16.8 (black rider + missing sun/long shadow, T19/T15), S03 14.0 (f54 framing, T21),
  S13 14.6, S16 11.1/S17 11.0 (map/groove effects T16), S12 10.7 (grey area with a straight edge
  444-454 is a MISTAKE to chase per the note).
- T05b residuals accepted: f258 fir #4e623a vs #494f40 and S01 fir #606d47 vs #29392c are crown
  shape + shade (T06/T19), not albedo; S02 glow look untouched (sunset backlight, T19); pants kept
  #efe6d8 (f54 cream-vs-pink read is the f54 lighting/pose, matches at f134/f258).
- T13 residuals: f456 house sign text partly occluded by the rider (pre-existing S13 framing) -> T21;
  beanie crown ribs a touch finer than the reference (T19 glance).
- T10b residuals open: S03 f54 root y (T19); S11 361 board floats 0.133 (T21); S06 169 board edge-on
  (T19/T21); stretched legs cover part of the boot top (accept).
- T12 residuals accepted: stocking sizes 0.87-0.92 dy +6..+19; wreath S10/S12/S17 dy; bell far keys dy;
  clipped/mislabeled boxes pre-existing.
- T11 residuals accepted: snowman/bauble boxes ~17-28 px low; S04 gift f78 small (T19).
- T10 residuals accepted: S11 boot/deck gap + head tuck; S12 first-beat board edge-on (T21) + 450/454
  head 6%; S13 sole sliver + arms droop (T21); S14 483 lean + rise band (T21); S15 hop board y (T15
  spray); S10 333 lean + spin board dark middle (T20).
- T08 residuals accepted: board tip curl banana front-on; knee-pad ribs ladder-like close up.
- T06 residuals accepted: S09 crowns not the lush wall; S04 pillow rolls; S03 row residual; S16
  framing T16; close-range trees a touch whiter.
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S12 near-foreground beanie at 420; S08/S05 boots
  read as round balls close up (T19); S02 missing long rider shadow (T15).

## Next step
1. **T10c board slope/side/ground** (external request, first `[ ]` in file order): fit yaw+roll per
   key so the board lies flat, runs the measured way and shows the measured side; the baseline
   numbers above are the starting state (55/242 ground, 18/46 side, 22/68 slope off). Its done-when:
   `check` passes ground, slope, side, boots, place, size. The task text carries the trial method
   (search yaw 0-180 x roll -60..60 against slope/side/size; f120 needs 6 deg pitch; boardPitch only
   for jumps; boardScale/strong rocker no longer needed).
2. Then **T14 labels that light up** (glow gate passes; left: halo + light on the surroundings at the
   lit moments, cyan goggles/headphones 450-463; Done when check passes glow and S03/S08/S10/S13
   sheets show the same halo), then T15 (effects), T16 (closing map), T17 (music), and the reviews
   T18-T22 which close T05c's colour frames. Do NOT re-pick T05b: its colour-only half is exhausted.