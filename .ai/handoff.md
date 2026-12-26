# Handoff

## Current state (session 231 end)

**T18g is [~] PARTIAL, and every gate now passes: `node tools/film.mjs check` = 67/67
(out/check-t18g-r3.log).** What s231 did:

1. **joined FIXED (was the only fail, 7 of 259 misses, cap 5).** Diagnosis first: replicated the
   JOINED probe offline so it can be iterated without a full check - `scripts/t18g-joined-eval.js`
   (8 named frames, prints per-s profile, the strip along the normal at the thin s, ink counts and
   mask PNGs) and `scripts/t18g-joined-all-eval.js` (all 259 probe frames, returns the bad/low
   lists; run as `node tools/film.mjs eval "$(cat scripts/t18g-joined-all-eval.js)" --t 0`, ~100 s).
   The probe inks head RED / body BLUE, hides the WHOLE scene (root = the scene: `while (root.parent)`
   from O.body), scans the head-middle -> hem line. The miss = 1-3 px SEE-THROUGH slits along the
   head/collar junction at folded poses: raycast grid `scripts/t18g-grid-eval.js` shows at f194
   y293-295 the column x57 hitting NOTHING (no mesh at all) between the muzzle silhouette and the
   neck tube/face; f348 has the same species on the other side. Fix in `updateNeckTube`
   (src/models/capybara.js ~line 1248): top ring raised to head-space y = -0.070 - 0.055 cos(a) and
   pushed 0.012 off the hood ball (rad = sqrt(0.175^2-dy^2)+0.012), PLUS a new flap row (row0,
   `_nF`) hugging the ball 0.006 proud at yF = -0.045 - 0.035 cos(a); rows are now flap, ring,
   8 cubic rows with t=(r-1)/8 (P0 = ring), jacket ring; the `_ni` body-space skip is `r>=2&&r<=8`.
   Result: joined 7 -> 3 misses (f194 0.55, f196 0.58, f348 0.56; cap 5, median ~0.7+). The ring
   push ALONE (no flap) left 194/348 at ~0.55 - the flap is what closes them. Full-frame thin
   profiles after the fix: out/joined-all-r3.json.
2. **The six Done-when stills LOOKED at large (48 samples): f39 f47 f126 f222 f345 f504.**
   f39/f47 (S02 back 3/4): zip ladder + puller, seams, pocket zips, boot straps + buckles, closed
   hem, hood-collar junction continuous - clean. f126 (S05 front): zip ladder + puller, both seams,
   both pocket zips + pullers, boot straps + buckles, closed hem with two separate white legs -
   clean. f222 (S08), f345 (S10), f504 (S15 front hop): zip/seams/pockets/straps/buckles/hem all
   read as clean flat shapes; hood-collar junction continuous in all (the flap shows as a faint
   indigo seam on the hood's lower sides at most - acceptable, reads as the hood/collar seam).
3. **LEFT - the cords.** The two drawcord ribbons (material color `b5bbc0`, geometry BufferGeometry,
   local bbox x +-0.036..0.051, y 0.366..0.447, z 0.125..0.165, parent pos (0,-0.225,0)) are NOT
   visible in ANY of the six stills: a green MeshBasicMaterial override at f126 drawn into a crop of
   (250,820)-(560,1120) (out/cord-green.png) shows NO green at the chest, and an earlier projection
   eval put their world bbox at y 1700-1900 (below the frame) even though their local bbox is chest
   space - contradiction unresolved. Suspect the ribbon mesh's parent/space (how `strip()` parents
   and where `furn` sits after the torso reparent) or a full sink. Find it, fix, re-shoot the f126
   chest crop, re-run check, then tick T18g. The Done-when clause is only "cords seen as clean flat
   shapes"; everything else in T18g is verified.

Also on disk from s231 (diagnostics, keep): scripts/t18g-joined-eval.js, -joined-all-eval.js,
-raycast-eval.js, -grid-eval.js, -inkray-eval.js; out/joined-diag-r1/r2.json, out/joined-all-r3.json,
out/joined-mask-f194/f348.png, out/joined-crop-f194/f348.png, out/cord-green.png,
out/check-t18g-r3.log, out/ref-crop-f194.png (reference look at the neck: one continuous indigo
mass, hood straight onto collar - no gap).

## Next session, in order

1. **Finish T18g**: (a) find why the cord ribbons draw off-chest: eval that prints, for the two
   `b5bbc0` meshes, the full parent chain with positions/scales and the world bbox, and the same for
   the zip puller group (a known-good furn child); compare. Read `strip()` in src/models/capybara.js
   (~line 440-500) and the `furn` reparent list (~line 564: `[jacket, hem, hemMark, collar, furn,
   arms.armL, arms.armR]`) - check whether strip() parents its ribbons into furn BEFORE or AFTER the
   reparent, or into body/torso with a stale transform. (b) Fix so the cords lie on the lathe like
   the seams (they are at the task's coords (0.040,0.447)->(0.047,0.366), width 0.0085, off 0.0045;
   the seams at +-0.0165 read fine, so space/offset is the suspect, not the look). (c) Re-shoot
   `still f126 --samples 48` and crop the chest (python PIL crop (250,820,560,1120) 2x) - the cords
   must read as two clean pale strips flanking the seams; (d) `node tools/film.mjs check` foreground
   timeout 300 -> out/check-t18g-r4.log, 67/67 required; (e) tick T18g, rewrite handoff, commit.
2. Then the NEW tasks from the parallel session (commit 21f1f11, tasks.md ~line 2726): **T32** the
   gate and the first shot, **T33** S02's sun/snow/leg shadows, **T34** the sky by its four corners,
   **T35** the trees' last pass, **T36** trousers-to-boots + snow rings - Claude tried T32-T36
   TOGETHER in a copy of 054c4df: 67/67, mean colour 8.6. They are the first `[ ]` tasks in file
   order now. Then **T18e** (closing map trail + left tree column, ~line 2781), **T19-T21** reviews,
   **T22** final (goal_complete only when every acceptance check passes in that session). NOTE: my
   s231 neck-tube flap (capybara.js updateNeckTube) is NOT in their copy - after T18g is ticked,
   re-verify one joined frame with scripts/t18g-joined-all-eval.js if any of T32-T36 touches the
   rider or the neck.
3. Optional polish from s229: per-shot shade colour for the S01/S05 b misses; the S02 disc place.

## Failed / closed levers (do not retry blind)

- s231: neck-tube ring push WITHOUT the flap row (joined stays ~0.55 at 194/348); face-sphere
  widening down as a crack filler (NOT tried - skin-gate spots risk, and the flap already passed);
  treating the joined miss as scene contamination (it is not: root = scene, background is black).
- s230: leg widen 1.3 (feet fail); hemCap deeper than (1,0.16,0.92)@0.194 (feet fail); rim
  under-chin push alone (joined still 0.54 at 194); 2-point strip() polylines sink (cords) - always
  subdivide.
- s229: vertical-only sky gradient cannot give S10's warm/cool split; t15n2-reachfit.py global refit
  worsens S01/S09/S10; shade fit gamma 1 and 0.4 both wrong (floor 0.55 passed); do NOT reopen the
  shade SHAPE (4 melting ellipses, 0.36*dist floor).
- A STATIC S12 dome (s225); the camera-hung turn track IS the answer. Dome at f405+; the stay miss
  the sink reads (1, cap 2) is ACCEPTED.
- s225-s228 lists: low 526 camera; widening contact-spot core; ring discard-in-shader; lumpy lips;
  wreath sink 7.5%; stocking toe growth; stocking fillCol #8a2a5e; wreath sprig tint; snow albedo
  brightening; bell metal darkening; snowman knit darkening; pure q-rule pillow rings; wider
  top-layer pillow jitter; glow snow albedo alone; tufts OFF; shade flat 0.9; pillow width
  1.10/0.76; NO new blind levers in s224; stocking "mean of corner normals" SKIPPED; snow/cuff/knit
  albedos pinned (cuff #c9b0b6); the old board contact RECTANGLE closed (s228).
- Unmasked PIL quadrant means LIE for alike cells: use scripts/alike-replica.py.

## Measurement loop (carry forward)

- `node tools/film.mjs check` authoritative, ~2 min, foreground, timeout 300, write to
  out/check-*.log (latest: out/check-t18g-r3.log, 67/67). OTHER SESSIONS run checks in /tmp COPIES
  and commit here: `pgrep -fx "node tools/film.mjs check"` first and check /proc/<pid>/cwd; never
  run two in THIS folder; re-read git log AND the task texts after every commit batch.
- Joined-gate iteration WITHOUT a full check: `node tools/film.mjs eval "$(cat
  scripts/t18g-joined-all-eval.js)" --t 0` (~100 s, returns {total, bad(<0.6), low(<0.72)});
  8-frame version with strips/PNGs: scripts/t18g-joined-eval.js. The eval argument must be ONE
  expression; `--t` seeks first; the probe's own seeks inside are samples:1.
- `CLOTH=1 node tools/film.mjs check` prints the board line/left/side numbers and the things' line.
- `node tools/film.mjs still fN --samples 4` (arg needs the f prefix; writes shots/still/NNNN.jpg
  4 digits); `strip S03`; `compare S03 [--zoom rider]`; `object gift|tree|...`;
  `eval "<js>" --t 2.0` (eval argument must be ONE expression - wrap multi-statement js in
  `(() => { ... })()`); eval returning a string prints it RAW (no quotes) - a dataURL needs no
  json.loads.
- Offline gate replicas in scripts/ (alike-replica, colour-delta, colour-probe, touch-probe,
  things-gate + things-boxes, t15n2-*, t15r-map, t28-*, t29-spray, t15t-*, t15o-*, forest-loop,
  t15za-*, t15zb-*, pines-replica, t18h-fit, solve-shade, t18g-joined-*, t18g-raycast-eval,
  t18g-grid-eval, t18g-inkray-eval); check-music.mjs; spruce-gate.js; gen-backgrounds.mjs;
  t18b-strip-decor.mjs.
- Raycast gotcha: `rc.params.Points.threshold = 1e-6` or the snow Points cloud (default threshold 1)
  floods every hit list; filter `h.object.isMesh`. Raycaster respects layers: in the inked state it
  sees only head/body meshes.

## Carry-forward gotchas (still apply)

- The STAY probe's `turn` is the MEDIAN azimuth change of tracked tall meshes: NEVER put static tall
  decor back into a BG shot. A windowed hill sink reads as ONE stay miss (cap 2) - expected for S12.
- bg group build must stay a pure function of time; instance jitter from hash1(i*13+7).
- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out.
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material;
  toneMapped:false decal materials flood their cells at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown; needles must be GREEN.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes;
  scale->0 removes a thing from `extra`; trackLinear must span the shot end. A shot's `scale: {name:k}`
  multiplies BASE_SCALE about the base. A shot's `focus: tf => ...` track takes FRAMES.
- window.__film = { ..., objects, rings: lips, info, stage, ... }; window.__dbg = { decorCache, scene,
  camera, THREE }.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46 (S15 lesson);
  the warm glow lobe sits below d.y 0.3 and never lifts the top.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change. The neck
  tube is NOT head geometry (it is body), so the flap/ring change did not need the head re-solve;
  the neck gate (neckHw) passed in r3.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; the board contact line's
  five underside points use local (0,0.015,0), (+-0.24,0.015,0), (0,0.015,+-0.11) - do not swap.
- Start Chrome only through tools/film.mjs; never kill by name; leave nothing running.
- reference/ is UNTRACKED (68M); keys.json frames 720x1280 PORTRAIT; `absent` = [[banner2027,488,496]];
  keys per-frame under keys['N'] (UNPADDED); frames 141/378 have no keys boxes; 526 only banner2027;
  shot sheets reference/shots/Sxx.jpg (S10/S12/S15/S17 a/b); reference/objects/<name>.jpg;
  reference/frames/NNN.jpg. keys.json carries NO per-point calm colours - the gates sample the
  reference frames live; out/t15n2-dy.json holds d.y per (frame, calm name).
- lit windows: gift 62-87, snowman 102-119, bauble 142-169, stocking 217-234, bell 284-302, wreath
  323-339, beanie 380-406, house 423-465, banner2027 508-525, goggles 450-463 - pick UNLIT frames.
- Tree model: recipe in tasks.md T18a + outside a-d notes are the CLOSE spec; spruce firTip/quarter/
  notch pin the CLOSE model; fir albedo #8d918a and rims 2.9 are CLOSE-look gate loads. The spruce
  gate's snow quarters are AT their floors (0.30/0.26); treat any darkening of tree snow as a spruce
  fail.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; THE CUFF ALBEDO IS PINNED AT #c9b0b6.
- Wreath/bauble look residuals in decisions s203 (do not reopen bauble band POSITIONS).
- Greeting/stroke metric is mask AREA / edges; trail lit ribbon: narrow bright + wide DIM saturated
  pair.
- S12's tree group is STATIC in world (userData.static); the S12 HILL turns - keep that split.
- LIPS/RINGS: keep out of measured groups; frustumCulled=false, receiveShadow=true; ring inner radius
  from lowest-quarter footprint at LOAD; uv = world xz/800. Rings carry a CLONE of the ground material
  (`ringMat`, vertexColors on, shared onBeforeCompile, colour synced per shot in applyLight) + a
  vertex-colour dark line - keep the clone's onBeforeCompile and per-shot colour sync.
- THE ALIKE GATE IS THE CONTRACT for thing albedos; change ONE thing albedo at a time, let a check
  decide.
- ExtrudeGeometry UVs are world x/y: set map.repeat/offset to map a canvas onto a face (gift body).
- Vertex colours multiply into EVERY look's albedo - compensate per look.
- The `touch` gate has TWO clauses - the board clause (thin line: line 1-3% / left 7-10% / side 4-10%)
  and the things wide-patch clause. Do not "fix" touch by touching tree or rider code.
- check.json conventions: skyline y in 360x640 space (v = y/640); forest masks 18x32 cells of 40px
  over 720x1280; PIL sky masks (B-R>14) LEAK into shaded white domes - trust check.json for gate
  conventions. The shade gate's per-shot b is the mean b* of the darkest tenth CELLS - it mixes the
  shade colour, the contact-shade colours and tree bands, so one global colour cannot fit all shots.
- colour gate: worst frame is f0 (16.4, limit 17); do not "clean up" S02 snow brightness.
- T18g specifics: the JOINED probe inks head RED / body BLUE and measures the union run between head
  middle and hem; head-set includes hood, rim tube, face, muzzle, carve shell, eyes, ears, tuft,
  cups, rings, goggle rim, stubs, lens. `furn` must stay in the torso-reparent list (it replaced
  zip/pull/cordMeshes/pocketMeshes there). strip() z = surf(q)+off; the lathe is 24-segment faceted -
  keep ribbon offsets >= 0.003. The neck tube rows: 0 flap (ball+0.006), 1 ring (ball+0.012),
  2-8 cubic, 9 jacket - do not reorder without redoing the _ni skip condition.
- Skin gate SPOTS are offsets from the T anchor in head-box fractions: hood [0.04,-0.53], face behind
  lens [0.04,-0.27], cheek [-0.2,0], muzzle [-0.09,0.1], T [0,0.13] - keep those surfaces where they
  are after any head reshape.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`. S12 dome residuals ACCEPTED
  (decisions s225). The dome is DONE and verified - do not reopen it.
- T15n2 `colour` blocked on f49 for sessions 158-228; T31 fixed it, T18c's shade kept it fixed
  (r4: mean 9.4, worst f0 16.4; r2/r3 of T18g unchanged). Do not re-prove the old f49 blocker.
- S03 f51 / S04 f114-119 sky-low backdrop misses are azimuth-mixed moments - inside the backdrop
  budget (65 of 359, cap 71). Do not chase.
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close s206; T17 music s207; T18
  review + face fix s208; T18a tree rows s209; s210-s229 in decisions.md; s231 = T18g partial
  (joined fixed, cords left).