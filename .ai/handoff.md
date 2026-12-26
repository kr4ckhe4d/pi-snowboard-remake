# Handoff

## Current state (session 175 end)

**T28 is [~] PARTIAL - the spruce MODEL is rebuilt and the spruce gate's replica passes; the pines
TONE half and the full check are NOT done.** Commit 9f38b93 + the handoff commit.

What is done (src/models/tree.js, complete rewrite, old tier-cone model gone):
- Outline r(y) = 0.47 (1 - y/2)^0.82 + 0.012 for a tree 2.0 high (module const `rad`).
- ONE lathe tip cone y 2.02 -> 1.42 (recipe said 1.55; the open rim needs covering - see gotchas),
  radius rad(1.55) u^0.92 with a 5% wave, points BOTTOM-UP (winding), 7 hanging rim lumps 0.056-0.075.
- 12 bough layers y 0.2..1.62, 11..4 boughs, layer twist i*2.4 rad; each bough drops 0.42 of its
  length, 3 flat strips crossed 0/+-1.05 rad (width 0.13 + 0.34 r) + one hanging sprig at the end;
  every fir corner's normal overwritten to the whole-tree normal (0.8 out, 0.5 up). Top two layers
  (i>=10) Rt = 0.75*rad (tips inside the tip cone) and their hanging sprigs half length.
- Fir sprite texture: 256 canvas, ~1300 single needles 1.5-2.6 px wide, 15-30 long, clear between,
  colours in the reference band #454b3e..#565348; alphaTest 0.45, DoubleSide, repeat (2,2).
- Closed interior body: lathe at 0.66 r (lobed x<=1.17), y 0.02..1.78, CLAMPED under the tip cone
  wall above y 1.42 (0.8 * cone radius), part `firIn` = same needles over an opaque dark base
  (#333b33 canvas, repeat 5,3), material tint ~#556055, fillT 0.014, noCut. PARTS is now SIX
  (wood, fir, firIn, snow, bauble, light); main.js iterates TREE_PARTS so instancing picks firIn up
  for free; lookMaterials must keep returning firIn for every look (dark/glow/lit/snowy all do).
- Lumps: one smooth 10x7 ball per lump, uneven 7-12%; size (0.15 r + 0.044) * 0.78-1.25 at 0.9 of
  the bough; y >= 0.66 hanging eggs (0.66 as wide as high, middle ~0.3 s above the bough point),
  y < 0.5 drooping humps (rim -0.36 d^2), mixture between; coverage frac i<=2: 0.5, i<=9: 0.9,
  else 1.0; second lump 0.45-0.7 as large beside half of i>=8. Foot: one ring of 9 humps at
  y 0.09 r 0.42 s 0.12 (the widest part of the tree; a second ring was tried and removed - it
  pushed the bottom quarter's snow share over the gate).
- Baubles r 0.042: three at y 1.36 (angles 0.4 + k*2.094) + 4-5 below; material #70002a snowy.
- Warm lights unchanged in spirit (tips for snowy, garland rings for lightsOut/map).

spruce-gate replica (`node tools/film.mjs eval "$(cat scripts/spruce-gate.js)"`), last run:
wide 0.468 (0.36-0.62), line [0.185 0.419 0.562 0.693 0.805 0.975] dev 0.0375 (<=0.08),
tip 0.185/0.419 (>=0.15/0.32), quarter [0.851 0.692 0.592 0.402] (all four windows pass),
swing 0.166 (<=0.23). notch is NOT in the replica - the full check must confirm it (cone is
smooth now, expect ok). `object tree` looked at once after the fix: reads as one soft snowed
spruce (tip cone, egg rings, dark needle body, foot humps); residual vs reference: needle mass is
flatter/darker than the original's lit needles (the pines tone work below covers that).

## What the next session does (exact order)

1. **pines tone, the half that is left.** New replica `scripts/t28-pines.py` (python, replicates
   the check's window.pines on a subset of key frames; original from reference/frames, remake from
   shots/still rendered with `node tools/film.mjs still f0 f15 f31 f51 f60 f72 f78 f96 f114 f135
   f150 f169 f212 f222 f239 f420 f444 f498 f510 f525 --samples 4`). Last run (after the rebuild):
   - S01 mine L [30 36 45 70 86] vs orig [13 19 28 44 59]; fir CELLS 25 vs 77 - my tree is far too
     BRIGHT in the film and its fir mask (L<46 / L<60&a<-5&b>-4) is sparse.
   - S03 mine [32 39 49 78 88] vs [15 22 33 54 70]; cells 31 vs 78. Same cause.
   - S04 mine [29 34 41 65 87] vs [17 24 36 56 72]; needles a0 b-5 vs a-6 b5: shade side BLUE.
   - S06 needles a2 b-13 vs a-2 b5: strongly blue.
   - S08 needles a5 b-20, snow a-1 b-18 vs a-2 b6 / a4 b3: the background trees render
     blue-lavender (look at shots/still/0222.jpg: the shade sides face the camera and only the blue
     sky light + a weak fill reach them); the original's read green.
   - S15 fir cells 0 vs 8 on f498/510/525: the tree there is too bright for the fir mask at all.
   - S12 ok (dark look).
   Plan: darken + de-blue the tree in FILM light: candidates (all per-look materials in tree.js):
   fir albedo/texture darker and warmer (needles must stay a -2..-6, b +4..+6 in the film);
   firIn darker (darkest tenth must land L 12-22 - it is the source of the dark decile, currently
   the whole tree sits 15-25 L too high); fir fillT/fillCol so the SHADE side is warm green not
   blue (fill colour = map mean today; a warm fillCol would fight the sky); tree snow (the `snow`
   part material) is the p90 lever (86 vs 59): it is a SEPARATE material from the ground snow, so
   it can be darkened per look without touching the ground - but S04's close trees must not go dark
   (S04 passes lightness only partially, watch it). Re-run t28-pines.py after each change; the
   subset frames are indicative, the full check is the verdict. Remember the rng stream of
   treeGeometry is global: geometry edits reshuffle every seeded choice (see gotchas).
2. Then the FULL check, foreground, timeout 600:
   `node tools/film.mjs check > out/check-t28-sNNN.log 2>&1; tail -3 out/check-t28-sNNN.log`.
   Baseline fail set (out/check-t27-s174-run2.log): behind, extra, skyline, pines, alike, track,
   spruce, colour (8). Done-when: spruce, pines, trees, forest, black, seen, front, player PASS
   (things may stand at 14); no line that passed at s174 fails - WATCH backdrop (exactly 71/359,
   FRAGILE) and the S10 calm point (56,252): T28 rebuilt the tree that point sits on and s10.js
   pins focus with margin 0.13; if backdrop goes to 72, re-measure that point with CENTER sampling
   and consider re-pinning s10 focusDist (decisions s174 explains the mechanism); do NOT move the
   left S10 tree out of the point.
3. Done-when sheets: `object tree` and `compare S04 S06 S09` looked at (object tree looked at once
   already; compare S04/S06/S09 NOT yet).
4. Finish per AGENTS.md: tick, handoff, commit, task_complete.

## THE #1 GOTCHA (forest gate vs dark sky) - read before touching any mod.sky top

`tools/film.mjs` `firs()` counts a pixel as fir when `(L<46 & |a|<16) or (L<60 & a<-5 & b>-4)`.
**A very dark sky top renders L<46 with |a|<16 and is read as FIR**, inflating the forest mask at
up-look frames. RULE: **every mod.sky top must RENDER to L>=46** - verify with `python3 -c` using
scripts/t15n2-pipe.py `pipeline(hex2lin(hex))` + `lab()` BEFORE typing a top. S15 settled at
`#386084` (L46.3). The pines fir mask uses the SAME detector - a too-dark or too-bright tree moves
the pines cells as much as the sky does.

## Gate semantics (carry forward)

- backdrop (FRAGILE, PASS at exactly 71/359): calm() medians of 48 px regions at keys.json calm
  points, Lab distance <= 10, <= 71 misses. The gate's drawImage 48->16 downscale behaves like
  CENTER-point sampling; box-average resampling in Python can HIDE a flip (s174: box said 9.90/
  9.14, gate saw >10). Reproduce flips with center sampling before believing a fix.
- spruce (T28, replica PASS): wide/line/tip/quarter/swing via scripts/spruce-gate.js; notch only
  in the full check (limit 0.16, "stack of balls" test over the top quarter).
- pines (T28, FAIL): per shot over its key frames: L percentiles [10,25,50,75,90] mean |d| <= 12,
  needle (a,b) median distance <= 7, snow (a,b) median distance <= 8, <= 4 of 15 shots may miss;
  fir CELLS also gate it (cells >= 12 else the shot is skipped) - a tree too bright for the fir
  mask loses the shot entirely (S15 now).
- joined (T27, PASS): silhouette width (head+body meshes only) at the thinnest place of the
  head-middle->hem line (s 0.25..0.85, +-3 hw scans) >= 0.6 head widths; <= 5 misses of 259.
- hem (T27, PASS): the hem MARK's projection vs keys.json hem at the 73 keys, <= 0.25 hw off,
  <= 6 misses; PLUS opens: hem +y tipped towards the camera by asin > 25 deg in <= 3 frames
  (349-360 excluded).
- neck (T15y, PASS): k = reach()[3] = |head-hem|/|body.y| within [0.55,1.12] of its 85th pct;
  collar clause |c - nc| <= 0.2*nm with c = 0.193 identically (passes trivially).
- build (PASS): neckHw [1.05,1.3] p85 of |head-hem|/hw; legHw [0.6,0.85] p90 soles->hem;
  bootHw [0.24,0.42] p50; alone <= 5.
- legs (PASS): reach()[0] = |H-M|/|X-H| <= 0.9, [1] beside <= 0.7, [2] board-upright angle <= 100;
  <= 8 misses of 517 (now 5).
- feet (PASS): >= 92% of key frames show 65% of both boots + trousers >= 0.12 between hem and
  boots; noTrousers frames 198 201 204 208 333 336 339 (now 5/95 miss).
- calm (T26, PASS): head.quaternion = qBody^-1 * camQuat * calmAt(tf) written in unifyRider
  BEFORE the head-position line; 99 anchors in src/headcalm.js. RE-CAPTURE flow (only if head
  geometry/orientation changes): `node scripts/capture-calm.mjs` -> `cp out/solve-calm.json
  scripts/solve-calm.json` -> `node scripts/capture-calm2.mjs` -> `python3 scripts/make-headcalm.py`
  (asserts 99 anchors) -> full check.
- ground (PASS): board lowest point 0.015..0.1 BELOW the snow outside jumps, >= 97% of 242;
  touch: contact shade share.
- colour (FAIL, T15n2 LAST): mean <= 10 AND worst <= 17. s174: 10.6/18-ish. shade: 2/14 miss,
  cap 3; black <= 4 of 117; earth/shade skip S16/S17 and frames >= 510.
- map gate 6 subchecks (probe scripts/t15r-map.py); sharp edge ratio >= 0.55 <= 4 misses; furrow
  cap 1 miss (f530 spent, do not chase).
- Failing now (8): behind, extra (T15z), skyline (T15o), pines (T28), alike (T15t), track (T15z),
  spruce (T28 - replica says it should flip), colour (T15n2, LAST).

## Calibration / gotchas (carry forward + NEW from s175)

- NEW (s175): LatheGeometry winds its faces from the POINT ORDER: a top-down profile leaves the
  cone with INWARD normals (you see its inside - the tip cone rendered as its dark inner wall with
  a dark band where the interior body stood in front of the far wall). Profiles must go BOTTOM-UP.
- NEW (s175): THREE.BufferAttribute.setXYZ returns undefined - no `.normalize()` chain.
- NEW (s175): the interior body must be clamped under the tip-cone wall above y 1.42
  (0.8 * cone radius) or its dark surface pokes through the thin cone and bands the top quarter.
- NEW (s175): treeGeometry's rng stream is GLOBAL across the whole builder: any edit that changes
  how many rng draws happen reshuffles every seeded choice (lump coverage, angles) - quarter
  shares can move +-0.06 between edits with no geometry change. Iterate the spruce replica after
  every edit and treat small quarter shifts as noise, not signal.
- NEW (s175): scripts/t28-pines.py = offline pines replica (numpy/PIL, bilinear downscale to
  360x640 like the gate's small()); skip boxes from keys.json boxes+covered only (the gate also
  adds the remake's boxes); neighbour-count array must be int, not zeros_like(bool).
- NEW (s175): PARTS grew a sixth entry `firIn`; lookMaterials returns it for all four looks;
  makeTreeModel enables layer 2 (canopy bounce) on firIn too.
- (s174) s10.js `focusDist` + `focus` pin (see handoff s174 reason): Autofocus is the rider head
  (main.js getFocus); ANY head-position change re-blurs every shot without a focus pin - watch
  backdrop and portrait after rider changes. Attribution technique: `git worktree add /tmp/x
  <commit>` + `ln -s <repo>/reference /tmp/x/reference`, stills in the worktree compare medians.
- (s174) shadow cameras are FIXED frusta in film.js (sc +-16, kc +-18), NOT head-following.
  Only DoF follows the head.
- (s173) unifyRider's 7th arg hemXY - main.js passes hemAt(tf); offline fitters call it WITHOUT
  -> fallback with the new hip formula. The ground trick scales rider.root about the camera AFTER
  unifyRider; the neck tube lives under body so it scales with it. bridgeLegs tuck shifts
  body.position.y AFTER unifyRider when the hip->boot span > 0.403; probe ud.tuck per frame.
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
  t15n2-skyfit.py, t15n2-pipe.py, t15n2-reachfit.py, t15r-map.py, t15r2-colour.py, t15r2-rowfit.py,
  + NEW t28-pines.py.
- (s161) window.__dbg = { decorCache, scene, camera, THREE } in main.js (stageScene is NOT in it).
  (s161) shadefill contract - shadefill.fillMat writes m.emissive, records userData.fillEm;
  applyLight restores fillEm outside S02, never zero intensity. fillT lowers the emissive floor,
  noCut keeps the albedo, fillCol overrides the fill hue.
- (s160) sky gradient smoothstep(0.0, uReach, d.y); default hor #c9c2c1. (s159) three r187 has NO
  per-object light masking. Sky dome = unlit ShaderMaterial (src/sky.js), per-shot mod.sky
  {top, hor, reach, cloud, cloudAmt, sunDir, sunCol, sunAmt}; only S02 has sunAmt>0.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry
  change; NEVER --only before typing. The calm write does NOT change the solve's inputs.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234
  ground misses baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler
  order YXZ. Crouch channel does NOT reach body transform (unifyRider overwrites). Grazing
  cameras: vertical world motion ~240 px/m at 8 m; touch near band 3..3+max(8,0.05w) px below box
  bottom; contact spot 0.35 h camera-ward.
- Spruce silhouette settled numbers (s175): wide 0.468; ceiling 0.62 still the hard limit.
- scripts/: solve-shade.mjs (FINAL), t15n2-*, t28-pines.py, t15r-map.py, t15r2-colour.py,
  t15r2-rowfit.py, t15n2-raycast-run.js, feet-probe.js, things-pool.py, spruce-gate.js,
  cam-proj2.py, forest-loop.py, t25-*, solve-head/type-head/solve-lean, portrait-score.py,
  forest-map.py, capture-calm*.mjs, make-headcalm.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log
  at start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked
  reference/ (still/eval work with it). Page gets HTTP 403 on /reference; out/ is fetchable.
  shots/ and out/ are gitignored. reference/frames named NNN.jpg; stills shots/still/NNNN.jpg.
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`