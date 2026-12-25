# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T06 (Trees) is `[x]` DONE (session 24). What stands in the repo now:
- **src/models/tree.js** final balance: per layer = fir tier cone (needle canvas texture, fir tint
  #c9dcd0) + white cap cone r*0.85 over the top 45% of the layer (i=0: 50%) + a ring of 9-10 pillows
  (rr 0.7-0.9 r, sz 0.26-0.34 r) ON the shoulder at yTop-0.3h + a second pillow ring (7-8, sz 0.2-0.28 r,
  rr 0.82 r) at yTop-0.55h on the LOWER HALF only (i<=2) + hanging pillow + base two rings (0.36-0.48 /
  0.3-0.4 r) + spire + 9/14 baubles (sz 0.045-0.07, yBot+0.24h, r*1.18) + lights. Tier r =
  0.5*pow(1-f*0.86, 0.72)+0.05, h = 0.5+0.18*(1-f); tierCone bulge ring 1.12. Looks `snowy`/`dark`/
  `glow` unchanged; makeTreeModel(variant, look), treeYaw(i).
- **Rows**: S09 sx widened to 0.9 near / 0.7 far (crowns overlap like the original wall); S04 giant at
  [-1.6,-14.5] s 3.4 + left spruce [-5,-13] s 1.8; S08 left pair [-3.2,-10] s 2.0 / [-2.0,-11.5] s 1.7 +
  medium [-0.6,-13] s 1.2, RIGHT blobs deleted (original has hill there); S11 row x -12..6 (whole row
  shifted 2.5 m left at session end), sx 0.6, s 2.4-5.0, 13 trees + bank; S14 front row 8 trees
  z -46..-51 s 4.3-4.5 y -1.3/-1.4 (interleaved trees removed - dense version read as a white wall) +
  back row 5 trees z -105..-118; S03 row = SESSION-23 VALUES (bigger row reverted, see decisions).
  S01/S02/S05/S06/S07/S10/S12/S15/S16/S17 rows unchanged since session 23.
- check at end of session 24: contract/cuts/repeat/place(1.8/4.4)/size(96%)/horizon/glow/texts/
  player(60)/own-work/errors PASS; colour 13.4 mean (limit 10), worst f134 25.0 - the SAME failing
  line as at session start (13.5 / 25.2), owned by T05b (rider S05/S02, dive shade S01/S12, glow S02)
  and T09. Per-shot see Measured numbers.

## Last session
Session 24 = T06 finish: re-opened the five sheets not looked at since the session-23 model swap
(S03/S04/S08/S11/S14), named three tree differences each, fixed the biggest per shot (model round +
rows above), re-compared S09 three times and object tree three times, ran check twice (start and end),
wrote decisions.md entries (model rounds incl. the failed 62% cap, S03 revert, S09 sx, S14 thinning,
S11 shift, S08 accept) and ticked T06.

## Measured numbers
- check at session-24 start: colour 13.5 FAIL (limit 10), worst f134 25.2; everything else PASS.
  Per shot: S01 19.3 S02 18.4 S03 14.6 S04 16.3 S05 24.6 S06 13.4 S07 12.1 S08 13.2 S09 12.0
  S10 12.4 S11 11.1 S12 10.5 S13 16.3 S14 9.5 S15 13.7 S16 13.5 S17 12.1.
- check at session-24 end: colour 13.4, worst f134 25.0. Per shot: S01 19.2 S02 18.4 S03 14.7
  S04 15.8 S05 24.7 S06 13.5 S07 12.1 S08 13.3 S09 11.9 S10 12.4 S11 10.3 S12 10.6 S13 16.5
  S14 9.5 S15 13.7 S16 13.2 S17 11.8. (S04 -0.5, S11 -0.8, S17 -0.4 better; S03 +0.1, S09 +0.2,
  S13 +0.2, S14 +0.1 model-wide noise; mean 13.5 -> 13.4.)
- Per-frame colours seen this session: S09 f240-272 12.5/12.4/11.9/10.0/12.5; S11 f361-392
  9.5/10.5/10.4/10.4/10.7; S14 f464-487 12.2/9.9/8.7/8.7/8.1 (after thinning); S04 f78-119
  11.8/12.1/16.3/18.3/16.6/18.1/16.4/16.7 (top L+9..12 = the white canopy vs the original's darker
  forest - colour-only candidate T05b/T19); S08 f212-239 14.7/13.6/12.8/12.1; S03 f51-77
  14.5/23.9/15.8/13.6/11.9/11.9/11.0 (f54 = the entering gift, pre-existing, T11).
- Tree facts: model height 2.0 at s=1; silhouette width ~0.62*sx of height; row trees at 20-50 m read
  crowns 120-560 px in a 1280-high frame; original crowns measure width/height ~0.5-0.6.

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
- **Tree model balance (session 24, do not regress)**: cap = 45% of the layer (i=0: 50%) at r*0.85 -
  25-40% read too GREEN at row distance and a 62% wide-rim cap read as stacked hats with clean green
  bands on the stage; shoulder pillows 0.26-0.34 r (0.44 fused into marshmallow columns at close
  range); second ring only on i<=2 at yTop-0.55h; baubles 0.045-0.07 (more/finer: the original shows
  red dots at 20-40 m); fir tint #c9dcd0 over the #5d8a62 needle canvas.
- **S03: do NOT enlarge or close the S03 tree row** - the sheet-matched bigger row cost colour
  14.6 -> 15.7 (f54 25.4): the white canopy fills zones where the original has bare snow. Session-23
  values stand; the size/position residual needs a camera-owning or colour-only pass.
- **S14: one row of 8 trees at z -46..-51 s 4.3-4.5** - interleaved/close trees made a solid white
  wall at f487 (top L+13..16). **S11 row x -12..6**; **S09 sx 0.7-0.9** (0.44-0.56 = picket fence).
- **The original's tree look changes with distance**: close (trees.jpg f90/f240) green-dominant with
  caps ON branches; far (f471/f345) white spires with green fringe. One model must sit between: the
  45% cap + shoulder pillow is the compromise; do not "fix" it toward either extreme again.
- **S15's 498-525 horizon row is partly hidden behind the banner cloth** - that matches the original's
  banner-heavy frames; do not "fix" it by raising the row.

## Known problems / blockers
- Colour mean 13.4 vs T05b's <= 12; worst f134 25.0 vs 17. Named owners:
  - S05 24.7 / S02 18.4: rider too big/too high vs the original's crouch: T09 pose work. S02's top-right
    glow wash is bloom around the disc - colour-only fix candidate in T05b.
  - S01 19.2: foreground shade band rows ~750-1280 too dark and full-width where the original is
    left-only: T15 spray / T05b; top zone has real spruces since session 22.
  - S04 15.8: top L+9..12 = the white canopy vs the original's darker forest at f90-119 (colour-only
    candidate) + the giant reads as pillow rolls at extreme close range (needle/branch detail, T19).
  - S12 10.6: 435-454 mid/bottom dive shade (+10..+13) = straight-wall geometry cannot do it; the dark
    row's top zone is within ~5 L (session 23).
  - S13 16.5: props/banner colours = T11-T13 (+0.2 model noise this session).
  - S03 14.7: f54 23.9 = entering gift (T11); row size/position residual = camera-owning pass.
- T06 residuals (accepted, other tasks): S09 crowns still not the original's soft lush wall and the
  S04 giant reads as pillow rolls at extreme close range - both need needle/branch geometry or a
  normal-map detail pass (T19 polish); S03 row size/position (see above); S16's picture is broken
  independently of trees (banner slab close to the camera, course far, map trees out of frame) = T16's
  camera/layout work, its 1.8x-scaled map rows are already there; close-range trees a touch whiter
  than the original = T05b/T19 colour-only candidate.
- The 10 pose reads left by T03d3 (S05 126/134, S07 204/211, S10 309/333, S11 361) are T09/T10's.
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); rider stand-in poses (T08/T10); S16 526 object row vs groove (T16); S15 502-511 board
  detached under boots (T10/T15); S12 near-foreground beanie at 420 (placement); S02 missing long
  rider shadow (T15); S17 trail lights + eight names missing (T16).

## Next step
1. T06 is done; pick the next `[ ]` task in `.ai/tasks.md` whose deps are `[x]`: that is **T05b**
   (colour remainder: S05/S02 rider reads with T09, S02 glow wash, S01 band with T15, S04 top canopy,
   S12 dive shade, prop/banner reads with T11-T13) or **T07** (head) if you prefer to start on the rider.
   T05b is the only line standing between the film and a passing colour gate.
2. Whatever the task: run `node tools/film.mjs check` at start and end; colour must not exceed 13.4
   mean and no NEW failing line; player >= 50.
3. If a tree sheet must be re-opened, remember the session-24 balance and the S03/S14/S11 row states
   above before touching anything; the model is at its fourth round - stop at four.