# Handoff

## Current state (session 168 end)

**T15r2 is [~] PARTIAL** (committed 7538354). All six `map` subchecks pass on the OFFLINE probe
`python3 scripts/t15r-map.py` (stills `still f560 f618 f660 --samples 4` were rendered this session):
above 29-30 (cap 42), shade 618 8.0% (cap 17), groove 618 -10.2 (cap 12), glow 618 4.4 (floor 3),
gold 618 16.1 (floor 10.5), fine 660 ratio 0.74-0.76 (want 0.7-1.5). Furrow 1 miss of 8 = the cap
(the accepted f530 x350 y900). The FULL CHECK has NOT been run since these edits: colour S16/S17
(s167: 10.4 / 10.3, mean 10.8, worst f126 18.3), sharp, and the other 12 failing lines are unverified.

What the session typed (all on disk, committed):
1. s16.js + s17.js: lean entries gift 42, bauble 36.5, bell 31, beanie 24.5, house 22.5 added to the
   existing lean dict (eval of the ABOVE math at f618 reads 29-30 for all five).
2. s16.js + s17.js: `nosh: true` on every `{ t: "tree" }` decor entry (sed on `look: "lit",`).
3. s16.js + s17.js: the bell's `{ t: "hill" }` entry deleted; bell place y 0.3 -> 0.05 in both.
4. s17.js: blur track `[[633,0],[645,0.42]]`; bloom `[0.16,0.12]`; `light: { sunPos: [-6,5.5,7], sunInt: 3.95 }`.
5. s16.js: `bloom: [0.16,0.12]`; `light: { sunPos: track([[526,[-6,2.2,3.5]],[541,[-6,2.2,3.5]],[548,[-6,5.5,7]]]), sunInt: track([[526,6.7],[541,6.7],[548,3.95]]) }`.
6. src/main.js: per-shot bloom (`mod.bloom` -> compMat uB1/uB2, reset every frame like uBlur);
   `applyLight(mod, tf0)` now accepts function/track sunPos and sunInt.
7. src/film.js: BOKEH_FRAG 5x5 box average -> gaussian-weighted 5x5 (square sparks -> round).
8. src/trail.js: glow ribbon `[0.8,0.52,0.15]*1.8, fall 0.8` (was `[1,0.55,0.16]*1.7, fall 0.8`).

compare S17 sheet 1 (frames 560/576/594/618, original|remake) was looked at: layout, lean, names and
trees all read like the original; residuals are the trail rope (improved after the recolour, not
re-sheeted), the side tree rows reading sparser than the original's dense wall (no gate reads them),
and the snow a touch lavender-grey vs the original's warm white (the deferred snow-tone block, high
risk - shade gate 2/14 cap 3).

## What the next session does

1. FULL check first (foreground, timeout 600: `node tools/film.mjs check > out/check-t15r2-s169.log 2>&1; tail`).
   Verify: `map` PASS (all six subchecks), `sharp` and `furrow` still PASS, errors none, and NO line that
   passed at s167 fails (s167 fail set 13: ground, joined, hem, calm, behind, extra, map, skyline, pines,
   alike, track, spruce, colour - map should now be gone). Then read per-shot colour from out/check.json
   (`frames[]` have `colour` per frame; group by shot) and compare with s167's S16 10.4 / S17 10.3 -
   the Done-when needs S16/S17 LOWER than before, not just "not worse". If they went up, the safe levers
   are the map shots only (bloom is already 0.16/0.12; snow tone is the deferred high-risk block).
2. Look at compare S17 sheets 2 and 3 (frames 633-674: the blur + greeting). The Done-when wants six
   same pictures; judge the greeting strokes too (task body: thicker, deep crimson, one colour - current
   greeting.js ramps purple->crimson 639-648; line 1 box [42,552,672,670]).
3. If everything holds, tick T15r2 [x]. The task's body items not gated and not yet done: nothing
   blocking; the "Happy Holidays!" stroke weight is the only cosmetic left (optional polish).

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
  s167: mean 10.8, worst f126 18.3 (S05 rider). Per-shot colour is in out/check.json frames[].colour.
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3. black: <= 4 of 117. earth/shade gates
  skip S16/S17 AND only frames < 510.
- map gate = 6 subchecks: above (per ORNAMENT only - the 8 keys of MAP.ornaments, NOT the banners),
  shade 618 <= 17%, groove 560 <= 12, glow 618 >= 3, gold 618 >= 10.5, fine 660 ratio 0.7-1.5.
  Probe: scripts/t15r-map.py (fine/glow/gold/shade read full-res px like the check; across() is the
  5-column approximation - verify furrow with the full check).
- sharp: edge(8 subframes)/edge(1 subframe) >= 0.55, <= 4 misses; S16 frames ALL measured, S02/S17
  excluded; S16 names = banner2027, house, wreath, bell. s167 PASS weakest x0.68.
- furrow: across() L-range at 8 FURROW points f522-540 (ALL S16), miss = mine < 0.5x original, cap 1.
  The one miss is spent: f530 x350 y900. Do not chase it.
- Failing at s167 (13): ground, joined, hem, calm, behind, extra, map, skyline, pines, alike, track,
  spruce, colour. Everything else PASSES incl. errors, player 60, place/size/ground/boots/steady/slope/side.

## Calibration / gotchas (carry forward + NEW from s168)

- NEW (s168): the furrow windows (f522-540) read tree-shadow contrast across the snow. A high sun
  over ALL of S16 took furrow misses 1 -> 5. S16 keeps the default low sun ([-6,2.2,3.5], 6.7) until
  541 and ramps to [-6,5.5,7]/3.95 by 548; S17 is constant high. Do not "simplify" this to one sun.
- NEW (s168): the additive glow ribbon over bright snow CLIPS to a flat white rope at x1.7; the gold
  [0.8,0.52,0.15]*1.8 fall 0.8 keeps glow 4.4. uFall above ~0.8 drops the ring b (2.9 - would fail
  the floor of 3); do not steepen the fall to fight the rope.
- NEW (s168): BOKEH_FRAG must stay a weighted (gaussian) kernel - the plain 5x5 box average ends as
  hard square patches at 660.
- NEW (s168): mod.light.sunPos/sunInt accept track functions (applyLight(mod, tf0)); mod.bloom is a
  [uB1,uB2] pair reset every frame.
- NEW (s168): the map gate's `above` does NOT measure the banners (banner2027 evals 44 and is legal).
- NEW (s168): the bell's snow hill is gone from s16/s17; if a future task re-adds a mound under the
  bell on the map it must stay below the snow surface or the white disc returns.
- (s167) the map fail text lists EVERY failing subcheck separated by semicolons - a subcheck absent
  from the text passes. The furrow miss at f530 x350 y900 is spent budget (cap 1).
- (s166) the groove extension direction must be straight +z (constant world x), NOT the unprojected
  end tangent. The groove stub below the 2027 banner at the RESTING camera reads as plain snow.
- (s166) S16/S17 lens 0.005; the blur at 633-645 is the separate mod.blur track (s17.js), not the lens.
- (s165) sky reach is per-shot `mod.sky.reach` (src/sky.js uReach); DEFAULTS.reach 0.12; six shots fitted
  via scripts/t15n2-reachfit.py. out/t15n2-dy.json has d.y per sky calm point.
- (s165) S09/S12/S07/S13/S14 backdrop residuals are tree/snow OCCLUSION, not sky colour. Do not fix with sky.
- (s164) decorCache RAYCAST is blind to INSTANCED trees; wall trees frozen at baseline sx (trees dark% gate).
- (s164) mid/far snow reading cool-violet where the original is warm white is SHADE placement, not albedo
  (SNOW_COLOR #ded5d7). The snow-tone block (~30 backdrop misses + most of colour mean) is deferred, high
  risk (shade gate 2/14 cap 3).
- (s163) tree SHADOWS and mod.shade fir stand on some "snow far" calm points and are NOT in decorCache.
- (s162) offline gate replicas: t15n2-dark.py, t15n2-things.py, t15n2-probe.py, t15n2-cloth.py,
  t15n2-skyfit.py (--fit-hor UNSTABLE), t15n2-pipe.py, t15n2-reachfit.py, t15r-map.py.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } in main.js for raycasts/evals.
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
  out/ is fetchable. shots/ and out/ are gitignored. reference/frames are named NNN.jpg (3 digits, no
  padding beyond that: 560.jpg).
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`