# Handoff

## Current state (session 169 end)

**T15r2 is [x] DONE** (check out/check-t15r2-s169b.log): `map` PASS on all six subchecks
(above 29-30 cap 42, shade 618 8.9% cap 17, groove 560 2.1 cap 12, glow 618 4.7 floor 3,
gold 618 16.1 floor 10.5, fine 660 0.79 want 0.7-1.5), `sharp` PASS x0.68, `furrow` PASS
(1 miss of 8 = cap, the spent f530 x350 y900), errors none. Fail set 12 of 61 = identical to
the session start (ground, joined, hem, calm, behind, extra, skyline, pines, alike, track,
spruce, colour - all pre-existing, other tasks own them); the s167 13th fail (map) is gone.
Colour mean 10.8 -> 10.6, worst f126 18.3 (pre-existing, S05 rider). By-shot colour:
**S16 10.4 -> 10.1, S17 10.3 -> 9.2** (the Done-when wanted both lower). compare S17
sheets 1-3 looked at: layout, lean, names, trail, blur and the thick crimson greeting read
like the original's six times over.

What session 169 typed (all committed):
1. s16.js + s17.js `light`: sunPos [-6, 7.5, -7] - the FAR side (the original's shadows fall
   right and towards the camera; s168's near-side z+7 left every camera-facing crown lit, so
   the side tree walls read white-on-white at L80 against the original's L43-56), sunInt 3.95,
   sunColor "#ffe9e0" (the world #ffe2c0 read +5..+14 b yellow on the map cells), shade rig
   darkened: hemiInt 0.5, fillInt 0.28, skyInt 0.42, ambInt 0.12 (the original's crown shade
   sides are L50-60, the world rig left every shaded face L70-90).
2. s16.js: the same rig as tracks ramped 541->548 (hemiInt/fillInt/skyInt/ambInt joined
   sunPos/sunInt) so the furrow window (f522-540) keeps the world rig and the 554->555 join
   carries no pop; `snowTint: "#d8cccc"` in both files (the original's own map snow; the world
   #ded5d7 read +5 b yellow where the original's map snow reads b -1..+3).
3. s16.js + s17.js decor: the 20 side-row trees scaled x1.28 and 7 gap trees added (4 left,
   3 right - the map.json 40 tree boxes unproject 1:1 onto the placements, scripts/t15r2-rowfit.py;
   the wall read sparse because the gaps between crowns showed bright snow, not fir).
4. src/models/tree.js lit look: fir #a2aca6 -> #66716b, snow pillow #ced5dc -> #d4d2d6 (the
   fir crevices between the pillows were the dark cracks the gate's edge cells count).
5. src/main.js: applyLight's skyInt/hemiInt/fillInt/ambInt now accept track functions (helper
   `tr`); `ground.material.color.set(mod.snowTint || SNOW_COLOR).multiplyScalar(mod.snow ?? 1)`.
6. src/greeting.js: a round strokeText pass (lineWidth 7) before the ink crop - the original's
   line 1 carries ~1.35x the ink of a plain fill in the same box (measured 29k vs 17k px);
   CRIMSON #90003f -> #980d46 (the ink read ~20 green-points too deep).

Residuals left (not gated, logged): f526 colour 17.5 (bright horizon world + the thin groove
stripe in column x280-360, pre-existing since before s168); the map still a touch sharper than
the original's at 660 (the fine gate's 0.7 floor stops the blur; mine 0.79); object and left-wall
shadow wedges longer and harder than the original's short soft ones (elevation 9 shortens them
but drops shade and breaks glow 660's floor of 3 at 2.7 - tried and reverted); mid-column snow
still a hair lavender (the deferred snow-tone block, high risk: shade gate 2/14 cap 3).

## What the next session does

T15r2 is done; take the first `[ ]` task in .ai/tasks.md whose dependencies are `[x]` (or a
`[~]`). The remaining failing lines (12) are owned by: rider pose/geometry (ground, joined,
hem, calm), backdrop/occlusion (behind, extra), skyline, pines, alike (thing models cell-by-cell),
track, spruce, and colour mean/worst (the snow-tone block + S05 rider). Before touching anything
that renders: run `node tools/film.mjs check` once for a baseline (about 5 min, foreground,
timeout 600), and compare fail sets line by line.

## THE #1 GOTCHA (forest gate vs dark sky) - read before touching any mod.sky top

`tools/film.mjs` `firs()` counts a pixel as fir when `(L<46 & |a|<16) or (L<60 & a<-5 & b>-4)`
(Lab of the 360x640 downscale). **A very dark sky top renders L<46 with |a|<16 and is read as
FIR**, inflating the forest mask at up-look frames. RULE: **every mod.sky top must RENDER to
L>=46** - verify with `python3 -c` using scripts/t15n2-pipe.py `pipeline(hex2lin(hex))` +
`lab()` BEFORE typing a top. S15 settled at `#386084` (L46.3).

## Gate semantics (carry forward)

- backdrop: calm() median Lab of 48x48 window at keys.json calm points (359), miss = Lab > 10,
  need <= 71.8 (s169: 70 PASS). Probe replicates (+-2 render variance).
- trees: per shot median of scan.dark; miss = median < half original's; 2 misses allowed (S01,
  S03 use them). forest: fir-mask Dice per shot, miss = k<0.7, budget 3, FLOOR 0.5 - S03 0.67,
  S10 0.54, S15 0.64 are the 3 misses; keep S15>=0.5. trees/forest/pines skip S16/S17; skyline
  includes all (S16/S17 are not in its 14 measured shots - no sky in frame).
- things: per thing over key frames EXCEPT S16/S17, middle 80% of box, 5 clusters, tol 13;
  <= 12 wrong. Replica scripts/t15n2-things.py - pass --frames per shot.
- cloth: jacket/trousers/boots rendered medians over 18 frames, each <= 13. Replica t15n2-cloth.py.
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10 AND worst frame <= 17.
  s169: mean 10.6, worst f126 18.3. Per-shot colour is in out/check.json frames[].colour and the
  By-shot block. Replica scripts/t15r2-colour.py (per-cell mine-orig Lab, zone and column means,
  edge-band L histogram) - reads shots/still/NNNN.jpg, renders with `still --samples 4`.
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3. black: <= 4 of 117.
  earth/shade gates skip S16/S17 AND only frames < 510.
- map gate = 6 subchecks: above (per ORNAMENT only - the 8 keys of MAP.ornaments, NOT the
  banners), shade 618 <= 17%, groove 560 <= 12, glow 618 >= 3, gold 618 >= 10.5, fine 660 ratio
  0.7-1.5. Probe: scripts/t15r-map.py (reads full-res stills; `above` is an in-browser eval).
  s169: 8.9 / 2.1 / 4.7 / 16.1 / 0.79 - glow 660 (4.3) and fine 618 (0.54) are NOT gated.
- sharp: edge(8 subframes)/edge(1 subframe) >= 0.55, <= 4 misses; S16 frames ALL measured,
  S02/S17 excluded; S16 names = banner2027, house, wreath, bell. s169 PASS weakest x0.68.
- furrow: across() L-range at 8 FURROW points f522-540 (ALL S16), miss = mine < 0.5x original,
  cap 1. The one miss is spent: f530 x350 y900. Do not chase it.
- Failing at s169 (12): ground, joined, hem, calm, behind, extra, skyline, pines, alike, track,
  spruce, colour. Everything else PASSES incl. errors, player 60, place/size/slope/side/steady.

## Calibration / gotchas (carry forward + NEW from s169)

- NEW (s169): the map's light is a package - far-side sun [-6,7.5,-7] + rose sunColor + dark
  shade rig + rose snowTint + x1.28 side rows + dark lit fir. Changing ONE of them re-opens the
  edge columns (per-col e was 18-25 before the package, 12-17 after; middle columns 4-8).
  Elevation 9 (shorter shadows) REVERTED: shade fell to 7.6 and glow 660 dropped to 2.7 (floor 3).
- NEW (s169): decor `nosh: true` = castShadow OFF only (main.js line ~316), it does NOT remove
  the snow pillows. The s168 shade 29.4->8.0 was nosh + the high sun together.
- NEW (s169): applyLight (src/main.js) accepts track functions for sunPos, sunInt, skyInt,
  hemiInt, fillInt, ambInt (helper `tr(v, d)`); mod.snowTint tints the ground per shot;
  mod.bloom is a [uB1,uB2] pair reset every frame.
- NEW (s169): scripts/t15r2-rowfit.py unprojects map.json's 40 tree boxes onto the snow with the
  S17 camera (validated: banner2027 -> (337,1061), gift -> (368,233)) and diffs against the
  decor list; use it before re-placing any map row.
- (s168) the furrow windows (f522-540) read tree-shadow contrast across the snow: S16 keeps the
  default low sun ([-6,2.2,3.5], 6.7) until 541 and ramps to the map sun by 548; do not
  "simplify" this to one sun (a high sun everywhere took furrow misses 1->5).
- (s168) the additive glow ribbon over bright snow CLIPS to a flat white rope at x1.7; the gold
  [0.8,0.52,0.15]*1.8 fall 0.8 keeps glow 4.7; do not steepen the fall to fight the rope.
- (s168) BOKEH_FRAG must stay a weighted (gaussian) kernel - the plain 5x5 box average ends as
  hard square patches at 660.
- (s168) the map gate's `above` does NOT measure the banners (banner2027 evals 44 and is legal).
- (s168) the bell's snow hill is gone from s16/s17; a future mound under the bell on the map
  must stay below the snow surface or the white disc returns.
- (s167) the map fail text lists EVERY failing subcheck separated by semicolons - a subcheck
  absent from the text passes.
- (s166) the groove extension direction must be straight +z (constant world x), NOT the
  unprojected end tangent.
- (s166) S16/S17 lens 0.005; the blur at 633-645 is the separate mod.blur track (s17.js), not
  the lens. Blur tops out at 0.42 because the fine gate's 0.7 floor stops a stronger defocus.
- (s165) sky reach is per-shot `mod.sky.reach` (src/sky.js uReach); DEFAULTS.reach 0.12; six
  shots fitted via scripts/t15n2-reachfit.py. out/t15n2-dy.json has d.y per sky calm point.
- (s165) S09/S12/S07/S13/S14 backdrop residuals are tree/snow OCCLUSION, not sky colour. Do not
  fix with sky.
- (s164) decorCache RAYCAST is blind to INSTANCED trees; wall trees frozen at baseline sx
  (trees dark% gate).
- (s164) mid/far snow reading cool-violet where the original is warm white is SHADE placement,
  not albedo (SNOW_COLOR #ded5d7). The global snow-tone block (~30 backdrop misses + most of
  colour mean) is deferred, high risk (shade gate 2/14 cap 3). The per-shot snowTint lever now
  exists for map-like shots without touching it.
- (s163) tree SHADOWS and mod.shade fir stand on some "snow far" calm points and are NOT in
  decorCache.
- (s162) offline gate replicas: t15n2-dark.py, t15n2-things.py, t15n2-probe.py, t15n2-cloth.py,
  t15n2-skyfit.py (--fit-hor UNSTABLE), t15n2-pipe.py, t15n2-reachfit.py, t15r-map.py,
  t15r2-colour.py, t15r2-rowfit.py.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } in main.js for raycasts/evals.
- (s161) shadefill contract - shadefill.fillMat writes m.emissive and records userData.fillEm;
  applyLight restores fillEm outside S02, never zero intensity. jacketMat.userData.fillT = 0.02;
  albedo #242955.
- (s160) sky gradient smoothstep(0.0, uReach, d.y). Default hor #c9c2c1.
- (s159) three r187 has NO per-object light masking; layer lights are dead.
- Sky dome = unlit ShaderMaterial (src/sky.js), per-shot mod.sky {top,hor,reach,cloud,cloudAmt,
  sunDir,sunCol,sunAmt}; only S02 has sunAmt>0.
- Tree looks in lookMaterials(): snowy (fir #5b6764 + fillT 0.055 + noCut, snow pillows #c8c2cf
  nofill), dark (#24291e/#4b4e52), glow (fir #a89e94 + warm emissive, snow #d8d2dc + emissive),
  lit (map: fir #66716b, pillow #d4d2d6, garland dots MeshBasic 2.0/1.4/0.8 transparent).
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry
  change; NEVER --only before typing. LEAN solve only on bc44908 baseline.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234
  ground misses baseline-own. Spin follow gain 0.35 keeps q2 8-44 (cap 70). Boot toes along board
  LOCAL Z, board LENGTH = LOCAL X. Crouch channel does NOT reach body transform (unifyRider
  overwrites). Ground trick (T10b) scales rider.root about the CAMERA by k=(H-a)/(H-h);
  window.__contact debug handle. Grazing cameras: vertical world motion ~240 px/m at 8 m; touch
  near band 3..3+max(8,0.05w) px below box bottom; contact spot 0.35 h camera-ward.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- scripts/: solve-shade.mjs (FINAL), t15n2-* (above), t15r-map.py, t15r2-colour.py,
  t15r2-rowfit.py, t15n2-raycast-run.js, feet-probe.js, things-pool.py, spruce-gate.js,
  cam-proj2.py, forest-loop.py, t25-*, solve-head/type-head/solve-lean, portrait-score.py,
  forest-map.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at
  once (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read
  git log at start; start Chrome only through tools/film.mjs; never kill by name. FULL check
  ~4-5 min foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check. Page gets HTTP 403 on
  /reference; out/ is fetchable. shots/ and out/ are gitignored. reference/frames are named
  NNN.jpg (3 digits, no padding beyond that: 560.jpg).
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`