# Handoff

## Current state (session 158 end)

**T15n2 is [~] PARTIAL - infrastructure and diagnosis only, NO src change yet.** The repo is at the
same baseline as session 157 (HEAD 25ecb84): `node tools/film.mjs check` fails the same 11 lines
(out/check-t15n2-s158-base.log): behind, extra, map, backdrop, skyline, pines, alike, sharp, furrow,
track, colour. T15n2 owns **backdrop** (135 of 359 places off, need <= 72), **pines** (8 of 15 shots
bad, cap 4) and **colour** (mean 11.3 limit 10, worst f49 28.1 limit 17); it must also keep skin,
cloth, things, black passing and `compare S02` show the same light.

What session 158 built (all committed):
- `scripts/t15n2-probe.py`: an OFFLINE replica of the three gates, run against
  `shots/still/NNNN.jpg` (remake) vs `reference/frames/NNN.jpg` (original). VERIFIED exact:
  backdrop 135/359 (check: 135), colour mean 11.28 / worst f49 28.0 (check: 11.3 / 28.1),
  pines the same 8 bad shots with the same numbers. Runs in ~4 s for all 117 key frames.
  Usage: `python3 scripts/t15n2-probe.py [--frames 32,39,49] [--shots S02] [--top]`.
  It prints per frame: colour score, worst cell, top/mid/low zone Lab deltas; then the summary
  (colour mean/worst, backdrop off count + every off place with mine/orig hex and Lab delta,
  per-shot pines l/n/w and the bad list).
- All 117 key frames rendered once into `shots/still/` at the check's sampling:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`
  (log out/t15n2-render.log). RE-RENDER after every src change before trusting the probe.
- Base numbers: out/t15n2-probe-base.txt (per-frame table + backdrop off list + pines table).

## What the next session does (the plan, in order)

Iterate with: edit src -> re-render the affected frames (`still f32 f39 f49 --samples 4` etc.) ->
`python3 scripts/t15n2-probe.py --shots S02` (4 s) -> look. Full `check` only at the end (~5 min,
foreground, timeout 600). Do NOT re-run solve-shade.mjs (shade infra is FINAL, see gotchas).

1. **S02 light + sky + glow trees** (the worst frame, 28.1 at f49; S02 shot mean 25.6; the black
   gate's 3 misses are all S02). Diagnosis from the sheets (reference/shots/S02.jpg,
   reference/frames/049.jpg vs shots/still/0032.jpg, 0049.jpg):
   - Sky: my top renders #d7d2d9 (washed cream) vs original #8696b7/#8494b5; the sun glow
     (sunAmt 1.0 + the pow(s,4)*0.12 wash in src/sky.js, sun only ~6 deg off the view axis)
     whites out the whole upper sky. Plan: sunAmt ~0.5-0.75, narrow the wash in sky.js
     (0.12 -> ~0.05; ONLY S02 has sunAmt>0 so it is safe), top darker/bluer (~#6f87b0),
     hor pale pink #c9aeb6 (sky-low target #c6adb3; mine renders #594d75 too dark - but check
     whether that calm point lands on MY tree: at f32 x656 y428 the original has sky above the
     hill, mine may have blurred tree there).
   - Rider: nearly black where the original is warm (portrait f32 cell #232471 vs #603b4b;
     jacket/face too dark and cool). The original lights the rider from the RIGHT (sun behind
     the tree at picture right, warm rim on the hood, warm right side of jacket and face, long
     soft shadow to the lower left). Plan in src/shots/s02.js light: sunPos more to the right and
     less behind (~[2.2, 0.7, -1.0], keeps the shadow to the left), keep sky glow azimuth ~7 deg
     (sunDir [0.12,0.13,-0.99]); warm+raise the fill (fillColor ~#c9a8b8-#e8b49a, fillInt ~0.6-0.9),
     lift hemiInt ~0.95, rimInt ~1.2-1.6 for the hood rim. Watch: the skin gate's medians include
     S02 frames (currently near-perfect) and the black gate (3 misses are S02 - brightening helps).
   - Trees: my S02 "glow" look trees render grey-lavender (pines lightness 19-42 vs original
     33-62, needles a11 b-17 vs a5 b-2). Plan: brighten/de-pink the glow fir (#9d92a2 -> ~#b6aab6
     or lighter) in src/models/tree.js lookMaterials("glow"); the S02 fill warming above also
     pulls the needles off blue.
   - Snow: original snowLit #dac1ce (pale pink); mine renders ~#ad8fad-#ba9db4 (too dark).
     mod.snow 0.92 -> try ~1.0-1.05 and/or the warm fill; watch the shade gate (S02 is not in its
     miss list) and the touch/black gates.
2. **Tree material pass (pines gate, need <= 4 of 8 bad):**
   - Needle-blue family S04/S05/S06/S08 (needles b -7/-13/-10/-21 vs +4/+5/+4/+6): warm the snowy
     fir tint #5b6764 toward green-yellow (~#646b56/#6a6f5a) in lookMaterials; that alone can take
     pines to 4 bad. Verify trees/spruce/black/ things (fir noCut + fillT 0.055 stay).
   - Lightness-too-high family S01/S03/S15 (+ S13/S14 borderline 8.6/10.4): the snowy look's snow
     pillows (#c8c2cf) render too bright at row distance (pines top percentiles +10..+20).
     Darken the pillows ~15% (~#b0aab8); check it does not push the ok shots' lower percentiles
     under the original's (l is mean |diff|) and re-check spruce (snow share is scale-invariant,
     should hold) and trees (L<42 share goes UP - helps S01/S03).
   - S01 (lightness 29/34/43/72/85 vs 12/18/27/42/59, trees gate 13.8% vs 29.3% dark): check which
     look the S01 edge trees use in src/shots/s01.js decor; the original's S01 trees are DARK
     (deep shade) - switch them to the "dark" look if they are not already.
3. **Sky sweep (backdrop gate, the bulk):** per shot adjust mod.sky top/hor so the sky-high and
   sky-low calm points land within 10 Lab. The dome gradient is smoothstep(0.0,0.12,d.y): sky-high
   samples ~uTop, sky-low ~uHor (camera pitch decides the mapping - calibrate per shot, do not
   assume). From out/t15n2-probe-base.txt the worst sky points: S02 (washed), S04 108/114,
   S06 138/162, S07 174/204 (too dark #6488a2 vs #86a3b3), S09 264, S10 348/351 (too bright/green),
   S11 366/392, S12 399, S14 471/487, S15 488/492, S03 60/72/77, S01 9/31, S05 126, S08 239,
   S13 459. Sky-dome changes touch ONLY sky pixels (unlit dome, no env map): safe for every other
   gate except backdrop/colour/skyline-sky-detection (L>38 - do not darken below that).
   Iterate shot by shot: render that shot's key frames, probe --shots Sxx, nudge top/hor.
4. **Snow calm points** (backdrop snow near/far + colour): per-shot mod.snow / light nudges where
   the probe shows them (S06 144/169, S10 309/327, S03 54, S09 258/272, S12 454, S14 464,
   S15 504, S02 32). CAREFUL: the shade gate has 2 of 3 misses used (S01 b, S05 quarter+edges) and
   the touch gate 8/47+8/31 - any snow-light change must be re-checked with a full check.
   Some snow-far misses are PLACEMENT (my tree where the original has snow: S04 96, S05 134,
   S13 463, S06 144, S07 174, S03 51 - dark fir hexes at those points): do not chase those with
   colour; they are T15o/T15z-adjacent; leave them in the miss budget.
5. **Finish:** full `node tools/film.mjs check` (foreground, timeout 600); confirm backdrop <= 72
   off, pines <= 4 bad, colour mean <= 10 and worst <= 17 (the >17 frames now: f49 28.1,
   f126 18.3, f96 17.8, f54 17.7 - S02 fix + S05/S04/S03 sky/light), skin/cloth/things/black/
   trees/forest/touch/shade unchanged-passing; look at `compare S02` sheets (done-when);
   then tick T15n2, rewrite handoff, commit, task_complete.

## Gate semantics that decide work (carry forward)

- backdrop: `calm()` = median Lab of a 48x48 window at each keys.json `calm` point (snow near/far,
  sky high/low; 359 places), miss = Lab distance > 10, need >= 80% within. Probe replicates it.
- pines: fir cells = 20px cells at 360x640 with >= 15% fir-like pixels ((L<46 & |a|<16) or
  (L<60 & a<-5 & b>-4)), <= 5% skip-box coverage, >= 3 of 4 neighbours fir; skip = original boxes +
  covered + remake boxes (probe takes the remake boxes from out/check.json frames[].boxes).
  Per shot over its key frames (S16/S17 excluded): L-histogram percentiles .1/.25/.5/.75/.9 mean
  |diff| <= 12; needles (L<46) median a,b dist <= 7; tree-snow (L>58) median a,b dist <= 8;
  <= 4 shots may miss. Probe replicates it.
- colour: cmp() = 90x160 downscale, 144 cells of 80x80, Lab dist per cell, mean <= 10 over all 117
  key frames, worst frame <= 17. Probe replicates it.
- shade (T15n, FINAL): per shot ground() snow-like pixels below horizon+0.06; darkest tenth/quarter
  L within 8 of original, darkest tenth b within 7, 95th-pct vertical |dL| within x1.8; <= 3 of 15
  miss. NOW 2/14 miss (S01 b -5/-16, S05 quarter+edges 7.0/2.0). r4 denominator read "2 of 14".
- black: <= 4 of 117 frames may have > original+4 points of L<12; NOW 3 (all S02: 32/39/49).
- things: 11 of 12 (ONE margin - any pixel change in a thing's box centre 80% can flip it).
- touch: board 8/47 (budget 14), things 8/31 (budget 9). trees: 2/13 miss (S01 13.8/29.3,
  S03 9.7/22.4 - darkening/snowing the trees helps S01). forest: 2/14 miss (S10 0.54, S15 0.66).
- skin: medians over 32 key frames incl. S02 (hood #54519b/#454684, cheek #c07e6a/#c07e67 -
  near-perfect; do not wreck S02's face while brightening it).
- cloth: jacket #433a80 vs #2c2f6e, trousers #bbb4af vs #a39393, boots #444a7b vs #314373 (18
  frames, <= 13 apart) - S02 light changes do NOT touch other shots' cloth.

## Calibration / gotchas (carry forward + new)

- NEW (s158): the probe's remake boxes for pines skip come from out/check.json (baseline render);
  after big geometry changes re-run check once so they refresh. The probe's stills must be at
  --samples 4 (the check's sampling) - brightness is sample-invariant but keep it consistent.
- NEW (s158): `still`/`strip`/`compare` frame args need the `f` prefix; `--samples` works.
  Re-render ALL key frames with the one-liner in "Current state" after src changes.
- NEW (s158): sky dome is an unlit ShaderMaterial (src/sky.js): per-shot mod.sky {top, hor, cloud,
  cloudAmt, sunDir, sunCol, sunAmt}; gradient smoothstep(0.0,0.12,d.y); glow = uSunCol*uSunAmt*
  (pow(s,80)*1.6 + pow(s,4)*0.12). Only S02 has sunAmt>0. Changing top/hor affects ONLY sky
  pixels (+ backdrop/colour gates); skyline's sky detection needs L>38 - do not darken the sky
  below that.
- NEW (s158): tree looks in src/models/tree.js lookMaterials(): snowy (fir #5b6764 + fillT 0.055 +
  noCut + canopy bounce layer 2, snow pillows #c8c2cf), dark (#24291e fir, #4b4e52 snow), glow
  (#9d92a2 fir, #e9e0e4 snow), lit (map). Snow pillows carry userData.nofill.
- Shade CAP is 1.0 and the fit is FINAL: do not re-run solve-shade.mjs unless a camera or shot-
  layout change invalidates out/shade-pts.json (then delete it and re-fit from a fresh baseline).
- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve
  after ANY head-affecting geometry change (scripts/solve-head.mjs FULL + scripts/type-head.mjs;
  NEVER --only before typing).
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes; jacket keeps #242955;
  boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e; stocking knit albedo #40001c with
  fillT 0.015 / fillCol #8a3a56 (s151) and cuff #cdb5ac fillT 0.012 - do not brighten any of them.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes
  indigo in shade. fill colour for mapped materials = the map's mean colour unless userData.fillCol
  overrides it.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202};
  S08 232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve; the HEAD solve has no such baseline.
- S05 120/134 carry the upright-vs-lean POSE residual (T19's colour clause), face fully visible.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen without re-probing.
- Boot toes point along the board's LOCAL Z; the board's LENGTH axis is its LOCAL X (L 0.88,
  width 0.22, deck origin at the centre, mesh +0.032 y).
- T15w3 portrait cells 32/39 (hood rim over cheek), 339 S10, 204 S07: scripts/portrait-score.py
  ranks variants; the remake box must be RE-MEASURED per pose variant.
- scripts/: solve-shade.mjs (CAP 1.0, FINAL), t15n2-probe.py (NEW gate replica), feet-probe.js,
  things-pool.py, feet-cover.js, feet-occ.js, feet-span.js, feet-diag.js, feet-gate.js,
  size-probe.mjs, solve-head.mjs, type-head.mjs, solve-lean.mjs, portrait-score.py,
  spruce-probe.js, spruce-gate.js, cam-proj2.py, forest-loop.py, t25-under.py, t25-band.js,
  t25-under-remake.js / -rows.js.
- TWO other sessions may run film.mjs against copies AND commit to this repo: never run two checks
  at once, guard with `pgrep -fx "node tools/film.mjs check"`, verify with
  `ps -eo pid,etime,command | grep "[f]ilm.mjs"` before trusting a log; re-read `git log` at
  session start; start Chrome only through tools/film.mjs; never kill by name. A FULL check takes
  ~4-5 min; run it in the foreground with a timeout of 600 s, never background+sleep.
- reference/ is UNTRACKED (68M): a git worktree of an old commit cannot run the check. The film
  page gets HTTP 403 on /reference (only /__bench may read it); out/ IS fetchable from the page.
- The spruce is settled: wide 0.52 (ceiling 0.62), line/quarter/swing all in range. Any future
  silhouette change re-probe with scripts/spruce-gate.js AND re-check trees/forest.
- The crouch channel does NOT reach the body transform: unifyRider overwrites body.position and
  body.quaternion every frame.
- The ground trick (T10b) scales rider.root about the CAMERA by k = (H-a)/(H-h); the effects block
  at the end of applyShot refreshes matrices post-trick and writes the contact patch there;
  `window.__contact` is the debug handle.
- Screen mapping at the grazing cameras: vertical world motion ~240 px/m at 8 m, depth-on-the-snow
  ~15-20 px/m at 8 m; the touch gate's near band is 3..3+max(8,0.05w) px BELOW the measured box
  bottom, hence the contact spot's 0.35 h camera-ward offset.
- Out files: check-t15n2-s158-base.log (this session's baseline), t15n2-probe-base.txt (probe
  base numbers), t15n2-render.log, check-t15n-s157-r4.log (the r4 state = current baseline),
  shades-r2/r3-backup.js + shade-fit-r2/r3-backup.json (old fits), shade-pts.json / shade-fit.json
  (live solver caches).