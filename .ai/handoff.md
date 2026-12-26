# Handoff

## Current state (session 165 end)

**T15n2 is [~] PARTIAL but the headline gate moved: `backdrop` NOW PASSES (check 70 of 359, need <= 71.8).**
Session 165 landed the sky-reach lever the s163/s164 handoffs named. src changes kept (tree is NOT 4eaf469 any
more): `src/sky.js` gained a per-shot `reach` uniform (`uReach` = the d.y where the hor->top smoothstep
completes; DEFAULTS.reach 0.12, set per shot via `mod.sky.reach`), and six shot files got fitted
(top, hor, reach) from the new `scripts/t15n2-reachfit.py` (LM + Huber on the original's sky calm colours
through the validated `scripts/t15n2-pipe.py` transfer fn; `list` mode prints every sky point with dy +
current-model distance, `per-shot` fits, `sweep` tests a shared reach):

- S01 `#75899e / #a2919d / 0.179`   S03 `#929eb4 / #e6d2cf / 0.277`   S04 `#93a7b4 / #e8e0dc / 0.20`
- S08 `#5f738d / #8f92a1 / 0.12`    S11 `#5c718a / #d2d7db / 0.195`   S15 `#386084 / #859aa9 / 0.40`

Full check `out/check-t15n2-s165-run2.log`: **15 of 61 fail** = ground, joined, hem, calm, behind, extra, map,
skyline, pines, alike, sharp, furrow, track, spruce, colour. That is the session-start fail set MINUS
`backdrop` (start was 16 incl. backdrop). forest/trees/shade/things/skin/cloth/black/snow/portrait/etc. all
still PASS; **no line that passed at start fails now.** colour still FAILS (mean 10.8 > 10, worst f526 18.9 > 17
= T15r's S16 map frame), so T15n2's done-when (which needs `colour`) stays open.

Backdrop remainder (70): S10 16 (clouds, within-shot), S09 9 (wall occlusion, trees-gate-locked), S06 10
(clouds + snow), S12 8, S02 5, S14 5, S01 4, S15 4 (2 occl + 2 snow), S03/S05/S07 3 each, S04/S13 1-2, S08/S11 0.
Split: sky-tone ~20 (mostly clouds/occlusion, NOT a constant-gradient fix), snow-tone ~30 (shade PLACEMENT,
deferred), rest occlusion. **backdrop <= 71 is now met; do not chase the cloud/occlusion remainder.**

## What the next session does

The sky lever is done. T15n2 cannot close until `colour` passes, and colour's worst frame f526 (18.9) is
T15r's. So the productive next work is EITHER:
1. **T15r** (closing map, fixes f526) - then colour's worst drops; OR
2. the **snow-tone block (~30 backdrop misses + most of the colour mean)**: it is shade PLACEMENT (shade blobs
   cover snow the original leaves sunlit), NOT albedo (SNOW_COLOR already #ded5d7) and NOT a sky change. Moving
   shade blobs risks the PASSING shade gate (2/14, cap 3) and ~5 points run the opposite way (mine brighter).
   This is the biggest remaining tractable block but high-risk; treat as its own task, probe with
   scripts/t15n2-probe.py + t15n2-cloth/things replicas and re-check the shade gate after every move.
Iteration loop: edit src -> `node tools/film.mjs still <keys> --samples 4` -> `python3 scripts/t15n2-probe.py`
(~4 s, re-dumps out/t15n2-misses.json) -> `python3 scripts/t15n2-dark.py` (trees) + reachfit `list` (sky) ->
look at compare sheets. Full `check` only at the end (foreground, timeout 600). Do NOT re-run solve-shade.mjs.

## THE #1 GOTCHA (forest gate vs dark sky) - read before touching any mod.sky top

`tools/film.mjs` `firs()` counts a pixel as fir when `(L<46 & |a|<16) or (L<60 & a<-5 & b>-4)` (Lab of the
360x640 downscale). **A very dark sky top renders L<46 with |a|<16 and is read as FIR**, inflating the forest
mask at up-look frames. S15 top `#00385a` (rendered L19.8) dropped forest S15 0.64 -> 0.46 (< the 0.5 floor) and
BROKE the passing forest gate. RULE: **every mod.sky top must RENDER to L>=46** - verify with
`python3 -c` using scripts/t15n2-pipe.py `pipeline(hex2lin(hex))` + `lab()` BEFORE typing a top. S15 settled at
`#386084` (renders L46.3). This caps how dark any shot's sky may go; a fit that wants darker must be re-solved
under this constraint (reachfit does NOT know about it - clamp by hand).

## Gate semantics (carry forward)

- backdrop: calm() = median Lab of 48x48 window at keys.json calm points (359 places), miss = Lab > 10,
  need <= 71.8 (i.e. <= 71 passes, 72 fails). Probe replicates (+-2 render variance; probe 72 <-> check 70).
- trees: per shot median of scan.dark; miss = median < half original's; 2 misses allowed (S01, S03 use them).
  Replica: scripts/t15n2-dark.py. forest: fir-mask Dice per shot, miss = k<0.7, budget 3, FLOOR 0.5 (a shot
  under 0.5 fails outright regardless of budget) - S03 0.67, S10 0.54, S15 0.64 are the 3 misses; keep S15>=0.5.
- things: per thing over key frames EXCEPT S16/S17, middle 80% of box, 5 clusters, tol 13; <= 12 wrong.
  Replica scripts/t15n2-things.py - pass --frames per shot (it does NOT exclude S16/S17).
- cloth: jacket/trousers/boots rendered medians over 18 frames, each <= 13. Replica scripts/t15n2-cloth.py.
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10 AND worst frame <= 17.
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3. black: <= 4 of 117 (was 1, S02 49).
- pines: T28's, leave alone (probe reports 5 bad vs cap 4 - not this task's). skyline: failing at baseline
  (8-9/14), not this task's gate. NEW gates from 77df8bc failing at baseline (never passed): ground, joined,
  hem, calm, behind, extra, map, spruce - not this task's.

## Calibration / gotchas (carry forward + NEW)

- NEW (s165): sky reach is per-shot `mod.sky.reach` (src/sky.js uReach). WIDER reach (0.18-0.40) = the pale hor
  survives up to d.y ~0.13; the old 0.12 saturated to top too early (that, not "steepen", was the bug). out/
  t15n2-dy.json has d.y per sky calm point; reachfit `list` shows which points are cloud-driven (same dy,
  opposite colour across frames = unfixable by a constant gradient: S10 f273-300 vs f309-360, S06 f135 vs f169,
  S01 f0/9 vs f21/31, S03 f51 vs f60-72, S04 f84 vs f114).
- NEW (s165): the forest/fir dark-sky trap above is the binding constraint on S15 (and any future dark sky).
- NEW (s165): S09/S12/S07/S13/S14 backdrop residuals are tree/snow OCCLUSION (the calm pixel is a tree or snow
  in my render, open sky in the original), not sky colour - the reachfit pipe model says the sky colour is fine
  there. Do not "fix" them with sky; they need tree/snow placement (trees-gate-locked for S09).
- (s164) the decorCache RAYCAST is blind to INSTANCED trees - it reports the non-instanced mesh behind a tree;
  never trust a "mesh" attribution for a pixel a tree could cover. Wall trees are frozen at baseline sx (the
  trees dark% gate binds S09/S12 density).
- (s164) mid/far snow reading cool-violet where the original is warm white is SHADE placement, not albedo.
- (s163) tree SHADOWS and the shade fir (mod.shade) stand on some "snow far" calm points and are NOT in
  decorCache; per-shot constant (top,hor) cannot fit within-shot sky variation (clouds / look-up during spins).
- (s162) offline gate replicas: t15n2-dark.py (trees), t15n2-things.py (things, --frames), t15n2-probe.py
  (backdrop/colour/pines, ~4 s), t15n2-cloth.py, t15n2-skyfit.py (--fit-hor UNSTABLE), t15n2-pipe.py (exact
  render transfer fn, 0.5 Lab), t15n2-reachfit.py (s165: sky top/hor/reach fit + `list`/`per-shot`/`sweep`).
- (s161) window.__dbg = { decorCache, scene, camera, THREE } in main.js for raycasts.
- (s161) shadefill contract - shadefill.fillMat writes m.emissive and records userData.fillEm; applyLight
  restores fillEm outside S02, never zero intensity. jacketMat.userData.fillT = 0.02; albedo #242955.
- (s160) sky gradient now smoothstep(0.0, uReach, d.y) (was fixed 0.12). Default hor #c9c2c1.
- (s159) three r187 has NO per-object light masking; layer lights are dead.
- Sky dome = unlit ShaderMaterial (src/sky.js), per-shot mod.sky {top,hor,reach,cloud,cloudAmt,sunDir,sunCol,
  sunAmt}; only S02 has sunAmt>0.
- Tree looks in lookMaterials(): snowy (fir #5b6764 + fillT 0.055 + noCut, snow pillows #c8c2cf nofill),
  dark (#24291e/#4b4e52), glow (fir #a89e94 + warm emissive, snow #d8d2dc + emissive), lit (map).
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change; NEVER
  --only before typing. LEAN solve only on bc44908 baseline.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234 ground misses
  baseline-own. Spin follow gain 0.35 keeps q2 8-44 (cap 70). Boot toes along board LOCAL Z, board LENGTH =
  LOCAL X. Crouch channel does NOT reach body transform (unifyRider overwrites). Ground trick (T10b) scales
  rider.root about the CAMERA by k=(H-a)/(H-h); window.__contact debug handle. Grazing cameras: vertical world
  motion ~240 px/m at 8 m; touch near band 3..3+max(8,0.05w) px below box bottom; contact spot 0.35 h
  camera-ward.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- scripts/: solve-shade.mjs (FINAL), t15n2-* (above), t15n2-raycast-run.js, feet-probe.js, things-pool.py,
  spruce-gate.js, cam-proj2.py, forest-loop.py, t25-*, solve-head/type-head/solve-lean, portrait-score.py,
  forest-map.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at start;
  start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check. Page gets HTTP 403 on /reference;
  out/ is fetchable. shots/ and out/ are gitignored.
- Out files: check-t15n2-s165-start.log (start, 16/61), -run1.log (S15 dark top, forest broke), -run2.log
  (FINAL, 15/61, backdrop PASS), t15n2-misses.json (72 pts probe), t15n2-dy.json, t15n2-pipe.py, etc.
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`