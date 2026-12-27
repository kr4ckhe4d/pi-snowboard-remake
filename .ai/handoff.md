# Handoff

## Current state (session 425 end)

**T94 is PARTIAL ([~])** - all eight items are coded in src and the main measurements pass;
what is left is a short verification list (below). Commit 9d3b237, check 69/69
(out/check-t94-s425.log).

Done and verified this session:

1. **White balls (item 1)**: the fault reproduces on THIS card - the pre-bloom half-float sweep
   (out/t94-ball.js, reads film.accum via readRenderTargetPixels, half-float decoded in JS)
   found ONE pixel per frame at 21-1364 on f395/398/407/414/419/424/430/440/444/446/... (the
   task's frame list is off by one or two; f407 (527,662 from top) = 317 matches exactly).
   Fix = the task's clamp list in the T42 band fragment (main.js ~line 1009): ef = clamp(vEnd,0,1),
   vs = clamp(vStr,0,1), vc0 = clamp(vColor,.05,1.2) used in BOTH the mix and the division,
   snow = clamp(diffuse/vc0, 0, 1), colour factor max(0, 1 + vs*ef*c*mask). After: sweep of
   f393-454 at 12 samples = max 3.5, 0 pixels over 12 (out/t94-ball-before.json / -after.json).
   film.js now returns `accum, W, H` for the probe.
2. **Tree lights (item 2)**: src/lightsdata.js (generated once from reference/lights.json, 194
   rows [x,y,r,g,b,flag]); trail.js buildTreeLights() - 3 px points (aSize = 3*dist/focal),
   colour = rgb*25 per point (aCol attribute), additive, depthTest false, renderOrder 8, at
   y 0.06 unprojected from (x+.5, y+.5). k = (tf-634)/4, k2 = (tf-636)/4; flag0 alpha = k,
   flag1 = k*k2. Strings: STR_VERT lost the (1 + 1.3*uK*aU) swell and carries uOut = 1-k.
   Sparks: uGain = 1-k and uBlurK/uOffK/uSizeK/uSoftK frozen at 1/1/1/1/0 (the T64 blur levers
   are dead now). Beads and the three ribbons KEEP their kb = (tf-634)/6 behaviour (the task
   names only strings and sparks - decision in .ai/decisions.md).
3. **Bokeh (item 3)**: s17.js bokeh = track([[636,0],[637,4],[638,6],[639,6.6],[640,7.2],[642,7.5]]).
4. **Gate zones (item 4)**: film.js DISC_FRAG rewritten - y converted from the TOP (y_bottom =
   1280 - y_top): 2027 cloth x 289-390 y_bot 196-221 + posts (14 px round 297.5/382) y_bot
   180-221; 2026 cloth y_bot 1122-1149 + posts y_bot 1108-1149; 4 px soft edges; inside radius
   .22 of outside (R = uR*(1 - 0.78*m)).
5. **Digits (item 5)**: mapthings.js BUILD banner2026 digit [238,190,192], banner2027 [238,190,190].
6. **Gate shadows (item 6)**: mapshadow.js GATES posts measured FROM the gate middle: 2027
   [-0.545, 0.428], 2026 [-0.700, 0.553], buildGate radius 0.034 (GATES_EARLY untouched).
7. **sunWobble (item 7)**: 0.07 in s16.js and s17.js.
8. **Letters (item 8)**: greeting.js RAMP_GREET = [[635.2,0],[636,.11],[637,.36],[638,.57],[639,.62],
   [640,.64],[641,.81],[642,.955],[643,1]] and the greet plane's material.color = (1.12, 1, b),
   b = 3.0 to f640 then max(1.12, 3 - 1.88*((f-640)/10)^.45). Measured inside-letter medians
   (12 stroke centres, python): f636 (194,177,177) vs (186,166,172); f638 (165,91,127) vs
   (161,94,129); f641 (146,43,87) vs (153,42,93); f644 (127,1,46) vs (131,0,47); f674 (126,1,34)
   vs (129,0,37) - all within 12.

Sheets looked at: out/t94-A.png (f638/f674 side 0.5), out/t94-B.png (f634/636/641), out/t94-C/D
(1x tree crops f638), out/t94-E/F (2x gate crops f674), out/t94-G.png (f600 side 0.5). The
golden discs read in the trees and beside the path at f638-674; no white blob; both gates
legible at f674 with posts and the shadow wedge starting at the post feet; the f600 tree-shadow
wedges read broad and soft at 0.5 scale.

## Next step (finish T94, then tick)

1. **f520/f540/f554 as-before look** (Done-when clause): render `still f520 f540 f554 --samples 12`
   and side-sheet them against the originals (out/t92-sheet.py side 0.5). Expect: identical apart
   from the shadow edges (sunWobble) and the small-gate digits (pink from f543 - intended).
   If anything else moved, bisect with the worktree recipe (gotcha s417).
2. **Full-res look at the tree-shadow wedges** (no comb pattern): crop f600 (48-sample still,
   shots/still/0600.jpg exists) at 2x over a shadow wedge (e.g. x 0-260 y 300-700 left bank)
   original vs remake; the 0.5 sheet read clean but the comb was a fine pattern.
3. **Strings at f634/f636**: the remake's fading strings read as white dots where the original's
   read warm faint dots (out/t94-B.png middle row). If it bothers, warm the string uColor or fade
   the strings faster - but the task only says they go out with 1-k, so this may be accepted.
4. Re-run `node tools/film.mjs check` (69/69 now), tick T94 [x] with a note, rewrite handoff,
   commit, task_complete.

Then in order: T95 (rider of scenes 3-15 part 1), T95b, then the residuals T83/T85 BEFORE T22.

## Carry-forward gotchas (still apply)

- **s425: the T42 band's tail collapse makes zero-area triangles; the card interpolates the
  varyings BEYOND their corners - every corner input must be clamped in the fragment (main.js
  T94 block). The pre-bloom sweep probe is out/t94-ball.js (film.accum exposed, half-float
  decoded; y from the BOTTOM).**
- **s425: the lights-list flag-0 lights sit on the 79 string points (+2 px y); flag-1 = 115 new
  blur-only lights. k = (tf-634)/4 for the handover; the ribbons/beads keep kb = (tf-634)/6.**
- **s425: film.js DISC zone y's are BOTTOM-up; the task's zone numbers are TOP-down - convert.**
- **s424: glitter grains must hug the snow (y <= 0.016)** at S02's ~4 deg elevation.
- **s424: sparkle measurement recipe**: MedianFilter(21) high-pass + components at thr 4/8/12 +
  median peaks; two FIXED +50 dots at f38 (~152,952)/(~180,973) are PRE-EXISTING.
- **s424: the table's glitter strength values do not survive our pipeline** (band 0.60 + 0.50 r^5
  + flat-top profile in src/snow.js is calibrated; do not "restore" .05 + .30 r^5).
- **s423: the gate table's width/clothHeight are FACE dims; measure the cloth with a FULL-VERTEX
  projection, never the 8 bbox corners.**
- **s423: main.js's map-lean block owns banner rotation.x/y absolutely every frame; anything that
  resets the banner quaternion must run BEFORE it or only touch rotation.z.**
- **s423: the sun's three layers SUM; calibrate the combined radial profile against the reference
  with same-pixel luma diffs along two rays.**
- **s422: the probe trap: Box3.setFromObject(cloth) INCLUDES the label halo sprite.**
- **s422: paintMat's VSH reads aMul/aMask; ANY geometry under it must carry them or renders BLACK.**
- **s422: the gate's posts carry the vertical stretch; clothHeight is the cloth's natural picture
  height.**
- **s421: COLS1.jacket/COLS1.mitten must keep topW 0, edgeStrength2 0, rimStrength 0.**
- **s421: COLS2.mitten `from: 0` keeps the egg front indigo.**
- **s420: slimNeck is a WINDOW (tf < 50) inside updateNeckTube.**
- **s420: a zip part on the curved lathe must stand PROUD of the cloth (~0.0035).**
- **s419: aimHands puts the egg exactly at _at only when the egg offset equals the reach.**
- **s419: uSideX in the body2/head2 paint shader is a signed side-rim weight (default 0).**
- **s419: S02 hand rows live in T91E_HANDS in scripts/make-t15m-data.mjs; regenerate riderdata.js.**
- **s418: the scene-1 leg yaw turn is +turnAboutItsOwnAxis*D2R; scene 2 must stay at yaw 0.**
- **s418: the pad patch base (0.0036) must stay above the tube fold peaks (0.0026).**
- **s417: paintMat reads baked aMul/aMask; raw primitives render BLACK. ss(a,b) without x returns
  NaN and kills the mesh silently.**
- **s417: f50+ invariance proof recipe: `git worktree add out/wt9b <baseline>`, symlink
  `ln -s ../../reference out/wt9b/reference`, `mkdir -p out/wt9b/shots/still`, same-sample stills
  in both trees, PIL max-diff, `git worktree remove out/wt9b --force`.**
- **s416: the T91c visibility block in applyShot must stay AFTER the pose block; boots hide per
  MESH and per GROUP; the leg tube's origin is the boot point.**
- **s414: body.userData.hands must name the VISIBLE variant's mittens; never a material per frame.**
- **s414: the old jacket's collar is hidden 0-49; neckTube2 covers the neck in the same window.**
- **s413: board canvas colours must go through pc() in body2.js; thickness .019.**
- **s412: the new board hangs as board2s1/board2s2; the OLD slab is board.userData.mesh.**
- **s412: body2.js exports invert/paintMat/bakedGeo/flatMul/flatMask/makeJacket2/makeArm2/
  jacketPaint/ARM/makeLeg2/makeBoot2/trouserPaint/placeLegs2 - reuse them.**
- **s411: head2's hood edge term is driven by n.y only (uSideW=0).**
- **s410: HEADPH.middle[0] is SIGNED (-0.15).**
- **s409: riderCentres must keep using cHeadOld for the new head too.**
- **s408: the glint place solve must use per-frame min-norm deltas averaged over f34/42/48.**
- **s407: the 3x LANCZOS sheets LIE about small parts: probe pixels with PIL at eval-projected
  coordinates before rebuilding a part.**
- **s406: head2 paint is a ShaderMaterial - shadefill.js skips it; never assign a material per
  picture in applyShot.**
- **s405: the tool's head-box walk skips visible=false nodes; capybara.js centreLocal/headVerts
  are ancestor-aware.**
- **s405: T90 data lives in generator override tables; regenerate, never hand-edit.**
- **s404: per-shot track/tree overrides live in scripts/gen-background2.mjs; reference/background2.json
  is READ-ONLY.**
- **s399: the `stay` gate measures HORIZONTAL movement only; the tree/hill band is RIGID.**
- **s398: src/sky-corners.js exports SKY_GRID; DO NOT run scripts/solve-sky.mjs.**
- **s394: seek() clamps a shot's FIRST frame's drawing to shot.from/30 + 1e-4; seek() IS async.**
- **s393: N/30*30 lands on N or N+4e-14 - hard [N,N] windows need +-1e-6 epsilon.**
- **s389: thingH measured; scale = H/thingH is exact.**
- **s386: before bisecting a shader gate, MEASURE its input in JS first.**
- **s385: r187's color_fragment chunk resolves AFTER onBeforeCompile - patch the include NAME.**
- **s382: compare's banner2027 box is NOT the visible-mesh projection; trust compare/check.**
- **s381: a pose/occlusion flag read on a compare sheet (0.5 scale) can be false - verify full-res.**
- **s380: the gold env mirror patches r187 by replacing the exact fragment string in meshphysical.**
- **s378: THREE.MultiplyBlending requires material.premultipliedAlpha = true in r187.**
- **s377: re-render shots/still/NNNN.jpg after ANY code change before cropping.**
- **s376: clouds.js scratch regions are BASE = [0,3000,6000]; cloud point sizes are PIXELS.**
- **s375: GLSL in src/*.js AND any .mjs generator lives inside JS strings - a backtick anywhere in
  a shader or comment terminates the template and the page dies.**
- **s374: scripts/solve-snow.mjs is FAST - run it as the LAST step of any snow-skin/oval change.**
- **s372: roundedBox(w,h,d,r,bev) bevel grows the shape plane: solid is (w+2bev,h+2bev,d).**
- **s366: objects.<thing> carries a HIDDEN map-model subtree; traverse probes must filter .visible
  along the parent chain and skip Sprites; the board is a Material ARRAY.**
- **s363: `sits` measures -a/(b-a) of ALL visible vertices; `compare`/`still` take f-PREFIXED
  frames; still writes shots/still/NNNN.jpg. Reference frames are reference/frames/NNN.jpg (THREE
  digits). Render is 720x1280 portrait.**
- **s365: `alike` cap is 2 misses. s367: a 6 px shader feature is invisible in 360x640 JPEG sheets.**
- **Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles GREEN.**
- **shadefill: every standard material under a root gets emissive fill + albedo cut; fillT 0 kills
  fill; userData.nofill skips; noCut keeps full albedo; materials already having emissive are
  SKIPPED; MeshBasicMaterial is never touched; a mapped material's fill colour is frozen at init.**
- **The `stay` gate: visible mesh > 0.8 m that appears/disappears/jumps > 1 m mid-shot is a miss
  (cap 2); stay SKIPS things, so thing scale windows are safe.**
- **withLabel halo is sized from the mesh boundingBox.**
- **The `trees`/`forest`/`skyline` gates as in earlier handoffs.**
- **tools/film.mjs eval takes ONE expression (it wraps the argument in parens): write probes as
  `(async () => { ... })()`. window.__dbg carries scene/camera/THREE/renderer/film for probes;
  window.__film has seek/objects/rings. A Raycaster over the scene needs `rc.camera = camera`.**
- **out/t92-sheet.py: `python3 out/t92-sheet.py OUT stack|side SCALE [X0 Y0 X1 Y1] f1 f2 ...` -
  original above/left, remake below/right; remake read from shots/still/NNNN.jpg (re-render first).**

## Residuals accepted, not tasks

- s425 -> open nuance: the remake's fading strings at f634/f636 read white dots where the
  original's read warm faint dots (out/t94-B.png); the task only asks the strings to go out.
- s424 -> accepted: f38's lower glitter-crop band reads smoother than the original's faint
  sparkle there; f38's thr8 component count 15 vs the original's 33.
- s424 -> PRE-EXISTING, unowned: two fixed bright dots at ~(152,952) and ~(180,973) at f38.
- s423 -> accepted: the sun glow keeps +16/255 at 80-140 px over the original's profile.
- s423 -> accepted: scene-1 powder fan reads clumpier; scene-1/2 trees read darker/greener.
- s421 -> open nuance: at f42 the right gradient / hem-roll salmon reads ~1.3x stronger.
- s420: the mid-chain ladder sits 4-8 px right of the original's at f36.
- s419 -> accepted: arm junction keeps 5-6 px sky slits at 1x; egg centre ~(472,437).
- s418 -> the scene-1 front rim arc is a distinct tan band ~7 px vs ~10-12 px.
- s417 -> unowned nuance: the board side reads pale pink at f36/f42 vs crimson; hem roll thinner.
- PRE-EXISTING, not a rider-part fault: at the S01/S02 keys the rider reads ~1.1-1.18x large in
  frame; at f42 the jacket silhouette sits ~8 px right.
- s415: banner2026 at f0 projects ~35 px higher and ~33 px taller than the original's key box.
- s414: hem-bottom cream outline left as it is. s411/s410/s409/s407-s365 families as before.

## T84 residual (accepted, not a task)

At the GRAZING frames f454/f455 the house skirt, door steps and ring bank are white-on-white; do
not "fix" by shrinking the side chains.

## Diagnostic tools (in out/, git-ignored but ON DISK)

- **out/t94-ball.js** (pre-bloom accum sweep: half-float decode, max + count over 12 per frame;
  edit the frames list in the file), **out/t94-ball-before.json / -after.json**, **out/t94-A..G.png**
  (T94 sheets).
- **out/t92-glitter-probe.js, out/t92-glitter-foot.js, out/t92-glitter-band.js, out/t92-cloth-probe.js,
  out/t92-cloth-why.js, out/t92-gate-probe.js, out/t92-sheet.py, out/t92-sundir.js.**
- **out/check-t94-s425.log**: 69/69 at session end; **out/check-t94-base.log**: 69/69 at start.
- Probe recipe: `node tools/film.mjs eval "$(cat out/x.js)" --t f36` (seek is ASYNC, await it;
  --t takes SECONDS or fN). `still fN --samples N`, `compare Sxx`, `strip`, `object <name>`,
  `check` ~75 s, timeout 240-400, write out/check-*.log.
- Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/keys.json is ONE huge line - use python json. shots/ and reference/frames NOT in git.