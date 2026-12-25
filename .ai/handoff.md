# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T08 (Body and board) is `[x]` DONE (session 26). The rider body and board in **src/models/capybara.js** are now
the reference character instead of the stand-in: puffy indigo jacket (lathe profile hem 0.27 -> neck 0.645,
hem/collar tori), silver zip as a TubeGeometry following the lathe front radius with a pull, white drawcord
capsules with tips, slanted pocket-zip capsules, shoulder balls (arm joint stays closed when the arm turns),
sleeves with two white stripe tori + cuff + rounded mitten with thumb; cream quilted trousers (capsules) with
flattened-sphere knee pads and three rib capsules; blue boots (ellipsoid mass + vamp patch) with thin dark
soles, two silver strap tori scaled per-height to hug the boot cross-section, white buckles; board = parametric
slab (40 rings x 22-point rounded-rect section, rocker `4.0*(|x|-0.26)^2`, span 0.88, W 0.22, side-on height
~0.145 = the old stand-in's measured silhouette) with ONE canvas texture: patterned top (white snowflakes +
stripe groups), plain crimson bottom, gold pinstripes at the top/rim edges. Head (T07), group tree and all pose
channels unchanged. `stage("capybara"/"board")` work; `object capybara --yaw 0,45,90,180` and `object board`
hold up beside the close-ups. check at end of session 26: contract/cuts/repeat/place/size/horizon/glow/texts/
player/own-work/errors PASS; colour 13.4 mean (limit 10), worst f120 24.5 - the SAME pre-existing failing line
as at session start (13.4 / 25.0, worst f134), owned by T05b (rider pose S05/S02, dive shade S01/S12, glow S02)
and T09. Size 95% (start 97%).

## Last session
Session 26 = T08: rebuilt body+board in capybara.js over three balance rounds on the object sheets (fixed:
board read canoe-like with gentle rocker -> restored the old tip-curl height the measured side-on boxes need;
boots read black pedestals -> thinner soles + taller mass + straps hugging the boot section). Verified
`object capybara --yaw 0,45,90,180`, `object board`, and the four extreme-pose stills f108/f339/f351/f510
(joints closed everywhere; the board-off-feet at 351/510 was proven PRE-EXISTING by rendering the old
stand-in under stash - it is the boardOff/boardScale pose fit, T10/T15). Ran check at start (97%/13.4/25.0)
and at the end (95%/13.4/24.5), wrote decisions.md, ticked T08.

## Measured numbers
- check at session-26 start: colour 13.4 FAIL (limit 10), worst f134 25.0; size 97%, place p50 1.8 / p90 4.4.
- check at session-26 end: colour 13.4, worst f120 24.5 (same line, slightly better). Per shot:
  S01 19.2 S02 18.1 S03 14.7 S04 15.7 S05 24.5 S06 13.4 S07 12.0 S08 13.2 S09 11.8 S10 12.4 S11 10.4
  S12 10.5 S13 16.3 S14 9.5 S15 13.8 S16 13.2 S17 11.8. place p50 1.9 / p90 4.7; size 95%.
- Size out-of-gate 19 boxes: 3 mislabeled wreath-ball "bell" (unfixable), heads 126/134/204/361/498 and
  bodies 204/211/309/361 (known pose reads, T09/T10/T11), bodies 240/315/321 at 1.34-1.35 and boards
  264/405/492/504 at 0.71-0.73 (borderline, 0.02-0.04 from the gate; per-shot orientation reads for the
  pose/camera passes). New since the old stand-in: only the borderline ones; the gate passes with headroom.
- S05 f125 face is LIT in the remake but shaded in the original close-up (camera/light = T09); do not "fix"
  face brightness here to chase it.

## Rubric scores
Not reviewed (T08 is a look task; the rubric is scored in T18-T21).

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
- **riderScale moves the boots whenever rk != 1** (fix boardOff y to ~0.5275-0.495*rk); headScale does not.
- **A board with negative boardOff y sinks under the snow plane.** Keep boardOff y >= -0.02 on snow.
- **The fitter will use any free channel to fake sizes.** Lock pose channels you have set by eye in fitLock.
- The fitter's yaw is untrustworthy: S13/S14/S15 lock yaw with `fitLock`; S04 78-90, S10 345/351/357 too.
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- `keys.json` box names can be wrong (S09/S10 "bell" are wreath balls - never fixable by geometry;
  S09 264 bell 19.7% off and S10 327/333 bell are that mislabel - do not chase).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights:
  beanie 0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36, tree 2.0 at s=1.
- **T03d: rider rig scaled 1.15 (capybara.js RIDER_SCALE); board has rocker tips.**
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
- Rider stand-in facts (T08): boot sole bottom body-local y -0.008 (top of sole 0.018, blue boot mass
  centre 0.085), deck top root 0.049 (board mesh y 0.032), head group at body-local 0.74, jacket lathe
  hem 0.27 / neck 0.645, arm groups at +-0.17 y 0.54.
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
- **HEAD (session 25, do not regress)**: the goggle lens must stay a shallow eye-band visor clearly in
  FRONT of the face (a lens that tangents the face patches it with white polygons); keep opacity ~0.16 +
  depthWrite false. The hood rim hole (torus major 0.12, tube 0.026) is wide so the face fills the
  opening; a narrow hole reads as a slit. There is NO strap over the crown (reference back views are
  plain; the side "band" is the lens edge). The carved T is two dark capsules (bar + stem) on the
  muzzle; eyes are thin dark dashes (r 0.006).
- **BOARD (session 26, do not regress)**: the parametric board's dimensions are tied to the measured
  size gate - span 0.88, width 0.22 (section a=0.11), rocker `4.0*(|x|-0.26)^2` gives side-on height
  ~0.145 like the old rotated-tip stand-in. A "prettier" gentle rocker (1.1-2.0 k) or a wider board
  (W 0.26) dropped the size gate 97% -> 88%. The board texture v-bands are fixed by sectionPoints()
  order (bottom 8 pts, right rim 3, top 8, left rim 3; seam on the plain bottom): if you change the
  section order, repaint the bands in boardTexture() to match.

## Known problems / blockers
- Colour mean 13.4 vs T05b's <= 12; worst f120 24.5 vs 17. Named owners:
  - S05 24.5 / S02 18.1: rider reads wrong vs the original (S05 is a close-up in the original, full
    body here = camera/pose = T09; S02 top-right glow wash is bloom = colour-only T05b).
  - S01 19.2: foreground shade band rows ~750-1280 too dark and full-width where the original is
    left-only: T15 spray / T05b; top zone has real spruces since session 22.
  - S04 15.7: top L+9..12 = the white canopy vs the original's darker forest at f90-119 (colour-only
    candidate) + the giant reads as pillow rolls at extreme close range (needle/branch detail, T19).
  - S12 10.5: 435-454 mid/bottom dive shade (+10..+13) = straight-wall geometry cannot do it.
  - S13 16.3: props/banner colours = T11-T13.
  - S03 14.7: f54 23.9 = entering gift (T11); row size/position residual = camera-owning pass.
- T08 residuals (accepted, other tasks): the board-off-feet at f351/f510 is the boardOff/boardScale
  pose fit (pre-existing, proven on the old stand-in) = T10/T15; borderline size reads bodies 240/
  315/321 (1.34-1.35) and boards 264/405/492/504 (0.71-0.73) are per-shot orientation reads for the
  pose/camera passes; the board tip curl is a touch banana-like front-on (reference varies, 174 is
  strongly curled too); knee-pad ribs read slightly ladder-like at close range (T19 polish).
- T06 residuals (accepted, other tasks): S09 crowns still not the original's soft lush wall and the
  S04 giant reads as pillow rolls at extreme close range (T19); S03 row size/position; S16 framing =
  T16; close-range trees a touch whiter than the original = T05b/T19 colour-only candidate.
- The 10 pose reads left by T03d3 (S05 126/134, S07 204/211, S10 309/333, S11 361) are T09/T10's.
- Seen on sheets, later tasks: no groove/spray (T15/T16); no trail lights/labels/greeting in S17
  (T14/T16); S16 526 object row vs groove (T16); S15 502-511 board detached under boots (T10/T15);
  S12 near-foreground beanie at 420 (placement); S02 missing long rider shadow (T15); S17 trail
  lights + eight names missing (T16).

## Next step
1. T08 is done; the next `[ ]` task in `.ai/tasks.md` whose deps are `[x]` is **T09** (poses, S01 to
   S08: pose keys for arms, lean, twist, look direction, board edge; weight and follow-through). The
   rider now has real shoulders/arms to pose (shoulder balls at +-0.17 y 0.54, arms still only have
   the rest rotation.z +-0.16 - T09 may add arm channels, remember to reset them in applyShot and in
   every shot). T05b stays blocked on T09/T11-T13/T15.
2. Whatever the task: run `node tools/film.mjs check` at start and end; colour must not exceed 13.4
   mean and no NEW failing line; player >= 50; size >= 90%.
3. If you touch the board again, remember the session-26 dimension tie-in above; if you touch the
   head, the session-25 balance.