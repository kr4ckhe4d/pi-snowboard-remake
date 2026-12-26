# Handoff

## Current state (session 174 end)

**T27 is [x] DONE and verified.** Commit after this handoff. Full check `out/check-t27-s174-run2.log`:
fail set 8 = behind, extra, skyline, pines, alike, track, spruce, colour - exactly the baseline 10
(`out/check-t27-base.log`) minus joined + hem, i.e. **zero regressions**, all pre-existing external
owners (T15z behind/extra/track, T15o skyline, T28 spruce/pines, T15t alike, T15n2 colour LAST).
All T27 done-when gates PASS: joined median 0.70 (was 186 misses at 0.53), hem 0/73 (was 19+11
opens), legs 5/517, feet 5/95, neck, build 1.15/0.72/0.33, chest, hands 3/133, face 85/85,
portrait, rider, cloth, boots, stance 6/517, posture 0/71, place, between, player 60, backdrop
71/359, errors none. Done-when sheets looked at: compare S05-1, S07-1, S10-4, S12-2 and stills
f124 f174 f258 f330 f338 f355 --samples 16: chin in the collar, neck tube joins hood to shoulders,
no gap and no hoop anywhere, spin 348-357 reads as one piece.

**NEW: s10.js pins the focus.** `focusDist` track = the pre-T27 auto-focus distances measured at
the 17 S10 keys, `focus: tf => focusDist(tf)` (the s11/T15g1 pattern). Reason: the T27 head recipe
moved the head ~0.15 m at the spin keys; autofocus (focus = head world distance) followed; the DoF
re-blur flipped the boundary backdrop point S10 342 (56,252) - which sits on a tree pillow where
the original has bright horizon sky - from d 9.47 to 10.54 over the 10 limit. The pin restores the
baseline blur; the point is now d 9.87, **margin 0.13**. If a later session sees backdrop at 72
again, measure S10's calm points and this pin FIRST (decisions s174). Do NOT "fix" it by moving
the left S10 tree out of the point: remake sky there is flat (135,165,189), d 12 against the
original's (172,190,204) - worse.

## What the next session does (exact order)

1. Pick **T28 "The spruce, once more."** - the first `[ ]` in file order. T15n2 (colour) stays
   `[~]` and LAST per decisions s170 - do not pick it. T28's full recipe is in tasks.md (outline
   r(y) = 0.47(1-y/2)^0.82 + 0.012, ONE smooth lathe cone top with hanging lumps, 12 bough layers
   of crossed strips with a fir-sprite alpha texture, closed dark needle body inside, one smooth
   uneven ball per lump, baubles #5c0026, needles a -2..-6 b +4..+6, interior ~1/3 as bright).
   Done when: `check` passes spruce, pines, trees, forest, black, seen, front, player (things may
   stand at 14); `object tree` and `compare S04 S06 S09` looked at.
2. Before touching tree tops: the #1 GOTCHA below (every mod.sky top must RENDER to L >= 46).
   T28 rebuilds the trees the S10 calm point (56,252) sits on - after your change re-measure that
   point (center-sampled medians, see gotchas) and the whole backdrop gate.
3. Run the full check at the end, foreground, timeout 600:
   `node tools/film.mjs check > out/check-t28-sNNN.log 2>&1; tail -3 out/check-t28-sNNN.log`.
   Baseline for T28 = the run2 log's fail set 8; spruce+pines must flip, nothing else may move.
4. Finish per AGENTS.md: tick, handoff, commit, task_complete.

## THE #1 GOTCHA (forest gate vs dark sky) - read before touching any mod.sky top

`tools/film.mjs` `firs()` counts a pixel as fir when `(L<46 & |a|<16) or (L<60 & a<-5 & b>-4)`.
**A very dark sky top renders L<46 with |a|<16 and is read as FIR**, inflating the forest mask at
up-look frames. RULE: **every mod.sky top must RENDER to L>=46** - verify with `python3 -c` using
scripts/t15n2-pipe.py `pipeline(hex2lin(hex))` + `lab()` BEFORE typing a top. S15 settled at
`#386084` (L46.3).

## Gate semantics (carry forward)

- backdrop (FRAGILE, PASS at exactly 71/359): calm() medians of 48 px regions at keys.json calm
  points, Lab distance <= 10, <= 71 misses. The gate's drawImage 48->16 downscale behaves like
  CENTER-point sampling; box-average resampling in Python can HIDE a flip (s174: box said 9.90/
  9.14, gate saw >10). Reproduce flips with center sampling before believing a fix.
- joined (T27, PASS): silhouette width (head+body meshes only) at the thinnest place of the
  head-middle->hem line (s 0.25..0.85, +-3 hw scans) >= 0.6 head widths; <= 5 misses of 259;
  median wanted 0.7-0.9 (now 0.70).
- hem (T27, PASS): the hem MARK's projection vs keys.json hem at the 73 keys, <= 0.25 hw off,
  <= 6 misses; PLUS opens: hem +y tipped towards the camera by asin > 25 deg in <= 3 frames
  (349-360 excluded). Now 0 misses, 0 opens.
- neck (T15y, PASS): k = reach()[3] = |head-hem|/|body.y| within [0.55,1.12] of its 85th pct;
  collar clause |c - nc| <= 0.2*nm with c = 0.193 identically (passes trivially).
- build (PASS): neckHw [1.05,1.3] p85 of |head-hem|/hw (hw ~ 0.392*sW_world); legHw [0.6,0.85]
  p90 soles->hem; bootHw [0.24,0.42] p50; alone <= 5. Now 1.15 / 0.72 / 0.33.
- legs (PASS): reach()[0] = |H-M|/|X-H| <= 0.9, [1] beside <= 0.7, [2] board-upright angle
  <= 100 (> 0.35); <= 8 misses of 517 (now 5).
- feet (PASS): >= 92% of key frames show 65% of both boots + trousers >= 0.12 between hem and
  boots; noTrousers frames 198 201 204 208 333 336 339 (now 5/95 miss).
- calm (T26, PASS): head.quaternion = qBody^-1 * camQuat * calmAt(tf) written in unifyRider
  BEFORE the head-position line; 99 anchors in src/headcalm.js. RE-CAPTURE flow (only if head
  geometry/orientation changes): `node scripts/capture-calm.mjs` -> `cp out/solve-calm.json
  scripts/solve-calm.json` -> `node scripts/capture-calm2.mjs` -> `python3 scripts/make-headcalm.py`
  (asserts 99 anchors) -> full check.
- ground (PASS): board lowest point 0.015..0.1 BELOW the snow outside jumps (a = w*h -
  0.04*(1-w)), >= 97% of 242; touch: contact shade share.
- colour (FAIL, T15n2 LAST): mean <= 10 AND worst <= 17. s174: 10.7/18.5-ish, residual owned by
  T28/T15o/T15z. shade: 2/14 miss, cap 3; black <= 4 of 117; earth/shade skip S16/S17 and
  frames >= 510.
- map gate 6 subchecks (probe scripts/t15r-map.py); sharp edge ratio >= 0.55 <= 4 misses; furrow
  cap 1 miss (f530 spent, do not chase).
- Failing now (8): behind, extra (T15z), skyline (T15o), pines, spruce (T28), alike (T15t),
  track (T15z), colour (T15n2, LAST).

## Calibration / gotchas (carry forward + NEW from s174)

- NEW (s174): s10.js `focusDist` + `focus` pin (see Current state). Autofocus is the rider head
  (main.js getFocus); ANY head-position change re-blurs every shot that has no focus pin - watch
  backdrop and portrait after rider changes.
- NEW (s174): attribution technique - `git worktree add /tmp/x <commit>` + `ln -s <repo>/reference
  /tmp/x/reference`, then `node tools/film.mjs still fNNN --samples 4` in the worktree and compare
  medians/pixels. (A /tmp/wt-pre worktree from another session exists; never remove others'.)
- NEW (s174): shadow cameras are FIXED frusta in film.js (sc +-16, kc +-18), NOT head-following -
  the main.js comment is stale. Only DoF follows the head.
- (s173) unifyRider's 7th arg hemXY - main.js passes hemAt(tf); offline fitters (scripts/fit-t02.mjs
  etc.) call it WITHOUT -> fallback (u = X-M, s = 1) with the new hip formula.
- (s173) the ground trick scales rider.root about the camera AFTER unifyRider; the neck tube lives
  under body so it scales with it; tube geometry recomputed from clean matrices every seek.
- (s173) bridgeLegs tuck shifts body.position.y AFTER unifyRider (moves head off X!) when the
  hip->boot span > LEG_LEN*1.12 = 0.403; probe ud.tuck per frame (window.__dbg) before blaming
  anything else.
- (s170) ground trick target `a` is POST-TRICK; contactFade = clamp(1 - a/0.45); contact patch
  0.46/0.20, first fade 0.10.
- (s169) the map's light is a package - changing ONE re-opens the edge columns. decor `nosh: true`
  = castShadow OFF only. applyLight accepts track functions; mod.snowTint tints the ground;
  mod.bloom is [uB1,uB2].
- (s168) furrow windows f522-540 read tree-shadow contrast; S16 keeps the default low sun until
  541, ramps to the map sun by 548. (s166) groove extension straight +z; S16/S17 lens 0.005;
  mod.blur separate (tops 0.42). (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s164) decorCache RAYCAST is blind to INSTANCED trees. (s163) tree SHADOWS and mod.shade fir
  stand on some "snow far" calm points, NOT in decorCache.
- (s162) offline gate replicas: t15n2-dark.py, t15n2-things.py, t15n2-probe.py, t15n2-cloth.py,
  t15n2-skyfit.py, t15n2-pipe.py, t15n2-reachfit.py, t15r-map.py, t15r2-colour.py, t15r2-rowfit.py.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } in main.js. (s161) shadefill
  contract - shadefill.fillMat writes m.emissive, records userData.fillEm; applyLight restores
  fillEm outside S02, never zero intensity.
- (s160) sky gradient smoothstep(0.0, uReach, d.y); default hor #c9c2c1. (s159) three r187 has NO
  per-object light masking. Sky dome = unlit ShaderMaterial (src/sky.js), per-shot mod.sky {top,
  hor, reach, cloud, cloudAmt, sunDir, sunCol, sunAmt}; only S02 has sunAmt>0.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry
  change; NEVER --only before typing. The calm write does NOT change the solve's inputs.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234
  ground misses baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler
  order YXZ. Crouch channel does NOT reach body transform (unifyRider overwrites). Grazing
  cameras: vertical world motion ~240 px/m at 8 m; touch near band 3..3+max(8,0.05w) px below box
  bottom; contact spot 0.35 h camera-ward.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- scripts/: solve-shade.mjs (FINAL), t15n2-*, t15r-map.py, t15r2-colour.py, t15r2-rowfit.py,
  t15n2-raycast-run.js, feet-probe.js, things-pool.py, spruce-gate.js, cam-proj2.py, forest-loop.py,
  t25-*, solve-head/type-head/solve-lean, portrait-score.py, forest-map.py, capture-calm*.mjs,
  make-headcalm.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log
  at start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked
  reference/ (still/eval work with it). Page gets HTTP 403 on /reference; out/ is fetchable.
  shots/ and out/ are gitignored. reference/frames named NNN.jpg.
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`