# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T07 (Head) is `[x]` DONE (session 25). The rider head in **src/models/capybara.js** is now the clay character:
indigo hood dome (#47509f) + a torus rim at the face opening (no CSG hole; the face sphere protrudes through and
the rim hides the seam), warm-tan face (#b98a68), a big rounded darker muzzle (#976649) with a carved T (two dark
capsules #6e4531), two small dark dash eyes (#3a2d25), round brown ears (#8a5a3c), a 3-finger tuft (#6e4530),
silver headphone cups (#dfe3e9) with a pale-cyan emissive ring (base emissiveIntensity 0.25 so it reads pale-cyan
like f125; the strong cyan glow at 450-463 stays T14), and a transparent goggle visor (opacity 0.16, depthWrite
false) with a pale bent rim. The back is a plain indigo dome. `stage("head")` already existed (main.js ~402).
The head bounding envelope was kept within ~5% of the old stand-in (top 0.19->0.216 for the tuft) so place/size do
not move: size 96->97%, place p90 4.4->4.6, both still pass. Everything else (body/board stand-in, rows, light,
snow, sky) is unchanged from session 24. check at end of session 25: contract/cuts/repeat/place/size/horizon/glow/
texts/player/own-work/errors PASS; colour 13.4 mean (limit 10), worst f134 25.3 - the SAME failing line as at
session start (13.4 / 25.0), owned by T05b (rider S05/S02, dive shade S01/S12, glow S02) and T09.

## Last session
Session 25 = T07: picked T07 over T05b (T05b's done-when is unreachable by colour-only work while the worst frames
are rider POSE geometry owned by T09/T11-T13; its deps are not [x]; T07 is self-contained and starts the rider
block). Rebuilt the head in capybara.js over three balance rounds on `object head` (fixed: muzzle ball->smaller
rounded mass, goggle rim halo->eye-band visor, hood-rim hole widened so the face fills the opening, eyes thinner/
darker, transparent lens never tangents the face), removed a tried goggle strap (reference back views are plain),
then verified `object head`, `object capybara --yaw 0,90` and `still f125 f40 f195 --samples 48` (front/side/back),
ran check at start (13.4/25.0) and end (13.4/25.3), wrote decisions.md, ticked T07.

## Measured numbers
- check at session-25 start: colour 13.4 FAIL (limit 10), worst f134 25.0; everything else PASS (place p50 1.8 /
  p90 4.4, size 96%, horizon, glow, texts, player 60).
- check at session-25 end: colour 13.4, worst f134 25.3 (same line, +0.3 from the S05 head close-up covering a
  slightly different area; the S05 residual is the rider-framing mismatch - original f125 is an extreme face
  close-up, my camera shows the full body = T09 - not head colour). Per shot: S01 19.3 S02 18.2 S03 14.7 S04 15.8
  S05 25.0 S06 13.5 S07 12.1 S08 13.3 S09 11.9 S10 12.4 S11 10.4 S12 10.5 S13 16.5 S14 9.6 S15 13.8 S16 13.2
  S17 11.8. place p50 1.8 / p90 4.6; size 97%.
- S05 f125 face is LIT in the remake but shaded in the original close-up (camera/light = T09); do not "fix" face
  brightness here to chase it.

## Rubric scores
Not reviewed (T07 is a look task; the rubric is scored in T18-T21).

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
- **HEAD (session 25, do not regress)**: the goggle lens must stay a shallow eye-band visor clearly in FRONT
  of the face (a lens that tangents the face patches it with white polygons); keep opacity ~0.16 + depthWrite
  false. The hood rim hole (torus major 0.12, tube 0.026) is wide so the face fills the opening; a narrow hole
  reads as a slit. There is NO strap over the crown (reference back views are plain; the side "band" is the lens
  edge). The carved T is two dark capsules (bar + stem) on the muzzle; eyes are thin dark dashes (r 0.006).

## Known problems / blockers
- Colour mean 13.4 vs T05b's <= 12; worst f134 25.3 vs 17. Named owners:
  - S05 25.0 / S02 18.2: rider reads wrong vs the original (S05 is a close-up in the original, full body here =
    camera/pose = T09; S02 top-right glow wash is bloom = colour-only T05b). The session-25 head change moved
    S05 +0.3 (head covers a slightly different area of a frame whose residual is framing, not colour).
  - S01 19.3: foreground shade band rows ~750-1280 too dark and full-width where the original is
    left-only: T15 spray / T05b; top zone has real spruces since session 22.
  - S04 15.8: top L+9..12 = the white canopy vs the original's darker forest at f90-119 (colour-only
    candidate) + the giant reads as pillow rolls at extreme close range (needle/branch detail, T19).
  - S12 10.5: 435-454 mid/bottom dive shade (+10..+13) = straight-wall geometry cannot do it.
  - S13 16.5: props/banner colours = T11-T13.
  - S03 14.7: f54 23.9 = entering gift (T11); row size/position residual = camera-owning pass.
- T07 residuals (accepted, other tasks): the head is a clean clay stand-in but the FACE is small relative to the
  hood opening at some angles and the muzzle is rounder than the reference's squarish muzzle - both are within the
  done-when but a T08/T19 pass can refine; the body/board/arms are still the plain stand-in (T08).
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
1. T07 is done; pick the next `[ ]` task in `.ai/tasks.md` whose deps are `[x]`: that is **T08** (body and
   board: jacket/zip/stripes/mittens/trousers/knee pads/boots/board pattern, joint closure) - it is the natural
   continuation of the rider and its deps (T07 head, T03d rig) are [x]. T05b stays blocked on T09/T11-T13/T15.
2. Whatever the task: run `node tools/film.mjs check` at start and end; colour must not exceed 13.4
   mean and no NEW failing line; player >= 50.
3. If you touch the head again, remember the session-25 balance above (visor in front of the face, wide hood-rim
   hole, no crown strap) before changing anything.