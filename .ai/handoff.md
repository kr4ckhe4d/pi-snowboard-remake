# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T06 (Trees) is `[~]` PARTIAL. Session 22 built the real spruce model and swapped it into every shot:
- **src/models/tree.js** (new): seeded snow-laden spruce. Per layer: a drooping fir cone (bottom ring
  alternates out/down = branch tips) + a drooping white snow skirt cone (r*0.92, 0.5 of the layer) + a fused
  ring of 6-7 snow pillows + hanging pillows + occasional base pillows; white snow spire; red baubles
  (local r 0.05-0.075) and tiny warm lights (0.011-0.016) on the skirt shoulders; short trunk. Two variants
  (7 vs 6 layers). Merged into 5 parts (wood/fir/snow/bauble/light) via hand-rolled merge (no addon). Fir
  carries a canvas needle texture (repeat 4x2). Looks: `snowy` (default), `dark` (shaded rows), `glow` (S02
  backlit); `makeTreeModel(variant, look)` for the stage; `treeYaw(i)` per-instance yaw.
- **src/main.js**: decorGroup now builds InstancedMesh per (look | nosh | variant = entryIndex % 2) with
  matrices from d.p/d.s/d.sx/d.y; d.f windows zero the instance matrices outside the window (win entries
  carry `set(on)` instead of `.o`; applyShot handles both); trees no longer accept `d.c` (use `look`).
  stage("tree") = makeTreeModel(0, "snowy"). props.js makeTree deleted.
- **Shot decor edits**: s01 re-placed by eye from the sheet (6 trees: left edge near, centre-left behind the
  banner, far centre spire, right-of-banner, right edge; all nosh); s04 big tree s 3.4 at z -14.5 and left
  tree s 2.2; s12 dark row `look: "dark"` (was c #3f434a); s02 `look: "glow"`; s09 row replaced by a DIAGONAL
  row (near-bushy left at z -30..-42 s 6.5-7.2 sx 0.34-0.42, far-slender right to z -59 s 5.8-6.2 sx 0.24-0.26,
  second row behind) because the original row recedes diagonally - a constant-z row matched neither f240 nor
  f272. **The diagonal row has NOT been looked at yet** (compare ran clean, sheet unopened).
- Compared and looked at: S01 (4 rounds, style converged, colour f0 19.1-21.5 across rounds), S04 (1 round:
  trees read right, big tree enlarged), S09 (3 rounds on the constant-z row before the diagonal swap).
- NOT done: look at S09 diagonal row; S05-S08, S10-S17 sheets since the swap; `check` re-run; player fps
  re-measured (instancing should help: ~8 draws per shot instead of ~4 meshes per tree); `object tree`
  re-compared after the last balance pass; S02 glow look unverified.

Session 22 check-at-start (before any change): colour 13.3 (limit 10) FAIL, worst f134 25.4; all other lines
pass (horizon, glow, texts, player 60 fps, own work, errors; place median 1.8 / p90 4.4; size 96%).

## Last session
Session 22 = T06 start: model + instancing + S01/S04/S12/S02 decor + S09 row (unverified at commit).
Sheets opened: object tree x4, compare S01 x4, S04 x1, S09 x3, reference sheets S01, S04, S09, S12a, S17b,
objects/trees.jpg.

## Measured numbers
- check at session-22 start: colour mean 13.3, worst f134 25.4. Per shot: S01 19.3, S02 18.2, S03 14.4,
  S04 15.9, S05 24.7, S06 13.4, S07 12.1, S08 13.4, S09 11.8, S10 12.2, S11 10.5, S12 10.5, S13 16.1,
  S14 9.1, S15 13.7, S16 13.4, S17 11.5. Place median 1.8 p90 4.4, size 96%, horizon/glow/texts/player/errors pass.
- compare colour per frame after the swap: S01 f0 21.1 / f9 19.1 / f21 20.1 / f31 18.2 (was 20.7/17.7/18.9/17.6
  with the too-white model; the shrink pass moved it back up a little - the trees are whiter than the original's
  at close range, T05b/T19 may revisit); S04 f102 16.2 / f108 18.3 / f114 17.5 / f119 17.0; S09 f272 11.1-11.8
  across the row rounds.
- Tree facts for calibration: model height 2.0 at s=1 (same as the old cone), silhouette width ratio ~0.62*sx
  (pillow overhang) vs the old cone's 0.56*sx; baubles and lights scale WITH the tree (fixed local size), so
  far rows read them as dots and close trees slightly small - accepted.

## Rubric scores
Not reviewed (T06 is a look task; the rubric is scored in T18-T21).

## Calibration (how the colours were chosen - reuse this)
`python3 scripts/pipe.py inv <rendered hex>` gives the scene hex that renders as it (ignores bloom);
`fwd` goes the other way. Chain: exposure 1.1 -> per-channel ACES fit -> contrast 1.02 -> sat 1.05 ->
sRGB (src/film.js COMP_FRAG). Per-shot `sky.top` hexes in the shot files are scene hexes: keep in sync if
film.js post knobs change. Snow albedo is a WEAK lever alone; sunInt moves sunlit snow predictably.
`scripts/rows.py STILL.jpg ORIG.jpg y0 y1 ...` prints band means (left/right deltas only).

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room). **Never run two
  film.mjs commands in parallel** (a second run hangs while the first runs).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box IS counted but its
  centre is biased inward; some place error is unavoidable, don't chase below ~2%.
- **A covered box is trimmed where the rider hides it: only the centre row is true - never its centre-x or height.**
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot` (yaw, lean, boardRoll, boardYaw, boardPitch,
  headTilt, boardOff, boardScale, riderScale, headScale). Add new ones there too or `repeat` will fail.
- **applyLight must reset every light position it touches (sun AND sky) each applyShot**: film.js lens()
  re-derives the wobble base from the positions, and a position left from placeLight() drifts between
  shots (this caused repeat 1.70 in session 18).
- Never start `Audio.play()` at page load; the page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- S16/S17 look steeply down (up to 68.8 deg): up vector (0,1,0) is still fine.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips toward -x; headTilt + tips head top toward -x.
- `compare` prints per-box dx/dy and size; By-shot place in `check` is the MEAN over the shot's boxes.
- **The size gate and the horizon gate sample ONLY the keys.json key frames**; horizon is computed
  geometrically from the camera (not pixels), so sky/snow/tree colours never affect it.
- **Scaling a group about its own origin does not move its projected box centre.**
- **riderScale moves the boots whenever rk != 1** (fix boardOff y to 0.5275-0.495*rk); headScale does not.
- **A board with negative boardOff y sinks under the snow plane.** Keep boardOff y >= -0.02 on snow.
- **The fitter will use any free channel to fake sizes.** Lock pose channels you have set by eye in fitLock.
- The fitter's yaw is untrustworthy: S13/S14/S15 lock yaw with `fitLock`; S04 78-90, S10 345/351/357 too.
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- `keys.json` box names can be wrong (S09/S10 "bell" are wreath balls - never fixable by geometry).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights:
  beanie 0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36, tree 2.0 at s=1 (new spruce).
- **T03d: rider rig scaled 1.15 (capybara.js RIDER_SCALE), board has rocker tips.**
- **The original is NOT one consistent world**: use PER-SHOT scale (`scale` field) and per-shot
  `riderScale`; now also per-shot `snow` albedo and `sky`/`light`.
- DECOR: per-shot arrays `decor` drawn by `decorGroup`; `d.y` sinks (or with +y lifts: used as a bank
  for the S12 dark row), `d.sx` narrows, `d.f` frame window, `d.nosh` stops shadow casting,
  `t: "bank"` snow box, `t: "hill"` sphere. Decor is NOT measured by place/horizon gates, but the
  COLOUR gate sees every decor pixel. **Trees: `d.c` is gone - use `look: "dark"` / `look: "glow"`;
  `d.f` windows work by zeroing instance matrices (userData.win entries with `.set`); instanced meshes
  are per (look|nosh|variant), frustumCulled false.**
- **Lifting a decor row with +y makes the cones show their SUNLIT sides and exposes the brown trunk
  cylinders floating above the snow at diving camera angles (S12 f450): keep dark rows at low y or
  replace with real snow-laden spruces (T06 - now done, re-check the y 2.1 bank row).**
- Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525; S15 488-492 is a PAN (banner out of picture).
- `node_modules/three` symlink exists for Node-side three imports; gitignored.
- `scripts/solve-t03f.mjs` needs a plain cloth box stand-in (props.js makeBanner needs a DOM canvas).
- **Compare sheets on disk can be STALE.** Regenerate compare/strip after visual changes; `still` is ground truth.
- **Original tree bases sit ON the horizon line in every sheet**; bases are NOT a distance cue. For ROWS
  the bases are hidden at the bank edge instead: calibrate a row from top-span AND width in the same
  frame pair (S09 f240 vs f272), never from the base row.
- Rider stand-in facts: boots bottom body-local y 0.005, deck top board-local 0.0525, head group at
  body-local 0.74, body box 0.005..0.93 (head/body 0.40 vs original 0.49 - headScale is the stopgap).
- **T04/film.js**: scene renders LINEAR into a half-float target; post shader tone maps; stage() is
  unaffected. Light wobble re-renders shadow maps every drawing (48-sample seek ~0.3 s).
- **Reference frames are 3-digit padded**: reference/frames/060.jpg, reference/frames/444.jpg;
  `still` outputs are 4-digit (shots/still/0444.jpg).
- GLSL: `half` is a reserved word (snow.js hit it); `mulberry32()` returns a FUNCTION - use `makeRng()`
  for `{next,...}`.
- **three.js: `visible=false` objects do NOT cast shadows** (projectObject returns early); shade
  casters are visible meshes placed off-screen, and shade `f` windows use hidden = no shadow on purpose.
- **Shade-band geometry**: sun base dir (-0.85,0.31,0.495), elevation ~18 deg: a wall of height h
  throws its shadow 3.15*h along n=(0.864,0,-0.503) from its base line. **The shadow edge of any
  straight wall runs at dx/dz = -1.72 in world**, while the picture frame widens only ~0.2-0.4 m per
  metre of depth near the camera: a wall can never shade "left shaded, right sunlit" in a near
  foreground band, and its shadow walks right out of a narrow near frame (S01 foreground, S12 f444-
  454 near band: both proven by construction). A shade wall must END left of the frame's left edge
  at its depth, or it stands in frame as a slab.
- **Shade casters with `f` are switched off outside the window by shadeWindow() in applyShot.**
- **Decor trees cast shadows by default** (they darkened lit ground): set `nosh: true` where the
  original's trees stand lit.
- **The colour gate compares 90x160 downsampled Lab means in 144 cells**; zone strings top/mid/low are
  remake-minus-original per third of the picture height. Use rows.py on stills to steer per band.
- **eval after seek shows the light positions RESET by applyShot, not the ones the drawing used**
  (film.js placeLight moves them during drawings); don't debug light direction from eval.
- **S02's sun glow**: the sky shader's halo must stay tight (pow 80 disc + pow 4 flat wash); any
  wider lobe washes the whole top of the frame (see sky.js comment).
- tools/film.mjs was changed OUTSIDE this loop at 20:22 on session 21 (commit 1aedfd9): the loop never
  edits the tool; if a check/compare behaves oddly with piped output, that commit is the reason.
- **Tree model balance (session 22, do not regress)**: each layer = fir tierCone + white skirt tierCone
  (r*0.92, top 0.5 of the layer) + pillow ring at yTop-0.42h + top pillow + hanging pillows; a skirt
  NARROWER than the next layer's fir base shows the green base as a stripe ("caterpillar" read);
  caps that cover >70% of a layer read as white bulbs; baubles must sit OUTSIDE the pillow overhang
  (radius ~1.18 r) or they sink into the pillows.

## Known problems / blockers
- Colour mean 13.3 vs T05b's <= 12; worst f134 25.4 vs 17. Named owners:
  - S05 24.7 / S02 18.2: rider too big/too high vs the original's crouch: T09 pose work. S02's top-right
    glow wash (+33 over the original) is bloom around the disc - colour-only fix candidate in T05b.
  - S01 19.3: foreground shade band rows ~750-1280 too dark and full-width where the original is
    left-only: T06 spruces or T15 spray; top zone now has real spruces (session 22) - re-measure.
  - S12 10.5: 450/454 near band (rows 860-1280) +55/+54 dive shade: straight-wall geometry cannot do it
    (above); the dark top-left row is now real spruces at look dark, y 2.1 bank - re-measure and possibly
    lower the bank now that trunks are hidden inside the foliage.
  - S04 15.9 / S09 11.8 / S14 mid +8: tree shape/density/colour = T06 (session 22 changed the shape -
    re-measure all); S09 mid -12-20-22 = bell/bauble gold = T12.
  - S03 14.4 / S13 16.1 / S15 13.7 / S16 13.4: prop and banner colours = T11-T13.
- T06 residuals: S09 diagonal row unverified; S10/S11/S12/S13/S14/S16/S17 rows and S05-S08 not yet looked
  at since the swap (widths come over from the cone fit at ~0.62*sx vs 0.56*sx before - rows may read
  ~10% wider); S02 glow look unverified; close-range trees read whiter than the original's (pillow caps
  vs green fringe balance) - candidate for a colour-only pass in T05b/T19 if the gate suffers.
- The 10 pose reads left by T03d3 (S05 126/134, S07 204/211, S10 309/333, S11 361) are T09/T10's.
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); rider stand-in poses (T08/T10); S16 526 object row vs groove (T16); S15 502-511 board
  detached under boots (T10/T15); S12 near-foreground beanie at 420 (placement); S02 missing long
  rider shadow (T15).

## Next step
1. **Look at `shots/compare/S09-2.jpg` (fresh `compare S09`)**: the diagonal row from session 22's last edit.
   Judge: does the row read as the original's (near-bushy left, far-slender right, hills through the right
   half, tops clipped)? Nudge s/sx/positions at most two rounds, then STOP adjusting S09.
2. Walk the other sheets with trees: `compare S10`, `S11`, `S12`, `S13`, `S14`, `S16`, `S17` and `S02`,
   `S05`-`S08`: open each sheet, name the three biggest tree differences, fix the biggest (rows first:
   size/spacing/colour; S12 dark row: try lowering the y 2.1 bank now that trunks hide in foliage).
3. `node tools/film.mjs object tree` once more beside reference/objects/trees.jpg and `still f90 f240
   --samples 16` of a close shot to confirm the model holds up (Done-when line 1).
4. `node tools/film.mjs check`: colour must not get worse than 13.3 mean / no NEW failing line; player
   must stay >= 50 fps (Done-when line 3); place/size/horizon/repeat untouched.
5. Tick T06 `[x]` only if 1-4 pass; otherwise `[~]` with the exact remainder. Rewrite this handoff,
   commit, task_complete.