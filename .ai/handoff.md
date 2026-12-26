# Handoff

## Current state (session 204 end)

**T29 (shadows, spray, jacket, map) is [~] PARTIAL - the only open task; everything else is [x]
except T15o (skyline, unreachable) and T15n2 (colour, blocked) and T17/T18-T22 (not started,
later parts).** Commits this session: b064ef8 (T15z ticked [x], docs-only), 6a7b934 (T29 cloth),
a0012c3 (T29 spray partial + replica tooling).

- **T15z ticked [x]**: children done, run3 gates (smooth/behind/extra/track/front/seen/things) all
  PASS in out/check-t15t-s202-run3.log, tree unchanged since -> no re-run needed.
- **T29 cloth DONE** (6a7b934): main.js S02 jacket emissive #4a3644@0.42 -> **#34394e@0.45**
  (desaturated navy). Replica scripts/t15n2-cloth.py (gained frame 39 in FRAMES; its probe
  positions merged into out/t15n2-cloth-pos.json): f39 6.1 / f49 1.2 apart (limit clothClose 7),
  19-frame jacket median 7.5 -> 6.8 (limit 13). Five measured render points fitted the per-channel
  gains: pure #23215b@0.42 renders #06015d (24.7 - too dark/blue), warm #4a3644 was the old fail.
- **T29 spray PARTIAL** (a0012c3): effects.js spray-window puffs now capped size 0.06 / op 0.16
  (were 0.14/0.32), grains 0.055 -> 0.028; burst soft pass capped size 0.09 / op 0.16 / n 55
  (were w.size 0.2-0.24 / op 0.28-0.4 / n 90-180), burst powder 0.045/0.7 -> 0.032/0.55;
  s01 mist size 0.8/op 0.12/n 70/life 45 -> 0.24/0.05/120/30; s10 glitter op 1.0/n 1500/size 0.04/
  life 26 -> 0.6/1200/0.032/18; s15 crumbs size 0.05/op 0.9 -> 0.034/0.65.
  Replica **scripts/t29-spray.py** (NEW, calibrated: its counts run +2..+9 over the gate's;
  needs shots/still/NNNN.jpg at --samples 4 for the 20 SPRAY frames + out/t29-spray-boxes.json
  (my per-frame boxes, dumped with out/t29-measure.js - the extracted MEASURE probe, eval per
  frame at t=f/30) + keys.json near-frame boxes; gate fails at n > 14, cap 3 frames):
  fail frames 14 -> **7**: 24:22 28:28 30:24 168:23 169:34 512:23 514:22; 345-351, 363, 153/154,
  190/196, 232, 375, 110 all pass now (348/351 are 0).
- **Remaining spray work (next session, in this order)**:
  1. **168/169** (S06 burst f167): the scatter grains (gb pass: edge*1.8, lat*2.2, turb 1.4)
     form a wide white streak right of the take-off (cells x540-720 y760-860, x400-520 y920-940);
     the original is a compact soft plume under the board (out/t29-band-168.jpg shows it).
     Narrow it: s06.js burst push/lat/turb down and/or effects.js gb edge 1.8 -> 1.2, lat 2.2 -> 1.4.
  2. **512/514** (S15): spray grains extrapolate BACKWARD from the AIRBORNE anchor during the
     fly-past, so they sit in the sky/horizon band (x520-680 y680-720) plus a snow band
     (x160-440 y800-840). Fix: give the s15.js spray window `ground: true` (like its crumbs) so
     particles emit at the snow path, and narrow lat/turb; re-render f512 f514 + replica.
  3. **24/28/30**: NOT spray any more - the bad cells are decor/colour residuals: the original
     has dark spruce at the picture edges y560-620 (orig L 20-60) where mine has open bright snow
     (mine L 90-94, d +36..+54), and a shade band at x680 y860-900 (orig 67/73, mine 86/87).
     Options: (a) accept - after 1+2 the remaining fails are exactly 3 = the sprayMiss cap, zero
     margin (gate would see ~14-22 there; replica bias +2..+9); (b) add static S01 decor spruce at
     the left/right edges for the whole shot (stay-safe; then re-check forest/skyline/soft/backdrop);
     (c) darken S01 ground snow (snow 1.0 -> ~0.94) so the +4.5..+19.6 cells fall under L 87 -
     risks the shade and soft gates (both read S01 shade lightness). Decide with the replica after
     1+2; prefer (b) if (a) shows any gate count > 14.
- **T29 soft NOT started**: film.js lines ~115-126 set sun/sky shadow maps. Outside trial:
  `sun.shadow.intensity = 0.5` -> 12 fail frames (cap softMiss 10), colour mean -0.2. If still
  >10 add `sky.shadow.intensity = 0.5` (the bad cells need b* < -5 and the sky light is the blue
  one). Measure with `CLOTH=1 node tools/film.mjs check` - it prints per-frame soft counts
  ("f:n") AND spray counts AND verifies cloth in the same 5-min run. Watch: touch (contact shade
  is the ground shader, unaffected by shadow.intensity - keep it), trees (if it fails after,
  darken needles not snow), shade, backdrop, black.
- **T29 map NOT started**: two sub-items. (a) lit trail 22 px wide at half brightness (limit
  mapLine 14; original 8 at f618, 18 at f640) -> thin bright line + faint peach glow (gate wants
  glow >= 3, gold >= 10.5, groove <= 12, shade <= 0.17) + single sparks; files src/trail.js (537
  lines), src/shots/s17.js. (b) greeting strokes too fat at f660 (subtitle 9.5 vs 4.7, title 12.1
  vs 9.1, limit x1.25): the 7-wide `strokeText` outline in src/greeting.js (97 lines) is the
  cause; the gate's stroke() masks crimson (a*>28, L<48) and green (a*<-9, L<62) and measures
  n/(0.395*edges).
- **T29 Done-when still owed**: full check passes soft, spray, cloth, map, touch, shade, trees,
  backdrop, player (skyline + colour stay the allowed pre-existing fails); compare S01 S02 S06
  S10 + stills f24 f40 f168 f349 f513 f618 f660 --samples 16 looked at.

## The measurement loop for T29 (new this session)

- `python3 scripts/t29-spray.py [frames...]` - spray replica (white() logic, BOX downscale,
  merged my+near-key boxes). Inputs: shots/still/NNNN.jpg (--samples 4, re-render after ANY fx
  change), out/t29-spray-boxes.json (re-dump with out/t29-dump.sh if rider geometry moves),
  keys.json. Gate column printed for calibration; replica bias +2..+9.
- `out/t29-measure.js` = MEASURE extracted from tools/film.mjs (W/H/OBJECTS substituted);
  `node tools/film.mjs eval "$(cat out/t29-measure.js)" --t <f/30>` dumps my boxes at frame f.
- `CLOTH=1 node tools/film.mjs check` prints soft and spray per-frame counts - the authoritative
  iteration loop for soft/spray/cloth (one 5-min run, ~240-600 s foreground timeout 600).
- `python3 scripts/t15n2-cloth.py [--part jacket]` - cloth replica (now 19 frames incl. 39).
- Diagnostic crops: out/t29-cmp-<f>.jpg (full-frame pairs), out/t29-band-<f>.jpg (y500-1000 crop,
  original left / mine right) - regenerate with the inline PIL snippets in decisions s204.

## Carry-forward gotchas (still apply)

- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; glyph share must stay
  ~0.8+ of the canvas width (tag aspect cap); keep other geometry out of the tag's projected box.
- alike: per thing MEDIAN Lab over whole-frame cells with a 2-cell shift inside the OUTLINE
  silhouette, at most 2 of 8 may miss (bell 13.4 / wreath 10.8 are the accepted misses). things:
  11/12. labels PASS x0.51. behind 1/62 (S12 banner2026 f399 accepted, do NOT re-solve).
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same
  material; measure drawn box vs original box BEFORE touching colours.
- toneMapped:false decal materials flood their cells with their own hue at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout.
- out/t15o-s12-data.json STALE; prefer scripts/t15o-attr.py.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes;
  scale->0 removes a thing from `extra`; trackLinear must span the shot end.
- Track band darkness limited by DEFOCUS; trackTex only for the abs pool.
- window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing> world group;
  place tracks are CAMERA-relative.
- Sky gradient smoothstep(0.0,uReach,d.y); THE #1 GOTCHA: every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; grazing cameras:
  vertical world motion ~240px/m. S07 TURN budget minimal-turn chain; S08 232/234 ground misses.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at
  once (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read
  git log at start; start Chrome only through tools/film.mjs; never kill by name.
- reference/ is UNTRACKED (68M); keys.json frames are 720x1280 PORTRAIT; `absent` = [[banner2027,
  488,496]]; reference/frames NNN.jpg (3 digits), stills shots/still/NNNN.jpg (4 digits).
- Offline gate replicas exist for: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js,
  t15o-*.py, forest-loop.py, t15za-*.py, t15zb-*.py, t15t-alike.py, t15t-things.py, t15t-grid.py,
  t29-spray.py (new). /tmp/letters.py disagrees with the gate - do not use.

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; T15o `skyline` UNREACHABLE;
  T15n2 `colour` (mean 11.0 vs 10) BLOCKED behind T19/T29 - both stay allowed fails in any check.
- S03 skyline unreachable; S12 mid-row push-back committed; decor tree rows load-bearing;
  f452-454 S12 tail gap intentional.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; raised S08/S10 sun not retryable without a label-safe fix.
- Wreath/bauble/snowman look residuals are written in decisions s203 (T15t closed, do not reopen).
- T15t residuals and label-gate gotchas: see decisions s200-s203.

## What the next session does

1. Run `node tools/film.mjs check` once FIRST to fix the starting state (nothing ran this session
   after a0012c3; expect fail set = cloth? NO - cloth is fixed in src but UNVERIFIED at the gate;
   expect soft/spray/map/skyline/colour failing, cloth possibly passing now).
2. Spray: fix 168/169 (narrow the S06 burst scatter), 512/514 (s15 spray ground:true + narrower),
   then 24/28/30 by the decision in "Remaining spray work" (a/b/c). Iterate with
   scripts/t29-spray.py (re-render the 20 stills + re-dump boxes if geometry moved).
3. Soft: film.js sun.shadow.intensity 0.5 (+ sky 0.5 if needed); verify with CLOTH=1 check.
4. Map: trail width + greeting stroke (src/trail.js, src/greeting.js, src/shots/s17.js).
5. Full check (timeout 600): Done-when lines soft/spray/cloth/map/touch/shade/trees/backdrop/
   player PASS, skyline/colour the only fails; then look at compare S01 S02 S06 S10 and the seven
   stills --samples 16; tick T29; rewrite this handoff; commit; task_complete.