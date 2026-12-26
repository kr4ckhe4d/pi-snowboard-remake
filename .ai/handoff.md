# Handoff

## Current state

**T15x is [x] (session 140).** Done-when met and verified by the full check
(out/check-t15x-s140-run2.log): `build` PASS (mittens 0.17 hw, boots 0.33, hem-to-head 1.13,
soles-to-hem 0.61), `cloth` PASS (boots #3f467a vs #314373), `boots` 259/259, `deck` 28 deg/0.10,
`hands` 133/133, `things` PASS at 12; fail set is the seven other-task lines {extra, map, backdrop,
alike, sharp, furrow, colour} - a subset of the s139 set minus build; errors none, player 60.
The moments sheet f49/f120/f309/f483 (--samples 24, original|remake) was looked at. The six yes/no
answers the Done-when demands: **round toe and collar YES** (toe sphere rises to the ankle, collar
torus closes round the trouser leg, reads at f120); **sole with tread YES** (dark ellipse sole +
8 lug teeth, notched dark line at f49/f120); **two straps with buckles YES** (two pale rings across
the instep with silver buckles, clear at f120, subtle at the backlit f49); **no black plates YES**
(boots stand on the red deck, texture has no plate); **three big snowflakes and the stripes YES**
(big flake at each third of the deck + two three-stripe groups + three small flakes at the far tip,
gold edge line, plain crimson underside); **mittens no thicker than the end of the sleeve YES**
(0.17 hw mitten on a sleeve that tapers 0.2 hw at the shoulder).

What changed in src/models/capybara.js: mittens sphere 0.034 (0.17 hw) + 0.016 thumb on a tapered
sleeve (0.041->0.035); the boot rebuilt as one rounded shoe (sole ellipse 0.060/0.104 + 8 tread
lugs, instep/toe/ankle spheres, collar torus, two full strap rings 1.20 scale with buckles),
albedo #1d2d53 -> #182545, bgOuter z offset 0 (box z-symmetric); board-top canvas retyped tip to
tip (big flake u40 r38, stripes u92, middle flake u256, stripes u368, flake u452 + three small at
480-498; flakes squashed 0.727 in v so they read round). scripts/dbg-mix.py reproduces the things
gate's mixSay clusters offline (reference/frames vs shots/still) - reuse, do not rebuild.

**The things gate has ZERO headroom (12 of 12).** Run1 (bulky first boot) took it to 14: the boot
added a dark-indigo extra cluster to the board box (the original boot is ONE #2d2e69 cluster,
18.7%) and shifted a borderline snowman cluster; slimming the boot fixed both. Any future rider
pixel change (mittens, boots, sleeves, head geometry) can flip it again - if `things` fails after
an edit, first look at whether the board box or the snowman box gained a cluster, and slim/darken
or re-hue the rider material before touching the things.

**New task T23**: the S04 decor stands a dark spruce wall behind the snowman at f96-114 where the
original shows bright snow - it is what the snowman's things/alike cells sit on. Do not "fix" it
inside another task; T23 owns it.

## What the next session does

Pick **T15w3** (first `[ ]` in file order, line ~1517): the four leftover portrait cells (32/39 S02,
339 S10, 204 S07, 348 S10) - high-risk gaze territory, move in small steps, re-solve the gaze after
every head change, FULL check each time. Other open tasks: T15s4, T15r (map), T15t, T15n, T17-T22,
T23, T05c (gated on T15/T19/T20/T21). If a T15w3 edit touches head geometry, unifyRider, build or
headLift: re-solve the gaze and run the FULL check; watch face/portrait/place/skin/neck/things.

## The size probe, as built (scripts/size-probe.mjs - reuse, do not rebuild)

- Modes: full (all key frames of S03/S04/S05/S07/S08/S10/S12 with a whole head), `--fail` (the 14
  round-1 frames + sensitivity), `--r2` (s137 five), `--r3` (s138 six: 84/120/126/134/231/342 +
  sensitivity). Reads `mod.rider.build(f)` / `.headLift(f)`; patches headLift in-page for sens.
- `k = sqrt(remake_head_area/original_head_area)`; gate x0.86-1.16, 5 may miss. build scales the WHOLE
  rider about the root (head place moves a lot: ddy/dbuild ~ -330 px/unit); headLift shifts the camera
  ray (positive = head LOWER) and nudges k; they are coupled and NON-LINEAR - correct in small steps,
  re-measure, never one big jump. Current typed values: s04 84 -0.129/build 0.77; s05 120 0.162/1.24,
  126 0.282/1.56, 134 0.115/1.20 (+135 hold 0.115); s08 231 0.133/1.03; s10 342 0.28/1.2; plus the
  s136/137 keys unchanged elsewhere.

## The head solve, as built (scripts/solve-head.mjs - reuse, do not rebuild)

- `node scripts/solve-head.mjs` solves all 85 face frames (~15 s); `--only`/`--chunk` exist (NEVER
  `--only` before typing - partial file). Writes out/solve-head.json (GITIGNORED). `node scripts/type-head.mjs`
  replaces the three `// T15b head solve` blocks (`--dry` previews). s138/s139: face 85/85.
- Re-solve after ANY head geometry, unifyRider, build or headLift change. Rig facts (verified f120):
  head world rotation = `B * hq`, B = rootWorldQuat * root.userData.baseQuat; marker offset
  `w = faceMark.position - cHead`; head pivots about its MIDDLE.

## The lean solve, as built (scripts/solve-lean.mjs - reuse, do not rebuild)

Phase 2 types on the bc44908 baseline ONLY (`git checkout bc44908 -- src/shots` first). Not needed
unless the board channels change.

## Gate semantics that decide other work (verified by reading tools/film.mjs)

- portrait: median <= 11.2 over 82 key frames, at most 9 cells over 14.5 (7 now). skin 12 per spot
  (hood margin is THIN: render #56519c vs #454684 - do NOT lift the hood more).
- legs q2 = angle(hem->boots, board deck normal) <= 70, 8 misses may; spin window 346-360 measured
  8-44 with follow gain 0.35. neck: hem->head within 12%, 5 may miss (0 now). rider k x0.86-1.16,
  5 may miss (0 now). goggles 0.12/1.2/1.4, 4 may miss (0 now).
- face 0.13/15deg/0.88 (85/85). stance 17/517. place p50 1.1 / p90 2.7. size 98%.
- The check measures key frames only; `pop`-style comparison lives inside the rider line.
- `things` (12 misses, ZERO headroom) and `alike` (8/8 fail, pre-existing) are the things-colour
  lines; `build` now PASSES - its mittHw band is 0.13-0.23 and bootHw 0.24-0.42.
- Failing lines now: extra, map, backdrop, alike, sharp, furrow, colour (other tasks' work).

## Probe workflow (reuse)

- `node tools/film.mjs compare S05 S06 S10 S13 --zoom rider` writes one sheet per shot per frame
  group; `--zoom board`/`--zoom snowman` exist too; `compare f339 f348 --zoom rider` writes
  moments-rider-1; `strip S07`; `still f60 --samples 48`.
- Open sheets with read and name the three biggest differences. A FULL check takes ~3-5 min:
  `nohup node tools/film.mjs check > out/... &` as its OWN command (a `&&` chain before `&` dies
  with the tool call), then poll the log.
- `node tools/film.mjs eval "<js>" --t 2.0` is fast; /tmp/q2probe.mjs (session 138) prints q2 and
  the body-vs-board-normal angle per frame 344-362. scripts/dbg-mix.py prints the things clusters.

## Calibration / gotchas (carry forward)

- The head solve's rig relations hold under geometry changes, but cHead and the box move - re-solve.
- unifyRider is shared rig code: after ANY change run the FULL check and diff the failing set; the
  head moves with u/X, so face/portrait/place/skin/neck/things are the watch rows.
- hood albedo #2e3362 and carve #331e2a are s138's portrait/skin fixes - do not revert blindly; the
  jacket keeps #242955 (cloth gate). Boot albedo is now #182545 (T15x) with fillT 0.045 / fillCol
  #3a3f5e - the cloth boot median is #3f467a vs target #314373, do not brighten it back.
- S07's TURN budget forced the minimal-turn chain at f180/192/204; S07 dip {-6 deg, 197..202}; S08
  232/234 ground misses are baseline-own; the ground gate rounds edge (keep margin below 40).
- The lit-label recipe (T14/T14b/T16) is unchanged: labels/glow/texts PASS.
- Type ONLY on the bc44908 baseline for the LEAN solve. The HEAD solve has no such baseline.
- S05 120/134 still carry the upright-vs-lean POSE residual (the body leans more than the original -
  T19's colour clause), but the FACE is fully visible there.
- Do NOT chase the four portrait leftovers (32/39/204/339/348) outside T15w3.
- Spin: follow gain 0.35 inside unifyRider keeps q2 8-44 (cap 70); do not widen the follow window or
  raise the gain without re-probing q2 at 344-362.
- The boot's toes point along the board's LOCAL Z (the width axis) - a long-standing rig convention
  the gates and sheets accept; do not "fix" the stance inside T15w3-style polish without a new task.