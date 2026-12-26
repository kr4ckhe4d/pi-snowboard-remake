# Handoff

## Current state (session 209 end)

**T18a (tree rows) is [~] PARTIAL - the model read and the big row residuals are fixed and gate-verified;
what is left is re-looking S04's strip after its sx widening and the judgment calls listed in the tasks note.**

Done this session (all in the tree system, one task = T18a):

1. **src/models/tree.js** - the body lumps were tall eggs hung at the bough tip (sy = s0/0.66 at lerp 0.9):
   at row distance they read as white THORNS on a dark cone. They are now wide low ROUND CAPS sitting on the
   bough (lerp 0.78, y + 0.32*sc, shape 1.25*sc x 0.88*sc), a rarer smaller inner cap lower on the same bough
   (i 4..9, p 0.4, lerp 0.5), middle frac 0.75 -> 0.85, and the tip-cone belly 0.16 -> 0.10 (slimmer spire).
   The gate fight: run2 (caps too small) spruce Q3 0.19 FAIL; run3 (caps 1.35x1.0 + second 0.6) whited the film
   rows -> trees 5-miss + forest 4-miss + spruce notch 17% FAIL; **run4+ (caps 1.2x0.88, second 0.4, top-layer
   caps tucked at lerp 0.55) all tree gates pass**. Spruce now 1.00 0.47 0.28 0.30, swing 0.22 (cap 0.23),
   outline 0.045 off. Fir albedos UNTOUCHED (the `trees` gate wants dark fir green).
2. **s09.js** - 3 of the 7 interleaved row-B trees removed (the 2 rows 2-3 m apart read as a picket wall), and
   BOTH rows' sx raised ~+40% (0.7-0.9 -> 1.0-1.25): the original's trees are lush (W/H ~0.55-0.6) and the stage
   spruce gate measures sx 1 only, so row width is free. Strip looked at: reads as snow-laden spruces with round
   caps on green tiers now. Residual: still denser/darker than the original, no sky gaps at the left, no hills
   visible at the right (hills = T18b).
3. **s12.js** - far row (z -150..-180) had FIVE DUPLICATE instances at the same places and stood s 6.5-7.2:
   deduped and shrunk ~30% (s 4.6-5.1). The 250 px dark band over the open slope at f401-445 was the mid rows
   (raycast proved it: (8,-40) 4 hits, (0,-34) 4, (4,-58) 3, (8,-64) 3): pushed back+shrunk to far slivers
   ((8,-58) s3.0, (0,-50) s2.5, (4,-76) s3.0, (8,-82) s3.0, (2,-78) s3.1, (4.5,-88) s3.2) - pushback instead of
   windows so nothing pops mid-shot (`stay`). Dark left band (-14,-42)/(-9,-52)/(-13,-62) windowed f[426,454];
   right band (3.5,-70)/(6.5,-80) f[446,454]. Strip looked at: the dive's top centre is open snow like the
   original now; the 393-408 climb band is still a bit deep (original's climb has a band too - accepted).
4. **s04.js** - all row trees' sx raised (0.5-0.6 -> 0.8-0.95 where explicit; 1.15-1.25 where default):
   **strip NOT re-looked since** - that is the first thing the next session does.

Verified: full check out/check-t18a-s209-run6.log - **fail set identical to baseline (skyline + colour only,
63 PASS)**; trees 2/13 misses = the two accepted (S03 9.6 vs 11.2, S08 3.6 vs 3.9), forest 2/14, pines 3/15,
stay 1/2, spruce/pines/trees PASS, skyline same 7 shots same values (S09 7.8, S04 10.7 - unchanged by the work).

## The rubric (scored s208 from the 33 sheets; re-score at the next full review, all must reach >= 4)

- Capybara 3 (muzzle weight, S05 pose, f33 thigh-boot gap -> T19), Things 3 (T18d), Snow and landscape 3
  (tree rows IMPROVED this session - re-look before re-scoring; hills T18b), Light and colour 3 (T18c),
  Motion 4, Effects 4, Map 4 (T18e), Sound 4.

## The ten most visible differences (s208 list; 1 fixed s208, 2-3 partly fixed here)

1. Rider face close-ups - FIXED s208 (e3cd195). Residual: muzzle weight, f33 thigh-boot gap (T19).
2. Tree rows = white-spike walls - **LARGELY FIXED HERE** (model caps + S09/S12/S04 density/width); S04 strip
   re-look pending, S09 gaps/hills and S12 climb depth are residuals.
3. Missing round white hills on the horizon (S03 f50-77 right, S09 f240-268 right, S13 f455-463 right,
   S14 f464-470 left) -> T18b.
4. Bauble green-dominant bands -> T18d. 5. Gift paper too brown -> T18d. 6. Bell pale cream -> T18d.
7. Shade snow lavender-pink / sky top cyan / S02 sun no disc -> T18c. 8. Beanie name washed -> T18d.
9. S12 mid-field tree-shadow blobs too big/dark (partly moved by the pushbacks - re-look; S15 f488-493 dark
   tree mass right -> T18a/T18b) and S15 head-behind-banner = T21.
10. Map trail thick white pipe; sparse left tree column -> T18e.

## Next session

1. FIRST: `strip S04` and look - confirm the widened S04 crowns read lush like the original and fixed nothing
   else; if the S04 trees now over-wide or the forest/skyline numbers moved, dial sx back per tree.
2. Then finish T18a's residuals if they are cheap (S09 left gaps, S12 climb depth) or tick it and move to
   **T18b** (round white hills S03/S09/S13/S14 - the S09 right side wants them NOW to break the wall read),
   then T18c, T18d, T18e in order. T19-T21 after. Each has its Done when in .ai/tasks.md.
3. One change at a time; a full check after each (the gates below are tight - see margins).

## Gate margins after session 209 (thin - measure before adding/removing anything)

- trees: at its 2-miss cap (S03, S08 accepted misses). Any further whiting of trees OR removal of dark fir
  flips it to FAIL. Per-shot medians: re-measure with
  `python3` over out/check.json: frames[].scan.o.dark / .m.dark medians per shot, need m >= o/2; shot ranges
  in src/timeline.js (S01 0-31 ... S17 555-674).
- spruce: swing 0.22 vs cap 0.23; quarters Q2 0.47 Q3 0.28 (floor 0.28!) Q4 0.30 - Q3 has NO headroom: do not
  shrink the caps again without re-measuring the quarter shares; the floor was reached exactly.
- pines 3/15 (cap 4), forest 2/14 (cap 3), stay 1/2 (cap 2), skyline baseline 7/14 (do not add shots),
  colour baseline mean 10.6-10.7 worst 18.6 (T18c owns the attack).

## Measurement loop (carried forward, still apply)

- `node tools/film.mjs check` - authoritative, ~75-90 s, foreground, timeout 300, write to out/check-*.log.
  `pgrep -fx "node tools/film.mjs check"` first; other sessions may run checks in /tmp COPIES (seen s209: three
  running there - ignore them, never run two in THIS folder). `CLOTH=1` variant for cloth.
- `node tools/film.mjs still fN fN --samples 4` (16/48 for looks); `strip S03` / `strip f300 f345`;
  `compare S03 [--zoom rider]`; `object tree` (model beside trees.jpg); `eval "<js>" --t 14.13` for raycasts:
  `window.__dbg = { decorCache, scene, camera, THREE }`; raycast a pixel grid, read the InstancedMesh instance
  matrix translation to attribute a band to a decor entry (worked well for S12).
- Offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, t29-spray.py, t15t-alike.py,
  t15t-things.py, t15t-grid.py, t15o-*.py, forest-loop.py, t15za-*.py, t15zb-*.py; scripts/pipe.py for colour
  calibration. /tmp/letters.py and t15r-map.py `wide` are NOT exact - trust the gate.
- `python3 scripts/check-music.mjs` - T17 music gate.

## Carry-forward gotchas (still apply)

- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out of the tag's
  projected box. Under brighter surroundings a DARK band reads as "dark lettering".
- alike: per thing MEDIAN Lab over whole-frame cells in the OUTLINE silhouette, at most 2 of 8 may miss (bell
  13.6 / wreath 10.3 accepted). things 10 wrong colours of 12. labels PASS x0.51. behind 1/62 (S12 banner2026
  f399 accepted, do NOT re-solve).
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material.
- toneMapped:false decal materials flood their cells with their own hue at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes; scale->0 removes a
  thing from `extra`; trackLinear must span the shot end. Track band darkness limited by DEFOCUS; trackTex only
  for the abs pool. Decor `d.f` windows are the accepted pattern for trees that only exist in part of a shot
  (precedent: S12 rows windowed at 426/446 - `stay` tolerates them; but prefer pushback/shrink when a tree is
  visible all shot and only too big).
- window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing> world group; place tracks
  are CAMERA-relative.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change (the s208 face fix did
  not move head.userData.face; no re-solve was needed).
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; grazing cameras: vertical world
  motion ~240px/m. S07 TURN budget minimal-turn chain; S08 232/234 ground misses.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once here, verify
  logs with ps before trusting; re-read git log at start; start Chrome only through tools/film.mjs; never kill
  by name.
- reference/ is UNTRACKED (68M); keys.json frames are 720x1280 PORTRAIT; `absent` = [[banner2027, 488,496]];
  reference/frames NNN.jpg (3 digits), stills shots/still/NNNN.jpg (4 digits).
- S01 decor is LOAD-BEARING for the spray gate: the dark-look left wall tree (-2.7,-12.5) and the two s0.5 dark
  spruces at (1.34,-11.4)/(-1.0,-11.44) cover the gate's right/middle clusters; keep their tops below the banner
  (y~490). Do not revert.
- Greeting/stroke metric is mask AREA / edges: thinner or no halo is better for line 1; line 2 has no lower
  bound. Trail lit ribbon: wide = L half-max width; glow = mean b* of rings 2-12 minus ring 32; use a narrow
  bright + wide DIM saturated-yellow pair (current state, do not undo without re-checking map).
- Music facts: ffmpeg volumedetect mean IS per-channel RMS; onset picker needs VALUE-FIRST NMS; the peak/RMS
  gain stage divides by 2*N; the player's 25 ms in / 0.45 s out fades keep the loop clean.
- Air moments of the ride: frames 167-184, 346-361, 503-516 (music whoosh/thud sit there).
- Tree model: fir albedos and the needle/snow tone recipe (T28 s176) are gate-load-bearing (trees/pines);
  the spruce gate's firTip floors (line[0] 0.15, line[1] 0.32) pin how slender the spire may get; the notch
  cap 0.16 punishes caps that bulge past the tip cone (tuck top-layer caps at lerp 0.55, hw 0.8).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; T15n2 `skyline` UNREACHABLE (7 of 14
  shots, S03 14.4%); T15n2 `colour` (mean 10.6-10.9 vs 10, worst f126 18.2-18.7) BLOCKED - both stay allowed
  fails in any check. T18c is the only sanctioned attack on the colour mean (via shade/sky temperature,
  replicas first).
- S03 skyline unreachable; S12 mid-row push-back committed; decor tree rows load-bearing; f452-454 S12 tail
  gap intentional.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for labels/things;
  raised S08/S10 sun not retryable without a label-safe fix.
- Wreath/bauble/snowman look residuals written in decisions s203 (T15t closed; do not reopen the bauble band
  POSITIONS - s201 measured them at the gate; T18d only re-opens the green SHARE and the other props).
- 168/169 spray misses accepted (2 <= sprayMiss 3); 24/28/30 fixed by S01 decor (do not revert).
- T15t residuals and label-gate gotchas: decisions s200-s203; T29 close in decisions s206; T17 music decisions
  in decisions s207; T18 review + face fix in decisions s208; T18a tree work in decisions s209.