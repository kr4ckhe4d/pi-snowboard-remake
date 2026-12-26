# Handoff

## Current state (session 163 end)

**T15n2 is [~] PARTIAL.** Start-of-session full check (`out/check-t15n2-s163-start.log`): 16 of 61
fail = exactly the baseline fail set (ground, joined, hem, calm, behind, extra, map, backdrop,
skyline, pines, alike, sharp, furrow, track, spruce, colour). trees PASS (2/13: S01 8.9 vs 14.6,
S03 9.0 vs 11.1), things PASS (11/12), cloth PASS (7.8), forest PASS (3/14: S03 0.67, S10 0.54,
S15 0.64), black PASS (1/117), shade PASS (2/14).

**Backdrop (calm) now 93 of 359 (probe), need <= 71.** Was 98 at session start; this session's S04
work took 98 -> 93. Per-shot miss counts at 93: S10 16, S06 10, S15 10, S09 9, S03 8, S12 8,
S01 6, S02 5, S14 5, S05 3, S07 3, S11 3, S08 2, S13 1, S04 4.
**Colour mean 10.83 (limit 10), worst f526 18.9 (limit 17, S16 = T15r's frames).** Note: the colour
line needs BOTH mean <= 10 and worst <= 17, so it cannot fully pass until T15r fixes the S16 map
frames; log and move on if f526 stays.

S04 (done this session, commit 2c59f4b + the uncommitted-then-committed follow-up): its wall was
too CLOSE (tree bases and their shadow bands stood on foreground calm snow). All its trees pushed
back to z -16..-30, left hill removed, right hill now (8,-33) s5, giant (-3.2,-24) s4.6 windowed
f[78,104], left pair (-5.4,-17)/(-3.8,-16)/(-1.6,-19), centre (0.1,-26). The 4 left misses
(f78/84/108/119 sky low) are points where the ORIGINAL has clouds/pale sky - a constant per-shot
(top,hor) gradient cannot fit them; accepted. S04 dark% now 21.7 vs 15.1 need (margin 6.6 - was
37.7; do NOT remove or shrink more S04 trees or the trees gate goes to a 3rd miss).

## What the next session does (the plan, in order)

Iterate with: edit src -> `node tools/film.mjs still <keys> --samples 4` -> `python3
scripts/t15n2-probe.py` (~4 s, re-dumps out/t15n2-misses.json) -> `python3 scripts/t15n2-dark.py
<shots>` (trees gate, ~20 s/shot) -> look at compare sheets. Full `check` only at the end
(foreground, timeout 600). Do NOT re-run solve-shade.mjs. Stills on disk are current for S04
(f78-119 re-rendered this session); every other shot's stills are the s162 renders - re-render the
still of any frame you touch BEFORE probing.

1. **S12's three far hills (6 mesh misses, the cleanest block).** decor: `{hill p[-40,-260] s40
   f[400,454]}, {p[30,-300] s55 f[400,454]}, {p[-10,-340] s70 f[400,454]}`. They render DARK
   (#393b3b at f426 (548,152), f435/444 too; #bfbbcc/#a9a8c7 at f405/414/450) because at z -260..-340
   the camera-facing hemisphere is unlit by the behind-left sun; the original shows bright
   #dad2d0-#e0d7d2 there (open sky/snow). Options: remove the three (skyline gate is failing at
   baseline anyway, not this task's; hills are not trees so forest is unaffected) - but FIRST run
   `t15n2-dark.py S12`: my dark% 30.0 vs 15.2 is partly INFLATED by these dark hills (L<42 counts
   as dark), so removing them drops my dark% - measure the new margin before/after; or keep them
   and give hills a brighter material. f399 sky low is a tree (-8,-44) and f454 snow near is colour.
2. **S09 wall (7 tree misses).** The original row is DISCRETE spruces with sky/hill gaps between
   crowns (see reference/shots/S09.jpg f240-272); my 18-tree wall has touching crowns (~300 px wide
   at sx 0.7-0.9), so SIDEWAYS shifts cannot clear a 48 px calm window. Covering trees and their
   calm pixels: (-2.6,-11) f272 (32,252); (-1.2,-14) f249 (308,316); (0.4,-17) f240 (392,356) and
   f264 (284,264); (2.0,-20) f272 (440,476); (3.8,-23) f258 (584,464); (7.6,-29.5) f258 (680,264).
   Lever: shrink sx of those six (0.72-0.9 -> ~0.5-0.55, discrete-spruce look like the original)
   plus small x nudges, then probe AND `t15n2-dark.py S09` (margin 4.4: 16.0 vs 11.6 need; the
   removal/sink variants measured 6.3/4.3 and failed - shrinking keeps height). If dark drops under
   11.6, give sx back to the tree covering no calm pixel.
3. **S10 sky-low hor (4-5 misses).** Original f273/291/300/309 sky low are pale warm #eae4de-#f3ece1
   vs my #8da7bd-#9eaebf: brighten+warm S10 hor (default #c9c2c1 -> ~#efe8dc) and probe. The five
   S10 sky-HIGH misses (f291 #bdc8ce vs f345-357 #698daf->#3a709c, both d.y>0.12 = pure top) are
   within-shot variation (the spin looks up at deep blue) - a constant top cannot fit both; ACCEPT.
   S10's two tree misses (f282 (-7.4,-43), f321 (-6.3,-31)): the trees gate EXCLUDES S10 (original
   median dark 3.9 < 5) so removal is gate-free for trees, but S10 forest is already at 0.54
   (budget used, floor 0.5) - check the forest map in out/check.json before removing.
4. **S03 sky fit.** Original sky low #efe6e2-#f2eae4 (mine #c6c9d4-#cccdd4, too dark) and sky high
   #95aec4-#9aafc4 (mine #c3c7d3, too light) = a steeper gradient. `scripts/t15n2-skyfit.py
   --fit-hor` suggests top #9fa7b9 hor #ffe8df (off 7->6 on its dy set). Apply and probe; keep hor
   pale enough for the skyline gate (sky detected at L>38). Same tool/loop for S06 sky high (mine
   #bccdd7 vs #8fb2c5/#8cadc0/#6d96b2 at f156/162/169 - but f135-150 sky high PASS with the same
   top, so check the original colours at the passing points first; may be clouds) and S11/S13/S14
   singles.
5. **Snow tones (the "snow far/near" colour misses: S02 3, S06 4, S10 5, S09 3, S15 2, S07 2,
   S03 1, S12 1).** Pattern: my snow reads darker and cooler (dl L-, b-) than the original's warm
   white at those mid/far snow points - per-shot mod.snow / sun intensity. Improving them also
   helps the colour mean (10.83 vs 10). Verify each shot's colour line after the change.
6. **S01 single tree**: f31 sky low (380,336) is tree@(-0.2,-18) nd=1 - remove or shift it (S01
   trees gate already misses = free; check S01 forest margin first). S01 f0/9 sky high (original
   pale #cecdd2 = clouds) vs f21/31 (original blue #6e9fb9) = mixed, likely accept.
7. **Full check** (foreground, timeout 600): confirm trees 2/13 (S04 margin 6.6), forest <= 3,
   things <= 12, cloth, skin, black, shade 2/14, backdrop <= 71, colour mean <= 10. Then `compare
   S02` looked at (done-when), tick T15n2 only if backdrop AND colour pass, rewrite handoff, commit.

## Gate semantics (carry forward)

- backdrop: calm() = median Lab of 48x48 window at keys.json calm points (359 places), miss = Lab
  > 10, need <= 71 misses. Probe replicates exactly (+-1 render variance).
- trees: per shot median of scan.dark (share of pixels above horizon, outside all measured boxes,
  L*<42); miss = median < half of original's; 2 misses allowed (S01, S03 use them). check filters
  per-shot ORIGINAL median o >= 5 (excludes S10 o=3.9 and S15) while scripts/t15n2-dark.py filters
  o >= 5 PER FRAME - trust check's exclusion for S10/S15 (their trees gate is free), but their
  forest budget is already used. Replica: scripts/t15n2-dark.py.
- things: per thing over all its key frames EXCEPT S16/S17, middle 80% of each box, Lab k-means-ish
  5 clusters, tol 13; <= 12 wrong. Replica: scripts/t15n2-things.py - NOTE it does NOT exclude
  S16/S17; always pass --frames per shot.
- cloth: jacket/trousers/boots rendered medians over 18 key frames, each <= 13 Lab. Replica:
  scripts/t15n2-cloth.py.
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10 AND worst frame <= 17.
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3.
- black: <= 4 of 117 frames; was 1-2 (S02 49).
- forest 3/14 misses (S03 0.67, S10 0.54, S15 0.64), budget 3, floor 0.5 - do NOT add a fourth.
- pines: T28's, leave alone. skyline: failing at baseline (8/14), not this task's gate.
- seen: rider hidden 4/259 (S04 110, S06 152/154, S07 188) - passes.
- NEW gates from 77df8bc (T26/T27/T28, failing at baseline, never passed): ground, joined, hem,
  calm, spruce - not this task's.

## Calibration / gotchas (carry forward + NEW)

- NEW (s163): tree SHADOWS, not decor, stand on several "snow far" calm points below the horizon:
  the raycast (window.__dbg.decorCache) sees decor only, not shadows - when a push-back does not
  move the pixels, the caster is a tree you did not move (push it back too) or the shade fir
  (mod.shade, NOT in decorCache either). S04's f90/f119 bands were shadows of the unmoved left pair.
- NEW (s163): S04 wall is now FAR (z -16..-30); its dark% margin is 6.6 - no more removals there.
- NEW (s163): per-shot constant (top,hor) sky cannot fit within-shot sky variation (S10 f291 vs
  f357, S01 f0/9 vs f21/31, S06 f135 vs f169): the original has clouds / looks up during spins.
  Accept those misses; spend effort on geometry and on hor/top fits for the monotonic shots.
- NEW (s163): out/t15n2-raycast4.json = raycast of the 98-point miss list (29 tree + 10 mesh +
  59 colour); S04 entries stale after this session's decor edits. scripts/t15n2-raycast-run.js
  holds the 98-point PTS inline - regenerate from out/t15n2-misses.json after a new probe (the
  python one-liner is in session 163's history: split the script at "const PTS = " and ";\n  const out").
- NEW (s162): offline gate replicas: t15n2-dark.py (trees), t15n2-things.py (things, --frames per
  shot), t15n2-probe.py (backdrop/colour/pines, ~4 s), t15n2-cloth.py, t15n2-skyfit.py (--fit-hor
  is UNSTABLE on shots with few low-d.y points: extrapolated hors like #0000ff/#ffffff - sanity-
  check every hex it prints), t15n2-pipe.py (exact render transfer fn, 0.5 Lab).
- NEW (s161): window.__dbg = { decorCache, scene, camera, THREE } in main.js for raycasts.
- NEW (s161): shadefill contract - shadefill.fillMat writes m.emissive and records userData.fillEm;
  applyLight restores fillEm outside S02, never zero intensity. jacketMat.userData.fillT = 0.02;
  albedo #242955 is red-starved - do not brighten globally.
- NEW (s160): sky gradient smoothstep(0.0,0.12,d.y) saturates at d.y=0.12: sky-high calm points are
  pure top, sky-low (d.y~0.05-0.10) are 60-85% top. out/t15n2-dy.json has d.y per sky calm point.
- (s159) three r187 has NO per-object light masking; layer lights are dead.
- Sky dome = unlit ShaderMaterial (src/sky.js), per-shot mod.sky {top,hor,cloud,cloudAmt,sunDir,
  sunCol,sunAmt}; only S02 has sunAmt>0. Default hor #c9c2c1.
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
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check. Page gets HTTP 403 on
  /reference; out/ is fetchable. shots/ and out/ are gitignored.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- Crouch channel does NOT reach body transform (unifyRider overwrites). Ground trick (T10b) scales
  rider.root about the CAMERA by k=(H-a)/(H-h); effects block refreshes matrices post-trick;
  window.__contact debug handle. Grazing cameras: vertical world motion ~240 px/m at 8 m; touch
  near band 3..3+max(8,0.05w) px below box bottom; contact spot 0.35 h camera-ward.
- Out files: check-t15n2-s163-start.log (session start, 16/61), check-t15n2-s162.log (18/61),
  t15n2-misses.json (93 pts, current), t15n2-raycast4.json (98-pt raycast), t15n2-dy.json,
  t15n2-skysrc.json, t15n2-skyfit.json (stale top-only fits), shade-pts.json / shade-fit.json.
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`