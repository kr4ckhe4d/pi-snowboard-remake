# Handoff

## Current state (session 176 end)

**T28 is [~] PARTIAL.** The pines TONE half is DONE and verified by a full check
(out/check-t28-s176-run1.log): `trees`, `forest`, `pines` all flipped to PASS (fail set went
9 -> 7: behind, extra, skyline, alike, track, spruce, colour - the first four/six owned by
T15z/T15o/T15t/T15n2). **The one regression left: `spruce` now FAILS on its `notch` subcheck**
("stack of balls", 28-33% vs limit 16%); wide/line/quarter/swing all pass. Commit 55c9232.

What the tone work changed in src/models/tree.js (all verified against the offline replicas):
- needle COLS band ~22% darker and desaturated: ["#3d4438","#42453a","#383e34","#3c4036","#404639","#46473c","#343a2f"]
  (the film's sun is warm and its shade light blue: the old band rendered sunlit needles L 46-58
  and shade needles a+5 b-20; the original's in-fir-cell needle band is L 22-42, a -2..-7, b +2..+6).
- fir: color #566058, fillT 0.035, noCut, fillCol "#5c625a" (muted green; a saturated #5f6e48 at
  fillT 0.055 DOMINATED the shade and read a-12 b+24). firIn: color #2e382e (snowy) / #28322a (dark),
  baseTex "#252c24", fillT 0.008, fillCol "#565e50".
- fir alphaTest 0.45 -> 0.40 (0.45 cut half the needles at distance: mip alpha ~0.5 and the sky
  showed through the boughs, losing fir-mask cells in S08/S15); bough strip width 0.13+0.34r -> 0.16+0.40r.
- lump size (0.15*rad+0.044)*rng.range(0.62,1.0) (was 0.78-1.25), middle-layer coverage 0.9 -> 0.75:
  the lumps were covering the whole tree (pines p90 86-88 vs 59-76). NO rng draws changed in any of
  these edits (values/formulas only) - the seeded stream is intact.
- tree snow: albedo "#c6cace" (cool neutral), fillT 0.05 (dark look 0.02), fillCol "#9a9793",
  NO nofill any more (a bare nofill lump in shade took only the blue sky: S08 snow a-1 b-18).
- main.js stage background is STILL "#dfe3e6" (a mid-grey experiment made it worse and was reverted).

## The spruce notch regression - what is known, what to try

scripts/spruce-gate.js replica: wide 0.461, line [0.19,0.43,0.57,0.69,0.83,0.98] (FIR [.21,.41,.57,.66,.75,.88],
limit 0.08 dev), quarter [0.68-0.77, 0.40-0.53, 0.29-0.31, 0.30-0.33] (windows [[0.7,1],[0.37,0.72],
[0.28,0.62],[0.24,0.52]] - Q1 wants >= 0.7 and moved 0.68..0.77 across attempts), swing 0.20-0.22.
NOTCH (window.fir, tools/film.mjs line 189): tw = width of the top 27% of silhouette rows, smoothed
over 5 rows, sum of local-minimum depths > 0.03; limit 0.16. The curve reads
[2,5,9,12,15,17,20,34,43,36,38,45,43,53,60] (every 6th row): a bump then two dips of 5-9 px.
Tried and reverted (decisions s176 has the list): bigger rim lumps; a deterministic 7-lump collar
under the rim; top-layer Rt 0.75->0.55/0.68 (Q1 wanted the strips INSIDE the cone: at Rt 0.75 the
top two layers' strips sit exactly on the cone surface and their dark fir patches cost Q1 ~0.07);
snow albedo/fill up and down (notch probe IDENTICAL across all of them); stage bg mid-grey (WORSE).
Remaining suspicion: the WIDENED strips of the top two layers poke LATERALLY past the thin tip cone
(tangential half-width w/2 ~0.11 > cone radius 0.10-0.13 at y 1.5-1.62) and their alpha-cut edges
jitter the width curve. Candidates, in order:
  1. top two layers (i>=10): Rt 0.4 and w x 0.4 (strips fully inside the cone, no lateral poke);
     re-check Q1 (strips leave the cone region -> Q1 should RISE), line[0]/line[1] (firTip >= 0.15/0.32),
     and the notch curve.
  2. if that fails: drop the fir strips of i>=10 entirely (keep the hanging sprigs), cone-only top.
  3. if Q1 then fails: snow fillT 0.05 -> 0.08 (shade cone crosses the relative white threshold).
Re-create the notch probe first (it lived in /tmp/notch-probe.js): stage tree at yaw 0/60/120,
Lab-distance-from-(6,150) tree test, rows of silhouette width, the gate's tw/ts/notch formula,
print per-yaw notch + the curve. Then `node tools/film.mjs eval "$(cat scripts/spruce-gate.js)"`.

## What the next session does (exact order)

1. Fix the notch (candidates above). Verify with the notch probe + spruce-gate replica until
   windows-ok True AND notch <= 0.16 (the gate's own numbers come from the full check).
2. Re-render the 20 replica frames (the tone batches changed the look since the last render):
   `node tools/film.mjs still f0 f15 f31 f51 f60 f72 f78 f96 f114 f135 f150 f169 f212 f222 f239
   f420 f444 f498 f510 f525 --samples 4`, then `python3 scripts/t28-pines.py` (replica was 2 BAD:
   S01 l 12.2/w 10.2 and S08 w 17.5/n 5.4, budget 4 misses; S08's cells are sky-dominated at mid
   distance - its tree fills less of the frame than the original's; S01's bright band is sunlit
   lumps + sky gaps). scripts/t28-cellprobe.py and scripts/t28-darkshare.py decompose the bands and
   the `trees` gate's dark share if it moves again.
3. FULL check, foreground, timeout 600:
   `node tools/film.mjs check > out/check-t28-sNNN.log 2>&1; tail -3 out/check-t28-sNNN.log`.
   run1 fail set: behind, extra, skyline, alike, track, spruce, colour (7). Done-when: spruce,
   pines, trees, forest, black, seen, front, player PASS (things may stand at 14); no line that
   passed at run1 fails - WATCH backdrop (exactly 71/359, FRAGILE) and the S10 calm point (56,252).
4. Done-when sheets: `object tree` and `compare S04 S06 S09` looked at (NOT yet looked at this
   session; the tree now reads dark olive with white pillows - compare against reference/objects/
   trees.jpg and reference/frames 078/135/222 for tone).
5. Finish per AGENTS.md: tick, handoff, commit, task_complete. If trees/forest/pines hold and only
   the notch needed work, T28 can be ticked [x] at that point.

## Gate semantics (carry forward)

- backdrop (FRAGILE, PASS at exactly 71/359): calm() medians of 48 px regions at keys.json calm
  points, Lab distance <= 10, <= 71 misses. The gate's drawImage 48->16 downscale behaves like
  CENTER-point sampling; box-average resampling in Python can HIDE a flip (s174: box said 9.90/
  9.14, gate saw >10). Reproduce flips with center sampling before believing a fix.
- spruce (T28): wide/line/tip/quarter/swing via scripts/spruce-gate.js; notch only in the full check
  (limit 0.16, "stack of balls" test over the top quarter); window.fir line 186-190 of tools/film.mjs.
- pines (T28, PASS at run1): per shot over its key frames: L percentiles [10,25,50,75,90] mean |d|
  <= 12, needle (a,b) median distance <= 7, snow (a,b) median distance <= 8, <= 4 of 15 shots may
  miss; fir CELLS gate it (cells >= 12 else the shot is skipped). Replica scripts/t28-pines.py.
- joined (T27, PASS), hem (T27, PASS), neck (T15y, PASS), build/legs/feet (PASS), calm (T26, PASS),
  ground/touch (PASS): semantics as in the s175 handoff, all still passing at run1.
- colour (FAIL, T15n2 LAST): mean <= 10 AND worst <= 17; s174: 10.6/18-ish.
- map gate 6 subchecks (probe scripts/t15r-map.py); sharp edge ratio >= 0.55 <= 4 misses; furrow
  cap 1 miss (f530 spent, do not chase).
- Failing now (7): behind, extra (T15z), skyline (T15o), alike (T15t), track (T15z), spruce (T28
  notch), colour (T15n2, LAST).

## Calibration / gotchas (carry forward + NEW from s176)

- NEW (s176): the spruce gate's tree() test is a Lab DISTANCE from the stage background pixel
  (6,150): any tree tone within 5 of the background L is excluded from the silhouette. With the
  light background #dfe3e6 (L 90) that excludes only L 85-95 pixels; a mid-grey bg excludes the
  needle mid-tones instead (worse). Snow albedo/brightness moves which pixels those are.
- NEW (s176): scripts/t28-cellprobe.py prints, per shot/frame, the Lab band shares (<46 / 46-58 /
  >58) and medians INSIDE the kept fir cells of original vs remake - the fastest way to see whether
  a cell is tree pixels or sky; scripts/t28-darkshare.py prints the `trees` gate's dark share
  (above-horizon L<42 outside skip boxes) per frame.
- NEW (s176): a warm MUTED fill (Lab ~ -5,+6) mixes with the shade; a saturated one (#5f6e48)
  DOMINATES it (needles read a-12 b+24). fillT sets whether fill dominates: with noCut and albedo
  ~0.01 linear, fillT above ~0.04 dominates the shade.
- NEW (s176): treeGeometry's rng stream is global (carry forward): the s176 edits deliberately
  changed only values/formulas, so the stream is intact; a collar loop with rng draws would
  reshuffle every seeded choice.
- NEW (s176): LatheGeometry winding, setXYZ chaining, interior clamping under the tip cone,
  decorCache raycast blind to instanced trees, shadow cameras fixed frusta, DoF follows the head
  only: as in s174/s175.
- (s174) s10.js `focusDist` + `focus` pin: ANY head-position change re-blurs every shot without a
  focus pin - watch backdrop and portrait after rider changes.
- (s173) unifyRider's 7th arg hemXY; the ground trick scales rider.root about the camera AFTER
  unifyRider; bridgeLegs tuck shifts body.position.y AFTER unifyRider when the hip->boot span > 0.403.
- (s170) ground trick target `a` is POST-TRICK; contactFade = clamp(1 - a/0.45).
- (s169) the map's light is a package; decor `nosh: true` = castShadow OFF only; applyLight accepts
  track functions; mod.snowTint tints the ground; mod.bloom is [uB1,uB2].
- (s168) furrow windows f522-540 read tree-shadow contrast; (s166) groove extension straight +z;
  S16/S17 lens 0.005; mod.blur separate. (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE }; shadefill contract: fillMat writes
  m.emissive, records userData.fillEm; applyLight restores fillEm outside S02; fillT lowers the
  emissive floor, noCut keeps the albedo, fillCol overrides the fill hue, nofill skips the fill.
- (s160) sky gradient smoothstep(0.0, uReach, d.y); default hor #c9c2c1. (s159) three r187 has NO
  per-object light masking. Sky dome = unlit ShaderMaterial (src/sky.js); only S02 has sunAmt>0.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry
  change; NEVER --only before typing.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234
  ground misses baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler
  order YXZ. Crouch channel does NOT reach body transform. Grazing cameras: vertical world motion
  ~240 px/m at 8 m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46 - the pines and
  firs() detector reads rendered L<46 & |a|<16 as fir. S15 settled at #386084 (L46.3).
- (s162) offline gate replicas: t15n2-dark.py, t15n2-things.py, t15n2-probe.py, t15n2-cloth.py,
  t15n2-skyfit.py, t15n2-pipe.py, t15n2-reachfit.py, t15r-map.py, t15r2-colour.py, t15r2-rowfit.py,
  t28-pines.py, + NEW t28-cellprobe.py, t28-darkshare.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log
  at start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked
  reference/ (still/eval work with it). Page gets HTTP 403 on /reference; out/ is fetchable.
  shots/ and out/ are gitignored. reference/frames named NNN.jpg; stills shots/still/NNNN.jpg.
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`