# Handoff

## Current state

**T15s2b is [x] (done this session, session 145).** The band decor type is out (main.js branch +
comment + applyShot fade loop, s12.js entry; `grep -c band src/main.js` = 7, all prose), the
ridge-wall push-back ({-2,-40} s4.4, {-4.5,-37} s4.6, {-7,-44} s4.8, look dark, nosh, f[420,446])
and every nosh tree are kept. Done-when verified with TWO full checks:
- out/check-t15s2b-s145.log (HEAD): trees PASS (2 misses S01 12.4/29.3, S03 10/22.4), forest PASS
  (S10 0.69, S15 0.68), black PASS (3 pts S02 49/39/32), errors none, player 60.
- out/check-t15s2b-base-aebcf49.log (src/main.js + src/shots/s12.js checked out from aebcf49, then
  restored; aebcf49's src == c02b51a's src): trees/forest/black byte-identical, and the ONLY
  other gate difference is colour 11.3 -> 11.2 (both pre-existing fails, HEAD better).
So trees/forest/black are no worse than session start - they are identical.

**`things` is 13/FAIL (cap 12) and was ALREADY 13 at session start** - the two runs above have the
same per-thing breakdown (house #6d4547 17% vs 45%, bauble #4b5042 13% extra, snowman #7c364f 1%
vs 16%, ...). The s142 "things back to 12" note is stale. NOT a regression of this task's changes.
`things` is named in T15y's done-when, so it stays there; the house-wall brightness (ours orange
vs the original's dark maroon) and the bauble fir-green extra (S06 135-150 boxes) are
albedo/material residuals. Do not spend time on things inside T15s.

**The next task is T15s** - the only `[~]` left (tasks.md line ~1563): the spruce shape/snow/tones
round. Its spec and the new gate numbers are below. T15n (shade blobs in the ground shader) and
T15y (feet/jacket) follow after it; T05c/T15n/T23/T24 are merged into the T15..T15r family.

**Band work, kept as reference for T15n (do NOT rebuild it as a plane or a texture):**
- Probe result (decisions.md s144): on the decal path EVERY texture slot (canvas or DataTexture,
  map or alphaMap) samples the gradient channel as ZERO on the GPU while the CPU buffer holds it
  (alphaSum 6.8M); plain colour blends and RGBA vertex alpha blends too. tree.js's fir canvas map
  works on MeshStandardMaterial. So ground-shader blobs (T15n's route) are the only sane path; if
  a texture is ever needed on a decal, use vertex colors.
- In-page probe recipe: walk `window.__film.objects.head` up to the root, traverse for the mesh
  (PlaneGeometry + y 0.02), `seek(14.8,{samples:1})` then drawImage the webgl canvas into a 2D
  canvas and getImageData; __film has no scene export.
- Original shade points, f444 col 60: (420)(121,139,161) (520)(128,146,168) (620)(135,147,171)
  (720)(130,146,169) (820)(144,151,177) (920)(163,159,182) (1050)(153,155,176); (420,600)
  (183,175,190); sunlit snow reads (217,211,213) in our rig (+15 vs original - colour rig's own,
  not the band's). f426 col 60: (400)(175,166,183 SUNLIT - the band must not start before z -36)
  (500)(128,146,168) (600)(137,149,175) (700)(132,134,155) (850)(181,174,190); (300,500)(208,
  198,206 sunlit - the fade line cannot reach x -0.04 at z -28). f454 col 60: (300)(114,128,154
  tree-shadow shade we lack - our left trees are nosh), (450)(132,149,169), (600)(171,167,181
  sunlit patch the band must not cover), (750)(136,142,166).
- Row math: f444 cam y 4.54 pitch ~21 deg (d = 4.54/tan(21-(640-r)/32)); f426 cam y 7.83 pitch
  ~21; f454 cam y 1.82 pitch ~13.9 (look keys) - row 300 at f454 is z ~-46, NOT -25. Frame spans
  x -5..+3 over rows 350-900 at f444. The original's shade boundary tilts in world (x ~-4 at far
  z, ~+1 at near z) but a tilted fade line was measured and REJECTED (it put a ~0.5-alpha patch
  at f444 rows 950-1050 middle where the original is sunlit); T15n's blob fit should absorb the
  tilt per shot.
- The tuned band params that worked at 444 (col #466076, a 1.0, fx -4, fxe0 3.5, fz -36, fze -30,
  nz -18.5, nze -15, plane p [-8,-33] s [28,46]) are in git history at 527d06e if T15n wants a
  starting guess for blob strength: full strength read ~(113,137,163) over snow (217,211,213),
  i.e. a violet factor of ~0.55-0.6 in sRGB at the core.

## What the next session does

Take **T15s** (the spruces). The new `spruce` rule body (read it in tools/film.mjs before editing:
`firTip`, `firQuarter`, `firLine`, `firSwing`, `firWide` in LIMIT) compares `stage("tree")` with
four original trees (f66, f240, f249). Current fail text: top is a thin spike (0.10 and 0.28 wide
at 13 and 27% of height, wanted >= 0.15 and 0.32; original 0.21 0.41 0.57 0.66 0.75 0.88) and
snow covers 0.49 0.26 0.22 0.19 of the four quarters (wanted 0.7-1, 0.37-0.72, 0.28-0.62,
0.24-0.52). Wide is 0.45 now; the NEW floor is 0.36 (old 0.4) and the spec wants 0.88 at 85%, so
widening the lower silhouette is safe inside the 0.62 ceiling - but re-probe (scripts/
spruce-probe.js) before every full check after geometry edits.
Tones (the `pines` line, current fail): needles b 9-16 olive, wanted b 2-6 with a -2..-5 (S01
needles a -6 b 14 vs a -5 b 2; S12 a -4 b 9 vs a -3 b 2); snow on needles wanted +2..+4 a,
0..4 b, brightest tenth L 70-79 (ours 85-93 greenish white); tree snow ~#c9c0c6; shade snow
violet-grey #8d8794 never near black (the look "dark" gives black lumps at f438/f450 - fix the
dark look's snow, not only its needles); balls 1.3x, shiny dark red, hanging free under the bough
tips; sx 1 everywhere (never squeeze).
Done when: `check` passes `spruce`, `forest`, `trees`, `black` and `player`; `pines` has the right
a and b for needles AND snow in >= 10 shots (lightness comes with T15n); `object tree` and
`still f90 f240 --samples 16` looked at beside the original.
An outside trial with 8000 triangles/tree passed `spruce` (snow 0.77 0.47 0.36 0.35) and `player`.

## Gate semantics that decide work (verified by reading tools/film.mjs)

- trees: per shot (S16/S17 out) MEDIAN of scan.o.dark / scan.m.dark over key frames, o>=5, fail
  if m < 0.5*o, 2 misses (S01 12.4/29.3, S03 10/22.4). scan.dark = L<42 above horizon.
- forest: 18x32 cells of 40 px, agreement >= 0.7, 3 misses, none < 0.5 (S10 0.69, S15 0.68).
- black: <= 4 points above original over 117 key frames (3: S02 49/39/32).
- things: 13/12 - PRE-EXISTING fail at session start (proven, see above), owned by T15y.
- Gates that fail until their task runs (do not read as regressions): feet/behind (T15y),
  skyline (T15o), pines/spruce (T15s), shade/track (T15n), plus the old pre-existing set
  {extra, map, backdrop, alike, sharp, furrow, colour}. This session's fail set (15 of 56):
  feet, behind, extra, map, backdrop, things, skyline, pines, shade, alike, sharp, furrow, track,
  spruce, colour.
- portrait 11.2/14.5/9 (median 10.6, 6 over - pass); skin 12; face 0.13/15deg/0.88 (85/85 - do
  not spend); goggles 0.12/1.2/1.4/4; neck 12%/5; rider k 0.86-1.16/5; stance 17/517 vs 26; place
  p50 1.1/p90 2.7/far 3; size 98%; ground 2/242 (S08 232 own); boots 259/259; alike 8/8
  pre-existing fail; colour mean 11.2 (fail line 10, pre-existing).
- NEW gates read the rule bodies before judging: several are owned by T15n/T15y/T15o/T15s.

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-
  solve (scripts/solve-head.mjs + scripts/type-head.mjs; NEVER --only before typing).
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set;
  watch face/portrait/place/skin/neck/things.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes - do not revert blindly;
  jacket keeps #242955; boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e - do not brighten.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes
  indigo in shade (session 142). fill colour for mapped materials = the map's mean colour.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202};
  S08 232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve; the HEAD solve has no such baseline.
- S05 120/134 carry the upright-vs-lean POSE residual (T19's colour clause), face fully visible.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen without re-probing.
- Boot toes point along the board's LOCAL Z (rig convention the gates accept).
- T15w3 portrait cells 32/39 (hood rim over cheek), 339 S10, 204 S07: scripts/portrait-score.py
  ranks variants; the remake box must be RE-MEASURED per pose variant; face gate |x-w0|,|y-w1|
  <= 0.13, tilt 15.
- scripts/size-probe.mjs, solve-head.mjs, solve-lean.mjs, portrait-score.py, spruce-probe.js,
  cam-proj2.py, forest-loop.py: reuse, do not rebuild.
- TWO other sessions may run film.mjs against copies (a "view" copy at an old commit with a
  modified tools/film.mjs, and a "sh1" copy implementing T15n): never run two checks at once,
  guard with `pgrep -fx "node tools/film.mjs check"`, verify with
  `ps -eo pid,etime,command | grep "[f]ilm.mjs"` before trusting a log; start Chrome only through
  tools/film.mjs; never kill by name.
- A FULL check takes ~3-5 min; run it in the foreground with a timeout of 240+ s
  (`node tools/film.mjs check > out/log.log 2>&1; tail -1 out/check.log`), never background+sleep.
- reference/ is UNTRACKED (68M): a git worktree of an old commit cannot run the check. To test an
  old src state, check out just the changed src files from that commit, run, restore
  (session 145 did this for aebcf49).
- The spruce's wide has headroom now (0.45 vs new floor 0.36) but the ceiling is 0.62 and the top
  must become a blunt snow cap: any silhouette change re-probe with scripts/spruce-probe.js and
  re-read the NEW spruce rule body (firTip/firQuarter/firLine/firSwing) first.