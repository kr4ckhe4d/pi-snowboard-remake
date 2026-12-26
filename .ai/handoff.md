# Handoff

## Current state

**T15s4 is [x] (session 142).** The close-range spruce no longer reads as flat paddles: src/models/tree.js
gave every bough a jittered 8x4 flat-facet tongue, two fanned sub-tongues and eight needle sprigs (rows
below the top), the frustum body got two extra higher-frequency lobes, the needle texture is lifted ~x1.3
with high contrast but ONLY inside the reference band #454b3e..#565348 (plus #3a4034 gaps), the snowy-look
fir got `userData.fillT = 0.055` + `noCut`, and src/scene.js gained a canopy bounce light (layer 2,
#dfe4d2, 1.5, from above-front) that only the snowy-look fir meshes enable (main.js decor InstancedMesh
fir + tree.js makeTreeModel). Full check out/check-t15s4-s142-run2.log: **trees PASS** (2 allowed misses
S01 12.4/29.3, S03 10/22.4; every other shot ratio 0.67-3.3), **forest PASS** (S10 0.69), **spruce PASS**
(0.45 wide / 0.19 top / 90% white), **black 3/117**, things back to 12, fail set = the seven other-task
lines {extra, map, backdrop, alike, sharp, furrow, colour} identical to the session-start baseline
(out/check-t15s4-s142-base.log), player 60, errors none. f90 canopy needle median 19 -> 29 (original 27),
f240 26 -> 32 (original 31). Residuals (not in the done-when): the S04 left camera-facing bough still
reads plate-like at point-blank; the canopy L spread is narrower than the original's (no lit-needle
tail at S04 because its shade wall puts the camera-facing side in shadow and the canopy light only
adds a little) - T19/T21 review or a future polish.

**run1 of this session failed things 12 -> 14** (zero-headroom cap) for two reasons, both fixed in run2
and both logged in decisions.md: (1) the shadefill albedo cut RISES with fillT and darkened the fir
albedo enough that its shade side picked up blue sky light (#2d336d indigo) inside the board/bauble
boxes - `noCut` on the fir fixes it; (2) out-of-band yellow dashes (#6b685c, #767263) made a second
needle population - band-limited dashes fix it. ANY future fillT/albedo change on a mapped material
re-tests the things cap first.

**The things gate still has ZERO headroom (12 of 12).** Rider OR tree pixel changes can flip it; if
`things` fails after an edit, look at which box gained a cluster before touching things.

## What the next session does

Pick the first `[ ]` task whose deps are `[x]`: T15s2b (S12 shade bands), T15r (map), T17-T22, T23 (S04
decor wall behind the snowman), T24 (portrait leftovers), T05c (gated on T15/T19/T20/T21). T15s4 is
closed. The spruce model is now shared by every snowy-look tree of every shot: after ANY tree.js or
scene.js canopy-light change run the FULL check and diff trees/forest/spruce/black/things/colour.

## The canopy light, as built (do not rebuild)

- `canopy` DirectionalLight in buildScene (scene.js), `layers.set(2)`, position (-5, 7, 8), intensity
  1.5, color #dfe4d2. Only objects carrying layer 2 see it: the fir InstancedMesh of `look === "snowy"`
  (main.js decorGroup) and the stage tree's fir mesh (makeTreeModel). Dark/glow/lit looks and every
  non-fir part are untouched on purpose (S01/S12 walls need their dark share; S02's glow trees stay
  backlit).
- It exists because the close canopy faces sit in the shade walls' shadow where only the uniform fill
  emissive shows - a flat plate. The light gives those faces normal-dependent light so the facet and
  sprig break-up and the texture mottle read.
- fir material: `fillT 0.055` (shade needles land near the original's shade) AND `noCut` (without it
  the cut darkens the albedo and the shade side goes indigo - things gate).

## The portrait scorer, as built (scripts/portrait-score.py - reuse, do not rebuild)

- `python3 scripts/portrait-score.py ORIG.jpg o0 o1 o2 o3 REMAKE.jpg r0 r1 r2 r3` prints the gate's cell-by-cell
  head distance (HEAD polygon mask, 24x24 cells, R=2 near-shift, symmetric Lab distance on 8x8 block means).
- Replicates the gate within ~0.2 WHEN fed the gate's own boxes (39: 15.38 vs 15.5; 204: 15.21 vs 15.1;
  348: 14.91 vs 14.9). GOTCHA: for a pose variant the remake box MUST be re-measured (project the head
  vertices with an eval like /tmp/hb.js: walk F.objects.head meshes, v.z < -cam.near, project, min/max;
  the cull sign is v.z < -near, not >). Scoring a variant with the OLD box mispredicted 204 and the 339
  combo. Rank with it, verdict with `check`.
- Face-gate headroom for a nudge: read remake T frac from the same eval vs keys.json face; non-side frames
  need |x-w0|<=0.13 and |y-w1|<=0.13 and |tilt-w2|<=15; SIDE frames (w0<0.03 or >0.97) only need front >= -0.8.
  headTilt changes image tilt with a sign and gain that only measurement reveals.

## The size probe, as built (scripts/size-probe.mjs - reuse, do not rebuild)

- Modes: full (all key frames of S03/S04/S05/S07/S08/S10/S12 with a whole head), `--fail`, `--r2`, `--r3`.
  Reads `mod.rider.build(f)` / `.headLift(f)`; patches headLift in-page for sens.
- `k = sqrt(remake_head_area/original_head_area)`; gate x0.86-1.16, 5 may miss. build scales the WHOLE rider
  about the root; headLift shifts the camera ray (positive = head LOWER); coupled and NON-LINEAR - correct
  in small steps, re-measure, never one big jump. Typed: s04 84 -0.129/0.77; s05 120 0.162/1.24, 126 0.282/1.56,
  134 0.115/1.20 (+135 hold 0.115); s08 231 0.133/1.03; s10 342 0.28/1.2; s02 32 -0.121/0.8.

## The head solve, as built (scripts/solve-head.mjs - reuse, do not rebuild)

- `node scripts/solve-head.mjs` solves all 85 face frames (~15 s); `--only`/`--chunk` exist (NEVER `--only`
  before typing - partial file). Writes out/solve-head.json (GITIGNORED). `node scripts/type-head.mjs`
  replaces the three `// T15b head solve` blocks (`--dry` previews). s138/s139: face 85/85.
- Re-solve after ANY head geometry, unifyRider, build or headLift change. Rig facts (verified f120): head world
  rotation = `B * hq`, B = rootWorldQuat * root.userData.baseQuat; marker offset `w = faceMark.position - cHead`;
  head pivots about its MIDDLE.
- T15w3 typed pose deviations from the solve (348 headTurn 2.05) are post-solve residuals: the solve does not
  know about them; re-running type-head.mjs WOULD revert 348 to 1.434. If the gaze is ever re-solved, re-type
  348's deviation after (or accept 348 going back over 14.5 and re-nudge).

## The lean solve, as built (scripts/solve-lean.mjs - reuse, do not rebuild)

Phase 2 types on the bc44908 baseline ONLY (`git checkout bc44908 -- src/shots` first). Not needed unless the
board channels change.

## Gate semantics that decide other work (verified by reading tools/film.mjs)

- portrait: median <= 11.2 over 82 key frames, at most 9 cells over 14.5 (6 now). skin 12 per spot (hood margin
  is THIN: render #56519c vs #454684 - do NOT lift the hood more).
- legs q2 = angle(hem->boots, board deck normal) <= 70, 8 misses may; spin window 346-360 measured 8-44 with
  follow gain 0.35. neck: hem->head within 12%, 5 may miss (0 now). rider k x0.86-1.16, 5 may miss (0 now).
  goggles 0.12/1.2/1.4, 4 may miss (0 now). face 0.13/15deg/0.88 (85/85; ONE miss is tolerated by the gate but
  T15w-style Done-whens demanded 85/85 - do not spend the miss).
- stance 17/517. place p50 1.1 / p90 2.7. size 98%. ground 2/242 (S08 232 own), boots 259/259.
- `things` (12 misses, ZERO headroom) and `alike` (8/8 fail, pre-existing) are the things-colour lines; `build`
  PASSES (mittHw 0.17, boots 0.33, hem-to-head 1.13).
- trees gate: per shot (orig dark >= 5) remake dark >= 0.5 x original dark, 2 misses may (now S01+S03). scan.dark
  counts L<42 pixels above the horizon; firs() (forest) detects fir green as (L<46 & |a|<16) || (L<60 & a<-5 &
  b>-4) in 40px cells. The original's ROW-DISTANCE needles are mostly ABOVE 42 (orig f384 median 41) - do not
  read that as license to brighten rows: our dark share is coverage-driven and S01/S03 already spend the miss
  allowance.
- spruce gate: stage tree wide W/H in [0.4,0.62] (now 0.45), top-sixth width <=0.3 (0.19), top-sixth bright
  (L>62) share >=0.75 (90%). The sprigs must stay OUT of the top row (i === T-1) or the tip darkens.
- Failing lines: extra, map, backdrop, alike, sharp, furrow, colour (other tasks' work).

## Probe workflow (reuse)

- `node tools/film.mjs compare S05 S06 S10 S13 --zoom rider` writes one sheet per shot per frame group;
  `--zoom board`/`--zoom snowman` exist; `compare f339 f348` writes moments-1; `strip S07`; `still f60 --samples 48`;
  `object tree` writes shots/object/tree.jpg.
- Open sheets with read and name the three biggest differences. A FULL check takes ~3-5 min:
  `nohup node tools/film.mjs check > out/... &` as its OWN command (a `&&` chain before `&` dies with the tool
  call), then poll the log. Never start a check while an edit is pending.
- `node tools/film.mjs eval "<js>" --t <f/30>` is fast; frame->seconds is f/30. eval takes ONE expression (no
  trailing `;`): `(window.__film.stage('tree',0,8), 'ok')`.
- Needle statistics that worked (PIL): mask (G>R+3)&(G>B+1)&(8<L<62), report L med/p25/p75/p90 and frac L<42
  against reference/frames/<f>.jpg; the gate's own dark share is in out/check.json frames[].scan.
- A/B a model change without a full check: render 3-4 stills, `git stash`, render again, `git stash pop`, diff
  the bboxes (session 142 used this to prove the board's indigo came from tree pixels, f351 diff 0).

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve.
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set; watch
  face/portrait/place/skin/neck/things.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes - do not revert blindly; the jacket keeps
  #242955 (cloth gate). Boot albedo is #182545 (T15x) with fillT 0.045 / fillCol #3a3f5e - cloth boot median
  #3f467a vs target #314373, do not brighten it back.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234 ground
  misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve. The HEAD solve has no such baseline.
- S05 120/134 still carry the upright-vs-lean POSE residual (T19's colour clause), but the FACE is fully visible.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen the follow window or raise the
  gain without re-probing q2 at 344-362.
- The boot's toes point along the board's LOCAL Z (the width axis) - a rig convention the gates accept; do not
  "fix" the stance inside polish tasks without a new task.
- T23 still open: the S04 decor stands a dark spruce wall behind the snowman at f96-114 where the original shows
  bright snow; it is what the snowman's things/alike cells sit on. NOTE session 142: the snowy-look decor trees
  behind things boxes now read brighter/greener than at baseline - if things flips after a tree change, the
  snowman's wall and the bauble/board boxes are the first places to look.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes indigo in
  shade (session 142). fill colour for mapped materials = the map's mean colour.
- The spruce's wide is 0.45 against the 0.4 floor: any silhouette WIDENING (bigger sprigs, wider tongues) eats
  the margin - probe with scripts/spruce-probe.js before a full check.