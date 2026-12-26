# Handoff

## Current state (session 162 end)

**T15n2 is [~] PARTIAL.** The mid-session full check (`out/check-t15n2-s162.log`, 18 of 61 fail)
proved the s161 decor edits had regressed two gates; both are now fixed on disk, NOT check-verified:

1. **trees FIXED** (was 2->4 misses, budget 2). Baseline misses were exactly {S01 13.9, S03 9.7}.
   - S14: the three pushed-back trees got their sizes back (s 2.0/1.9/2.0 at z -35/-33/-35) ->
     dark 8.9 vs 8.5 need.
   - S09: wall restored to BASELINE height/size (y -0.6/-0.7, s 3.2-4.3, 16 trees) -> dark 16.0
     vs 11.6 need. Tried and REJECTED: removing the six calm-point trees (dark 6.3) and sinking
     four of them to y -2.6 (dark 4.3) - both fail trees even though they clear backdrop spots.
   - Offline replica `scripts/t15n2-dark.py` reproduces the gate (S01 8.9/14.6, S03 9.0/11.1,
     S09 16.0, S14 8.9; misses = S01+S03 = budget). Iterate with it (~20 s) instead of a check.
2. **things regression diagnosed + mostly fixed** (was 11->14, limit 12). Root cause: the S04
   rider stood IN the snowman's box at f96 (original f96 has NO rider box - he is hidden there),
   and the s161 cloth fix brightened the jacket #362850->#433980, so the jacket now forms its own
   >=12% cluster (#5d596e 36%) in the box instead of merging with the original's dark-tree cluster.
   Fix: rider pos at 96 = [0.66, 0, -8.9] (behind the snowman at [0.55, 0, -7.48]); x 0.55 left a
   third of the body visible, 0.78 put him right of it, 0.66/-8.9 hides most - a head sliver right
   and board tips remain, ACCEPTED. Snowman replica (frames 96,102,108,114) 5->3 wrong.
   If a check still says things 13: levers = slightly darker jacket (cloth 7.8 vs limit 13 has
   5.2 of headroom) or another nudge of the 96 pos.
3. **backdrop 98 of 359** (probe; was 93 at session start before the s09 wall went back, 112 at
   baseline; check said 91 mid-session). Need <= 71. Fresh occlusion map: `out/t15n2-raycast3.json`
   (raycast of the 93 misses at session start): 24 tree + 10 mesh(hill) occlusions + 59 colour.
   Per shot: S04 7, S12 7 (mostly hills Mesh@+-30,-9,-300 / -40,-6.6,-260), S06 4, S07 3, S14 3,
   S01 2, S05 2, S09 2, S10 2, S02 1, S03 1. The 59 colour misses are sky/snow tones per shot.
4. **colour mean 10.84** (limit 10), worst f526 18.9 (limit 17, S16 = T15r's frames - note and
   move on if it stays).
5. Baseline fail set to beat (s161, minus cloth now passing, minus trees/things now fixed):
   ground, joined, hem, calm, behind, extra, map, skyline, pines, alike, sharp, furrow, track,
   spruce (T26-T28 + other tasks' gates, all failing at baseline) + backdrop + colour.

## What the next session does (the plan, in order)

Iterate with: edit src -> `node tools/film.mjs still <keys> --samples 4` -> `python3
scripts/t15n2-probe.py` (~4 s, re-dumps out/t15n2-misses.json) -> `python3 scripts/t15n2-dark.py`
-> look at compare sheets. Full `check` only at the end (foreground, timeout 600). Do NOT re-run
solve-shade.mjs. Re-render ALL 117 key frames before the final probe/check (one-liner in
Calibration) - the stills are currently consistent except nothing pending (s162 rendered every
key it touched).

1. **Backdrop 98 -> <= 71.** Two halves:
   a. Tree occlusions (24): thin walls where the original shows open sky. CAREFUL: every removal
      costs `trees` dark% (budget: S01+S03 already miss) and `forest` (3/14 misses, budget 3 -
      S03 0.67, S10 0.54, S15 0.64; do NOT add a fourth). S09's seven calm spots at 240-272
      ((392,356)f240, (308,316)f249, (584,464)+(680,264)f258, (284,264)f264, (440,476)+(32,252)f272;
      covering trees at baseline positions (0.4,-17)x2, (-1.2,-14), (5.6,-26), (7.6,-29.5),
      (2.0,-20), (-2.6,-11)): try SHIFTING them sideways (x +-0.6-1.2) out of the calm pixels at
      full height, or per-frame `f:` windows; 4.4 dark points of headroom over the 11.6 need.
      In dense rows push-back exposes the NEXT tree - thin/shift, do not push.
   b. Colour misses (59): per-shot sky top/hor re-fit with scripts/t15n2-skyfit.py (validated
      pipeline t15n2-pipe.py, 0.5 Lab; sky-low calm pts are 84% top colour, d.y saturates at 0.12;
      keep `hor` pale for skyline). Snow misses via per-shot mod.snow/light. CAREFUL: shade gate
      2/14 miss (cap 3); skyline needs sky detected at L>38 - do not darken sky below that.
2. **Full check**: confirm trees (2 misses), things (<=12), forest (<=3), skyline, seen (rider
   hidden at 96 adds 1: was 4/10), there (rider path 90->96->102 changed: was 0/506), cloth 7.8,
   skin, black, backdrop <=71, colour <=10 mean.
3. **Finish**: `compare S02` looked at; tick T15n2; rewrite handoff; commit.

## Gate semantics (carry forward)

- backdrop: calm() = median Lab of 48x48 window at keys.json calm points (359 places), miss = Lab
  > 10, need <= 71 misses. Probe replicates exactly (+-1 render variance).
- trees: per shot median of scan.dark (share of pixels above horizon, outside all measured boxes,
  L*<42); miss = median < half of original's; 2 misses allowed (S01, S03 use them).
  Replica: scripts/t15n2-dark.py.
- things: per thing over all its key frames EXCEPT S16/S17, middle 80% of each box (keys box on
  reference, check box on remake), Lab(L/2,a,b) k-means-ish 5 clusters, tol 13; lack = remake
  share < 0.5*orig share; extra = orig share < 0.4*remake share; <= 12 wrong. Replica:
  scripts/t15n2-things.py - NOTE it does NOT exclude S16/S17; always pass --frames per shot.
- cloth: jacket/trousers/boots rendered medians over 18 key frames, each <= 13 Lab; jacket now
  #433980 vs #2c2f6e = 7.8. Replica: scripts/t15n2-cloth.py.
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10, worst frame <= 17.
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3.
- black: <= 4 of 117 frames; was 2 (S02 49, S08 222).
- forest 2->3/14 misses now (S03 0.67, S10 0.54, S15 0.64), budget 3, floor 0.5.
- pines: T28's, leave alone. skyline: failing at baseline (8/14), not this task's gate.
- seen: rider hidden counts as a miss, 4/10 at baseline (S04 110, S06 152/154, S07 188); the s162
  f96 parking adds one - keep an eye on it.
- NEW gates from 77df8bc (T26/T27/T28, failing at baseline, never passed): ground, joined, hem,
  calm, spruce - not this task's.

## Calibration / gotchas (carry forward + NEW)

- NEW (s162): offline gate replicas make iteration cheap: t15n2-dark.py (trees, ~20 s),
  t15n2-things.py (things, ~60 s, --frames per shot), t15n2-probe.py (backdrop/colour/pines, ~4 s).
  All read shots/still + reference/frames + out/check.json (boxes/horizon) - re-render the stills
  of what you touched first.
- NEW (s162): out/t15n2-raycast3.json = occlusion raycast of the 93 session-start misses (24 tree
  + 10 mesh + 59 colour). Regenerate with scripts/t15n2-raycast-run.js (built from misses.json by
  the same inline python the s161 session used) after a new probe.
- NEW (s162): the shadefill/applyLight contract - shadefill.fillMat writes m.emissive and records
  userData.fillEm; ANY per-shot emissive override must restore fillEm outside its shot, never zero
  intensity. jacketMat.userData.fillT = 0.02; albedo #242955 is red-starved - do not brighten it
  globally. The brighter jacket is what made the s04 rider-in-snowman-box visible to `things`.
- NEW (s161): window.__dbg = { decorCache, scene, camera, THREE } in main.js for raycasts.
- NEW (s160): the render pipeline transfer function is EXACT (0.5 Lab) - scripts/t15n2-pipe.py.
  The sky gradient saturates at d.y=0.12, so sky-low calm points (d.y~0.09) are 84% top; `hor`
  only strongly affects d.y<0.06. Keep hor pale for skyline.
- NEW (s159): three r187 has NO per-object light masking; layer lights are dead.
- Sky dome = unlit ShaderMaterial (src/sky.js), gradient smoothstep(0.0,0.12,d.y); per-shot mod.sky
  {top,hor,cloud,cloudAmt,sunDir,sunCol,sunAmt}. Only S02 has sunAmt>0.
- Tree looks in lookMaterials(): snowy (fir #5b6764 + fillT 0.055 + noCut, snow pillows #c8c2cf
  nofill), dark (#24291e/#4b4e52), glow (fir #a89e94 + warm emissive, snow #d8d2dc + emissive),
  lit (map). shadefill: fillT raises the albedo cut; mapped material with raised fillT and no noCut
  goes indigo in shade; fill colour = map mean unless userData.fillCol.
- hood albedo #2e3362, carve #331e2a, jacket #242955, boot #182545 fillT 0.045 fillCol #3a3f5e,
  stocking knit #40001c fillT 0.015 fillCol #8a3a56, cuff #cdb5ac fillT 0.012 - do not brighten.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change;
  NEVER --only before typing. unifyRider is shared rig code. LEAN solve only on bc44908 baseline.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234
  ground misses baseline-own. Lit-label recipe unchanged. Spin follow gain 0.35 keeps q2 8-44
  (cap 70). Boot toes along board LOCAL Z, board LENGTH = LOCAL X. T15w3 portrait cells 32/39,
  339, 204: scripts/portrait-score.py.
- scripts/: solve-shade.mjs (FINAL), t15n2-probe.py, t15n2-dark.py, t15n2-things.py, t15n2-pipe.py +
  t15n2-skyfit.py, t15n2-cloth.py + t15n2-cloth-all.js, t15n2-raycast-run.js, feet-probe.js,
  things-pool.py, spruce-gate.js, cam-proj2.py, forest-loop.py, t25-*, solve-head/type-head/
  solve-lean, portrait-score.py.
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
- Out files: check-t15n2-s162.log (mid-session, 18/61), check-t15n2-s161-base.log (17/61),
  t15n2-probe-s162.txt, t15n2-misses.json (93 pts, session start), t15n2-raycast3.json,
  t15n2-raycast.json + raycast2.json (stale, s161), t15n2-cloth-pos.json, t15n2-dy.json,
  t15n2-skyfit.json, shade-pts.json / shade-fit.json (solver caches).
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`