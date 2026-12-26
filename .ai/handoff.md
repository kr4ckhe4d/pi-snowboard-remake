# Handoff

## Current state (session 172 end)

**T26 is [x] DONE** (ground + contact patch + calm, all check-verified). The fail set is 10: joined, hem,
behind, extra, skyline, pines, alike, track, spruce, colour - all owned by other tasks (see Gate semantics).

What is committed and verified (sessions 170-172):
1. `src/main.js` ground trick (~line 633): `let a = w * h - 0.04 * (1 - w);` - the board's lowest point
   sits 0.04 BELOW the snow on the snow, untouched inside the jumps (w=1); the `if (a < -0.06)` clamp kept.
   Scales the rider about the CAMERA, so every projected box is unchanged. `ground` PASSES (2 of 242).
2. Contact patch `contact.boardRect.set(0.46, 0.20, ...)` (main.js ~702 + scene.js ~95); contact shader's
   first fade `exp(-dd / 0.10)` (scene.js ~191). `touch` PASSES.
3. **The calm cure**: `src/headcalm.js` exports `CALM` - 99 anchors (the 85 face frames + S06 135/138 from
   scripts/solve-calm.json; + 12 more keys captured by scripts/capture-calm2.mjs into out/solve-calm2.json)
   and `calmAt(f)` (per-shot lists; snap to anchor within 1e-6; hold nearest anchor at the shot's ends;
   between4 - copied from tools/film.mjs line 327 - between the surrounding pair). `unifyRider`
   (src/models/capybara.js ~1165, new params `calmQ, camQuat`) writes
   `head.quaternion = qBody^-1 * camQuat * Q` JUST BEFORE its head-position line; main.js applyShot (~604)
   passes `calmAt(tf)` and `camera.quaternion`. headWorld = qBody * headLocal = camQuat * Q exactly, so the
   measured T[f][15] IS Q and the head centre still lands on X. S16/S17: no anchors, no rider in cast ->
   calmAt null -> channels untouched.
4. FULL check `out/check-t26-s172-calm.log`: fail set 11 -> 10, `calm` the ONLY flip (PASS: "between the key
   frames the head turns the shortest way"), regressed = [] (line-by-line diff vs out/check-t26-s172-base.log).
   place (median 1.1 / p90 2.7), size 98%, face 85/85, portrait 10.5, colour 10.7/18.5 - all BYTE-IDENTICAL
   to the baseline run; joined 189 -> 186 (improved, T27's); alike differs by one hex digit 1/255 in one cell
   (run-to-run noise, T15t's). All ten T26 done-when gates PASS (ground, touch, there, calm, face, goggles,
   portrait, boots, steady, player); the seven done-when stills (f82 f118 f208 f246 f332 f338 f459, samples
   16) looked at: the board lies in the snow in all seven, lowest edge under the surface, contact shade
   touching it.

## What the next session does

- Task selection: T15n2 (colour) stays `[~]` and LAST per the s170 decision - its residual is owned by
  T27/T28/T15o/T15z. Next: **T27** (first `[ ]` in file order): jacket/neck/hem, the `joined` + `hem` lines,
  the recipe in the task text (head centre X = nearest point P of its line of sight to the boots; hem H =
  X + right*dx*hw - up*dy*hw; jacket axis u from H to X with torso scale s; neck tube rebuilt every frame).
- **T27 and the calm anchors**: the calm write pins headWorld = camQuat * calmAt(tf) regardless of anything
  below the head, so T27's torso/hips/neck/leg changes do NOT invalidate the 99 anchors. But RE-CAPTURE is
  required whenever the head's intended PICTURE orientation changes: head-channel re-types, a head-solve run
  (scripts/solve-head.mjs + type-head.mjs), a camera re-solve at keys, or head-geometry changes. Re-capture
  flow: `node scripts/capture-calm.mjs` (writes out/solve-calm.json) -> `cp out/solve-calm.json
  scripts/solve-calm.json` -> `node scripts/capture-calm2.mjs` (writes out/solve-calm2.json) ->
  `python3 scripts/make-headcalm.py` (regenerates src/headcalm.js; asserts the anchor set == the 99 keys of
  keys.json S01-S15 and all norms 1). Then re-run the FULL check (calm must stay PASS, regressed = []).
- Remaining fail owners: T27 (joined, hem), T15z (behind, extra, track), T15o (skyline), T28 (pines, spruce),
  T15t (alike), T15n2 (colour, LAST).

## THE #1 GOTCHA (forest gate vs dark sky) - read before touching any mod.sky top

`tools/film.mjs` `firs()` counts a pixel as fir when `(L<46 & |a|<16) or (L<60 & a<-5 & b>-4)`. **A very dark
sky top renders L<46 with |a|<16 and is read as FIR**, inflating the forest mask at up-look frames. RULE:
**every mod.sky top must RENDER to L>=46** - verify with `python3 -c` using scripts/t15n2-pipe.py
`pipeline(hex2lin(hex))` + `lab()` BEFORE typing a top. S15 settled at `#386084` (L46.3).

## Gate semantics (carry forward)

- calm (T26, NOW PASSING by construction): the gate anchors on keys.json `shots[].keys` filtered f<=516 and
  measures T[f][15] = c^-1*headWorldQuat; our write makes T[f][15] = calmAt(tf) exactly, and every gate key
  lies on one slerp segment, so its between4 sub-segments are the same arcs (d = 0). Limit 30 deg, 6 may miss
  of 419 - we read 0 misses.
- ground (PASSING): board lowest point 0.015..0.1 BELOW the snow wherever on the snow, <= 7 deg steep along
  its length, higher only in the jumps; >= 97% of 242 frames. touch: contact shade >= 50% as strong as the
  original's in 70% of board frames / 60% of thing frames.
- backdrop: calm() median Lab of 48x48 window at keys.json calm points (359), miss = Lab > 10, need <= 71.8
  (s169: 70 PASS).
- trees: per shot median of scan.dark; miss = median < half original's; 2 misses allowed (S01, S03 use them).
  forest: fir-mask Dice per shot, miss = k<0.7, budget 3, FLOOR 0.5 - S03 0.67, S10 0.54, S15 0.63 are the 3
  misses; keep S15>=0.5. trees/forest/pines skip S16/S17; skyline includes all.
- things: per thing over key frames EXCEPT S16/S17, middle 80% of box, 5 clusters, tol 13; <= 12 wrong.
- cloth: jacket/trousers/boots rendered medians over 18 frames, each <= 13. Replica t15n2-cloth.py.
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10 AND worst frame <= 17. s172: mean 10.7,
  worst f126 18.5. **BLOCKED cross-task (decisions.md s170): residual is rider pose / tree saturation /
  camera framing / thing placement, owned by T27/T28/T15o/T15z. Do NOT chase it under T15n2 alone. T15n2
  LAST.**
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3. black: <= 4 of 117. earth/shade gates skip
  S16/S17 AND only frames < 510.
- map gate = 6 subchecks: above, shade 618 <= 17%, groove 560 <= 12, glow 618 >= 3, gold 618 >= 10.5, fine 660
  ratio 0.7-1.5. Probe: scripts/t15r-map.py. sharp: edge ratio >= 0.55, <= 4 misses; S16 frames ALL measured.
- furrow: across() L-range at 8 FURROW points f522-540 (ALL S16), cap 1. The one miss is spent: f530. Do not chase.
- Failing at s172 (10): joined, hem, behind, extra, skyline, pines, alike, track, spruce, colour. Owned by
  T27 (joined, hem), T15z (behind, extra, track), T15o (skyline), T28 (pines, spruce), T15t (alike), T15n2
  (colour, LAST).

## Calibration / gotchas (carry forward + NEW from s172)

- NEW (s172): the calm anchors are the head's CAMERA-RELATIVE world quaternion at the 99 keys.json keys of
  S01-S15 (NOT just the 85 face frames - the 12 extra keys are place/size-measured, and capturing them keeps
  every gate-measured head box bit-identical; S06 135/138 included for the same reason, they are 8.3 deg from
  the 144 anchor). The write is head.quaternion = qBody^-1 * camQuat * Q in unifyRider AFTER the `turned`
  branch and BEFORE the head-position line (hp is recomputed from the new quaternion, centre stays on X);
  the headNod/headTurn/headTilt channels still feed unifyRider's Xh line-of-sight but their orientation
  effect is overridden. headWorld = camQuat * Q is immune to rig changes below the head (T27 etc.).
- NEW (s172): re-capture flow in "What the next session does"; scripts/capture-calm.mjs writes
  out/solve-calm.json (cp to scripts/solve-calm.json), capture-calm2.mjs writes out/solve-calm2.json,
  make-headcalm.py regenerates src/headcalm.js. NEVER ship a .json the page fetches - the anchors are typed
  into src/headcalm.js.
- NEW (s172): `between4`/`apart4` (tools/film.mjs line 327) are the gate's short-way slerp / angle; headcalm.js
  copies between4 verbatim. A THREE.Quaternion.slerp with a dot<0 negate is equivalent but was not used.
- (s170) the ground trick's target `a` is the POST-TRICK lowest point; `contactFade = clamp(1 - a/0.45)` is 1
  on the snow (a=-0.04) and falls off in jumps. The contact patch is a rectangle in the ground shader oriented
  along the board's horizontal length axis; it is 0.46/0.20 with first fade 0.10.
- (s169) the map's light is a package - far-side sun [-6,7.5,-7] + rose sunColor + dark shade rig + rose
  snowTint + x1.28 side rows + dark lit fir. Changing ONE re-opens the edge columns. Elevation 9 REVERTED.
- (s169) decor `nosh: true` = castShadow OFF only; it does NOT remove the snow pillows.
- (s169) applyLight (src/main.js) accepts track functions for sunPos, sunInt, skyInt, hemiInt, fillInt, ambInt
  (helper `tr(v, d)`); mod.snowTint tints the ground per shot; mod.bloom is a [uB1,uB2] pair.
- (s168) the furrow windows (f522-540) read tree-shadow contrast: S16 keeps the default low sun ([-6,2.2,3.5],
  6.7) until 541 and ramps to the map sun by 548; do not "simplify" to one sun.
- (s168) the additive glow ribbon over bright snow CLIPS to a flat white rope at x1.7; the gold
  [0.8,0.52,0.15]*1.8 fall 0.8 keeps glow 4.7; do not steepen the fall. BOKEH_FRAG must stay a weighted
  (gaussian) kernel.
- (s166) the groove extension direction must be straight +z (constant world x), NOT the unprojected end tangent.
- (s166) S16/S17 lens 0.005; the blur at 633-645 is the separate mod.blur track (s17.js). Blur tops out at 0.42.
- (s165) sky reach is per-shot `mod.sky.reach` (src/sky.js uReach); DEFAULTS.reach 0.12.
- (s164) decorCache RAYCAST is blind to INSTANCED trees; wall trees frozen at baseline sx.
- (s163) tree SHADOWS and mod.shade fir stand on some "snow far" calm points and are NOT in decorCache.
- (s162) offline gate replicas: t15n2-dark.py, t15n2-things.py, t15n2-probe.py, t15n2-cloth.py,
  t15n2-skyfit.py, t15n2-pipe.py, t15n2-reachfit.py, t15r-map.py, t15r2-colour.py, t15r2-rowfit.py.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } in main.js for raycasts/evals.
- (s161) shadefill contract - shadefill.fillMat writes m.emissive and records userData.fillEm; applyLight
  restores fillEm outside S02, never zero intensity.
- (s160) sky gradient smoothstep(0.0, uReach, d.y). Default hor #c9c2c1.
- (s159) three r187 has NO per-object light masking; layer lights are dead.
- Sky dome = unlit ShaderMaterial (src/sky.js), per-shot mod.sky {top,hor,reach,cloud,cloudAmt,sunDir,sunCol,
  sunAmt}; only S02 has sunAmt>0.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change; NEVER
  --only before typing. LEAN solve only on bc44908 baseline. The calm write does NOT change the head solve's
  inputs, so the solve need NOT be re-run for calm - but DO re-run it (and then RE-CAPTURE the anchors) if you
  change head geometry.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234 ground
  misses baseline-own. Spin follow gain 0.35 keeps q2 8-44 (cap 70). Boot toes along board LOCAL Z, board
  LENGTH = LOCAL X.
- Crouch channel does NOT reach body transform (unifyRider overwrites). Ground trick (T10b) scales rider.root
  about the CAMERA by k=(H-a)/(H-h); window.__contact debug handle. Grazing cameras: vertical world motion
  ~240 px/m at 8 m; touch near band 3..3+max(8,0.05w) px below box bottom; contact spot 0.35 h camera-ward.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- scripts/: solve-shade.mjs (FINAL), t15n2-* , t15r-map.py, t15r2-colour.py, t15r2-rowfit.py,
  t15n2-raycast-run.js, feet-probe.js, things-pool.py, spruce-gate.js, cam-proj2.py, forest-loop.py, t25-*,
  solve-head/type-head/solve-lean, portrait-score.py, forest-map.py. NEW s171/s172: scripts/capture-calm.mjs,
  scripts/capture-calm2.mjs, scripts/make-headcalm.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at start;
  start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check. Page gets HTTP 403 on /reference;
  out/ is fetchable. shots/ and out/ are gitignored. reference/frames are named NNN.jpg (3 digits, no padding
  beyond: 560.jpg).
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`