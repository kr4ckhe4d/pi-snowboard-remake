# Handoff

## Current state (session 159 end)

**T15n2 is [~] PARTIAL.** Committed 7166711 on top of 9e38200. `node tools/film.mjs check` has NOT
been run this session (only the offline probe). Baseline fail list (11): behind, extra, map,
backdrop, skyline, pines, alike, sharp, furrow, track, colour. T15n2 owns **backdrop** (135 of 359
places off, need <= 72), **pines** (8 bad shots, cap 4), **colour** (mean 11.3 limit 10, worst
f49 28.1 limit 17); must keep skin/cloth/things/black passing and `compare S02` show the same
light.

Session 159 did S02 only (the worst frame), all committed:
- **S02 colour shot mean 25.6 -> 15.2** (f32 23.5->13.1, f39 25.0->14.7, f49 28.0->17.8; cap is
  worst-frame <= 17, so f49 is 0.8 over), **pines S02 BAD -> ok** (l 5.2, needles d5, snow d8),
  backdrop S02 4/9 -> 3-5/9 off (snow far 49 #ac8fbc vs #7b7ea5, sky low 32 #e9dddb vs #c6adb3,
  snow near 32 -6/+9).
- src changes: `src/sky.js` sun disc pow(80)*1.6 -> pow(1500)*2.5 + NEW mid lobe pow(64)*0.3 +
  wash 0.12 -> 0.05 (only S02 has sunAmt>0); `src/shots/s02.js` sky top #647fa4 hor #b09aa8
  sunAmt 0.7 sunDir elev 0.15, snow 1.0, sunPos [2.2,0.7,-1.0] sunInt 5.4, hemiInt 1.1, skyInt
  0.95 skyPos [-3,6,2], fill #d9a8b4 0.9 fillPos [-3,2.5,4], ambInt 0.32, rimInt 1.9 (DEAD, see
  gotchas), decor: LEFT tree [-1.7,-11] s1.1 look **snowy**, right [1.25,-12] s1.1 glow, edge
  [2.4,-15] s0.9 glow, left hill [-4.5,-26] s2.8; `src/models/tree.js` glow fir #a89e94 +
  emissive #4d4438@0.5, snow #d8d2dc + emissive #5a5058@0.5, wood emissive; `src/models/capybara.js`
  exports jacketMat; `src/main.js` applyLight: fillPos support + per-shot jacket emissive
  (#4a3644 @0.42 in S02, 0 elsewhere); `src/shades.js` two extra S02 blobs added (see DEAD below).

## What the next session does (the plan, in order)

Iterate with: edit src -> `node tools/film.mjs still f32 f39 f49 --samples 4` (or the shot's keys)
-> `python3 scripts/t15n2-probe.py --shots S02 --top` (~4 s) -> look at the stills. RE-RENDER the
affected frames after every src change (stills go stale!). Full `check` only at the end (foreground,
timeout 600). Do NOT re-run solve-shade.mjs.

1. **Find why the S02 shade blobs are pixel-dead** (NEW discovery): a 6 m blob at strength 0.85
   vs 0 changed NOTHING (bottom snow identical #ac8fbb/#ab90bd/#b497bf). The uShade* block lives
   in the same ground-shader `.replace("#include <map_fragment>", ...)` string as the T25 contact
   shade (which IS visible). Test whether blobs are dead everywhere: temporarily zero S01's big
   blobs and render an S01 frame, or inspect `uShadeN`/`shadeA` via a debug handle. If dead, the
   shade gate passes WITHOUT blobs (walls-out + wobble 0.021 did it) and the S02 lower shade band
   (f49 cells x360 y840 dL+41, x440 y920 dL-33, x520 y760 dL-37) needs another route (contact
   rects? hills? accept as miss). If alive, the two added S02 blobs ([-0.45,-4.5,350,1.6,0.9,0.85],
   [-0.15,-3.4,340,1.1,0.7,0.65]) are meant to fill the band left of the rider shadow. NOTE the
   S02 frustum is narrow (h-half ~8.5 deg): foreground blobs must sit at z -3..-6.
2. **f49 <= 17** (colour worst gate). Remaining biggest f49 cells (probe --top / recompute like
   the session-159 decomposition): x40 y440 d54-60 (left tree: mine bright pillows, original dark
   fir gaps - the left tree is already "snowy"; try darker pillows or accept), jacket cluster
   x200-520 y600-760 d40-50 (albedo-limited; emissive 0.42 may go to 0.55 but the RIGHT side is
   already too bright - sun 5.4 vs 6.4 is the trade), x120 y200 d44 (sky upper-left da+13 db-41),
   bottom band (step 1).
3. **Tree material pass (pines, need <= 4 of 8 bad)** - UNTOUCHED this session:
   - Needle-blue family S04/S05/S06/S08 (needles b -7/-13/-10/-21 vs +4/+5/+4/+6): warm the snowy
     fir tint #5b6764 toward green-yellow (~#646b56/#6a6f5a) in lookMaterials; verify trees/
     spruce/black/things (fir noCut + fillT 0.055 stay).
   - Lightness-too-high family S01/S03/S15 (+S13/S14 borderline 8.6/10.4): darken the snowy snow
     pillows #c8c2cf ~15% (~#b0aab8); watch the ok shots' lower percentiles and spruce.
   - S01 edge trees: check which look src/shots/s01.js decor uses; original's S01 trees are DARK.
   - After src changes re-run the probe over ALL shots (re-render all 117 keys first with the
     one-liner below) since the material changes are global.
4. **Sky sweep (backdrop, the bulk: 135 -> <= 72)**: per shot adjust mod.sky top/hor so sky-high/
   sky-low calm points land within 10 Lab. Dome gradient smoothstep(0.0,0.12,d.y); sky-high ~uTop,
   sky-low ~uHor; calibrate per shot (render that shot's keys, probe --shots Sxx). Worst sky points
   from out/t15n2-probe-base.txt: S04 108/114, S06 138/162, S07 174/204 (too dark #6488a2 vs
   #86a3b3), S09 264, S10 348/351, S11 366/392, S12 399, S14 471/487, S15 488/492, S03 60/72/77,
   S01 9/31, S05 126, S08 239, S13 459. Sky-dome changes touch ONLY sky pixels: safe for every
   gate except backdrop/colour/skyline (skyline needs L>38 - do not darken below that).
5. **Snow calm points** (backdrop snow near/far + colour): per-shot mod.snow / light nudges where
   the probe shows them (S06 144/169, S10 309/327, S03 54, S09 258/272, S12 454, S14 464,
   S15 504). CAREFUL: shade gate 2/14 miss budget (S01 b, S05 quarter+edges), touch 8/47+8/31.
   Some snow-far misses are PLACEMENT (my tree where original has snow: S04 96, S05 134, S13 463,
   S06 144, S07 174, S03 51) - leave them in the miss budget.
6. **Finish:** full `node tools/film.mjs check` (foreground, timeout 600); confirm backdrop <= 72,
   pines <= 4 bad, colour mean <= 10 worst <= 17, skin/cloth/things/black/trees/forest/touch/
   shade unchanged-passing; look at `compare S02` sheets; then tick T15n2, rewrite handoff, commit.

Re-render all 117 key frames after global changes:
`node tools/film.mjs still $(python3 -c "import json;print(' '.join('f%d'%int(f) for f in sorted(int(x) for x in json.load(open('reference/keys.json'))['keys'])))") --samples 4`

## Gate semantics (carry forward)

- backdrop: calm() = median Lab of 48x48 window at keys.json calm points (359 places), miss =
  Lab > 10, need >= 80% within. Probe replicates.
- pines: fir cells 20px @360x640, per shot over key frames (S16/S17 excl): L-hist percentiles
  .1/.25/.5/.75/.9 mean |diff| <= 12; needles (L<46) median a,b <= 7; tree-snow (L>58) <= 8;
  <= 4 shots may miss. Skip boxes = original + remake boxes from out/check.json (refresh after
  big geometry changes by running check once).
- colour: 90x160 downscale, 144 cells of 80x80, Lab dist; mean <= 10, worst frame <= 17.
- shade (T15n FINAL): 2/14 miss (S01 b -5/-16, S05 quarter+edges 7.0/2.0); cap 3. Blobs apparently
  pixel-dead in S02 (session 159) - the pass came from walls-out + wobble.
- black: <= 4 of 117 frames with > original+4 points of L<12; was 3 (all S02) - S02 brightening
  should clear them; verify.
- things 11/12 (ONE margin), touch 8/47+8/31, trees 2/13 (S01 13.8/29.3, S03 9.7/22.4), forest
  2/14 (S10 0.54, S15 0.66), skin medians incl S02 (do not wreck the face), cloth 18 frames
  (jacket #433a80 vs #2c2f6e, trousers, boots; <= 13 apart).

## Calibration / gotchas (carry forward + NEW)

- NEW (s159): **three r187 has NO per-object light masking.** Lights are collected only if
  `light.layers.test(camera.layers)` (vendor/three/build/three.module.js ~17237). The layer-1 rim
  (T15d), layer-2 canopy (T15s4) and any new layer light are DEAD - the old "layer" comments in
  scene.js/main.js are wrong. Use global lights or material emissive. (The glow-look layer-2
  enable in main.js decorGroup is also dead - harmless.)
- NEW (s159): S02 shade blobs produce ZERO pixel change (test: 6 m blob @0.85 vs @0 identical).
  Investigate before trusting any shade-blob work; the shade gate passed at baseline anyway.
- NEW (s159): S02 jacket fix = per-shot emissive on rider.jacketMat (#4a3644 @0.42, S02 only,
  reset to 0 elsewhere in applyLight). The jacket albedo #242955 is red-starved; light alone
  cannot lift its camera face. Do not change the jacket albedo globally (cloth gate).
- NEW (s159): S02 camera frustum h-half ~8.5 deg (fov 30 portrait) - foreground things/blobs at
  z -1..-3 are off-frame laterally; the bottom band lives at z -3..-6.
- NEW (s159): probe remake boxes come from out/check.json baseline render.
- `still`/`strip`/`compare` frame args need the `f` prefix; `--samples` works. Stills live in
  shots/still/NNNN.jpg at the check's --samples 4.
- Sky dome = unlit ShaderMaterial (src/sky.js), gradient smoothstep(0.0,0.12,d.y); per-shot
  mod.sky {top,hor,cloud,cloudAmt,sunDir,sunCol,sunAmt}. Only S02 has sunAmt>0. Skyline's sky
  detection needs L>38.
- Tree looks in lookMaterials(): snowy (fir #5b6764 + fillT 0.055 + noCut, snow pillows
  #c8c2cf nofill), dark (#24291e/#4b4e52), glow (fir #a89e94 + warm emissive, snow #d8d2dc +
  emissive), lit (map).
- Shade CAP 1.0 fit FINAL; do not re-run solve-shade.mjs unless camera/layout changes invalidate
  out/shade-pts.json. Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY
  head-affecting geometry change; NEVER --only before typing. unifyRider is shared rig code.
- hood albedo #2e3362, carve #331e2a, jacket #242955, boot #182545 fillT 0.045 fillCol #3a3f5e,
  stocking knit #40001c fillT 0.015 fillCol #8a3a56, cuff #cdb5ac fillT 0.012 - do not brighten.
- shadefill: fillT raises the albedo cut; mapped material with raised fillT and no noCut goes
  indigo in shade; fill colour = map mean unless userData.fillCol.
- S07 TURN budget forced minimal-turn chain f180/192/204; S07 dip {-6 deg, 197..202}; S08 232/234
  ground misses baseline-own. Lit-label recipe unchanged (labels/glow/texts PASS). LEAN solve only
  on bc44908 baseline. S05 120/134 upright-vs-lean residual = T19. Spin follow gain 0.35 keeps
  q2 8-44 (cap 70). Boot toes along board LOCAL Z, board LENGTH = LOCAL X. T15w3 portrait cells
  32/39, 339, 204: scripts/portrait-score.py; remake box re-measured per pose variant.
- scripts/: solve-shade.mjs (FINAL), t15n2-probe.py (gate replica), feet-probe.js, things-pool.py,
  spruce-gate.js, cam-proj2.py, forest-loop.py, t25-*, solve-head/type-head/solve-lean,
  portrait-score.py.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at
  once (`pgrep -fx "node tools/film.mjs check"`), verify logs with ps before trusting; re-read git
  log at start; start Chrome only through tools/film.mjs; never kill by name. FULL check ~4-5 min
  foreground timeout 600.
- reference/ is UNTRACKED (68M); worktree of old commit cannot run check. Page gets HTTP 403 on
  /reference; out/ is fetchable.
- Spruce settled (wide 0.52, ceiling 0.62); re-probe with spruce-gate.js after silhouette changes.
- Crouch channel does NOT reach body transform (unifyRider overwrites). Ground trick (T10b) scales
  rider.root about the CAMERA by k=(H-a)/(H-h); effects block refreshes matrices post-trick;
  window.__contact debug handle. Grazing cameras: vertical world motion ~240 px/m at 8 m; touch
  near band 3..3+max(8,0.05w) px below box bottom; contact spot 0.35 h camera-ward.
- Out files: check-t15n2-s158-base.log (baseline), t15n2-probe-base.txt (base probe numbers),
  check-t15n-s157-r4.log, shade-pts.json / shade-fit.json (solver caches).