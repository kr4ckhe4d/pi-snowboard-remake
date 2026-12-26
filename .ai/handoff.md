# Handoff

## Current state (session 167 end)

**T15r1 is [x] DONE** (committed after the check). Full check `out/check-t15r1-s167.log`: 13 of 61 fail:
ground, joined, hem, calm, behind, extra, map, skyline, pines, alike, track, spruce, colour.
Verified this session: `sharp` PASS (weakest x0.68 - the 18 S16 edge fails gone with lens 0.005),
`furrow` PASS (1 miss of 8 = cap 1, at f530 x350 y900, ACCEPTED, see decisions), map gate's
groove(560)/glow(618)/gold(618) subchecks PASS (the map fail text lists every failing subcheck - old logs
prove the format - and now lists only above/shade/fine), S16 colour 10.7->10.4, S17 10.6->10.3, worst
frame moved off f526 (18.9) to f126 (18.3), fail set 13 = strict subset of the session-166 start 15
(only sharp+furrow removed), errors none. Stills f560/f618/f660 (shots/still/) looked at: trail = faint
thin line pre-light, warm lit line + fading gold names at 618, greeting over a heavily blurred map at 660
with blocky square sparks (T15r2's).

The `map` gate still FAILS on exactly three subchecks, all T15r2's: `above` (gift 55, bauble 61, bell 66,
beanie 72, house 75 deg, cap 42), `shade` at 618 (29% vs cap 17), `fine` at 660 (x0.50, want 0.7-1.5).
`colour` still fails: mean 10.8 (cap 10), worst f126 18.3 (cap 17); T15n2 stays open until it passes.

## What the next session does

Pick **T15r2** (the map diorama read; `[ ]`, dependencies met). Its four levers, from the split notes:
1. `above` lean for gift/bauble/bell/beanie/house via mod.lean in main.js (tilt = max(0, pitch - lean),
   pitch 68.8 deg at rest; first guesses solved from the dir vectors: gift ~42, bauble ~36.5, bell ~31,
   beanie ~24.5, house ~22.5; re-measure with an eval of the ABOVE snippet's math (90 - acos(up dot dir))
   at f618 and adjust; the lean shifts position so box centres hold - watch the size/place gates after).
2. `shade` at 618 <= 17%: the tree shadows cross the whole map; the original's shade is soft violet-grey
   reaching in from the LEFT tree row only + one short soft shadow per thing (touch gate skips f>500,
   forest/trees/pines gates skip S16/S17, so map tree shadows are free to kill or soften - e.g.
   per-shot castShadow off on the decor instances, or fewer/lighter shade).
3. `fine` at 660: weaken the s17.js blur track (currently [[633,0],[645,1]], max 1 -> ~0.55-0.65) and
   make the blurred sparks ROUND (STAR_FRAG/bokeh), not squares; re-probe with scripts/t15r-map.py.
4. colour S16/S17 lower + compare S17 (worst frame is now f126, an S05 rider frame - the colour mean is
   also held by the deferred snow-tone block, high risk, shade gate 2/14 cap 3).
Then T15n2's colour line (mean 10.8 vs 10). Iteration loop: edit src -> `node tools/film.mjs still
<f618 f660> --samples 4` -> `python3 scripts/t15r-map.py` (~4 s) -> look at shots/still/NNNN.jpg.
Full check only at the end (foreground, timeout 600).

## THE #1 GOTCHA (forest gate vs dark sky) - read before touching any mod.sky top

`tools/film.mjs` `firs()` counts a pixel as fir when `(L<46 & |a|<16) or (L<60 & a<-5 & b>-4)` (Lab of the
360x640 downscale). **A very dark sky top renders L<46 with |a|<16 and is read as FIR**, inflating the
forest mask at up-look frames. RULE: **every mod.sky top must RENDER to L>=46** - verify with `python3 -c`
using scripts/t15n2-pipe.py `pipeline(hex2lin(hex))` + `lab()` BEFORE typing a top. S15 settled at `#386084`
(L46.3).

## Gate semantics (carry forward)

- backdrop: calm() median Lab of 48x48 window at keys.json calm points (359), miss = Lab > 10, need <= 71.8
  (s167: 70 PASS). Probe replicates (+-2 render variance).
- trees: per shot median of scan.dark; miss = median < half original's; 2 misses allowed (S01, S03 use them).
  forest: fir-mask Dice per shot, miss = k<0.7, budget 3, FLOOR 0.5 - S03 0.67, S10 0.54, S15 0.64 are the
  3 misses; keep S15>=0.5. trees/forest/pines skip S16/S17; skyline includes all.
- things: per thing over key frames EXCEPT S16/S17, middle 80% of box, 5 clusters, tol 13; <= 12 wrong.
  Replica scripts/t15n2-things.py - pass --frames per shot.
- cloth: jacket/trousers/boots rendered medians over 18 frames, each <= 13. Replica t15n2-cloth.py.
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10 AND worst frame <= 17.
  s167: mean 10.8, worst f126 18.3 (S05 rider; f526 map frame no longer worst).
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3. black: <= 4 of 117.
- map gate = 6 subchecks: above (per ornament <= 42 deg), shade 618 <= 17%, groove 560 <= 12 (PASS 5.8),
  glow 618 >= 3 (PASS 4.5), gold 618 >= 10.5 (PASS 16.1), fine 660 ratio 0.7-1.5 (x0.50).
  Probe: scripts/t15r-map.py (shade/groove/glow/gold/fine at 560/618/660 + furrow across at the 8 points).
- sharp: edge(8 subframes)/edge(1 subframe) >= 0.55, <= 4 misses; S16 frames ALL measured (others even i),
  S02/S17 excluded; S16 names = banner2027, house, wreath, bell. s167 PASS weakest x0.68.
- furrow: across() L-range at 8 FURROW points f522-540, miss = mine < 0.5x original, cap 1.
  s167: 1 miss (f530 x350 y900) = cap, ACCEPTED (decisions s167).
- Failing at s167 (13): ground, joined, hem, calm, behind, extra, map, skyline, pines, alike, track,
  spruce, colour. Everything else PASSES incl. errors, player 60, place/size/ground/boots/steady/slope/side.

## Calibration / gotchas (carry forward + NEW)

- NEW (s167): the map fail text lists EVERY failing subcheck separated by semicolons - a subcheck absent
  from the text passes. Use this to read gate state from one log line.
- NEW (s167): the furrow miss at f530 x350 y900 is spent budget (cap 1). Do not chase it further; the
  groove bend there sits ~100 px right of the original's and moving it risks groove(560)/other furrows.
- (s166) probe t15r-map.py approximates the browser's 180x28->36x1 downsample with a 5-column mean;
  verify furrow/sharp with the full check, not the probe alone (s167 did: both PASS).
- (s166) the groove extension direction must be straight +z (constant world x), NOT the unprojected end
  tangent (diagonal at grazing angles). The groove stub below the 2027 banner at the RESTING camera is
  invisible to shade/groove (banner box exclusions) and reads as plain snow (far mix 0.85) - like the original.
- (s166) S16/S17 lens 0.005 (original is sharp front-to-back on the map); the blur at 633-645 is a
  separate mod.blur track (s17.js), not the lens.
- (s165) sky reach is per-shot `mod.sky.reach` (src/sky.js uReach); DEFAULTS.reach 0.12; six shots fitted
  (top,hor,reach) via scripts/t15n2-reachfit.py (`list`/`per-shot`/`sweep`). out/t15n2-dy.json has d.y per
  sky calm point; reachfit `list` shows cloud-driven points (unfixable by a constant gradient).
- (s165) S09/S12/S07/S13/S14 backdrop residuals are tree/snow OCCLUSION, not sky colour. Do not fix with sky.
- (s164) decorCache RAYCAST is blind to INSTANCED trees; wall trees frozen at baseline sx (trees dark% gate).
- (s164) mid/far snow reading cool-violet where the original is warm white is SHADE placement, not albedo
  (SNOW_COLOR #ded5d7). The snow-tone block (~30 backdrop misses + most of colour mean) is deferred, high
  risk (shade gate 2/14 cap 3).
- (s163) tree SHADOWS and mod.shade fir stand on some "snow far" calm points and are NOT in decorCache.
- (s162) offline gate replicas: t15n2-dark.py, t15n2-things.py, t15n2-probe.py, t15n2-cloth.py,
  t15n2-skyfit.py (--fit-hor UNSTABLE), t15n2-pipe.py, t15n2-reachfit.py, t15r-map.py.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } in main.js for raycasts.
- (s161) shadefill contract - shadefill.fillMat writes m.emissive and records userData.fillEm; applyLight
  restores fillEm outside S02, never zero intensity. jacketMat.userData.fillT = 0.02; albedo #242955.
- (s160) sky gradient smoothstep(0.0, uReach, d.y). Default hor #c9c2c1.
- (s159) three r187 has NO per-object light masking; layer lights are dead.
- Sky dome = unlit ShaderMaterial (src/sky.js), per-shot mod.sky {top,hor,reach,cloud,cloudAmt,sunDir,
  sunCol,sunAmt}; only S02 has sunAmt>0.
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