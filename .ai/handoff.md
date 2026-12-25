# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
Session 87: **T15h1 still [~]** - the S16 middle-camera solve is BUILT and RUN (scripts/fit-t16h1.mjs
v3; results in out/s16-cams.json + out/fit-t16h1-s87-run3.txt) but **NOT typed into src/shots/s16.js**.
The provisional per-thing scale ramps (snowman/house/gift/bauble/bell, 534->554) ARE typed in s16.js
and the page was smoke-tested by the solver run (exit 0, no page errors). Baseline fails (session-86
log out/check-t15h1-s86-run1.log, gate-identical at session start): place p50 1.3 p90 4.8/5.6,
32>10%; between 37; size 87%; horizon 7 (405/414/426/435/444 S12 + 543/546 S16); trees; snow;
colour 12.0/24.2. shape PASSes (since session 86's lean). PASS lines: contract/cuts/repeat/ground/
side/slope/steady/stance/posture/legs/boots/goggles/face/skin/things/black/labels/glow/texts/
player/own-work/errors.

## What session 87 changed (do not revert)
- scripts/fit-t16h1.mjs (new): in-page two-tier camera solver. Tier 1: multi-start grid + coordinate
  descent of the camera (cx, h, dz, pitch, lx) onto the STANDING 3D box centres (standing = lean
  compensation undone; captured per frame from the page). Tier 2: exact fit on the DRAWN boxes -
  lean re-applied exactly as applyShot does (rotation.x = -phi about base + centre-keeping shift,
  phi = max(0, pitch - lean[name])), vertices projected with the gate's own walk (drawn rule +
  stride), cost = centre min((d/22)^2, 60) + size 3*(max(0,|log r|-0.06)/0.10)^2 + shape 2*(...)
  + pitch floor 40*(22-pitch)^2. banner2027 gets two extra unknowns per key: bz (z offset, slides
  the cloth toward the camera so its box lands at the frame bottom like the original's) and bs
  (scale multiplier on the captured 0.82, about the base). LESSON: the centre cap MUST be ~60 -
  a cap of 12 made the solver trade a 650 px banner centre error for a perfect size (round 2).
  Run: node scripts/fit-t16h1.mjs (writes out/s16-cams.json, prints per-key boxes vs keys).
- out/s16-cams.json + out/fit-t16h1-s87-run3.txt: the solved cameras (534/537/540/543/546/550).
  Residuals: every thing d <= 88 px (beanie 534 x88 is the worst; the original's beanie is clipped
  at the right edge - compressed-course residual, 6.9% < the 10% cutoff), sizes in [0.75,1.33]
  except snowman x1.34 (537) and x1.42 (550). banner2027: bz 1.1-2.5 (z 24.7-26.1), bs 0.56-0.75
  (scale 0.46-0.62). Pitches 35.8-58.0 (all >= 22 -> horizon "above" holds; the horizon metric is
  camera-only: is = (1 - tan(pitch)/tan(fov/2))/2, "above" needs is <= 0.02 -> pitch >= ~19.7 deg).
- src/shots/s16.js: PROVISIONAL scale ramps (typed this session, page-smoke-tested):
  `scale: { banner2026: track([[531,1],[536,0.795]]), banner2027: track([[531,1.35],[536,0.82]]),
  snowman: track([[534,0.67],[554,1]]), house: track([[534,1.65],[554,1.9]]),
  gift: track([[534,0.85],[554,1]]), bauble: track([[534,0.85],[554,1]]),
  bell: track([[534,0.92],[554,1]]) }`. The ramps exist because the compressed course (13.5 m vs
  the original's ~30 m) forces a closer camera at 534-550 than the original's effective one, so
  the things read 1.1-1.7x too big there; the ramps restore the S17 scales by 554 so the 554->555
  join (no cut between S16 and S17) stays seamless. Do NOT replace them with constants without
  re-checking the 554/555 join.

## Next step (session 88) - T15h1 finish, in order
1. TYPE the solve into src/shots/s16.js (all values in out/s16-cams.json, `best` = [cx,h,dz,pitch,
   lx,bz,bs]; pos = [cx, h, 23.6+dz], look = [cx+lx, h - dz*tan(pitch deg), 23.6]):
   - cam.pos / cam.look tracks: insert keys at 534/537/540/543/546/550 between the existing 531 and
     554 keys; KEEP 526/531 (banner close-up, passing) and 554 (the S17 resting camera [0,22.15,
     26.5] / [0,12.83,22.88] - the join is seamless, do not touch).
   - place.banner2027: per-key z = 23.6 + bz at 534-550 (keep y 0.72 there; the existing track is
     [[526,[-0.29,0,23.6]],[531,[-0.29,0,23.6]],[536,[-0.29,0.72,23.6]],[554,[-0.29,0.72,23.6]]] -
     insert the six keys with their z, y 0.72, x -0.29; 526/531 stay y 0 z 23.6, 554 stays).
     The banner physically slides ~1-2.5 m toward the camera over 534-550 and back by 554 - LOOK at
     compare S16 for a visible lurch; it reads as part of the pull-back at map distance (accepted
     unless the sheet says otherwise).
   - scale.banner2027: track [[531,1.35],[534,0.82*bs534],[537,...],[540,...],[543,...],[546,...],
     [550,0.82*bs550],[554,0.82]] (bs per key; 0.82*bs = 0.46-0.62).
   - snowman ramp fix for the two size misses: change to track([[534,0.67],[550,0.97],[554,1]])
     (at 550 scale 0.97 -> x1.42 becomes ~1.32; 537 stays ~1.33 borderline - accept it if so).
   - house/gift/bauble/bell ramps: run3 sizes were in band with them - keep as typed.
2. Re-run the solver ONCE after typing (it captures the typed state, so it verifies the typed
   tracks reproduce the boxes; expect the same numbers, cost < ~110 per key). If a key drifts,
   re-type from the new solve (one round only).
3. Verify: `node tools/film.mjs compare S16` (place/size/horizon lines per frame), stills
   `still f546 f550 --samples 4` + look at them and at `compare S16` sheets; then the FULL check.
   Expect: place/between/horizon(S16 part)/size(S16 part) PASS; remaining fails = trees, snow,
   colour, S12 horizon 405-444 (T15h2), and the 2 bells S10 place residuals (accepted, T15i).
   Size must land >= 90% (was 87%; the ~24 S16 misses mostly go away).
4. Done-when sheet: `compare S17` + stills f560 f600 - every thing on the map recognised at a
   glance (fronts showing, like reference/shots/S17a.jpg). Then tick T15h1 [x].
5. T15h2 (S12 cameras 405-444 + trail/shadow) is the next task, as its own session.

## Probe workflow (BUILT + VERIFIED - reuse, do not rebuild)
1. Things loop: `node scripts/things-boxes.mjs > /tmp/measure-all.js && node tools/film.mjs eval
   "$(cat /tmp/measure-all.js)" > /tmp/things-boxes.json`. Stills MUST be at `--samples 4`.
   `python3 scripts/things-gate.py [--all]` (2 s). /tmp/frame-list.txt = the 99 key frames outside S16/S17.
2. **The replica DISAGREES with the real gate on hex clustering**. Use it ONLY for per-thing direction;
   the FULL check is the authority for accept/reject; bisect by full check (revert one shot's keys).
3. Look at renders: crop boxes (orig vs remake) with PIL and open with read. FRAMES are 720x1280
   PORTRAIT; boxes [x1,y1,x2,y2]; stills saved as shots/still/NNNN.jpg (4-digit). compare --zoom
   rider sheets land in shots/compare/<shot>-rider-N.jpg. Pose/camera loops: compare/strip/still/
   object/eval; never two film.mjs in parallel.
4. `check` opens its player page at the END of the run (a fresh fetch of src/): never edit src/ while a
   check is running; .ai/ files and scripts/ are safe. A check run takes ~1-3 min (background + poll).
5. Purity probes: snapshot scene state with COPIED values (live o.matrixWorld references alias and
   fake purity). Pixel probes: in-page same-task `canvas.toDataURL()` right after seek() works.
6. git stash / checkout one file for bisects is safe (remember to restore).
7. The fit-t16h1.mjs payload is the template for any in-page hypothesis probe: seek once, capture
   per-object standing state (base = position - lean compensation, phi = -rotation.x, ly =
   leanY*scale.y), then re-pose/project per hypothesis WITHOUT re-seeking (objects do not depend on
   the camera except through lean, which is a pure function of pitchDeg = the hypothesis pitch).
   Restore the typed state at the end (the next seek re-derives anyway).

## The lit-label recipe (T14/T14b/T16 - keep it)
A label reads only if (a) its glyph TEXTURE is white so the lit colour (over-driven above 1) can bloom;
(b) the surface behind the word is clearly darker than the glowing glyphs; (c) MeshStandardMaterial
labels need an emissive drive. withLabel sizes the halo from geometry.boundingBox. NOTE withLabel SETS
the material colour to the `unlit` argument at every unlit frame - to change an unlit digit/label colour
you must change the withLabel unlit argument, not just the material in the factory.

## Measured numbers
- Session-87 solve (out/fit-t16h1-s87-run3.txt): 534 cost 91 (cx -0.03 h 6.23 dz 6.97 pitch 35.82
  bz 2.52 bs 0.75); 537 cost 106 (cx -0.18 h 8.29 dz 5.08 pitch 44.84 bz 1.10 bs 0.69); 540 cost 30
  (cx -0.15 h 11.50 dz 5.84 pitch 51.75 bz 1.68 bs 0.71); 543 cost 28 (cx -0.15 h 13.91 dz 5.75
  pitch 54.98 bz 1.37 bs 0.61); 546 cost 54 (cx -0.09 h 14.45 dz 7.32 pitch 51.51 bz 1.78 bs 0.56);
  550 cost 52 (cx -0.15 h 18.26 dz 6.44 pitch 57.99 lx 0.05 bz 1.22 bs 0.56). Full box tables in
  the txt; machine-readable in out/s16-cams.json.
- keys.json S16 keys: 526/531/534/537/540/543/546/550/554; between midpoints: 529/533/536/539/
  542/545/548/552. Original banner2027 box y: 534 934-1024, 537 1048-1099, 540 1082-1133, 543
  1103-1133, 546 1097-1124, 550 1083-1105, 554 ~1090-1112, 560 ~1093-1117 (stays at the frame
  bottom while the course recedes - that is what the bz slide reproduces).
- keys.json map boxes (560/594): gift 41x52, snowman 41x63, bauble 43x54, stocking 54x63, bell 52x64,
  wreath 79x72, beanie 57x66, house 92x107, banner2026 90x24, banner2027 93x24 - both banners
  equally wide = no perspective on the map.

## Rubric scores
Not reviewed (T15h1 is a camera/model task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The size gate** = sqrt(remake box area / original box area), in [0.75,1.33] on >=90% of the 370
  measured boxes; **place** = centre distance / 1280 in %, median <=2.5, p90 <=6, at most 3 places >10%.
- **The shape gate** = width-to-height of each thing box beside the original's, wanted x0.69-1.45,
  at most 2 of ~133 may miss.
- **keys.json boxes are "the visible part only"**; `covered` boxes are not counted. MEASURE is geometry-based.
- **The things gate**: per thing k-means-ish colour groups of the middle 80% of the box over ALL key
  frames outside S16/S17 (400 px/frame downsampled to 20x20 Lab, clusters >=12% membership, tol 13;
  lack = original group with remake share < 0.5*original; extra = remake group with original share <
  0.4*remake); at most 12 total. check renders key frames at 4 samples.
- **The legs gate** (tools/film.mjs REACH, frames 0..516, samples 1): q0 <= 0.6; q1 <= 0.35; q2 <= 70
  deg; at most 5 misses; hem = body.userData.hem. stance = angle(bootR-bootL, body +x) <= 90, <= 5%.
- **The face gate**: T within 0.2 of the head box, tilt within 20 deg, front >= -0.25 (side frames -0.8);
  at most 12 of 85 fail.
- **The goggles gate**: rim = head.userData.goggles; projected bbox centre from the face T <= 0.12 head
  widths, width <= x1.2, height <= x1.3 of the original's, at most 3 of the 14 `goggles` key frames miss.
- **The shade fill** (src/shadefill.js): uniform emissive k = fillT/lum(fill colour); `userData.fillT`
  overrides FILL_T (0.035) per material, `userData.noCut` keeps the albedo. Mapped materials also get an
  albedo cut unless noCut. **Any dark albedo renders at the fill luminance without a fillT override.**
- **The black gate**: Lab L < 12 on the downsample of every key frame; remake <= original + 4 in at most 8% of frames. **The skin gate**: five 8x8 samples around the face marker (hood [.04,-.53], lens [.04,-.27], cheek [-.2,0], muzzle [-.09,.1], T [0,.13] in head-box fractions), Lab <= 12 each, medians of 32 frames.
- **The labels gate**: letters() dark > max(15, 2*o.dark) or clear ratio < 0.5 fails.
- **FPS = 30**; still/compare/strip frame args need the `f` prefix; `still` only overwrites listed frames;
  check saves stills only for some key frames (render the rest yourself at --samples 4).
- **horizon "above"** = the gate metric is CAMERA-ONLY: is = (1 - tan(pitch)/tan(fov/2))/2 (the
  forward-horizontal ray projected), "above" needs is <= 0.02 -> pitch >= ~19.7 deg; keep >= 22 for
  margin. Visually the far scenery must also sit beyond the top ray's ground hit (near tall trees
  then read as a band CUT by the top edge - the original's S12 405-444 top band and the map tree
  rows). Sky visible at the top = pitch too shallow.
- **The compressed course (~13.5 m vs ~30 m)**: a single camera per key can match the 8-thing box
  CENTRES at 534-550 (the solve does, d <= 88 px) but NOT their sizes - the things read 1.1-1.7x
  big at the needed closer camera; the per-thing scale ramps in s16.js fix that (and the banner
  needs its own z offset + scale shrink). Do not try to fix map sizes with camera distance alone.

## Gotchas (carry forward every one that still applies)
- Head keys change the rider SILHOUETTE against every measured box it passes: after ANY head reshape/
  solve/typing, watch things and place, not just face/legs.
- The offline things replica cannot reproduce the gate's clustering; bisect by full check.
- applyShot must reset EVERY Euler component of any transform unifyRider derives; audit any new
  derivation: what does the next call read that this call wrote? applyShot runs ONCE PER LENS SAMPLE.
- Post-unify, lean/crouch-fold are head-ray knobs only - the jacket axis comes from M->head. The offline
  fitters (fit-t02/fit-t10d/fit-props) do NOT mirror unifyRider; mirror it before trusting predictions.
- The slide branch's side is a q2 criterion (sign of d.boardUp); 357 is an accepted q2 miss. Limit 5, now 3.
- Probe matrices by VALUE (copy elements); live references alias and fake purity. Pixel diffs:
  same-task canvas.toDataURL() after seek() is valid.
- Anything applyShot DERIVES (head.position, body.rotation.y) must be RESET at the top of every call.
- q2 is essentially angle(M->head, boardUp): the head's screen place pins it.
- The board's 180 deg re-signs preserve the board's world matrix; the boots are children of the board,
  so the boot line - and the body aim aligned to it - is continuous in t: purity holds.
- The ground trick (scale about the camera) commutes with the derivation. Keep unify BEFORE it.
- `check` fetches src/ again for its player page at the END of the run - never edit src/ mid-check.
- The per-material fill override (fillT/noCut) is surgical and safe; a GLOBAL sky/hemi raise was
  rejected. Do not switch to global light.
- Bauble albedos: darkening REGRESSED earlier; session 80 committed GREEN #3f6a3e / GOLD #8a5248 anyway.
  Stocking CRIMSON #40001c, beanie RED #3d0012.
- Albedo CANNOT add a shaded side or sky-lit mauve on its own; the rig override does. Crimson knits need
  `hi: "255,30,50"`-class red highlights; keep stripe bands thin.
- Banner digit/line gold must be DESATURATED tan-rose (#d6a793/#c99b7e); the digit AREA caps the tan cluster.
- Frames are 720x1280 portrait; boxes [x1,y1,x2,y2]. Still files are shots/still/NNNN.jpg (4 digits).
- The shade fill floors shaded surfaces; clusters darker than the floor are unreachable (fillT lowers it).
- **264 bell sliver: DO NOT RETRY.** Proof in .ai/decisions.md session 77.
- **The steady LENGTH clause is in WORLD units** - any world-scale change of the body fails it.
- **The fitter's camera looks from +z toward -z: a SMALLER prop z is FARTHER**; freeY when off vertically.
- **Hill decor top = 0.7 * s * sy**; a prop standing on it needs y ~ top - 0.05.
- **The tool lands commits mid-session**: never let a gate that PASSED at a baseline fail; references:
  out/check-t15g-start.log, out/check-t15j-s80-run4.log, out/check-t15k-s84-base.log,
  out/check-t15l-s85-base.log, out/check-t15l-s85-run5.log, out/check-t15j-s86-base.log.
- **THREE.Color is linear; canvas pixels are sRGB.** A mapped material's emissive must not ride a dark
  map per-texel; keep the fill uniform. The fill lifts every box median: after any global light change
  re-tune gated albedos.
- **ALWAYS seek per frame in an in-page solver.** Page smoke test after ANY typing change.
- **Re-run the head solve after ANY change to bodyTurn/yaw/lean or that moves the head origin** (and
  after any unifyRider change) - and re-check things/place after typing.
- **The object sheets light the model neutrally**: judge things by probe/gate numbers, SHAPE by sheets;
  judge COMPARE-sheet colours from full-res still crops.
- **A transparent material can only blend TOWARDS its own lit colour**; MeshBasicMaterial has NO emissive.
- **Vertex colours multiply the material colour.** The edit tool is atomic; surgical multi-line source
  surgery = python heredoc.
- **The stance sign trap**: stance' = folded(boardYaw - bt). **fitLock in src/shots is OFFLINE-ONLY**.
- **Hand-built ribbons: wind counter-clockwise seen from the camera's side.** Small bright dots do not
  survive a cascaded gaussian; COMP_FRAG add tinted warm.
- Start Chrome only through `tools/film.mjs`; NEVER two film.mjs commands in parallel; never pkill.
- **Vector3.invert() is component-wise** - use Matrix4.invert().
- **Props with tracks starting mid-shot are CLAMPED parked at key 1.** keys.json box names can be wrong.
- **Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; each cut has its OWN camera.**
- With `?film=1` the page must not run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera;
  lean + tips toward -x; rider's LEFT is +x; board length axis body-local x; rider faces +z.
- **bridgeLegs() adds the tuck to rider.body.position.y - nothing may set body.position.y after.**
- **s03's rider pos is the module-level `const riderPos`**. **Dense pos/lean/boardOff tracks are linearly
  re-interpolated between new fitted keys.**
- **boardOff z is root-local and the root is yawed** - compensate with pos keys.
- **The T15 transient groove needs riderVisible AND a path point in front of the camera.**
- The map lean keeps the 3D centre, not the screen centre: the +z compensation shift moves the
  projected centre down ~8 px (snowman) to ~23 px (wreath) - inside place tolerance, but re-check
  place on S17 after any lean change.
- The original map is a tilted diorama: every front face is seen from ~25-30 deg above the face
  normal at the resting 68.8 deg camera (reference/shots/S17a.jpg); in our flat world that means each
  thing leans back 40-62 deg (lean `a` = pitch - tilt, 6-29 deg for these things).
- **The wreath root scale knob is DEAD**: main.js scales only extras.wreath (loose balls) for the
  wreath (`if (name !== "wreath")` guard on clothParts), so S17's `wreath: 1.65` never scales the
  measured wreath - that is why it reads x0.73 at 560/594 (a pre-existing S17 miss). S16 wreath
  sizes are fine WITHOUT it (solve ratios ~0.94-1.14). Do not "fix" the knob blindly: scaling the
  wreath root in S17 changes leanY*scale and the lean compensation -> place moves; it needs its own
  solve/task.
- **banner2027 in S16 is special**: per-key place z (bz slide toward the camera, 24.7-26.1 at
  534-550, back to 23.6 at 554) + per-key scale (0.46-0.62, back to 0.82 at 554). All meshes under
  the banner root ARE clothParts, so a root-level scale equals mod.scale behaviour.

## Known problems / blockers
- **T15h1 [~]**: see Next step - the solve is done, typing + verification + the compare S17 sheet
  remain. out/fit-t16h1-s87-run3.txt has the full box tables.
- **T05c (pre-existing)**: colour mean 12.0, worst 24.2 - owned by T19/T20/T21 EXCEPT S02 (S02 also
  reads: rider ~1.5x too big, head turn wrong, rider too dark, sun/long shadow missing).
- **T15h2 / T15e / T15f (external)**: S12 horizon 405-444, trees shares, snow grain and spray reads.
- **T15i residuals (accepted)**: 264 sliver; 272 size x0.79; 327/333 far specks (the 2 bells in the
  place >10% count - the place gate cannot pass while they count; a third >10% place anywhere else
  would tip it, so keep every other place quiet - the session-87 solve keeps the worst non-bell at
  6.9% (beanie 534), watch it).
- **T15g2 residuals (accepted)**: S10 339-347 board underside (T20); S10 353 rider ~half size (T20);
  S05 upright arms-out (T19); S12 393/399 torso floats left of the boots (T19/T20).
- **Camera framing residuals**: f333 wreath clips (T20); f459 arm covers house sign (T21); f513
  banner2027 digit overlapped (T21); S16 546 compressed (accepted); ornaments lose chroma at 660-674.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90.
- side gate: 102 S04 is a miss (2/46, PASS at the 90% limit) - watch it.
- S06 144/150 head gaze is pre-solve on purpose (things merge) - if a future session retunes S06 pose
  or the bauble track, re-test things before touching those keys.
- S12 444/450: the shaded slope band reads as a flat grey region with a straight top edge (T05c/T15e;
  the T05c note forbids chasing it with shade walls); the near-left dark tree row at z -40..-46 fills
  the top left as a mass instead of the original's edge band - that is T15h2's camera/decor work.