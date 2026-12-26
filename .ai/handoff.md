# Handoff

## Current state (session 178 end)

**T15o is [~] PARTIAL - no change in src/ yet.** The session built the measurement tools and did the
forensics; the placement work is still open. Commits: a0ce1fe (replica), b343326 (fitter + decisions).

New files, all working:
- `scripts/t15o-skyline.py` - replica of the check `skyline` gate (tools/film.mjs `window.skyline`).
  Modes: `verify` (replica vs stored check.json, both sides), `all` (per-shot baseline table from the
  stills), `<SHOT> [frames...]` (per-column delta + orig/mine lines). `err(a, b)` filters on `a` (the
  original side, -1 skipped) - keep the argument order (orig, mine).
- `scripts/t15o-fit.py` - offline fitter: projects a static set of trees (cone of the model outline,
  s = h/2, width sx) and hills (sphere, centre y -0.3 s sy, top 0.7 s sy) through the REAL cameras of
  every key frame, takes the highest silhouette point per 16 px column, and coordinate-descends the
  parameters against keys.json's original line with the gate's error formula. `--init` takes a JSON
  object list, `--verbose` prints per-frame lines. Hills are constrained by `hill_ok`: top row >= 120 in
  every frame, projected width 100-800 px.
- `out/t15o-cams.json` - camera matrixWorldInverse + projectionMatrix of the 75 sky key frames, dumped
  with `node tools/film.mjs eval` (pattern: seek(f/30, {samples:1}), updateMatrixWorld, dump both
  `.elements` arrays). Regenerate the same way if the cameras change.

Baselines, gate run2 (out/check-t28-s177-run2.log) and replica `all` from the s177 stills:
S01 11.2/10.9, S03 14.4/14.5, S04 11.8/11.7, S05 8.8/7.9, S06 8.0/8.0, S07 6.6/7.2, S08 9.7/9.8,
S09 7.7/7.1, S10 4.6, S11 5.7/6.2, S12 5.0/7.5, S13 5.6, S14 4.6/4.8, S15 7.8/8.0 (gate/replica).
Pass line: mean <= 7, at most 4 shots may miss, none over 11. `stay`: 26 frames fail (limit 2).

## What the next session does

1. **Place and de-window, shot by shot, worst first (S03, S04, S01, then S08, S05, S15, S06, S09).**
   For each shot: pick the static set (trees + hills) so the rendered outline matches keys.json's `sky`
   on as many key frames as possible; then DELETE every `f: [a, b]` window in that shot's decor and put
   the new static entries in its place (the same edit does skyline AND stay). S10 may keep ONE switch at
   f346 (the task allows 2 switching frames in the whole film) for its jump backdrop; everything else
   static. S12/S15/S16 currently carry 34/24/27 windowed entries - collapse them to one static set each.
   Working loop per shot: edit decor -> `node tools/film.mjs still <shot's sky frames> --samples 4` ->
   `python3 scripts/t15o-skyline.py Sxx` -> read the per-column deltas -> adjust -> 2-3 rounds. The
   fitter can propose a set (`python3 scripts/t15o-fit.py Sxx --trees 7 --hills 4 --restarts 4 --seed N`),
   but see its status below - do not trust it blindly; the render (DoF, bloom, real tree shape) is the
   judge, the fitter is idealised geometry.
2. **Fitter status (open problem).** Unconstrained wide ranges: 17% (full-frame ramp "walls"). Narrow
   ranges (s 4-18, sy 0.4-0.8, z -70..-25): 7.4% on S03 but the fit lines are smooth ramps, not domes +
   spikes, and the range cannot represent the original's hills (see sizes below). With `hill_ok` +
   hand init: 10.6% on S03. Ideas not yet tried: initialise hills per frame from arc detection (runs of
   columns where orig is flat within 30 px over 200-420) and trees from spikes (local minima 40+ px
   below their neighbours), unproject each feature to world at a chosen depth with the ray solver
   (below) and cluster across frames into objects; then descent with a second pass. Or skip the fitter
   and place by hand with the solver: ray through screen (8c+4, yt/2) in 360x640 space hits plane z at
   (x, y); tree: base (x, 0, z), height h = y, s = h/2; hill: top world y, s from the wanted pixel
   width, sy = y / (0.7 s). Camera translation inside a shot is real (S03 z -1.94 -> +1.46), so a static
   set plus our tracking camera reproduces the original's per-frame slide AS LONG AS the original camera
   does not yaw (S03's does - see below - S03 can only be a compromise).
3. **Per-shot forensics done this session (reuse, do not redo):**
   - S03 (7 keys 51-77): original has left hill top 316-334 (f77 cols 0-12), a tall decorated spruce
     centre-left (f77 cols 13-27, tip col 19 y75), right hills 348-384 (f51-66 cols 21-43), a right-edge
     tree (f51-72 cols 34-44, tips y12-90), and a close left tree that reaches the top of frame at
     f51-57 and leaves the picture by f77. The features SHIFT LEFT across frames (right tree col ~34 at
     f72 -> centre tree col ~19 at f77) while our camera yaw stays 0: the original camera yaws, so no
     static set + fixed-yaw camera fits all 7 frames. Target for S03: under 11% (a miss is affordable).
   - S04 f108: original = sharp decorated spruce at the left edge (x0-160, tip y~30) + a HUGE blurred
     foreground snow spruce covering x160-490 with its top off-frame (that is why sky cols 15-23 read 0)
     + a small blurred tree x490-560 (top ~250) + a sharp decorated spruce x550-690 (tip ~190) + right
     hill x640-720 (top ~280) + the 2026 banner x600-720 y430-470. Look at reference/frames/108.jpg in
     halves (the blurred tree is pale and easy to miss at full-frame size). Our f108 has its tall object
     at cols 19-23 instead and bare sky right.
   - S05: the original camera pans around the rider (background mass right f120 -> middle f126 -> left
     f134, ~460 px); our camera stands still and the 3 windows fake the slide. DECIDED (decisions.md):
     do NOT orbit our camera (it would move place/face/portrait); one static compromise set (middle
     cluster + left big tree + right cluster, the original has a right tree at f134 too) and accept S05
     as a skyline miss inside the 4-miss budget. Watch `forest` for S05 after de-windowing (the windows
     were also feeding its per-key cell map): budget 3 misses, floor 0.5, currently 2 (S03 0.69, S10 0.70).
   - Hill sizes: the original's domes reach rows 300-380 (above the horizon row ~640) at 40-60 m depth:
     world top ~6-10 m, so sphere s 3-8 with sy 2-3 (top = 0.7 s sy), 200-500 px wide. The decor's old
     hills (sy 0.55) are too flat to reach those rows at those depths.
   - `stay` windowed entries to remove: s04 lines 125/126/134, s05 70-87 (16), s10 171-188 (16),
     s12 145-190 (34), s15 (24), s16 (27). Current stay failures: S04 86,87,101,105; S05 124,125,131;
     S10 346,350,353,356,359; S12 400,405,414,420,421,446,447; S15 491,496,498,524; S16 529,533,554.
     NOTE: banks (`t: "bank"`) with `f:` count for stay too (bbox height top+2 > 0.8).
4. **Finish**: full check foreground timeout 600 (`node tools/film.mjs check > out/check-t15o-sNNN.log
   2>&1; tail -3 ...`). Required: skyline misses <= 4 and none over 11, stay <= 2, forest/trees/pines/
   seen/front/player pass, things/backdrop/colour no worse (backdrop margin is 2: 69/359 - tree pixels
   near the S10 calm point (56,252) and the sky/snow boundaries can flip it; `trees` gate S01 stands at
   11.8 vs 29.3 with 1 miss of budget 2; pines couples to the tree snow tone - move albedo only with
   scripts/t28-pines.py + scripts/spruce-gate.js re-run). Then tick, handoff, commit, task_complete.

## Gate semantics (carry forward + NEW)

- NEW skyline (T15o): `window.skyline` (film.mjs ~line 199): 360x640 downscale, each Lab channel
  smoothed twice ([1,2,1]/4 separable, horizontal then vertical, 2 rounds), sky = flood fill from row 0
  over pixels with L > 38 and Lab distance < 2.6 between the pixels 4 apart left/right AND up/down
  (X clamped [2, w-3], Y clamped [2, H-3], only the top H=470 rows); per 4 px column: first sky row
  within the top 14 rows else 0, then walk while any of the next 16 rows is sky; per 16 px column the
  SUM of the two 4 px values (~y in the 1280 picture). keys.json `sky` = the original, -1 = skipped.
  Per column error min(25, |orig - mine| / 12.8); frames with >= 8 valid columns; shot = mean over its
  key frames; FAIL if > 4 shots over 7% or any shot over 11%. Replica noise on the ORIGINAL side is
  worst at f9/f77/f78/f134/f169/f170 (4-12%: the LANCZOS-vs-Chrome filter changes flood-fill
  connectivity in thin sky gaps) - do not chase those as errors; the mine-side from stills matches the
  gate within ~1 point.
- NEW stay (T15o owns it, decisions.md s178): STAY (film.mjs ~line 335) walks every visible mesh except
  F.objects per consecutive frame pair; an instance (world bbox height > 0.8) counts at frame f when it
  appears/disappears/moves > 1 m between f-1 and f AND is seen (|x| < 0.92, NDC height > 0.09, in front)
  by both cameras. A zeroed instance matrix (window off) sits at (0,0,0) = > 1 m from its base -> counts.
  A static set counts 0. LIMIT 2 frames in the whole film.
- backdrop (FRAGILE, PASS at 69/359, limit 71): calm() medians of 48 px regions at keys.json calm
  points, Lab distance <= 10; the gate's drawImage 48->16 behaves like CENTER-point sampling.
- spruce (T28, PASS): wide/line/tip/quarter/swing via scripts/spruce-gate.js; NOTCH only in the full
  check (limit 0.16) - scripts/notch-probe.js (per-yaw notch + top-27% width curve; the gate's formula
  is film.mjs line 189). A globally monotonic width curve gives notch ~0.
- pines (T28, PASS 3/15): per shot over key frames: L percentiles [10..90] mean |d| <= 12, needle (a,b)
  median <= 7, snow (a,b) median <= 8, <= 4 of 15 miss; fir cells >= 12 else skipped; replica
  scripts/t28-pines.py; the gate's `white` threshold couples the snow tone to the spruce quarters.
- trees (PASS 1/13, S01 11.8 vs 29.3): dark share per frame, scripts/t28-darkshare.py; cell bands via
  scripts/t28-cellprobe.py.
- forest (PASS 2/14, S03 0.69 S10 0.70; budget 3, floor 0.5): 40 px cell agreement, replica
  scripts/forest-loop.py (`verify` mode checks the replica against stored maps).
- joined/hem/neck/build/legs/feet/calm/ground/touch: as in the s175-s177 handoffs, all passing.
- colour (FAIL, T15n2 LAST): mean <= 10 AND worst <= 17; s176: 10.6/18-ish.
- Failing under the CURRENT tool (65 gates, run2): behind, extra (T15z), cloth, map (T29), skyline,
  stay (T15o), alike (T15t), track (T15z), soft, spray, smooth (T29), colour (T15n2 LAST). Do not
  "fix" the T29 ones inside other tasks.

## Calibration / gotchas (carry forward + NEW from s178)

- NEW (s178): the skyline fitter's hill basin problem - unconstrained it builds full-frame ramp walls
  (17%); `hill_ok` (top row >= 120, width 100-800) plus hand init gave 10.6% on S03; the narrow-range
  7.4% basin produces ramps, not domes. Treat any fitter output as a starting guess only.
- NEW (s178): trees in the model are 2.0 high at s=1 (outline r(y) = 0.47 (1 - y/2)^0.82 + 0.012,
  tree.js line 45); a decor tree's tip is at y = (d.y || 0) + 2 s. Hills: top = 0.7 s sy, half-width s.
- NEW (s178): out/t15o-cams.json holds the 75 sky-key cameras; the fitter and any unprojection work read
  it. Regenerate via film.mjs eval if cameras move.
- (s177) the spruce notch is a width-curve test over the top 27% of silhouette rows; keep the top
  quarter's geometry smooth and monotonic (cone + rim lumps only); scripts/notch-probe.js before any
  full check after touching tree.js.
- (s177) Q3 (third-quarter snow share) 0.287 vs its 0.28 floor - thin; the s177 edits do not touch it.
- (s177) backdrop margin 2 (69/359).
- (s176) the spruce gate's tree() test is a Lab DISTANCE from the stage background pixel (6,150): tree
  tones within 5 of the background L are excluded from the silhouette.
- (s176) a warm MUTED fill (Lab ~ -5,+6) mixes with the shade; a saturated one DOMINATES it; fillT
  above ~0.04 dominates with noCut and albedo ~0.01 linear.
- (s176) treeGeometry's rng stream is global: value-only edits keep it intact; a loop with rng draws
  reshuffles every seeded choice.
- (s176) LatheGeometry winding, setXYZ chaining, interior clamping under the tip cone, decorCache
  raycast blind to instanced trees, shadow cameras fixed frusta, DoF follows the head only.
- (s174) s10.js `focusDist` + `focus` pin: ANY head-position change re-blurs every shot without a pin.
- (s173) unifyRider's 7th arg hemXY; the ground trick scales rider.root about the camera AFTER
  unifyRider; bridgeLegs tuck shifts body.position.y AFTER unifyRider when hip->boot span > 0.403.
- (s170) ground trick target `a` is POST-TRICK; contactFade = clamp(1 - a/0.45).
- (s169) the map's light is a package; decor `nosh: true` = castShadow OFF only; applyLight accepts
  track functions; mod.snowTint tints the ground; mod.bloom is [uB1,uB2].
- (s168) furrow windows f522-540 read tree-shadow contrast; S16/S17 lens 0.005; mod.blur separate.
  (s165) sky reach per-shot mod.sky.reach; DEFAULTS.reach 0.12.
- (s161) window.__dbg = { decorCache, scene, camera, THREE }; shadefill contract as in s161.
- (s160) sky gradient smoothstep(0.0, uReach, d.y); default hor #c9c2c1. Sky dome = unlit ShaderMaterial.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234
  ground misses baseline-own. Boot toes along board LOCAL Z, board LENGTH = LOCAL X. Board Euler order
  YXZ. Crouch channel does NOT reach body transform. Grazing cameras: vertical world motion ~240 px/m.
- THE #1 GOTCHA (forest gate vs dark sky): every mod.sky top must RENDER to L>=46 (S15 settled at
  #386084).
- (s162) offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js, and NEW
  t15o-skyline.py / t15o-fit.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground
  timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check without a symlinked
  reference/. Page gets HTTP 403 on /reference; out/ is fetchable. shots/ and out/ are gitignored.
  reference/frames named NNN.jpg; stills shots/still/NNNN.jpg.
- Re-render key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`