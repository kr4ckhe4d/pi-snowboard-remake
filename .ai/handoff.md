# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T04 (film renderer) is `[x]` DONE (session 17). New `src/film.js`: one picture = the average of N drawings
(lens-disk DoF compensated at the focused plane, sub-pixel shift, sun +-1.2 deg / sky +-2 deg direction wobble;
sub-time ZERO), added with 1/N into a half-float target (MSAA 4), then one post pass: bloom (1/4 + 1/8 pairs),
ACES tone map at exposure 1.1, saturation/contrast, sRGB. Soft shadows: sun (2048) plus a new bluish sky light
(1024, in scene.js) both cast; shadow cameras follow the rider's head; opaque meshes cast, transparent ones
(goggles, label texts) do not; banks/hills only receive; ground receives. Per-shot `lens` on all 17 shots and a
`focus` between gift and rider on S03; auto-focus is the rider head (camera look point when no rider).
check: all gates pass except `colour` 15.8 (limit 10) - it failed at session start too (18.3) and is T05's;
T04 improved it. Player 60 fps, repeat 0.00, console clean.

Session 17 work, all committed (c64c137 + the closing commit):
- **src/film.js** (new): the whole pipeline above; `makeFilm(renderer, scene, camera, {sun, sky, getFocus})`
  returns { jitter, lens, begin, draw, compose, compMat, brightMat }; compMat/brightMat uniforms are the knobs
  (exposure, bloom weights/threshold, saturation, contrast).
- **src/scene.js**: added the sky light (`#9fb6d9`, 0.75, from above at (2.5, 9, -2)); ground receiveShadow.
- **src/main.js**: seek() now runs film.begin / per-drawing applyShot+film.lens+film.draw / applyShot(t) /
  film.compose(); shadow flags on rider/objects/extras/decor; getFocus + lastLook; init draws through the film.
- **src/shots/s*.js**: `lens` on every shot (close 0.006-0.02, wide 0.04-0.06; s12 0.006); s03 restructured
  (gift/riderPos tracks as consts) with `focus` = midpoint of gift and rider head, lens 0.012.

## Last session
Session 17: T04 as above. Baseline at session start: check colour 18.3 worst f272 26.1 (failing, T05's);
now colour 15.8 worst f134 27.4 (S05 - its snow/sky hue, T05). Per-shot colour now: S05 26.5, S02 23.4,
S01 21.2 worst; S17 10.2, S14 11.0, S16 12.3, S12 12.8 best.

## Measured numbers
- check (end of session): place PASS median 1.8 p90 4.4, 0 missing; size 96%; horizon PASS 94/94;
  colour 15.8 (limit 10) FAIL = T05; repeat 0.00; player 60 fps; console clean; own work clean.
- Still-f60/f138/f258/f510 at 48 samples looked at: smooth edges, foreground snow and background trees soft,
  soft shadow edges, darkening under gift/bauble/rider, banner digits crisp with a halo (f510 glows there,
  like the original). f420 (S12 dive) and f600 (S17 map) looked at for shadow artifacts: none, no acne.
- Brightness parity: samples 1 vs 48 mean 178.44/177.74 (f60) and 149.96/150.40 (f258) - <=0.7/255.
- Original inter-frame differences in S12 are 7-25 (a fast shot); my camera track matches that pace -
  do not "smooth" the S12 414-426 camera move (it is ~3 m/frame and the original moves like that too).

## Rubric scores
Not reviewed (T04 is a pipeline task; the rubric is scored in T18-T21).

## Gotchas (carry forward every one that still applies)
- Start Chrome only through `tools/film.mjs` (it picks the graphics card with room). **Never run two
  film.mjs commands in parallel** (session 17: the second hung 600 s while the first ran).
- With `?film=1` the page must not run a drawing loop of its own, or the pictures of the tool are overdrawn.
- A `covered` box in `keys.json` is a rough guide and is not counted; a CLIPPED box (touching a picture
  edge) IS counted but its centre is biased inward; some place error is unavoidable, don't chase below ~2%.
- **A covered box is trimmed where the rider hides it: only the centre row (and the unoccluded edges)
  are true - never its centre-x or its height** (solve-t03f.mjs handles this with --covered).
- Shot tracks in `src/shots/*.js` are keyed in FRAMES; `applyShot` converts seconds to frames.
- Every rider pose channel is reset on every `applyShot` (yaw, lean, boardRoll, boardYaw, boardPitch,
  headTilt, boardOff, boardScale, riderScale, headScale). Add new ones there too or `repeat` will fail.
- Never start `Audio.play()` at page load; the page must never request a missing file (>=400 = page error).
- `check`'s glow boundaries need the 2-frame ramps of `glowAt`; keep ramp = 2.
- S16/S17 look steeply down (up to 68.8 deg, not straight down): up vector (0,1,0) is still fine.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips toward -x; headTilt + tips head top toward -x.
- `compare` prints per-box dx/dy (remake minus original, px) and size; By-shot place in `check` is the MEAN
  over all boxes of the shot; the GATE is overall median <=2.5 and p90 <=6.
- **The size gate and the horizon gate sample ONLY the keys.json key frames.** Scale, orientation and
  camera tracks may be keyed exactly at those keys; the interpolation between keys is never measured.
- **Scaling a group about its own origin does not move its projected box centre.** boardScale, the
  banner-cloth scale and headScale rely on this; do NOT "compensate" boardOff when changing boardScale.
- **riderScale (body about body-local y 0.5, root offset 0.57-0.5*rk) moves the boots whenever rk != 1:**
  boot bottom sits at root-local 0.57-0.495*rk, so rk>1 sinks the boots and rk<1 floats them (fix the
  boardOff y to 0.5275-0.495*rk). headScale does not touch the feet.
- **A board with negative boardOff y sinks under the snow plane and renders as two floating rocker
  tips.** Keep boardOff y >= -0.02 wherever the rider stands on snow.
- **The fitter will use any free channel to fake sizes.** Lock pose channels you have set by eye in fitLock.
- **Rider scale about the snow-pinned root lifts the head and breaks place.** riderScale/headScale are the
  compensated channels.
- The fitter (scripts/fit-t02.mjs) ignores size inside x0.5-x2 - use scripts/probe-t03d2.mjs for anything
  size-driven; probe argv: `s04 78,84 --pos --lean`. fit-t02 is a two-pass descent with steps down to 0.005.
  solve-t03b.mjs: ANCH worlds at the top. solve-t03f.mjs: cameras from horizons + banner boxes.
- The fitter's yaw is untrustworthy (symmetric silhouettes): S13/S14/S15 lock yaw with `fitLock` by eye.
  In S15 boardYaw is ALSO locked by eye. S04 78-90 and S10 345/351/357 yaws are locked too.
- The fitter's y limit is [-0.1, 2.6]; S12-S14 lock y=0; S15 needs y free but the fitter fits y ~0 at the
  standing keys and 0.3-0.5 at the hop/fly-by keys.
- The fitter can fall into a local minimum when the current track is far from the good basin; seed the
  tracks with the analytic prediction first (azimuth from box centre x and camera yaw, distance from body
  box height: d = 1757 * bodyRealHeight / boxHeight; rig body box is 1.06 m high, head 0.42 m, board 1.0
  long) and re-run.
- RULE: whatever the fitters print must be typed into the shot files with a key at EVERY fitted frame for
  EVERY declared channel, or interpolation silently replaces it.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it.
- `keys.json` box names can be wrong (S09/S10 "bell" are wreath balls - never fixable by geometry).
- Stand-in prop origins: bell bottom y 0.26; wreath/beanie/house sit on y 0. Real stand-in heights:
  beanie 0.79, house 0.78, wreath 0.86, banner cloth 1.81x0.42 centred y 1.36 (posts at x +-0.95, balls
  to y 1.87 - the posts are `extras`, never in the measured box), tree 1.95 at s=1 (fir bottom at local
  0.3, trunk top at 0.5 - the tree CANNOT reach a flat snow plane; see bank). Snowman base scale 1.3
  lives in main.js BASE_SCALE now.
- **T03d: the rider rig is scaled 1.15 (capybara.js RIDER_SCALE) and the board has rocker tips.** The
  rocker gives the side-on board real silhouette height but makes air-spin boards read too tall -
  boardScale dips.
- **The original is NOT one consistent world**: things read different sizes in different shots, so a
  GLOBAL prop scale breaks some shots while fixing others. Use PER-SHOT scale (the `scale` field) for
  map props, and per-shot riderScale where the rider itself reads off (S13).
- DECOR: per-shot arrays `decor` drawn by `decorGroup` in main.js; `d.y` sinks, `d.sx` narrows the fir,
  `d.f` = frame window, `t: "bank"` = snow-colour box whose top edge is a mid-ground snow line. Decor is
  NOT measured by any gate - skyline changes are gate-safe (only look at sheets/strip).
- Each cut has its OWN camera; camera tracks need not be continuous between shots (but S16->S17 must be).
- The S15 banner is clipped full-width at 498/501/522/525 - banner-only camera solves are degenerate
  there. S15 488-492 is a PAN (banner out of picture); at 495 the yaw is ~27 deg and whips to ~5 by 497.
  Keep ~1.5 deg margin when clearing posts.
- `node_modules/three` symlink exists for Node-side three imports (fit/probe/solve scripts); gitignored.
- `scripts/solve-t03f.mjs` needs a plain cloth box stand-in (props.js makeBanner needs a DOM canvas).
- **Compare sheets on disk can be STALE.** After changing anything visual, regenerate compare/strip for the
  shots you touched and look at the FRESH sheets; `still fNNN` renders are the ground truth for the remake.
- **Original tree bases sit ON the horizon line in every sheet**; original tree tops are clipped or near it:
  bases are NOT a distance cue. Use the bank (S09/S11) or a near row (S10); judge sizes by the band top.
- `keys.json` `horizon` per key = the original's snow-field top row; the gate compares the remake's snow
  top to it within 0.06. Hills/banks do not affect it (they are above it).
- Rider stand-in facts for pose work: boots bottom body-local y 0.005, deck top board-local 0.0525, head
  group at body-local 0.74 (hood r 0.175, ears to 0.93), arms hang at z-rotation +-0.16 (the original
  spreads them in S04 114-119, S05, S15 - T09/T10), body box 0.005..0.93 (head/body height ratio 0.40 vs
  the original's 0.49 - headScale is the stopgap).
- **T04/film.js**: the scene renders LINEAR into a half-float target (renderer.toneMapping stays
  NoToneMapping; the post shader tone maps); stage() renders straight to the canvas and is unaffected by
  the film pass. film.lens() edits projectionMatrix elements 8/9 AFTER applyShot and translates the
  camera - always applyShot first, and the final applyShot(mod, t) before compose() leaves the camera
  exact for the tool's measurement. Sub-time is ZERO (no shutter blur - the original is crisp at every
  speed, decisions.md). Light wobble means the shadow maps re-render every drawing: a 48-sample seek is
  ~0.3 s on this GPU, the player (1 sample) stays at 60 fps.
- **Reference frames are 3-digit padded**: reference/frames/060.jpg, not 0060.jpg.
- The colour gate's remaining gap is hue/light (T05): my snow reads ~206/200/204 where the original reads
  ~222/214/214 in sunlit patches, and S02 has no sunset light yet. Do not fix it with exposure (the sky
  already matches; raising exposure breaks the sky).

## Known problems / blockers
- T05: colour 15.8 (limit 10), worst f134 27.4; per-shot worst S05 26.5, S02 23.4, S01 21.2. Snow/sky hue,
  S02 sunset with the sun behind a tree, per-shot sun/sky values, glints. The bank boxes and hills are
  snow-coloured (#e7e0e1) while the snow plane is grey-brown: unify them.
- T06 skyline residuals seen on the sheets: S09 258/264 open middle with hills in FRONT of the row in the
  original; original tree heights mixed, remake rows uniform; remake firs are flat dark cones, original are
  snow-laden spruces with baubles; S10 360 shows spruces at the right in the original while the remake
  window ends at 345. S12/S17 map rows are bare cones too.
- The 10 pose reads left by T03d3 (S05 126/134, S07 204/211, S10 309/333, S11 361) are exactly the frames
  T09/T10 pose - re-check the size line when the arms/spin/landing poses land.
- Seen on sheets, later tasks: no groove/spray behind the board (T15/T16); no trail lights/labels/greeting
  yet in S17 (T14/T16); rider stand-in poses (T08/T10 - S15 497/502 show the rider's back, S04 114 the
  headphone cup disc reads as a white blob from behind); S16 526 shows the object row where the original
  shows the groove (T16); S15 502-511 board detached under the boots (T10/T15); S12 has a big blurred-free
  beanie in the near foreground at 420 where the original shows none of it at that distance (placement,
  T03b accepted it - the beanie's place box passes at the keys).

## Next step
T05 (snow, sky and light) is the failing gate and the biggest visual gap; T06 (trees) is independent and
the second biggest. Either may start. If T05: touch scene.js/decor colours and per-shot light, then re-run
`check` (colour line) and look at fresh compare sheets of S01, S02, S04, S09, S12, S14 (the T05 done-when
list) - remember the film pass now tone maps, so judge colours on `still`/`compare`, never on raw values.