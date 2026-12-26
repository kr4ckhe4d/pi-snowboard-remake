# Handoff

## Current state (session 164 end)

**T15n2 is [~] PARTIAL, and session 164 kept NO src change** (every attempted lever reverted; tree is
byte-identical to 4eaf469). Full-probe baseline re-confirmed at session end: **backdrop 93 of 359
(need <= 71/72), colour mean 10.77 (need <= 10), worst f526 18.9 (need <= 17, S16 = T15r's frames).**
Per-shot miss counts: S10 16, S06 10, S15 10, S09 9, S03 8, S12 8, S01 6, S02 5, S14 5, S05 3,
S07 3, S11 3, S08 2, S13 1, S04 4. Split of the 93: **sky-tone 55, snow-tone 34, tree-occl 4.**
Start-of-session check (out/check-t15n2-s163-start.log): 16 of 61 fail = the baseline fail set
(ground, joined, hem, calm, behind, extra, map, backdrop, skyline, pines, alike, sharp, furrow,
track, spruce, colour). trees PASS 2/13, things 11/12, cloth, black, shade 2/14, forest 3/14.

**Session 164 proved the four quick levers in the s163 plan are DEAD ENDS (see .ai/decisions.md):**
1. S12 "6 mesh misses" = a RAYCAST MISATTRIBUTION. The decorCache raycast is blind to INSTANCED trees
   (it only sees non-instanced decor meshes: hills/banks), so tree-covered pixels were reported as the
   hill mesh behind. Removing the three far hills was backdrop/colour/trees NEUTRAL (the hills sit
   BELOW the horizon in the steep S12 cameras; the dark occluder at f426 (548,152) is the dark
   crest-wall TREE, and the original f426 top is open snow). REVERTED. Do NOT chase S12 hills.
2. S09 sx shrink (0.9 -> 0.5-0.55 on the six trees covering the 240-272 calm pixels) dropped the trees
   dark% 16.0 -> 10.1, BELOW the 11.6 need (S09 is NOT one of the 2 allowed tree misses S01/S03), and
   gained only 1 backdrop miss. REVERTED. The S09 wall density is LOCKED by the trees gate; sideways
   shifts cannot clear a 48 px calm window and shrinking breaks dark%. Its 9 misses are stuck unless the
   trees budget moves.
3. S03/S10 sky (top,hor) fits gave NO improvement and were REVERTED. The gradient
   smoothstep(0.0,0.12,d.y) makes sky-low points 60-85% TOP, so brightening/warming hor is diluted
   (S10 sky-low stayed d~25-29); the S03 fit made f51 worse. A constant per-shot (top,hor) cannot fit
   S10 (pale-warm low AND deep-blue high in one shot) nor S03 (f51 vs f60-72 run opposite).
4. Snow-tone (34, the biggest tractable block) is NOT an albedo fix: SNOW_COLOR is already warm
   #ded5d7. The cool-violet cast on mid/far snow is the SHADE (sky-light-only regions) covering snow the
   original leaves SUNLIT = a shade-PLACEMENT problem (T15n/T15o). Moving shade blobs risks the passing
   shade gate (2/14, cap 3) and 5 points run the opposite way (mine brighter than orig).

**CONCLUSION: backdrop <= 71 is not reachable by quick levers.** The 93 = sky-tone 55 (mostly
within-shot/clouds, unfixable by a constant gradient), snow-tone 34 (shade placement), tree-occl 4
(locked by the trees gate). Colour cannot fully pass until T15r fixes the S16 f526 map frames
(worst 18.9 > 17), so T15n2's done-when is not closable this session regardless.

## What the next session does

Iterate with: edit src -> `node tools/film.mjs still <keys> --samples 4` ->
`python3 scripts/t15n2-probe.py` (~4 s, re-dumps out/t15n2-misses.json) ->
`python3 scripts/t15n2-dark.py <shots>` (trees gate) -> look at compare sheets. Full `check` only at
the end (foreground, timeout 600). Do NOT re-run solve-shade.mjs. Still on disk are baseline renders.

The ONE untried lever worth a real attempt (recorded in decisions.md, high value, high risk):
- **Steepen the shared sky gradient reach** in src/sky.js (smoothstep 0.0 -> ~0.06 instead of 0.0 ->
  0.12, or add a per-shot `reach` in mod.sky) so a pale-warm `hor` actually shows at sky-low
  (d.y 0.05-0.10) while sky-high (d.y > 0.12) stays pure `top`. This targets the 55 sky-tone misses,
  the biggest block, and is the only lever that can move many shots at once. It is a SHARED change:
  it invalidates the s160 per-shot top/hor tuning, so after it re-probe ALL shots and re-check the
  skyline gate (sky detected at L > 38) and the trees dark gate. Try on ONE shot first (S10, whose
  sky-low needs pale-warm) before touching sky.js for everyone.
Other smaller safe items, in order of value:
- S01 single tree: f31 sky low (380,336) is tree@(-0.2,-18) nd=1. S01 trees gate ALREADY misses (= free
  for that gate), so remove/shift it IF the S01 forest margin allows (forest budget 3 used: S03 0.67,
  S10 0.54, S15 0.64 - check out/check.json forest for S01 first). Worth ~1 miss.
- Accept and document (do not burn time): S10 sky-high (spin looks up at deep blue), S01 f0/9 vs f21/31
  (clouds), S06 f135 vs f169 - within-shot variation a constant gradient cannot fit.

## Gate semantics (carry forward)

- backdrop: calm() = median Lab of 48x48 window at keys.json calm points (359 places), miss = Lab > 10,
  need <= 71 misses. Probe replicates exactly (+-1 render variance).
- trees: per shot median of scan.dark (share of pixels above horizon, outside all measured boxes,
  L*<42); miss = median < half of original's; 2 misses allowed (S01, S03 use them). check filters
  per-shot ORIGINAL median o >= 5 (excludes S10 o=3.9 and S15) while scripts/t15n2-dark.py filters
  o >= 5 PER FRAME - trust check's exclusion for S10/S15 (their trees gate is free), but their forest
  budget is already used. Replica: scripts/t15n2-dark.py.
- things: per thing over all its key frames EXCEPT S16/S17, middle 80% of each box, Lab k-means-ish
  5 clusters, tol 13; <= 12 wrong. Replica: scripts/t15n2-things.py - NOTE it does NOT exclude
  S16/S17; always pass --frames per shot.
- cloth: jacket/trousers/boots rendered medians over 18 key frames, each <= 13 Lab. Replica:
  scripts/t15n2-cloth.py.
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10 AND worst frame <= 17.
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3.
- black: <= 4 of 117 frames; was 1-2 (S02 49).
- forest 3/14 misses (S03 0.67, S10 0.54, S15 0.64), budget 3, floor 0.5 - do NOT add a fourth.
- pines: T28's, leave alone (probe reports 5 bad vs cap 4 - not this task's). skyline: failing at
  baseline (8/14), not this task's gate. seen: rider hidden 4/259 - passes.
- NEW gates from 77df8bc (T26/T27/T28, failing at baseline, never passed): ground, joined, hem, calm,
  spruce - not this task's.

## Calibration / gotchas (carry forward + NEW)

- NEW (s164): the decorCache RAYCAST is blind to INSTANCED trees - it reports the non-instanced mesh
  (hill/bank) behind a tree. Never trust a "mesh" attribution for a pixel a tree could cover; look at
  the still. This misattribution sent session 163 after the S12 hills for nothing.
- NEW (s164): trees-gate dark% is the binding constraint on S09/S12 wall density - shrinking or
  removing covering trees to open calm windows breaks the gate before it opens the window. Wall trees
  are effectively frozen at their baseline sx.
- NEW (s164): mid/far snow reading cool-violet (#b0abbf-class) where the original is warm white is
  SHADE placement, not albedo - do not "warm the snow" with albedo; it is already #ded5d7.
- NEW (s164): sky-low calm points are 60-85% TOP colour, so per-shot hor tuning is diluted; a gradient
  REACH change (sky.js) is the only way to make hor show at sky-low. Shared - re-verify all shots.
- (s163) tree SHADOWS, not decor, stand on several "snow far" calm points below the horizon: the
  raycast sees decor only, not shadows - when a push-back does not move the pixels, the caster is a tree
  you did not move (push it back too) or the shade fir (mod.shade, NOT in decorCache either).
- (s163) per-shot constant (top,hor) sky cannot fit within-shot sky variation (S10 f291 vs f357,
  S01 f0/9 vs f21/31, S06 f135 vs f169): the original has clouds / looks up during spins. Accept those.
- (s163) out/t15n2-raycast4.json = raycast of the 98-point miss list; S04/S12 entries stale/misleading.
  scripts/t15n2-raycast-run.js holds the PTS inline - regenerate from out/t15n2-misses.json after a probe.
- (s162) offline gate replicas: t15n2-dark.py (trees), t15n2-things.py (things, --frames per shot),
  t15n2-probe.py (backdrop/colour/pines, ~4 s), t15n2-cloth.py, t15n2-skyfit.py (--fit-hor is UNSTABLE
  on shots with few low-d.y points: extrapolated hors like #0000ff/#ffffff - sanity-check every hex),
  t15n2-pipe.py (exact render transfer fn, 0.5 Lab).
- (s161) window.__dbg = { decorCache, scene, camera, THREE } in main.js for raycasts.
- (s161) shadefill contract - shadefill.fillMat writes m.emissive and records userData.fillEm;
  applyLight restores fillEm outside S02, never zero intensity. jacketMat.userData.fillT = 0.02;
  albedo #242955 is red-starved - do not brighten globally.
- (s160) sky gradient smoothstep(0.0,0.12,d.y) saturates at d.y=0.12: sky-high calm points are pure top,
  sky-low (d.y~0.05-0.10) are 60-85% top. out/t15n2-dy.json has d.y per sky calm point.
- (s159) three r187 has NO per-object light masking; layer lights are dead.
- Sky dome = unlit ShaderMaterial (src/sky.js), per-shot mod.sky {top,hor,cloud,cloudAmt,sunDir,sunCol,
  sunAmt}; only S02 has sunAmt>0. Default hor #c9c2c1.
- Tree looks in lookMaterials(): snowy (fir #5b6764 + fillT 0.055 + noCut, snow pillows #c8c2cf
  nofill), dark (#24291e/#4b4e52), glow (fir #a89e94 + warm emissive, snow #d8d2dc + emissive),
  lit (map). mapped material with raised fillT and no noCut goes indigo in shade.
- hood albedo #2e3362, carve #331e2a, jacket #242955 (renders #433980 with fill), boot #182545
  fillT 0.045 fillCol #3a3f5e, stocking knit #40001c fillT 0.015 fillCol #8a3a56, cuff #cdb5ac
  fillT 0.012 - do not brighten.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change;
  NEVER --only before typing. LEAN solve only on bc44908 baseline.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234
  ground misses baseline-own. Spin follow gain 0.35 keeps q2 8-44 (cap 70). Boot toes along board
  LOCAL Z, board LENGTH = LOCAL X.
- scripts/: solve-shade.mjs (FINAL), t15n2-* (above), t15n2-raycast-run.js, feet-probe.js,
  things-pool.py, spruce-gate.js, cam-proj2.py, forest-loop.py, t25-*, solve-head/type-head/
  solve-lean, portrait-score.py, forest-map.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground
  timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check. Page gets HTTP 403 on
  /reference; out/ is fetchable. shots/ and out/ are gitignored.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- Crouch channel does NOT reach body transform (unifyRider overwrites). Ground trick (T10b) scales
  rider.root about the CAMERA by k=(H-a)/(H-h); effects block refreshes matrices post-trick;
  window.__contact debug handle. Grazing cameras: vertical world motion ~240 px/m at 8 m; touch
  near band 3..3+max(8,0.05w) px below box bottom; contact spot 0.35 h camera-ward.
- Out files: check-t15n2-s163-start.log (session-163 start, 16/61), t15n2-misses.json (93 pts, current),
  t15n2-raycast4.json (98-pt, stale/misleading), t15n2-dy.json, t15n2-skysrc.json, t15n2-skyfit.json
  (stale top-only fits), shade-pts.json / shade-fit.json.
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`