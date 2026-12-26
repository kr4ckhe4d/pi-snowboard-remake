# Handoff

## Current state (session 160 end)

**T15n2 is [~] PARTIAL.** src is committed-on-top of d3f72c0 (this session's sky edit is in the
working tree, commit it). `node tools/film.mjs check` was run TWICE this session:
- with the sky edit (out/check-t15n2-s160.log) and with it reverted (out/check-t15n2-s160-revert.log).
  Both give the SAME 12-fail set: behind, extra, cloth, map, backdrop, skyline, pines, alike, sharp,
  furrow, track, colour. Only the backdrop COUNT differs (111 with sky vs 133 reverted). So the sky
  edit is SAFE (touches only the backdrop count) and worth keeping: **backdrop 133 -> 111** (need <= 72).

Session 160 did (all committed or about to be):
- **scripts/t15n2-pipe.py** - the render pipeline as a transfer function on the sky shader's linear
  output (typed sRGB hex -> three sRGB->linear -> exposure 1.1 -> aces -> contrast 1.02 -> sat 1.05 ->
  sRGB). VALIDATED exact: median 0.5 Lab on 84 pure-sky points (rendered still vs pipeline(typed top)).
  Exceptions are S02 (sun glow) and a few cloud/haze points. Gives `pipeline_hex` and `lab`/`lab_d`.
- **scripts/t15n2-skyfit.py** - per-shot Levenberg-Marquardt fit of mod.sky top (and optionally hor)
  against the original's sky calm-point colours, blend = smoothstep(0,0.12,d.y) in LINEAR space.
  Top-only is the safe mode (`--fit-hor` goes extreme and wrecks the horizon). Writes out/t15n2-skyfit.json.
- **out/t15n2-dy.json** - d.y (elevation) at all 166 sky calm points, measured by unprojecting the
  camera (eval). sky-high: d.y 0.12-0.38 (pure top). sky-low: median 0.09 (84% top + 16% hor).
- Applied the top-only fit to the 7 shots where it helps: S01 #7d889a, S03 #a3a9bb, S06 #9cb2c4,
  S07 #687f8f, S09 #708693, S10 #6e8499, S13 #8a9bad (hor left at its pale default). Backdrop 133->111.

**DISCOVERED (pre-existing, NOT caused by this session): `cloth` FAILS.** jacket #362850 vs original
#2c2f6e (15 apart, limit 13); trousers/boots also read off. It passed at s158 (#433a80) but session 159
changed src WITHOUT a full check, and cloth has failed since. It fails identically with and without the
sky edit. All of 159's changes are S02-scoped (s02 light, jacket emissive #4a3644@0.42, tree glow, sky
disc, fillPos default [5,3,-2] == scene.js), yet the 18-frame median moved #433a80 -> #362850 (darker,
more purple). Root cause NOT found. Suspects: the S02 jacket emissive leaking, or the S02 light. FIX IT
FIRST next session (it is in T15n2's done-when): try disabling the S02 jacket emissive and re-check, or
re-measure the jacket per frame to see which frames moved.

## What the next session does (the plan, in order)

Iterate with: edit src -> `node tools/film.mjs still <keys> --samples 4` -> `python3
scripts/t15n2-probe.py [--shots Sxx] [--top]` (~4 s) -> look at stills/crops. Full `check` only at the
end (foreground, timeout 600). Do NOT re-run solve-shade.mjs. Re-render the affected frames after every
src change (stills go stale).

1. **FIX `cloth` (pre-existing regression from 159).** Reproduce with a check (or eval the jacket pixels
   at the cloth frames). Isolate: (a) set the S02 jacket emissive intensity to 0 in main.js applyLight and
   re-check; (b) if still off, the S02 light (sunInt 5.4 / fill / hemi / amb) - but cloth is a 18-frame
   median so an S02-only change moving it means S02 frames dominate the median; measure the jacket colour
   per cloth frame. Bring the jacket back toward #433a80 (indigo, <= 13 from #2c2f6e). Do NOT change the
   jacket albedo globally (#242955, cloth-constrained).
2. **Backdrop 111 -> <= 72.** The remaining 111 split into TWO pools:
   - **~39 sky-low misses are MY TREES occluding sky the original leaves open** (verified by crops:
     out/t15n2-skylow-crops.png - S01 f31, S04 f78-119, S06 f135-144, S07 f180, S09 f240-272, S12 f399,
     S13 f455 all show a tree where the original shows sky/hills). Sky-COLOUR cannot fix these; they need
     the occluding tree shrunk/moved back. RISKY: `trees` is at budget 2/13 and `forest` 2/14, `skyline`
     fails. Move trees only where it does not reduce the dark-fir share.
   - **~34 pure-sky colour misses** (within-shot sky variation a single gradient cannot fully match, plus
     occlusion). The top-only fit already took what a per-shot gradient can; a steeper/2-stop gradient in
     src/sky.js could match shots like S10/S15 whose original sky darkens strongly with elevation, but that
     is a model change - try only if the simple fit is not enough.
   - **~40 snow far/near** - some placement (tree over snow: S04 96, S05 134, S13 463, S06 144, S07 174,
     S03 51, S01 0 = banner post), some colour (per-shot mod.snow / light). CAREFUL: shade gate 2/14 miss
     budget, touch 8/47+8/31.
3. **Pines 7 -> <= 4 bad** (cap 4). Two families (out/check pines line):
   - needle-blue S04/S05/S06/S08 (needles b -7/-13/-10/-21 vs +5/+4/+4/+6): warm the snowy fir tint
     #5b6764 toward green-yellow (src/models/tree.js lookMaterials snowy branch, ~#6a6f5a) AND/OR the
     needleTexture dashes. Needs a 12-27 Lab shift - the tint alone may not be enough; the needles render
     blue because they sit in blue sky shade. VERIFY `trees` (at budget 2/13) and `forest` and `spruce`
     after: warming fir changes L and the dark share.
   - lightness-too-high S01/S03/S15 (+S13/S14 borderline): darken the snowy snow pillows #c8c2cf ~15%
     (~#b0aab8). Watch the ok shots' lower percentiles.
   - Re-render ALL 117 keys after these GLOBAL material changes (one-liner below) and re-probe pines.
4. **Colour** mean 11.1 (limit 10), worst f526 18.9 (S16, limit 17). The S16/S17 closing-map frames own
   most of the mean - that is T15r's territory, not T15n2's. Leave unless the sky/snow work lifts it.
5. **Finish:** full `node tools/film.mjs check` (foreground, timeout 600); confirm backdrop <= 72, pines
   <= 4, cloth/skin/things/black/trees/forest/touch/shade unchanged-passing; look at `compare S02`; then
   tick T15n2, rewrite handoff, commit.

Re-render all 117 key frames after global changes:
`node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`

## Gate semantics (carry forward)

- backdrop: calm() = median Lab of 48x48 window at keys.json calm points (359 places), miss = Lab > 10,
  need >= 80% within. Probe replicates exactly.
- pines: fir cells 20px @360x640, per shot over key frames (S16/S17 excl): L-hist percentiles
  .1/.25/.5/.75/.9 mean |diff| <= 12; needles (L<46) median a,b <= 7; tree-snow (L>58) <= 8; <= 4 shots
  may miss. Skip boxes from out/check.json.
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10, worst frame <= 17.
- cloth: jacket/trousers/boots rendered medians over 18 key frames, each <= 13 Lab from the original
  (jacket #2c2f6e, trousers #a39393, boots #314373). CURRENTLY FAILING (jacket 15).
- shade (T15n FINAL): 2/14 miss (S01 b, S05 quarter+edges); cap 3. Blobs are pixel-dead in S02 (s159).
- black: <= 4 of 117 frames; was 2 (S02 49, S08 222).
- things 11/12, touch 8/47+8/31, trees 2/13 (S01 13.8/29.3, S03 9.7/22.4), forest 2/14 (S10 0.54, S15 0.66).
- skyline: needs the sky detected at L>38; do not darken the sky/horizon below that.

## Calibration / gotchas (carry forward + NEW)

- NEW (s160): the render pipeline transfer function is EXACT (0.5 Lab) - see scripts/t15n2-pipe.py. Use it
  to invert target sky colours. The sky gradient saturates at d.y=0.12, so sky-low calm points (d.y~0.09)
  are 84% top + 16% hor; `hor` only strongly affects d.y<0.06. Keep hor pale for skyline.
- NEW (s160): ~39 of the backdrop sky-low misses are tree OCCLUSION (my tree over the original's sky), not
  colour. Crops in out/t15n2-skylow-crops.png. Sky-colour sweeps cannot fix them.
- NEW (s160): `cloth` regressed in session 159 (never full-checked). Pre-existing, not the sky's fault.
- NEW (s159): three r187 has NO per-object light masking (lights collected only if
  light.layers.test(camera.layers)); layer-1 rim / layer-2 canopy / new layer lights are DEAD. Use global
  lights or material emissive.
- NEW (s159): S02 shade blobs produce ZERO pixel change; the shade gate passed via walls-out + wobble.
- NEW (s159): S02 jacket fix = per-shot emissive on rider.jacketMat (#4a3644 @0.42 S02 only, reset to 0
  elsewhere in applyLight). Jacket albedo #242955 is red-starved; do not brighten it globally (cloth).
- NEW (s159): S02 camera frustum h-half ~8.5 deg (fov 30 portrait); foreground at z -1..-3 is off-frame.
- Sky dome = unlit ShaderMaterial (src/sky.js), gradient smoothstep(0.0,0.12,d.y); per-shot mod.sky
  {top,hor,cloud,cloudAmt,sunDir,sunCol,sunAmt}. Only S02 has sunAmt>0.
- Tree looks in lookMaterials(): snowy (fir #5b6764 + fillT 0.055 + noCut, snow pillows #c8c2cf nofill),
  dark (#24291e/#4b4e52), glow (fir #a89e94 + warm emissive, snow #d8d2dc + emissive), lit (map).
- shadefill: fillT raises the albedo cut; mapped material with raised fillT and no noCut goes indigo in
  shade; fill colour = map mean unless userData.fillCol.
- hood albedo #2e3362, carve #331e2a, jacket #242955, boot #182545 fillT 0.045 fillCol #3a3f5e,
  stocking knit #40001c fillT 0.015 fillCol #8a3a56, cuff #cdb5ac fillT 0.012 - do not brighten.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting geometry change; NEVER
  --only before typing. unifyRider is shared rig code. LEAN solve only on bc44908 baseline.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234 ground
  misses baseline-own. Lit-label recipe unchanged. Spin follow gain 0.35 keeps q2 8-44 (cap 70). Boot toes
  along board LOCAL Z, board LENGTH = LOCAL X. T15w3 portrait cells 32/39, 339, 204: scripts/portrait-score.py.
- scripts/: solve-shade.mjs (FINAL), t15n2-probe.py (gate replica), t15n2-pipe.py + t15n2-skyfit.py (NEW),
  feet-probe.js, things-pool.py, spruce-gate.js, cam-proj2.py, forest-loop.py, t25-*, solve-head/type-head/
  solve-lean, portrait-score.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once
  (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git log at
  start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min foreground
  timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check. Page gets HTTP 403 on
  /reference; out/ is fetchable. shots/ and out/ are gitignored.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- Crouch channel does NOT reach body transform (unifyRider overwrites). Ground trick (T10b) scales
  rider.root about the CAMERA by k=(H-a)/(H-h); effects block refreshes matrices post-trick;
  window.__contact debug handle. Grazing cameras: vertical world motion ~240 px/m at 8 m; touch near band
  3..3+max(8,0.05w) px below box bottom; contact spot 0.35 h camera-ward.
- Out files: check-t15n2-s160.log + check-t15n2-s160-revert.log (this session), check-t15n2-s158-base.log
  (baseline), t15n2-probe-base.txt, t15n2-dy.json, t15n2-skyfit.json, t15n2-skylow-crops.png,
  shade-pts.json / shade-fit.json (solver caches).