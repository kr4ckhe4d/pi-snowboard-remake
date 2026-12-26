# Handoff

## Current state

**T15s2b is [~] (session 143 partial).** S12 soft shade bands from the left edge. Landed in src
(uncommitted until this commit): s12.js noshed the four left dark trees whose shadows were the
hard grey bands across the slope ({-6.8,-17} f[420,444], {-8,-24}, {-11,-32}, {-14,-42}), pushed
the two near snowy left trees from [-4.5,-12]/[-7,-16] to [-13,-30]/[-17,-37] (nosh, f[426,454]),
and added one decor entry `{ t: "band", p: [-13, -33], s: [44, 46], a: 0.72, f: [418, 454] }`;
main.js gained `bandTexture(d)` (256x256 canvas gradient, green channel), a `t: "band"` branch in
decorGroup (horizontal PlaneGeometry at y 0.02, MeshBasicMaterial color d.col #6d7a94, alphaMap,
transparent, depthWrite false, opacity 0, renderOrder 3, rotation.x -PI/2, window via win push)
and an 8-frame opacity fade loop in applyShot after the decor win loop (`dec.userData.bands`).

**THE BLOCKER: the band does not render.** With a plain color (red test) the mesh renders and
blends correctly (alpha correct in linear space; effective alpha looked low in sRGB but is 0.72
in linear). With the canvas map OR the canvas alphaMap NOTHING renders: alpha samples 0 on the GPU
while `getImageData` on the same canvas returns 253. tree.js's fir CanvasTexture works in the same
page, so canvas upload is not globally broken. NEXT ATTEMPT (smallest coherent step): build the
gradient as `new THREE.DataTexture(new Uint8Array(256*256*4), 256, 256)` RGBA (rgb 255, a =
gradient, or rgb = gradient for a map with the mottle), `needsUpdate = true`, keep alphaMap or
switch to map; render `still f444 --samples 8` and measure the left slope: target original f444
band (128,146,168)-(135,147,171) at (60,420)-(60,720), sunlit (217,211,213) by x~420, and compare
the same points in shots/still/0444.jpg. If DataTexture also fails, fall back to an opaque
vertex-color decal (mix snow->violet per vertex, no transparency) and accept flat grain under it,
or a screen-space overlay like greeting.js with a depth-independent fade.

**SECOND OPEN ITEM: the top-left mass.** At f444 the remake's left edge rows 0-510 is a near-black
tree mass; it is the DARK RIDGE WALL {-2,-28},{-4.5,-26},{-7,-30} (look dark, nosh, f[420,446],
base row ~451 at the f444 camera), NOT the near trees (moving those changed nothing). The
original's top-left band is rows 0-~230-330 (f444), colors dark needles (29,42,24)/(21,27,41) +
grey-blue pillows (138,138,146)/(87,108,127) - same family as ours, just shorter on screen.
Pushing the ridge wall to z -36..-42 fixes the extent but shrinks its screen area ~x0.22 and the
trees gate has NO misses left in the allowance (S01+S03 spend it): BEFORE moving it, measure S12's
dark-share margin (out/check.json frames[].scan, remake vs original dark share above horizon;
session 99 had S12 16.7 vs 15.2). If the margin is thin, compensate by adding look:"dark" nosh
trees along the S12 top edge inside the existing f windows, or accept the mass and only tune its
color/height (y 2.1 bank was tried in session 21 and reverted: lifted cones show sunlit sides).

**Verification state:** NO full check has been run since the s12.js/main.js edits (session 143).
out/check-t15s2b-s143-base.log is STALE (21 lines, from a killed duplicate); the session-start
baseline is out/check-t15s4-s142-run2.log (fail set {extra, map, backdrop, alike, sharp, furrow,
colour}, trees/forest/spruce/black/things PASS). A stray `node tools/film.mjs check` (harness
duplicate spawns) may still have been running at handoff; ignore its output. The done-when needs:
`compare S12` shows the soft pale-violet left band at 444/454 AND check colour/black/backdrop/forest
no worse AND (global rule) nothing that passed at session start fails - watch trees/seen/forest
when the ridge wall or nosh changes move dark fir and shadows.

## What the next session does

1. Fix the band texture (DataTexture first, see blocker above), tune p/s/a and the x/z fades of the
   band entry against original f426/444/454 by PIL point measurements (points used this session:
   orig f444 (60,420)=(121,139,161) (60,520)=(128,146,168) (60,620)=(135,147,171) (60,720)=(130,
   146,169) (60,820)=(144,151,177) (60,920)=(163,159,182) (420,600)=(183,175,190) (600,250)=(205,
   202,187); remake sunlit snow reads (217,211,213), i.e. ~+15 too bright - do NOT chase that here,
   it is the colour rig's).
2. Solve the top-left mass extent with the trees-gate margin measured first (above).
3. Render stills f426/f444/f454, look at them beside reference/frames/426,444,454.jpg, then
   `compare S12 --zoom rider` is NOT enough: the done-when wants the band visible in compare S12;
   then the FULL check (nohup as its OWN command) and diff against out/check-t15s4-s142-run2.log:
   colour mean <= 11.2, black <= 3/117 misses, backdrop <= 123 places, forest misses <= 2 and
   none < 0.5, trees misses <= 2, things <= 12.
4. Then tick T15s2b; T15s (parent) can then be re-verified (its remaining splits are done) - its
   done-when asks object tree + compare S01 S04 S09 S12 looked at beside the original: S04/S12 were
   looked at in session 126, S01/S09 in session 142's work; a quick look closes it.

## The band decal, as built (do not rebuild, fix)

- main.js `bandTexture(d)`: 256x256 canvas, alpha/gradient a = (1 - sstep(0.45,0.8,u)) *
  sstep(0.02,0.2,v) * (1 - sstep(0.7,0.95,v)) * mottle; v 0 = canvas top = far z (flipY default),
  u 0 = -x edge. Currently written into the GREEN channel with rgb 255 for alphaMap.
- decorGroup `t: "band"` branch: PlaneGeometry(s[0], s[1]) rotated -PI/2, y 0.02, renderOrder 3,
  opacity 0 until applyShot fades it: `b.mat.opacity = b.a * min(1, max(0, (tf - b.f0)/8))`;
  window on/off via the normal decor win mechanism (visible flag).
- s12.js entry: p [-13,-33] s [44,46] a 0.72 f [418,454] -> world x -35..+9, z -56..-10.
- Row math for placing S12 things/bands (f444 cam [-1.18,4.54,-9.75] pitch ~-20 deg): ground row
  r <-> distance d = 4.54/tan(20 - (640-r)/1280*40 deg); row 230 <-> 36 m, 330 <-> 25 m, 451 <->
  18 m, 560 <-> 15.8 m. f426 cam y 7.83: row 330 <-> 43 m. Use this before moving decor.

## Gate semantics that decide other work (verified by reading tools/film.mjs)

- portrait: median <= 11.2 over 82 key frames, at most 9 cells over 14.5 (6 now). skin 12 per spot
  (hood margin is THIN: render #56519c vs #454684 - do NOT lift the hood more).
- legs q2 <= 70 deg, 8 misses may; spin window 346-360 follow gain 0.35. neck: hem->head within
  12%, 5 may miss (0 now). rider k x0.86-1.16, 5 may miss (0 now). goggles 0.12/1.2/1.4, 4 may miss
  (0 now). face 0.13/15deg/0.88 (85/85; do not spend the miss).
- stance 17/517. place p50 1.1 / p90 2.7. size 98%. ground 2/242 (S08 232 own), boots 259/259.
- `things` (12 misses, ZERO headroom) and `alike` (8/8 fail, pre-existing) are the things-colour
  lines; `build` PASSES (mittHw 0.17, boots 0.33, hem-to-head 1.13).
- trees gate: per shot (orig dark >= 5) remake dark >= 0.5 x original dark, 2 misses may (now
  S01+S03). scan.dark counts L<42 pixels above the horizon; firs() detects fir green as
  (L<46 & |a|<16) || (L<60 & a<-5 & b>-4) in 40px cells. The original's ROW-DISTANCE needles are
  mostly ABOVE 42 - do not read that as license to brighten rows.
- spruce gate: stage tree wide W/H in [0.4,0.62] (now 0.45), top-sixth width <=0.3 (0.19), top-sixth
  bright (L>62) share >=0.75 (90%). Sprigs must stay OUT of the top row (i === T-1).
- Failing lines at session start: extra, map, backdrop, alike, sharp, furrow, colour (other tasks).

## Probe workflow (reuse)

- `node tools/film.mjs compare S12 --zoom rider`; `strip S12`; `still f444 --samples 8`;
  `object tree`; `eval "<js>" --t f/30` for one expression (no trailing `;`).
- Open sheets with read and name the three biggest differences. A FULL check takes ~3-5 min:
  `nohup node tools/film.mjs check > out/... &` as its OWN command. GOTCHA session 143: the
  harness may execute a backgrounded command TWICE (two checks, one log); guard with
  `pgrep -fx "node tools/film.mjs check"` (NOT -f with a bracket trick - the wrapper's own cmdline
  contains the pattern) and verify with `ps -eo pid,etime,command | grep "[f]ilm.mjs check"`
  before trusting a log; never run two checks at once (same log file).
- PIL point measurements against reference/frames/<f>.jpg are the fast iteration loop for colour/
  shade reads; the gate's own dark share is in out/check.json frames[].scan.

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve
  (scripts/solve-head.mjs + scripts/type-head.mjs; NEVER --only before typing).
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set;
  watch face/portrait/place/skin/neck/things.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes - do not revert blindly;
  jacket keeps #242955; boot albedo #182545 with fillT 0.045 / fillCol #3a3f5e - do not brighten.
- shadefill: fillT raises the albedo cut; a mapped material with a raised fillT and no noCut goes
  indigo in shade (session 142). fill colour for mapped materials = the map's mean colour.
- The spruce's wide is 0.45 against the 0.4 floor: any silhouette WIDENING eats the margin - probe
  with scripts/spruce-probe.js before a full check. The canopy light (layer 2, #dfe4d2, 1.5, from
  above-front) sits ONLY on snowy-look fir meshes (decor InstancedMesh fir + stage tree); dark/
  glow looks and non-fir parts untouched on purpose.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202};
  S08 232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve; the HEAD solve has no such baseline.
- S05 120/134 carry the upright-vs-lean POSE residual (T19's colour clause), face fully visible.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen without re-probing.
- Boot toes point along the board's LOCAL Z (rig convention the gates accept).
- T23 still open: S04 decor stands a dark spruce wall behind the snowman at f96-114 where the
  original shows bright snow; session 142: snowy-look decor trees behind things boxes now read
  brighter/greener - if things flips after a tree change, snowman wall + bauble/board boxes first.
- T15w3/T24: portrait cells 32/39 (hood rim over cheek, needs head geometry), 339 S10 (crouch
  collar/jaw), 204 S07 (hood shading light-rig) - scripts/portrait-score.py ranks variants; the
  remake box must be RE-MEASURED per pose variant; face gate needs |x-w0|,|y-w1| <= 0.13, tilt 15.
- scripts/size-probe.mjs and scripts/solve-head.mjs and scripts/solve-lean.mjs and
  scripts/portrait-score.py: reuse, do not rebuild (details in .ai/decisions.md sessions 137-141).