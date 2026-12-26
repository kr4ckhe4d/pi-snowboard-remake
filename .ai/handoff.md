# Handoff

## Current state

**T15s2b is [~].** The task was RE-SCOPED mid-session by the external reviewer (commit aebcf49,
tasks.md line ~1543: "stop here ... The shade on the snow is now one task for all shots, T15n,
and is done in the ground's own shader, S12 too: no transparent plane, no texture. Take the
'band' decor type out again, keep the trees that throw no hard bands any more, commit and tick").
DONE this session, committed:
- src/main.js: the `t: "band"` branch of decorGroup (vertex-alpha 96x96 plane), its comment
  block and the applyShot opacity-fade loop (`dec.userData.bands`) are OUT. A comment where the
  code was points at .ai/decisions.md session 144. `grep -c band src/main.js` = 7, all prose
  (T05 shade casters, T15h2 notes, the new out-comment) - no band CODE left.
- src/shots/s12.js: the `{ t: "band", ... }` entry and its comment are OUT (the remaining
  "band" hits in s12.js are prose comments from T05/T15h2/T15s2b history).
- KEPT: the dark ridge wall pushed back to {-2,-40} s4.4, {-4.5,-37} s4.6, {-7,-44} s4.8
  (look dark, nosh, f[420,446]) and every nosh tree of session 143 - "keep the trees that throw
  no hard bands any more". At f444 the top-left mass is now rows 0-~290 x 0-430 (original
  0-~230 x 0-400), was 0-510 before.
- Commits: 527d06e (the vertex-alpha band as built, superseded) then the removal commit.

**NOT DONE: the full check for the removal.** At handoff an EXTERNAL session's
`node tools/film.mjs check` was running (its cwd is /tmp/claude-1000/-home-nipuna-code-local-
llm-benchmarks/e21652e4-.../scratchpad/sh1, where it edits ITS OWN COPY of src/main.js to add
shadeblobs.js for T15n - do not touch that copy, and do not start a check while one runs).
My nohup was correctly skipped by the `pgrep -fx "node tools/film.mjs check"` guard.
NEXT: confirm no film process (`ps -eo pid,etime,command | grep "[f]ilm.mjs"`), then as its OWN
command `nohup node tools/film.mjs check > out/check-t15s2b-s145.log 2>&1 &`, ~4 min, verify
with ps before trusting the log. Done-when then: no band code (done) AND `check` trees, forest,
black no worse than at session start. Session start = commit aebcf49 (the band never rendered
there - texture bug - so the only render change since is the ridge-wall push-back).
Expected effect of the push-back on those lines, measured this session: trees = per-shot MEDIAN
of scan dark, S12 remake 29.4 vs original 36.2 (ratio 0.81, floor 0.5; f444's 60.6 is the MAX
not the median, so a smaller mass cannot move it); forest S12 k was 0.75 and the left fir mass
shrank - if S12 becomes the 3rd forest miss (allowance 3, none < 0.5; current misses S10 0.69,
S15 0.68) the line still passes; black can only improve (the mass was the dark part). If all
three hold, TICK T15s2b [x].

**The tool and the task list changed under us (aebcf49, external):** tools/film.mjs gained gates
(shade, skyline, behind, feet, pines, sound, track, video, ... - `grep -oE 'rule\("[a-z]+"'
tools/film.mjs | sort -u` for the list); out/check.json now carries "shade" and "skyline" maps;
tasks.md was rewritten (T15s and T15s2b re-scoped, T05c/T15n/T23/T24 merged into the T15..T15r
family: T15n shade-in-ground-shader, T15y legs/jacket, T15o skyline, T15z, T15t, T15r - take the
order from the top of tasks.md). The old baseline fail set {extra, map, backdrop, alike, sharp,
furrow, colour} is against the OLD tool; with the new tool the new gates fail until their tasks
run - do not read that as a regression. Judge only the lines the task names.

**Band work, kept as reference for T15n (do NOT rebuild it as a plane or a texture):**
- Probe result (decisions.md s144): on the decal path EVERY texture slot (canvas or DataTexture,
  map or alphaMap) samples the gradient channel as ZERO on the GPU while the CPU buffer holds it
  (alphaSum 6.8M); plain colour blends (0.72 red over snow = (234,128,133) at (100,600) f444) and
  RGBA vertex alpha blends too (constant alpha=1 rendered; a fresh minimal vertexColors mesh
  rendered). tree.js's fir canvas map works on MeshStandardMaterial. So ground-shader blobs
  (T15n's route) are the only sane path; if a texture is ever needed on a decal, use vertex
  colors.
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

1. Verify + run the full check as above; diff trees/forest/black (and errors, player); tick
   T15s2b [x] if they hold. Log out/check-t15s2b-s145.log.
2. Then take the next task in the NEW tasks.md order (read the head of tasks.md: T15s is [~] and
   its rewritten spec is the spruce shape/snow/tones round - widths at 13..85% of height
   0.21 0.41 0.57 0.66 0.75 0.88, snow quarters 0.82 0.47 0.37 0.31, needles a -2..-5 b 2..6,
   snow on them +2..+4 b 0..4 brightest tenth L 70-79, tree snow ~#c9c0c6, shade snow #8d8794
   never near black, sx 1 everywhere, balls 1.3x shiny dark red; done-when: check passes spruce,
   forest, trees, black, player; pines right a/b in >=10 shots; object tree + still f90 f240
   --samples 16 looked at). T15n (shade blobs in the ground shader) and T15y (feet/jacket) are
   the other big re-scoped tasks; T23/T24/T05c are merged into this family.
3. scripts/spruce-probe.js (in-page fir() replica) before a full check after tree geometry edits.

## Gate semantics that decide work (verified by reading tools/film.mjs)

- trees: per shot (S16/S17 out) MEDIAN of scan.o.dark / scan.m.dark over its key frames, o>=5,
  fail if m < 0.5*o, 2 misses (now S01 12.4/29.3, S03 10/22.4). scan.dark = L<42 above horizon.
- forest: 18x32 cells of 40 px, agreement >= 0.7, 3 misses, none < 0.5 (now S10 0.69, S15 0.68).
- black: <= 4 points above original over 117 key frames (now 3: S02 49/39/32).
- NEW gates (aebcf49): shade (violet shade share per cell, maps in check.json), skyline (tree/hill
  outline vs sky, 45 cols of 16 px), behind, feet (jacket over boots), pines (tree tones in-shot),
  sound, track, video. Read the rule bodies before judging a fail; several are owned by T15n/
  T15y/T15o and will fail until then.
- portrait 11.2/14.5/9; skin 12; legs q2 70/8; face 0.13/15deg/0.88 (85/85 - do not spend);
  goggles 0.12/1.2/1.4/4; neck 12%/5; rider k 0.86-1.16/5; stance 17/517 vs 26; place p50 1.1/
  p90 2.7/far 3; size 98%; ground 2/242 (S08 232 own); boots 259/259; things 12 misses cap
  (zero headroom); alike 8/8 pre-existing fail; colour mean <= 11.2 at baseline (fail line).
- spruce gate (OLD spec, being replaced by T15s's): wide W/H 0.4-0.62 (now 0.45), top-sixth
  width <= 0.3, top-sixth L>62 share >= 0.75; sprigs must stay out of the top row.

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-
  solve (scripts/solve-head.mjs + scripts/type-head.mjs; NEVER --only before typing).
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set;
  watch face/portrait/place/skin/neck/things.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes - do not revert blindly;
  jacket keeps #242955; boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e - do not brighten.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes
  indigo in shade (session 142). fill colour for mapped materials = the map's mean colour.
- The spruce's wide is 0.45 against the 0.4 floor: any silhouette WIDENING eats the margin - the
  NEW T15s spec asks for WIDER lower silhouette (0.88 at 85%): re-probe with scripts/spruce-probe.js
  and re-read the NEW spruce rule body first.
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
- TWO other sessions may run film.mjs against copies (the harness "view" copy at an old commit
  with a modified tools/film.mjs, and a "sh1" copy implementing T15n): never run two checks at
  once, guard with `pgrep -fx "node tools/film.mjs check"`, verify with
  `ps -eo pid,etime,command | grep "[f]ilm.mjs"` before trusting a log; start Chrome only through
  tools/film.mjs; never kill by name.
- A FULL check takes ~3-5 min: nohup as its OWN command.