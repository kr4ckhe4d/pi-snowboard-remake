# Handoff

## Current state (session 161 end)

**T15n2 is [~] PARTIAL.** Two things landed, one verified and one NOT:

1. **CLOTH FIXED and verified** (commit b3243a6). Root cause (also diagnosed by Claude's external
   note in tasks.md): `shadefill.js` `fillMat()` writes a non-black emissive (own colour x k) onto
   jacketMat at build and leaves `emissiveIntensity` at 1; session 159's `applyLight` else-branch
   set `emissiveIntensity = 0` for every non-S02 shot, killing the lift while shadefill's albedo
   cut stayed -> jacket #362850 (15 apart). Fix: shadefill records `userData.fillEm` (the fill's
   emissive) and `applyLight` restores it with intensity 1 outside S02. Gate replica
   `scripts/t15n2-cloth.py` (+ `t15n2-cloth-all.js` batched eval for the probe positions,
   `out/t15n2-cloth-pos.json`): jacket #433980 vs #2c2f6e = **7.8** (limit 13), trousers 12.3,
   boots 5.1. s158's passing #433a80 is back.
2. **Backdrop occlusion first pass - ON DISK, NOT CHECK-VERIFIED.** New infra this session:
   - `window.__dbg = { decorCache, scene, camera, THREE }` in main.js (debug handle, keep).
   - `scripts/t15n2-probe.py` now dumps every miss point to `out/t15n2-misses.json` (111 pts).
   - `scripts/t15n2-raycast.js` (eval, ~40 s): raycasts each miss point at the visible decor group
     and names the covering tree/hill. Result: **48 of 111 misses are my trees over open sky/snow,
     63 are colour** (`out/t15n2-raycast.json` = before, `out/t15n2-raycast2.json` = after edits).
   - Decor edits in s01 s03 s04 s05 s06 s07 s09 s11 s12 s13 s14 s15 (push-back / shrink / one d.f
     window on s15 [7.2,8.2] -> f[490,496]): raycast2 shows **13 of the 48 cleared**
     (S03 2, S04 3, S06 3, S07 3, S12 1, S13 1). The other 35 still show a tree - in dense rows a
     push-back only exposes the NEXT tree (S04 f90 now hits -0.4,-14.5; S11 f366 now the far row
     -7,-45; S09's wall still fills 240-272).
   - **The compare sheets are the diagnosis**: `shots/compare/moments-1.jpg` (f90 f108 f144 f264,
     looked at): my S04 wall is a packed pillow wall filling the whole sky vs the original's sparse
     soft trees with big sky gaps; my S09 at f264 is a picket wall across the full width vs the
     original's open snow + hills + one tree right. The rows are too DENSE and too CLOSE, not just
     too tall. Expect backdrop ~99 (112-13) until the walls are thinned.
   - NO full check has run since the decor edits, and shots/still/ holds a MIX: f90 f108 f144 f264
     f384 are post-edit, the other 112 key frames are PRE-edit. Re-render all 117 before probing.

Baseline this session: `out/check-t15n2-s161-base.log` (tree = fcf71ab): **17 of 61 fail** =
s160's 12 (behind, extra, cloth, map, backdrop 112, skyline, pines, alike, sharp, furrow, track,
colour 11.1/18.9) + 5 NEW gates from 77df8bc (ground 230/242, joined 188/259, hem 19/73, calm
15/419, spruce) which belong to T26/T27/T28 and never passed - not this task's. cloth is now fixed
so the next check should show 16 of 61 (backdrop ~99, colour unchanged) IF nothing regressed.

## What the next session does (the plan, in order)

Iterate with: edit src -> `node tools/film.mjs still <keys> --samples 4` -> `python3
scripts/t15n2-probe.py` (~4 s; also re-dumps out/t15n2-misses.json) -> `node tools/film.mjs eval
"$(cat scripts/t15n2-raycast.js)" --t 0` (~40 s, refreshes out/t15n2-raycast.json) -> look at
compare sheets. Full `check` only at the end (foreground, timeout 600). Do NOT re-run
solve-shade.mjs.

1. **Re-render all 117 key frames** (one-liner in "Calibration"), then probe: confirm backdrop
   ~99 and that the 13 cleared points stayed cleared; confirm colour/cloth numbers.
2. **Full check** to verify the decor edits did not regress `trees` (2/13 miss budget), `forest`
   (2/14) or `skyline`, and that cloth passes in the gate (replica says 7.8). If trees/forest
   regressed, soften the corresponding decor edits (the s161 comments mark every changed line).
3. **Backdrop 99 -> <= 71 (need <= 71 misses).** The remaining 35 tree-occlusions (list in
   out/t15n2-raycast2.json, "still tree"): thin the walls per the compare diagnosis - REMOVE trees
   from the rows where the original shows open sky (S04 right half 78-119, S09 240-272 right half,
   S11 left 366-392, S06 135-169, S13/S14 near rows) or sink+shrink them so crowns drop below the
   calm points; d.f-window a tree off ONLY where its forest cells are false positives (the calm
   point IS sky there). Then the 63 colour misses: per-shot sky top re-fit with scripts/t15n2-skyfit.py
   (validated pipeline t15n2-pipe.py, 0.5 Lab) for the shots whose sky reads off in BOTH directions
   is a model change - prefer per-shot top/hor first; snow misses via per-shot mod.snow/light.
   CAREFUL: shade gate 2/14 miss budget (cap 3); skyline needs sky detected at L>38.
4. **Colour** mean 11.1 (limit 10), worst f526 18.9 (limit 17, S16 = T15r's frames). The sky/snow
   work should lift it; if f526 stays >17 after that, it is T15r's - note it and finish.
5. **Finish:** full `node tools/film.mjs check`; confirm backdrop <= 71, cloth/skin/things/black
   pass, trees/forest/skyline no worse than baseline; `compare S02` looked at; tick T15n2,
   rewrite handoff, commit.

## Gate semantics (carry forward)

- backdrop: calm() = median Lab of 48x48 window at keys.json calm points (359 places), miss = Lab > 10,
  need <= 71 misses (0.2*359=71.8). Probe replicates exactly (111 vs check 112 = 1-pt render variance).
- pines: NOT T15n2's any more - moved to T28 by the commissioner (tasks.md). Leave alone.
- cloth: jacket/trousers/boots rendered medians over 18 key frames (21 49 90 162 222 258 300 309
  321 399 471 477 483 492 498 504 507 510), each <= 13 Lab; dots = 8x8 patch per-channel sorted[32];
  overall = sorted[floor(n/2)] per channel. Replica: scripts/t15n2-cloth.py.
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10, worst frame <= 17.
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3.
- black: <= 4 of 117 frames; was 2 (S02 49, S08 222).
- things 11/12, touch 8/47+8/31, trees 2/13 (S01 13.9/29.3, S03 9.7/22.4), forest 2/14 (S10 0.54,
  S15 0.66) - decor edits must not add a third trees/forest miss.
- skyline: needs the sky detected at L>38; do not darken the sky/horizon below that.
- NEW gates from 77df8bc (T26/T27/T28, failing at baseline, never passed): ground wants the board
  0.015-0.1 BELOW the snow (230/242 fail), joined (head-hem width >= 0.6 head, 188/259), hem
  (19/73), calm (head slerp between keys, 15/419), spruce (top outline <= 16% draw-in).

## Calibration / gotchas (carry forward + NEW)

- NEW (s161): the shadefill/applyLight contract - shadefill.fillMat writes m.emissive and records
  userData.fillEm; ANY per-shot emissive override must restore fillEm outside its shot, never zero
  intensity (that was the cloth bug). jacketMat.userData.fillT = 0.02; albedo #242955 is
  red-starved - do not brighten it globally.
- NEW (s161): window.__dbg = { decorCache, scene, camera, THREE } in main.js for raycasts;
  scripts/t15n2-raycast.js raycasts miss points at the visible decor group and names the covering
  instance position. In dense rows push-back exposes the next tree - thin rows instead.
- NEW (s161): compare f90/f108/f144/f264 (shots/compare/moments-1.jpg): my S04/S06/S09 walls are
  denser/closer than the original's sparse trees. The s161 decor edits are marked with comments.
- NEW (s160): the render pipeline transfer function is EXACT (0.5 Lab) - scripts/t15n2-pipe.py.
  The sky gradient saturates at d.y=0.12, so sky-low calm points (d.y~0.09) are 84% top; `hor`
  only strongly affects d.y<0.06. Keep hor pale for skyline.
- NEW (s160): `cloth` regressed in session 159 (fixed s161); pre-existing, not the sky's fault.
- NEW (s159): three r187 has NO per-object light masking (lights collected only if
  light.layers.test(camera.layers)); layer-1 rim / layer-2 canopy / new layer lights are DEAD.
- NEW (s159): S02 shade blobs produce ZERO pixel change; the shade gate passed via walls-out + wobble.
- NEW (s159): S02 jacket fix = per-shot emissive on rider.jacketMat (#4a3644 @0.42 S02 only,
  fillEm restored elsewhere). S02 camera frustum h-half ~8.5 deg (fov 30 portrait).
- Sky dome = unlit ShaderMaterial (src/sky.js), gradient smoothstep(0.0,0.12,d.y); per-shot mod.sky
  {top,hor,cloud,cloudAmt,sunDir,sunCol,sunAmt}. Only S02 has sunAmt>0.
- Tree looks in lookMaterials(): snowy (fir #5b6764 + fillT 0.055 + noCut, snow pillows #c8c2cf
  nofill), dark (#24291e/#4b4e52), glow (fir #a89e94 + warm emissive, snow #d8d2dc + emissive),
  lit (map). shadefill: fillT raises the albedo cut; mapped material with raised fillT and no noCut
  goes indigo in shade; fill colour = map mean unless userData.fillCol.
- hood albedo #2e3362, carve #331e2a, jacket #242955, boot #182545 fillT 0.045 fillCol #3a3f5e,
  stocking knit #40001c fillT 0.015 fillCol #8a3a56, cuff #cdb5ac fillT 0.012 - do not brighten.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change;
  NEVER --only before typing. unifyRider is shared rig code. LEAN solve only on bc44908 baseline.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234
  ground misses baseline-own. Lit-label recipe unchanged. Spin follow gain 0.35 keeps q2 8-44
  (cap 70). Boot toes along board LOCAL Z, board LENGTH = LOCAL X. T15w3 portrait cells 32/39,
  339, 204: scripts/portrait-score.py.
- scripts/: solve-shade.mjs (FINAL), t15n2-probe.py (gate replica + miss dump), t15n2-pipe.py +
  t15n2-skyfit.py, t15n2-cloth.py + t15n2-cloth-all.js + t15n2-cloth-positions.js (cloth replica),
  t15n2-raycast.js (occlusion raycast), feet-probe.js, things-pool.py, spruce-gate.js, cam-proj2.py,
  forest-loop.py, t25-*, solve-head/type-head/solve-lean, portrait-score.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check. Page gets HTTP 403 on
  /reference; out/ is fetchable. shots/ and out/ are gitignored.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- Crouch channel does NOT reach body transform (unifyRider overwrites). Ground trick (T10b) scales
  rider.root about the CAMERA by k=(H-a)/(H-h); effects block refreshes matrices post-trick;
  window.__contact debug handle. Grazing cameras: vertical world motion ~240 px/m at 8 m; touch
  near band 3..3+max(8,0.05w) px below box bottom; contact spot 0.35 h camera-ward.
- Out files: check-t15n2-s161-base.log (s161 baseline, 17/61), check-t15n2-s160.log + -revert.log,
  t15n2-probe-s161.txt + -top.txt, t15n2-misses.json, t15n2-raycast.json + raycast2.json,
  t15n2-cloth-pos.json, t15n2-dy.json, t15n2-skyfit.json, t15n2-skylow-crops.png,
  shade-pts.json / shade-fit.json (solver caches).
- Re-render all 117 key frames after global changes:
  `node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`