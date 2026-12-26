# Handoff

## Current state (session 170 end)

**T26 is [~] PARTIAL.** The ground + contact-patch half is DONE and smoke-tested; the `calm` half is
NOT started and the FULL check has NOT been run since the edits.

What session 170 typed (committed):
1. `src/main.js` ground trick (T10b, ~line 633): `let a = w * h;` -> `let a = w * h - 0.04 * (1 - w);`
   so the board's lowest point sits 0.04 BELOW the snow on the snow and is untouched inside the jumps
   (w=1). The `if (a < -0.06) a = -0.06;` clamp is kept (it never binds on the snow now). The trick
   scales the rider about the CAMERA, so every projected box (place/size/there) is unchanged; only the
   board's 3D lowest point moves.
2. `src/main.js` (~line 702) + `src/scene.js` (~line 95): the contact patch grew,
   `contact.boardRect.set(0.352, 0.099, ...)` -> `.set(0.46, 0.20, ...)` (half length / half width).
3. `src/scene.js` (~line 191): the contact shader's FIRST fade `exp(-dd / 0.06)` -> `exp(-dd / 0.10)`
   (the second, 0.22, is unchanged).
4. Eval smoke (`film.mjs eval`): the board's lowest point reads y **-0.040** at f82/118/208/332 (was
   0.000 = on top of the snow) and the page seeks clean with no console error.

Task selection (logged in decisions.md): took **T26** (first `[ ]` task), NOT the `[~]` **T15n2**.
T15n2's only open line is `colour` (mean 10.64 vs 10, worst f126 18.3 vs 17); that gate is a stricter
catch-all whose residual is cross-task — the compare sheets of the five frames over 17 (126/54/49/526/
272) show rider POSE (f126/f49 -> T26/T27), tree saturation (f126 -> T28/T15o), a different camera
framing (f526) and thing placement (f272/f54 -> T15z). Session 169 already noted "the colour line
already fails on its worst frame f126, so fixing f526 changes no gate". T15n2 must be done LAST.

## What the next session does

1. Run `node tools/film.mjs check > out/check-t26-s171.log 2>&1; tail` (foreground, timeout 600).
   Baseline fail set at session-170 start (out/check-t15r2-s169b.log, 12 lines): ground, joined, hem,
   calm, behind, extra, skyline, pines, alike, track, spruce, colour. EXPECT: `ground` flips to PASS
   (board now 0.04 under) and `touch` stays PASS (patch grew). Confirm NO other line regressed —
   especially place/size/there/boots/slope/side/lean/steady (the ground trick preserves projections, so
   they should be byte-identical) and that `ground`'s "at most 7 degrees steep" and jump clauses hold.
2. Then the **`calm`** half of T26 (the remaining failing line, 15 of 419 frames): between two key
   frames the head must turn the shortest way. It spins at f195-203 (S07, up to 160 deg), f336-341/347/
   358/359 (S10), f496/497 (S15). Cause: headNod/headTurn/headTilt are keyed one by one, so the turn
   runs the long way (S10 +1.91 -> -1.63 at f351->354). Cure (from the task): at every key frame the
   head keeps the direction it has today (`face` passes in all 85) — store that direction as a
   QUATERNION RELATIVE TO THE CAMERA, go key-to-key with **slerp the short way** inside one shot (held
   at its ends), and write it to the head as the LAST step of `unifyRider` (src/models/capybara.js),
   in place of the three angles. The head channels are applied in src/main.js applyShot (~lines 565-573,
   `rider.head.rotation.z/x/y`); unifyRider runs after (~line 603). Do NOT break `face` (85/85) or
   `posture`. Then re-run check and look at `still f82 f118 f208 f246 f332 f338 f459 --samples 16`
   (the done-when: does the board lie in the snow?).
3. If calm lands and nothing regressed, tick T26 [x]. The other 10 failing lines are owned by T27
   (joined, hem), T15z (behind, extra, track), T15o (skyline), T28 (pines, spruce), T15t (alike),
   T15n2 (colour, LAST).

## THE #1 GOTCHA (forest gate vs dark sky) - read before touching any mod.sky top

`tools/film.mjs` `firs()` counts a pixel as fir when `(L<46 & |a|<16) or (L<60 & a<-5 & b>-4)` (Lab of
the 360x640 downscale). **A very dark sky top renders L<46 with |a|<16 and is read as FIR**, inflating
the forest mask at up-look frames. RULE: **every mod.sky top must RENDER to L>=46** - verify with
`python3 -c` using scripts/t15n2-pipe.py `pipeline(hex2lin(hex))` + `lab()` BEFORE typing a top. S15
settled at `#386084` (L46.3).

## Gate semantics (carry forward)

- backdrop: calm() median Lab of 48x48 window at keys.json calm points (359), miss = Lab > 10, need
  <= 71.8 (s169: 70 PASS). Probe replicates (+-2 render variance).
- trees: per shot median of scan.dark; miss = median < half original's; 2 misses allowed (S01, S03 use
  them). forest: fir-mask Dice per shot, miss = k<0.7, budget 3, FLOOR 0.5 - S03 0.67, S10 0.54, S15
  0.64 are the 3 misses; keep S15>=0.5. trees/forest/pines skip S16/S17; skyline includes all (S16/S17
  are not in its 14 measured shots - no sky in frame).
- things: per thing over key frames EXCEPT S16/S17, middle 80% of box, 5 clusters, tol 13; <= 12 wrong.
  Replica scripts/t15n2-things.py - pass --frames per shot.
- cloth: jacket/trousers/boots rendered medians over 18 frames, each <= 13. Replica t15n2-cloth.py.
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10 AND worst frame <= 17. s169: mean
  10.6, worst f126 18.3. Per-shot colour in out/check.json frames[].colour and the By-shot block.
  Replica scripts/t15r2-colour.py - reads shots/still/NNNN.jpg, renders with `still --samples 4`.
  **BLOCKED cross-task (see decisions.md s170): the residual is rider pose / tree saturation / camera
  framing / thing placement, owned by T26/T27/T28/T15o/T15z. Do NOT chase it under T15n2 alone.**
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3. black: <= 4 of 117. earth/shade
  gates skip S16/S17 AND only frames < 510.
- map gate = 6 subchecks: above (per ORNAMENT only), shade 618 <= 17%, groove 560 <= 12, glow 618 >= 3,
  gold 618 >= 10.5, fine 660 ratio 0.7-1.5. Probe: scripts/t15r-map.py. s169: 8.9 / 2.1 / 4.7 / 16.1 /
  0.79 - all PASS.
- sharp: edge(8 subframes)/edge(1 subframe) >= 0.55, <= 4 misses; S16 frames ALL measured, S02/S17
  excluded; S16 names = banner2027, house, wreath, bell. s169 PASS weakest x0.68.
- furrow: across() L-range at 8 FURROW points f522-540 (ALL S16), miss = mine < 0.5x original, cap 1.
  The one miss is spent: f530 x350 y900. Do not chase it.
- ground (T26 target): board lowest point 0.015..0.1 BELOW the snow wherever on the snow, <= 7 deg
  steep along its length, higher only in the jumps; >= 97% of 242 frames. touch: contact shade >= 50%
  as strong as the original's in 70% of board frames / 60% of thing frames. calm: head turns the short
  way between key frames, <= 30 deg off, 6 may miss of 419.
- Failing at s170 (12, unchanged from s169 until the ground edit lands): ground, joined, hem, calm,
  behind, extra, skyline, pines, alike, track, spruce, colour.

## Calibration / gotchas (carry forward + NEW from s170)

- NEW (s170): the ground trick's target `a` is the POST-TRICK lowest point; `contactFade = clamp(1 -
  a/0.45)` is 1 on the snow (a=-0.04) and falls off in jumps. The contact patch is a rectangle in the
  ground shader (scene.js uBoardRect = halfLen, halfW, fade, active) oriented along the board's
  horizontal length axis; it grew to 0.46/0.20 with first fade 0.10 to cover the sunk edge.
- NEW (s170): the calm cure must run as the LAST step of unifyRider and replace headNod/headTurn/
  headTilt; the head's world direction at each key frame is already correct (face 85/85), so capture
  it as a camera-relative quaternion and slerp — do not re-derive the angles.
- (s169) the map's light is a package - far-side sun [-6,7.5,-7] + rose sunColor + dark shade rig +
  rose snowTint + x1.28 side rows + dark lit fir. Changing ONE re-opens the edge columns. Elevation 9
  REVERTED (drops shade, breaks glow 660's floor of 3).
- (s169) decor `nosh: true` = castShadow OFF only; it does NOT remove the snow pillows.
- (s169) applyLight (src/main.js) accepts track functions for sunPos, sunInt, skyInt, hemiInt, fillInt,
  ambInt (helper `tr(v, d)`); mod.snowTint tints the ground per shot; mod.bloom is a [uB1,uB2] pair.
- (s169) scripts/t15r2-rowfit.py unprojects map.json's 40 tree boxes onto the snow with the S17 camera.
- (s168) the furrow windows (f522-540) read tree-shadow contrast: S16 keeps the default low sun
  ([-6,2.2,3.5], 6.7) until 541 and ramps to the map sun by 548; do not "simplify" to one sun.
- (s168) the additive glow ribbon over bright snow CLIPS to a flat white rope at x1.7; the gold
  [0.8,0.52,0.15]*1.8 fall 0.8 keeps glow 4.7; do not steepen the fall.
- (s168) BOKEH_FRAG must stay a weighted (gaussian) kernel - a plain 5x5 box ends as hard squares.
- (s166) the groove extension direction must be straight +z (constant world x), NOT the unprojected
  end tangent.
- (s166) S16/S17 lens 0.005; the blur at 633-645 is the separate mod.blur track (s17.js). Blur tops out
  at 0.42 because the fine gate's 0.7 floor stops a stronger defocus.
- (s165) sky reach is per-shot `mod.sky.reach` (src/sky.js uReach); DEFAULTS.reach 0.12. out/t15n2-dy.json
  has d.y per sky calm point.
- (s165) S09/S12/S07/S13/S14 backdrop residuals are tree/snow OCCLUSION, not sky colour.
- (s164) decorCache RAYCAST is blind to INSTANCED trees; wall trees frozen at baseline sx.
- (s164) mid/far snow reading cool-violet where the original is warm white is SHADE placement, not
  albedo (SNOW_COLOR #ded5d7). The global snow-tone block is deferred, high risk (shade gate 2/14 cap
  3). The per-shot snowTint lever exists for map-like shots.
- (s163) tree SHADOWS and mod.shade fir stand on some "snow far" calm points and are NOT in decorCache.
- (s162) offline gate replicas: t15n2-dark.py, t15n2-things.py, t15n2-probe.py, t15n2-cloth.py,
  t15n2-skyfit.py, t15n2-pipe.py, t15n2-reachfit.py, t15r-map.py, t15r2-colour.py, t15r2-rowfit.py.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } in main.js for raycasts/evals.
- (s161) shadefill contract - shadefill.fillMat writes m.emissive and records userData.fillEm;
  applyLight restores fillEm outside S02, never zero intensity.
- (s160) sky gradient smoothstep(0.0, uReach, d.y). Default hor #c9c2c1.
- (s159) three r187 has NO per-object light masking; layer lights are dead.
- Sky dome = unlit ShaderMaterial (src/sky.js), per-shot mod.sky {top,hor,reach,cloud,cloudAmt,
  sunDir,sunCol,sunAmt}; only S02 has sunAmt>0.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change;
  NEVER --only before typing. LEAN solve only on bc44908 baseline.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234
  ground misses baseline-own. Spin follow gain 0.35 keeps q2 8-44 (cap 70). Boot toes along board
  LOCAL Z, board LENGTH = LOCAL X. Crouch channel does NOT reach body transform (unifyRider
  overwrites). Ground trick (T10b) scales rider.root about the CAMERA by k=(H-a)/(H-h);
  window.__contact debug handle. Grazing cameras: vertical world motion ~240 px/m at 8 m; touch
  near band 3..3+max(8,0.05w) px below box bottom; contact spot 0.35 h camera-ward.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- scripts/: solve-shade.mjs (FINAL), t15n2-* (above), t15r-map.py, t15r2-colour.py, t15r2-rowfit.py,
  t15n2-raycast-run.js, feet-probe.js, things-pool.py, spruce-gate.js, cam-proj2.py, forest-loop.py,
  t25-*, solve-head/type-head/solve-lean, portrait-score.py, forest-map.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground
  timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check. Page gets HTTP 403 on
  /reference; out/ is fetchable. shots/ and out/ are gitignored. reference/frames are named NNN.jpg
  (3 digits, no padding beyond that: 560.jpg).
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`