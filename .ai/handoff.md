# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T06 (Trees) is `[~]` PARTIAL. Session 23 rebalanced the spruce model to the reference ratios and
walked the tree rows of most shots:
- **src/models/tree.js** rebalanced after looking at `object tree` beside `reference/objects/trees.jpg`:
  per layer = fir tier cone (green body, needle texture now brighter: canvas base #5d8a62, snowy fir
  color #e4ece4) + a SHORT white cap cone (r*0.8, top 25-40% of the layer - session 22's skirt over
  half the layer read as white popcorn columns at row distance) + a ring of np 9-10 pillows (rr 0.7-0.9 r,
  sz 0.34-0.44 r, sy 0.5-0.62) sitting ON the shoulder at yTop-0.3h + hanging/top/base pillows (base
  two rings so the bottom is not a green star) + spire + baubles (yBot+0.24h, r*1.18) + lights.
  Tier r = 0.5*pow(1-f*0.86, 0.72)+0.05, h = 0.5+0.18*(1-f); tierCone bulge ring 1.12. Looks:
  `snowy` default, `dark` (fir #2f3a34, snow #5f6a82 - darkened twice this session), `glow` (snow
  #e9e0e4, fir #9d92a2 - warmed). makeTreeModel(variant, look), treeYaw(i).
- **Rows edited**: s09 rebuilt at the MEASURED depth (see decisions: near-left crown base ~120 px below
  the horizon at f240 => row at ~20-45 m, s 3.3-4.2, sx 0.44-0.56, diagonal arc x -4..9.4 z -8..-34 +
  interleaved second row 9 m behind, all nosh); s06 row shifted -3 in x (original cluster is left-only);
  s10 first rows given height variety (left s 3.0-3.6 / 3.4-4.0, rest unchanged); s12 dark row at
  z -42..-46, y 0.9, s 2.7-4.4, look dark, f [420,454] (three placements compared - this one best);
  s16/s17 map tree rows scaled x1.8 by script (s16 entries carry f [529,554]); s15 got decor for the
  FIRST TIME: 7-tree front-right arc (x 4..11, z 10..-6, s 1.4-1.9) for the yawed 488/492 cameras +
  4 far trees along -z (x -8..4, z -26..-34, s 1.8-2.2) for the horizon row from 498 on, all nosh.
- Compared and sheets opened this session: S09 (x4), object tree (x4), S06-1, S02-1, S05-1, S07-1,
  S12-2 (x3), S16-1, S17-1 (x2), S15-1. Not re-opened since the model swap: S03, S04, S08, S11, S14.
- check at end: contract/cuts/repeat/place/size/horizon/glow/texts/player(60)/own-work/errors PASS;
  colour 13.5 mean (limit 10) and worst f134 25.2 - SAME failing line as at session start (13.5 /
  24.9), owned by T05b (rider pose S05/S02, props, dive shade) and T09.

## Last session
Session 23 = T06 continuation: model rebalance + row walks above + decisions.md entries (S09 depth
re-measure, S16 picture broken = T16, S15 a+28 is banner crimson not trees, S12 three-placement test).

## Measured numbers
- check at session-23 start: colour 13.5 FAIL (limit 10), worst f134 24.9; everything else PASS;
  player 60. Per shot at start: S01 19.1 S02 18.4 S03 14.6 S04 16.5 S05 24.6 S06 13.4 S07 12.1
  S08 13.2 S09 12.0 S10 12.4 S11 11.1 S12 10.5 S13 16.3 S14 9.5 S15 13.7 S16 13.5 S17 12.1.
- check at session-23 end: colour 13.5, worst f134 25.2; per shot: S01 19.3 S02 18.4 S03 14.6
  S04 16.3 S05 24.7 S06 13.5 S07 12.0 S08 13.4 S09 11.7 S10 12.4 S11 11.1 S12 10.6 S13 16.3
  S14 9.4 S15 13.9 S16 13.3 S17 12.2. (S15 +0.2 from the new trees at 488-492 being slightly
  whiter/bigger than the original's; S16/S17 slightly better.)
- compare colours after the session's edits: S09 f240 12.7 f249 12.5 f258 11.5 f264 9.8 f272 12.1;
  S12 f426 11.1 f435 14.0 f444 13.0 f450 15.2 f454 16.2 (mid/bottom = dive shade, T05b/T15);
  S15 f488 9.4 f492 7.6 f498 17.5 (top a+28 = banner crimson, T13) f504 14.9 f507 14.6;
  S17 f560 12.2 f576 12.6 f594 12.9 f618 13.3; S16 f526 17.3 f531 17.2 (composition, T16).
- Tree facts for calibration: model height 2.0 at s=1; silhouette width ~0.62*sx of height; baubles
  and lights scale with the tree; row trees at 20-45 m read crowns 120-560 px in a 1280-high frame.

## Rubric scores
Not reviewed (T06 is a look task; the rubric is scored in T18-T21).

## Calibration (how the colours were chosen - reuse this)
`python3 scripts/pipe.py inv <rendered hex>` gives the scene hex that renders as it (ignores bloom);
`fwd` goes the other way. Chain: exposure 1.1 -> per-channel ACES fit -> contrast 1.02 -> sat 1.05 ->
sRGB (src/film.js COMP_FRAG). Per-shot `sky.top` hexes in the shot files are scene hexes: keep in sync
if film.js post knobs change. Snow albedo is a WEAK lever alone; sunInt moves sunlit snow predictably.
`scripts/rows.py STILL.jpg ORIG.jpg y0 y1 ...` prints band means (left/right deltas only).
Row depth from a sheet: a tree base at r px BELOW the horizon means D = camHeight*1758/r px;
crown height px = 2*s*1758/D; crown width px = 0.62*sx*height.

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
- `keys.json` box names can be wrong (S09/S10 "bell" are wreath balls - never fixable by geometry;
  S09 264 bell 19.7% off and S10 327/333 bell are that mislabel - do not chase).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights:
  beanie 0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36, tree 2.0 at s=1.
- **T03d: rider rig scaled 1.15 (capybara.js RIDER_SCALE), board has rocker tips.**
- **The original is NOT one consistent world**: use PER-SHOT scale (`scale` field) and per-shot
  `riderScale`; now also per-shot `snow` albedo and `sky`/`light`.
- DECOR: per-shot arrays `decor` drawn by `decorGroup`; `d.y` sinks (or with +y lifts), `d.sx` narrows,
  `d.f` frame window, `d.nosh` stops shadow casting, `t: "bank"` snow box, `t: "hill"` sphere,
  `t: "tree"` looks snowy/dark/glow (NO `d.c`). Instanced meshes per (look|nosh|variant), frustumCulled
  false; `d.f` windows work by zeroing instance matrices (userData.win entries with `.set`).
- **Lifting a decor row with +y makes the cones show their SUNLIT sides and exposes the brown trunk
  cylinders floating above the snow at diving camera angles (S12 f450): keep rows at y <= ~0.9 or sink
  them (trunk is inside the first tier cone only when y is small).**
- Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525; S15 488-492 is a PAN (banner out of picture).
- `node_modules/three` symlink exists for Node-side three imports; gitignored.
- `scripts/solve-t03f.mjs` needs a plain cloth box stand-in (props.js makeBanner needs a DOM canvas).
- **Compare sheets on disk can be STALE.** Regenerate compare/strip after visual changes; `still` is ground truth.
- **Original tree bases sit ON the horizon line in every sheet** EXCEPT S09 f240-249, where the near
  row's bases are ~120 px BELOW it (that is how the S09 row depth was measured). For ROWS calibrate
  from top-span AND width in the same frame pair, never from a base row you cannot see.
- Rider stand-in facts: boots bottom body-local y 0.005, deck top board-local 0.0525, head group at
  body-local 0.74, body box 0.005..0.93 (head/body 0.40 vs original 0.49 - headScale is the stopgap).
- **T04/film.js**: scene renders LINEAR into a half-float target; post shader tone maps; stage() is
  unaffected. Light wobble re-renders shadow maps every drawing (48-sample seek ~0.3 s).
- **Reference frames are 3-digit padded**: reference/frames/060.jpg; `still` outputs are 4-digit.
- GLSL: `half` is a reserved word; `mulberry32()` returns a FUNCTION - use `makeRng()`.
- **three.js: `visible=false` objects do NOT cast shadows**; shade casters are visible meshes off-screen.
- **Shade-band geometry**: sun base dir (-0.85,0.31,0.495), elevation ~18 deg: shadow edge of a straight
  wall runs at dx/dz = -1.72 in world; a wall can never shade "left shaded, right sunlit" in a near
  foreground band (S01 foreground, S12 450-454 near band: proven by construction - T05b/T15 own those).
- **Shade casters with `f` are switched off outside the window by shadeWindow() in applyShot.**
- **Decor trees cast shadows by default**: set `nosh: true` where the original's trees stand lit.
- **The colour gate compares 90x160 downsampled Lab means in 144 cells**; zone strings top/mid/low are
  remake-minus-original per third of the picture height. Lab: L+ brighter, a+ = MORE RED (a- green),
  b+ = MORE YELLOW (b- blue). Use rows.py on stills to steer per band.
- **eval after seek shows the light positions RESET by applyShot, not the ones the drawing used**.
- **S02's sun glow**: the sky shader's halo must stay tight (pow 80 disc + pow 4 flat wash).
- tools/film.mjs was changed OUTSIDE this loop at 20:22 on session 21 (commit 1aedfd9); the loop never
  edits the tool.
- **Tree model balance (session 23, do not regress)**: green tier must stay the BODY - a white cap over
  more than ~40% of a layer or pillows taller than the tier spacing (0.227 local) read as white popcorn
  or fused bulbs; pillow rings must stay at yTop-0.3h with sz <= 0.44 r; baubles at yBot+0.24h sit on
  the green fringe (pillow bottoms are above them); base needs TWO pillow rings or the bottom reads a
  green star; the top pillow must hug the spire (offset <= 0.06) or a ball floats beside the tip.
- **S15's 498-525 horizon row is partly hidden behind the banner cloth** - that matches the original's
  banner-heavy frames; do not "fix" it by raising the row.

## Known problems / blockers
- Colour mean 13.5 vs T05b's <= 12; worst f134 25.2 vs 17. Named owners:
  - S05 24.7 / S02 18.4: rider too big/too high vs the original's crouch: T09 pose work. S02's top-right
    glow wash is bloom around the disc - colour-only fix candidate in T05b.
  - S01 19.3: foreground shade band rows ~750-1280 too dark and full-width where the original is
    left-only: T15 spray / T05b; top zone has real spruces since session 22.
  - S12 10.6: 435-454 mid/bottom dive shade (+10..+13) = straight-wall geometry cannot do it; the dark
    row's top zone is now within ~5 L (session 23).
  - S04 16.3 / S09 11.7 / S14: tree shape/density/colour - S04 not re-looked since the swap.
  - S03 14.6 / S13 16.3 / S15 13.9 / S16 13.3: prop and banner colours = T11-T13 (S15 498-501 top
    a+28/a+15 is the banner cloth's crimson).
- T06 residuals: sheets S03/S04/S08/S11/S14 not re-opened since the model swap; S09 crowns still read
  slimmer/sparser than the original's lush overlapping wall (model-level balance, two nudge rounds used
  and stopped - fix via the model, not the row); close-range trees a touch whiter than the original
  (pillow caps vs green fringe balance) - candidate for a colour-only pass in T05b/T19; S16's picture
  is broken independently of trees (banner slab close to the camera, course far, map trees out of
  frame) = T16's camera/layout work, its tree rows were scaled anyway.
- The 10 pose reads left by T03d3 (S05 126/134, S07 204/211, S10 309/333, S11 361) are T09/T10's.
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); rider stand-in poses (T08/T10); S16 526 object row vs groove (T16); S15 502-511 board
  detached under boots (T10/T15); S12 near-foreground beanie at 420 (placement); S02 missing long
  rider shadow (T15); S17 trail lights + eight names missing (T16).

## Next step
1. Re-open the five sheets not looked at since the model swap: `compare S03`, `S04`, `S08`, `S11`,
   `S14` - open each -1.jpg, name the three biggest TREE differences, fix the biggest (rows first:
   size/spacing/colour). Do not re-open S09/S02/S05/S06/S07/S10/S12/S15/S16/S17 (done this session).
2. S09 lushness is a MODEL question: the original's crowns overlap into a wall with soft edges; ours
   stay separate pointy cones. Candidates in tree.js: wider pillow overhang at the bottom tiers, or a
   second pillow ring at yTop-0.55h for the lower half; verify with `object tree` then `compare S09`
   once - do not nudge the s09 row again.
3. S16 composition (banner slab, course distance, tree rows out of frame) is T16's; when T16 runs,
   the 1.8x-scaled map rows are already there.
4. `node tools/film.mjs check`: colour must not exceed 13.5 mean / no NEW failing line; player >= 50.
5. Tick T06 `[x]` only when 1-4 pass; otherwise `[~]` with the exact remainder. Rewrite this handoff,
   commit, task_complete.