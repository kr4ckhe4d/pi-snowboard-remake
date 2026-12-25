# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T13 is **DONE** as of session 39. The beanie, house and both banners are real models now:
`src/models/beanie.js` (rib-knit crimson crown + thick white ribbed brim + fluffy pompom; "Qwen4-Max" in dark
brown wrapped on a cylinder section at +z like the bauble), `src/models/house.js` (brown walls, gable, thin
brown tiled roof slopes with snow only on the upper slope + ridge cap + eave lip + icing scallops, brick chimney
with snow cap, lit gable/side windows, door with white trim + small green wreath + scalloped canopy, crimson
sign carrying "Qwen4-35B-A3B" in lit warm white, snow mounds at the base), `src/models/banner.js` (crimson cloth
1.81x0.42 at y 1.36, thin gold lines top/bottom, a few gold studs, bevelled gold digits at plane size 0.44;
posts with gold balls + snow heaps in `makeBannerPosts`, which is an `extra` so it never enters the measured
cloth box). `src/models/props.js` is now ONLY `mat`/`withLabel` plus re-exports of the three (one source for
main.js and the offline fitters). Envelopes were kept at the old stand-ins' (~beanie 0.70w/0.78h, house
0.5w/0.75h, cloth 1.81x0.42) so no gate moved. End `check`: ground PASS 242/242, boots PASS 259/259, place p50
1.8 / p90 5.4, size 92%, horizon/glow/texts/player/own-work/errors PASS; colour still the pre-existing FAIL
(mean 13.1, worst 26.0 at f134 - improved from 13.2; T05b owns it).

## Last session
Session 39 = T13. Order: baseline check (matches session-38 handoff: colour 13.2 pre-existing, rest PASS) ->
read reference/objects/beanie.jpg, house.jpg, banner.jpg -> wrote beanie.js / house.js / banner.js, rewired
main.js imports, reduced props.js to mat/withLabel + re-exports -> `object beanie` (held first try) ->
`object house` (first sheet: roof read as a white tent hiding the tiles) -> reworked the roof (thin tile slopes,
snow on upper slope + ridge + eave lip, taller chimney) -> `object house` re-sheetsed (held) -> `object
banner2026` (digits too small/flat, studs too many) -> digits to plane 0.44 with gold map+bump, studs reduced to
the ends, trim thinned -> 48-sample stills f24/f369/f456/f504 (all texts read; f456 house text partly occluded
by the rider = pre-existing S13 framing) -> full check (no regression) -> removed an unused import ->
decisions + tasks tick + this handoff + commit.

## Measured numbers
- check at session 39 end: ground 242/242, boots 259/259, place p50 1.8 p90 5.4, size 92%, colour 13.1 worst 26.0
  (pre-existing fail). By-shot place: S01 2.2, S02 2.7, S03 2.7, S04 3.0, S05 5.8, S06 1.1, S07 3.7, S08 2.6,
  S09 1.6, S10 6.2, S11 0.7, S12 1.9, S13 1.2, S14 1.8, S15 1.9, S16 1.7, S17 1.4.
- New-model box sizes (out/check.json `places`): beanie 0.87-1.1 (366-414), 0.94 at 560/594; house 0.94-1.05
  (426-459), 1.05 at 560; banner2026 1.03-1.35 (a few 1.33-1.35 just over the line, within the allowed 10%);
  banner2027 0.92-1.45 (534/540 at 1.42-1.45 = the S16 scale track, pre-existing). All within the size gate's
  90% (check PASS at 92%).
- Recenter err / per-shot place residuals unchanged from session 38 (no re-fit was run this session).

## Rubric scores
Not reviewed (T13 is a model task; rubric scored in T18-T22).

## Calibration (how the colours were chosen - reuse this)
`python3 scripts/pipe.py inv <rendered hex>` gives the scene hex that renders as it (ignores
bloom); `fwd` goes the other way. Chain: exposure 1.1 -> per-channel ACES fit -> contrast 1.02 ->
sat 1.05 -> sRGB (src/film.js COMP_FRAG). Per-shot `sky.top` hexes in the shot files are scene
hexes: keep in sync if film.js post knobs change. Snow albedo is a WEAK lever alone; sunInt moves
sunlit snow predictably. Montserrat 800 text metrics: "Qwen3.x" w/cap = 5.03 (PIL getbbox at
96 px); textTexture canvas is 152 px tall with cap 80 px, so plane height = text width / 3.01 for
a flat plane, and curved text needs textCanvas(text, {aspect: arc/height}). Banner digits: the glyph fills
~62% of the textCanvas height, so a glyph ~0.27 tall on the 0.42 cloth needs plane size 0.44.
`check`'s per-box `size` = sqrt(remake area / original area) (tools/film.mjs line ~189).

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
- **T13 (session 39)**: props.js is now mat/withLabel + re-exports only (beanie/house/banner live in their own
  files; the offline fitters import them from props.js). The house roof must stay thin brown tiles with snow on
  the UPPER slope only (a full-snow slab reads as a white tent). Banner digits are a gold MeshStandardMaterial
  with the text canvas as map+bump at plane 0.44; posts/balls/heaps are extras. If you change a model's
  envelope, re-run `check` and the `places` list in out/check.json before trusting it.

## Known problems / blockers
- Colour mean 13.1 vs limit 10 (tool), worst f134 26.0 vs 17 - T05b/T19 own the band: named owners S05 25.4,
  S02 16.7, S01 19.2, S04 15.5, S03/S13/S15/S16 prop and banner colours (T13 materials now set; T05b may still
  darken banner/sign crimson - the render reads brighter than the reference's deep crimson), S12 10.5. T05b note:
  the remainder is MATERIALS (face #b47969->#c38247 too orange, banner reds too bright, trees 25-45 too bright) -
  change materials and the tree model, not lights/shade/sky.
- T13 residuals: f456 house sign text partly occluded by the rider (pre-existing S13 camera/framing) -> T21;
  banner cloth renders brighter red than the reference's deep crimson (T05b material); beanie crown ribs read a
  touch finer than the reference's chunky ribs (T19 glance).
- T10b residuals open: S03 f54 root y (T19); S11 361 board floats 0.133 (T21); S06 169 board edge-on (T19/T21);
  stretched legs cover part of the boot top (accept).
- T12 residuals accepted: stocking sizes 0.87-0.92 dy +6..+19; wreath S10/S12/S17 dy; bell far keys dy; clipped/
  mislabeled boxes pre-existing.
- T11 residuals accepted: snowman/bauble boxes ~17-28 px low; S04 gift f78 small (T19).
- T10 residuals accepted: S11 boot/deck gap + head tuck; S12 first-beat board edge-on (T21) + 450/454 head 6%;
  S13 sole sliver + arms droop (T21); S14 483 lean + rise band (T21); S15 hop board y (T15 spray); S10 333 lean +
  spin board dark middle (T20).
- T08 residuals accepted: board tip curl banana front-on; knee-pad ribs ladder-like close up.
- T06 residuals accepted: S09 crowns not the lush wall; S04 pillow rolls; S03 row residual; S16 framing T16;
  close-range trees a touch whiter.
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17 (T14/T16);
  S16 526 object row vs groove (T16); S12 near-foreground beanie at 420; S12 grey band hard edge 444-454 (T21);
  S08/S05 boots read as round balls close up (T19); S02 missing long rider shadow (T15).

## Next step
1. **T05b - colour-only material fixes** (the only [ ] task left before the review tasks). Per the outside note:
   change MATERIALS and the tree model, not lights/shade/sky. Named: face #b47969->#c38247 too orange, jacket
   #2f3170->#343b90, banner reds #7c0027/#580011->#ce042e too bright, board top #7a1a42->#a10637, tree darks
   #2e2f28..#3c3631->#4b5764..#75847a, whole trees 25-45 too bright. Done when `check` colour mean <= 12 and no
   key frame above 17, each fix re-running check and touching no place/size/horizon line. A score that falls
   because of something the original does not show (S12 grey area with a straight edge) is a mistake.
2. Then the review tasks T18-T22 and the effect/closing/sound tasks as listed.