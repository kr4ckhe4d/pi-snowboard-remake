# Handoff

## Current state (session 166 end)

**T15r1 is [~] PARTIAL** (split of T15r, which was too big for one session). On disk and committed (0aeb72f):
src/trail.js groove re-section + lit line + names, src/shots/s16.js + s17.js lens 0.06 -> 0.005.
New offline probe `scripts/t15r-map.py` replicates the check's `mapLook` (shade/groove/glow/gold/fine at
560/618/660) and the `furrow` gate (`across` at the 8 FURROW points) from `shots/still/NNNN.jpg`
(--samples 4) vs reference/frames; verified against the s165 check numbers (shade 29, groove 22, glow 1.3,
gold 9, fine x0.48, furrow 7 misses). Probe after this session's changes:

- f560: groove 5.8 (cap 12) PASS, shade 29.7 (cap 17) FAIL=T15r2, fine x0.68 (T15r2)
- f618: glow 4.5 (floor 3) PASS, gold 16.1 (floor 10.5) PASS, groove -7.7 (ungated at 618), shade 29.4 FAIL=T15r2
- furrow: 1 miss of 8 (cap 1) -> should PASS; the miss is f530 x350 y900 (mine 6.2 vs 32.1): my groove's
  bend sits ~100 px right of the original's there. f530 x350 y1200, f534 y1200 fixed by the +z extension.
- NOT run: the full check. `sharp` (S16 lens 0.005, was 18/83 fails at x0.39-0.51) and `furrow` through the
  browser downsample and the no-regression rule are UNVERIFIED. That is the first thing to do.

What changed in src (keep): trail.js HALF_PROF now asymmetric 0.3 m wide (floor 0.012, left wall a>0.035
rises to 0.045 at a=0.1, bright right shoulder, berms 0.012-0.04); profColor asymmetric
([0.8,0.83,0.95] left wall / [0.93,0.94,1.0] floor / [1.04,1.03,1.0] right / [1,1,1.02] berms); berm noise
+-0.022/0.016 (was 0.05); onBeforeCompile far mix `mix(diffuse, vec3(0.871,0.835,0.843), smoothstep(13,20,vD)*0.85)`
(the OLD mix ran the other way: it washed CLOSE views into a grey curtain and left far ruts 22 L dark);
extendPath(path, 3.4 m) appends pts straight along +z from the last trail pixel (the measured end
tangent is DIAGONAL at grazing angles - it sent the extension curving right and missed f530/f534);
lit core litRibbon(path, 0.045, 0.05, [1,0.8,0.52]*1.6, 0.7) + glow litRibbon(path, 0.19, 0.06, [1,0.55,0.16]*1.7, 0.8);
label colour (2.1,1.6,0.72). s16/s17 lens 0.005.

## What the next session does

1. **Full check first** (foreground, timeout 600): confirm `sharp` (expect the 18 S16 fails gone) and
   `furrow` (probe says 1 miss = cap) PASS and that nothing that passed at session-166 start fails
   (start fail set, from out/check-t15n2-s165-run2.log: ground, joined, hem, calm, behind, extra, map,
   skyline, pines, alike, sharp, furrow, track, spruce, colour - 15 of 61). If sharp or furrow still fails,
   fix within T15r1 (furrow: nudge the groove's world x or the bend; sharp: lens is already 0.005, check
   which frames/cases remain).
2. Then **T15r2** (the map diorama read): (a) `above` lean for gift/bauble/bell/beanie/house via mod.lean
   (main.js: tilt = max(0, pitch - lean), pitch 68.8 at rest; first guesses solved from the dir vectors:
   gift ~42, bauble ~36.5, bell ~31, beanie ~24.5, house ~22.5; re-measure with an eval of the ABOVE
   snippet's math (90 - acos(up dot dir)) at f618 and adjust; the lean shifts position so box centres hold -
   watch the size/place gates after); (b) shade at 618 <= 17%: the tree shadows cross the whole map; the
   original's shade is soft violet-grey reaching in from the LEFT tree row only + one short soft shadow per
   thing (touch gate skips f>500, forest/trees/pines gates skip S16/S17, so map tree shadows are free to
   kill or soften - e.g. per-shot castShadow off on the decor instances, or fewer/lighter shade);
   (c) blur at 660: fine ratio 0.53 -> want 0.7-1.5 (weaken s17.js blur track max from 1 to ~0.55-0.65 and
   re-probe; make blurred sparks round, not squares - STAR_FRAG/bokeh); (d) colour S16/S17 lower, compare S17.
3. T15n2 stays open until `colour` passes (mean 10.8 vs 10, worst f526 18.9 vs 17 - f526 is S16 = this work).

Iteration loop: edit src -> `node tools/film.mjs still <frames> --samples 4` -> `python3 scripts/t15r-map.py`
(~4 s) -> look at shots/still/NNNN.jpg. Full check only at the end.

## THE #1 GOTCHA (forest gate vs dark sky) - read before touching any mod.sky top

`tools/film.mjs` `firs()` counts a pixel as fir when `(L<46 & |a|<16) or (L<60 & a<-5 & b>-4)` (Lab of the
360x640 downscale). **A very dark sky top renders L<46 with |a|<16 and is read as FIR**, inflating the forest
mask at up-look frames. RULE: **every mod.sky top must RENDER to L>=46** - verify with `python3 -c` using
scripts/t15n2-pipe.py `pipeline(hex2lin(hex))` + `lab()` BEFORE typing a top. S15 settled at `#386084` (L46.3).

## Gate semantics (carry forward)

- backdrop: calm() median Lab of 48x48 window at keys.json calm points (359), miss = Lab > 10, need <= 71.8
  (s165: 70 PASS). Probe replicates (+-2 render variance).
- trees: per shot median of scan.dark; miss = median < half original's; 2 misses allowed (S01, S03 use them).
  forest: fir-mask Dice per shot, miss = k<0.7, budget 3, FLOOR 0.5 - S03 0.67, S10 0.54, S15 0.64 are the
  3 misses; keep S15>=0.5. trees/forest/pines/skyline(all skip or partially skip) - pines and forest skip
  S16/S17; trees skips S16/S17; skyline includes all.
- things: per thing over key frames EXCEPT S16/S17, middle 80% of box, 5 clusters, tol 13; <= 12 wrong.
  Replica scripts/t15n2-things.py - pass --frames per shot.
- cloth: jacket/trousers/boots rendered medians over 18 frames, each <= 13. Replica t15n2-cloth.py.
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10 AND worst frame <= 17.
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3. black: <= 4 of 117.
- map gate = 6 subchecks: above (per ornament <= 42 deg), shade 618 <= 17%, groove 560 <= 12, glow 618 >= 3,
  gold 618 >= 10.5, fine 660 ratio 0.7-1.5. Probe: scripts/t15r-map.py.
- sharp: edge(8 subframes)/edge(1 subframe) >= 0.55, <= 4 misses; S16 frames ALL measured (others even i),
  S02/S17 excluded; S16 names = banner2027, house, wreath, bell.
- furrow: across() L-range at 8 FURROW points f522-540, miss = mine < 0.5x original, cap 1.
- NEW gates from 77df8bc failing at baseline (never passed): ground, joined, hem, calm, behind, extra, map,
  spruce - plus track, alike, skyline, pines, sharp, furrow, colour failing at s165 start (the 15).

## Calibration / gotchas (carry forward + NEW)

- NEW (s166): probe t15r-map.py approximates the browser's 180x28->36x1 downsample with a 5-column mean;
  verify furrow/sharp with the full check, not the probe alone.
- NEW (s166): the groove extension direction must be straight +z (constant world x), NOT the unprojected
  end tangent (diagonal at grazing angles). The groove stub below the 2027 banner at the RESTING camera is
  invisible to shade/groove (banner box exclusions) and reads as plain snow (far mix 0.85) - like the original.
- NEW (s166): S16/S17 lens 0.005 (original is sharp front-to-back on the map); the blur at 633-645 is a
  separate mod.blur track (s17.js), not the lens.
- (s165) sky reach is per-shot `mod.sky.reach` (src/sky.js uReach); DEFAULTS.reach 0.12; six shots fitted
  (top,hor,reach) via scripts/t15n2-reachfit.py (`list`/`per-shot`/`sweep`). out/t15n2-dy.json has d.y per
  sky calm point; reachfit `list` shows cloud-driven points (unfixable by a constant gradient).
- (s165) S09/S12/S07/S13/S14 backdrop residuals are tree/snow OCCLUSION, not sky colour. Do not fix with sky.
- (s164) decorCache RAYCAST is blind to INSTANCED trees; wall trees frozen at baseline sx (trees dark% gate).
- (s164) mid/far snow reading cool-violet where the original is warm white is SHADE placement, not albedo
  (SNOW_COLOR #ded5d7). The snow-tone block (~30 backdrop misses + most of colour mean) is deferred, high risk
  (shade gate 2/14 cap 3).
- (s163) tree SHADOWS and mod.shade fir stand on some "snow far" calm points and are NOT in decorCache.
- (s162) offline gate replicas: t15n2-dark.py, t15n2-things.py, t15n2-probe.py, t15n2-cloth.py, t15n2-skyfit.py
  (--fit-hor UNSTABLE), t15n2-pipe.py, t15n2-reachfit.py, t15r-map.py (NEW).
- (s161) window.__dbg = { decorCache, scene, camera, THREE } in main.js for raycasts.
- (s161) shadefill contract - shadefill.fillMat writes m.emissive and records userData.fillEm; applyLight
  restores fillEm outside S02, never zero intensity. jacketMat.userData.fillT = 0.02; albedo #242955.
- (s160) sky gradient smoothstep(0.0, uReach, d.y). Default hor #c9c2c1.
- (s159) three r187 has NO per-object light masking; layer lights are dead.
- Sky dome = unlit ShaderMaterial (src/sky.js), per-shot mod.sky {top,hor,reach,cloud,cloudAmt,sunDir,sunCol,
  sunAmt}; only S02 has sunAmt>0.
- Tree looks in lookMaterials(): snowy (fir #5b6764 + fillT 0.055 + noCut, snow pillows #c8c2cf nofill),
  dark (#24291e/#4b4e52), glow (fir #a89e94 + warm emissive, snow #d8d2dc + emissive), lit (map).
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change; NEVER
  --only before typing. LEAN solve only on bc44908 baseline.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234 ground
  misses baseline-own. Spin follow gain 0.35 keeps q2 8-44 (cap 70). Boot toes along board LOCAL Z, board
  LENGTH = LOCAL X. Crouch channel does NOT reach body transform (unifyRider overwrites). Ground trick (T10b)
  scales rider.root about the CAMERA by k=(H-a)/(H-h); window.__contact debug handle. Grazing cameras:
  vertical world motion ~240 px/m at 8 m; touch near band 3..3+max(8,0.05w) px below box bottom; contact
  spot 0.35 h camera-ward.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- scripts/: solve-shade.mjs (FINAL), t15n2-* (above), t15r-map.py, t15n2-raycast-run.js, feet-probe.js,
  things-pool.py, spruce-gate.js, cam-proj2.py, forest-loop.py, t25-*, solve-head/type-head/solve-lean,
  portrait-score.py, forest-map.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at start;
  start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check. Page gets HTTP 403 on /reference;
  out/ is fetchable. shots/ and out/ are gitignored. reference/frames are named NNN.jpg (3 digits, no padding
  beyond that: 560.jpg).
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`