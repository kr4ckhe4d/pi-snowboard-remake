# Handoff

<!-- Rewrite this whole file at the end of every task. Keep the headings. The next session has no memory. -->

## Current state
T14b ("Names you can read") is **DONE** (session 56). The `labels` line of `check` now PASSES
(weakest x0.51 in the weaker half of the word, all 14 lit key frames readable) and **colour improved**
12.3 -> 12.2 (still the only pre-existing fail, owned by T05c/T19-T21); no line that passed at the
session-56 baseline fails (place 1.1/4.6, size 94%, horizon/ground/side/slope/steady/boots/glow/texts/
player/own-work/errors all PASS). Log: out/check-t14b-run1.log. All nine names were looked at enlarged
(`compare <f> --zoom <name>`): gift, snowman, bauble, stocking, bell, beanie, banner2027 read whole and
stand out; the wreath (word clips at the frame edge at 333) and house (rider's arm covers the sign's
left at 459) are camera-framing residuals owned by T20/T21, not label materials.

**The next task is T16 (Closing map and greeting).** It is the first `[ ]` task whose dependencies are
met (T05c is `[ ]` but waits on T19-T21). Read its entry in .ai/tasks.md and reference/map.json.

## Last session (56)
Confirmed start state (clean tree at a856f9c, baseline out/check-t14b-baseline.log: steady PASS, only
colour + labels FAIL). Diagnosed each labels failure by reading the gate (tools/film.mjs `letters` /
`lettering`: local horizontal high-pass contrast of the lit glyphs vs their background in the weaker
half, >= x0.5, and letters must not stay dark when info() glows) and by sampling pixels with PIL.
Fixed the four gate failures (beanie brown glyph texture, gift pale card, snowman word off the thin
scarf, banner2027 digits not glowing + spray veil at 513) and the seen defects (bell middle letters cut
by the ribbon cone, bell/wreath ribbons orange-red when lit, 2027 digits doubled at 522). Full check at
the end: labels PASS, colour 12.2, everything else as baseline. Looked at all nine names enlarged.

## What is done / what is half-done
DONE: T14b fully (labels PASS, nine names looked at, residuals are camera framing).
HALF-DONE / OWED: (1) colour (T05c) remains the only failing check line (12.2 vs 10, worst f134 24.2),
owned by T19/T20/T21; (2) the wreath at f333 and house sign at f459 clip/occlude for camera reasons
(T20/T21); (3) s04 fitLock O-map boardYaw at 78/84/90 still holds pre-session-53 values (offline-only,
the page never reads it).

## Next step (the ONLY task next session: T16)
T16 "Closing map and greeting": S16 and S17. The carved groove with two ruts as geometry, lights running
down it on the measured schedule (`trailLight`), glitter, lights on the trees, the eight names at their
places and times, fade-out, blur into light spots, both greeting lines in the right fonts/sizes/places.
Read .ai/tasks.md T16 and reference/map.json (trail, trailLight, ornaments, labels, trees, fade, blur,
greeting). Done when: `compare S16 S17` looks like the original picture by picture, texts within 10 px
of the measured boxes. The original's carved rut is ALSO visible in S15 at 522-525 (T15 note) - the
geometry groove must cover that stretch too.

## The lit-label recipe (T14/T14b - keep it)
A label reads only if (a) its glyph TEXTURE is white so applyGlow's lit colour (MeshBasic, over-driven
above 1) can bloom, never a coloured texture (that is what made the beanie stay brown); (b) the surface
behind the word is clearly darker than the glowing glyphs (dark card / thick red scarf / shaded brim),
because the gate measures local contrast; (c) MeshStandardMaterial labels (banner digits) need an
emissive drive, not just colour. withLabel sizes the halo from geometry.boundingBox (cylinder tags have
no parameters.width/height). The uniform halo sprite stays faint (0.1): bloom carries the glow; a strong
sprite washes the card. The warm label PointLight stays at 0.05 (0.1 turned ribbons orange-red).

## Measured numbers
- Session-56 full check (out/check-t14b-run1.log): contract/cuts/repeat/place/size/horizon/ground/side/
  slope/steady/boots/labels/glow/texts/player/own-work/errors PASS; colour FAIL 12.2 (limit 10, worst
  f134 24.2). labels weakest x0.51. place p50 1.1 / p90 4.6. size 94%. ground 2/242 (S10 342). boots
  259/259. steady at most 36 deg/frame.
- Label clear ratios after fixes: gift 0.55, snowman 0.75, bauble 0.76, stocking 0.91, bell 1.04,
  wreath 0.59, beanie 0.51, house 0.90, banner2027 0.56 (513) / 0.86 (522).
- keys.json label frames: 66/72 gift, 108/114 snowman, 150 bauble, 222/231 stocking, 291 bell, 333
  wreath, 384/392 beanie, 459 house, 513/522 banner2027. lit windows in labels.js LIT.

## Rubric scores
Not reviewed (T14b is a materials/labels task; rubric scored in T18-T22).

## Calibration (reuse this)
- **The labels gate** (tools/film.mjs `letters`): crops the label box, L* per pixel, horizontal box
  blur radius R = max(3, floor(h*0.45)), high-pass b = L - blur; bright = min(92nd pct of left half,
  92nd pct of right half); dark = -max(8th pct of each half). clear = remake.bright / original.bright
  must be >= 0.5; dark > max(15, 2*original.dark) => "does not glow". The remake box is the projected
  userData.label.mesh; the original box is keys.json[f].label.
- **The steady gate**: TURNS reads board+body matrixWorld; a 180-deg turn about the board's own upright
  counts as ZERO. Failures: any shot total over TURN, >15 frames over 20 deg/frame (45 in 346-360), or
  >15 frames with |ln(ratio/median)| > 0.15.
- **The ground gate**: onSnow(f) = f < 501 && not in a jump window (+-2: [[167,184],[346,360],[503,516]]);
  needs low within [-0.1,+0.02] and tilt <= 7; inAir frames need low >= 0.05; >=97% of 242.
- **The slope/side gates**: slope within 20 deg (circ180) or END keys end <= 35, >=90% of 78/46. side =
  dot(board up, camera-board) > 0 ? top : underside; edge-on (dot ~0) is a degenerate borderline.
- **The size gate**: 90% of 370 boxes within x0.75-x1.33.
- Dense typing rule, T15/T14 glow recipes, fit-t10c/fit-t10d notes, tool-gate notes: unchanged from
  session 55 (see git history of this file). board Euler order YXZ; boardOff root-local; tracks keyed in
  FRAMES; track() is monotone-clamped Hermite; applyShot resets every pose channel.
- `node scripts/fit-t10c.mjs` still re-fits boards per key; its fitLock notes apply. Do NOT refit all ten
  shots with the T10d buckets (S10 regresses 680->780).

## Gotchas (carry forward every one that still applies)
- **A label's glyph texture must be WHITE**; the unlit and lit colours come from withLabel/applyGlow's
  material colour. A coloured texture (the old beanie brown) multiplies the lit colour down and the
  letters never glow.
- **withLabel halo needs geometry.boundingBox**, not parameters.width/height (cylinder tags lack the
  latter -> NaN halo).
- **The uniform halo sprite must stay faint (0.1)**; a strong sprite washes the card/brim and the bloom
  of the over-driven glyphs is the localized glow of the original.
- **The warm label PointLight stays at 0.05**; at 0.1 and 0.28 m it turned the crimson ribbons of the
  bell/wreath orange-red when lit.
- **MeshStandardMaterial labels need emissive** (banner digits); MeshBasic glyph materials are already
  over-driven above 1 by applyGlow.
- **External commits land mid-session**: `git log` at session start; a gate that did not exist at your
  baseline is that gate's task's work, not your regression - but never let a gate that PASSED at
  baseline fail.
- **`out/` is gitignored** - commit tracked files only.
- Start Chrome only through `tools/film.mjs`; NEVER run two film.mjs commands in parallel; never
  pkill. `pgrep -f "film.mjs check"` matches the waiting shell's own command line - wait differently.
- The offline fitters (fit-t10c/fit-t10d, probe-t10d) need the no-op document stub for the board
  canvas texture (copied in each).
- **Vector3.invert() is component-wise** - use Matrix4.invert() for camera inverses.
- quickScore (analytic) must agree with contact() (real geometry); the fitter's grid `th` is only a seed
  (can differ from world `wth` by up to 72 deg); turnedOP/typing use `wth`.
- Screen-y reasoning about ground position is unreliable when the camera tilts up (S10): unproject
  (eval). A ribbon/line that straddles the camera plane projects as a band: cut at the camera plane.
- effects read `mod.fx` and the rider tracks; changing a shot's rider pos track moves the groove/spray.
  Point sizes need uScale per frame; `window.__fx.dbg` exposes the pools for eval.
- Shot tracks are keyed in FRAMES; every rider pose channel is reset every applyShot; add new ones there
  or `repeat` fails. applyLight/applyGlow reset every light they touch. With `?film=1` the page must not
  run its own drawing loop. Never start Audio.play() at page load.
- World convention: camera looks along -z, picture-right +x, up +y; snow y=0; rider yaw 0 faces camera,
  +PI/2 faces picture-right; lean + tips toward -x; headTurn + turns the face toward picture-right; arm
  pitch negative swings the arm FORWARD; armL is body-local x -0.17. Arm sides rotate with yaw. No
  elbow/ankle/knee. Changing lean at a key slides the fitted head/body ~0.74*Delta-lean world units.
- Props with tracks starting mid-shot are CLAMPED parked at key 1 before it. keys.json box names can be
  wrong (S09/S10 "bell" at 327/333 are wreath balls; 264/300/345 bell clipped).
- Decor: per-shot `decor` arrays; d.f windows; nosh stops shadow casting; a decor tree between camera and
  rider hides the rider at far keys (S01); lifting a decor row +y exposes trunk cylinders (y <= 0.9).
  Each cut has its OWN camera; camera tracks need not be continuous between shots (S16->S17 must be).
  The S15 banner is clipped full-width at 498/501/522/525; 488-492 is a PAN.
- `node_modules/three` symlink exists for Node-side imports; gitignored. film.js: scene renders LINEAR
  into half-float; bloom bright pass threshold 1.1 knee 0.8; GLSL `half` reserved; makeRng() not
  mulberry32(). three.js: `visible=false` objects do NOT cast shadows; shade casters with `f` switched
  off by shadeWindow().
- HEAD (session 25): goggle lens shallow visor in FRONT of the face, opacity ~0.16 + depthWrite false;
  NO strap over the crown; carved T = two dark capsules; eyes thin dashes. T11: snowman/bauble carry
  INNER groups at 0.72/0.83; measure a rendered box with eval before trusting dims. T12: bell STANDS
  SUNK IN A SNOW HEAP (track y 0.30); stocking toe points picture-LEFT; gold crown stays. T13: house
  roof thin brown tiles with snow on the UPPER slope only; banner digits gold MeshStandardMaterial.
  T05b: withLabel sets mesh.material.color to its third argument; golds warm because metalness <= 0.4.
- Stale stills lie; compare panels are HALF the sheet width; size/horizon gates sample ONLY keys.json
  key frames; scaling a group about its own origin does not move its projected box centre. Montserrat
  800 text metrics; the check's 90x160 10x10-cell Lab diff is the only unbiased colour reader; `still`
  only overwrites listed frames; `strip` = evenly spaced frames, ONE SHOT PER RUN.
- The edit tool is atomic: one non-matching oldText applies NOTHING. Split big edits; re-read exact text
  first. Multi-line tracks (s15) need block replacement, not line replacement.
- `tools/film.mjs eval "<js>"` runs the js in the page; a bare `const` at top level is a SyntaxError -
  wrap in an IIFE. The rider's board is `window.__film.objects.board`; the camera is
  `window.__film.camera`; FPS = 30, W = 720, H = 1280.

## Known problems / blockers
- **T05c (the only failing check line)**: colour mean 12.2 vs limit 10, worst f134 24.2 - owned by
  T19/T20/T21 (the named frames are pose/decor/framing, not materials; T05b exhausted colour-only
  fixes). Do not attempt colour-only fixes.
- **Camera framing residuals seen on label sheets**: f333 the remake wreath sits right of the original's
  box so the word clips at the frame edge (S10, T20); f459 the rider's arm covers the left of the house
  sign (S13, T21). Not label materials.
- **T15 residuals (accepted)**: S10 cloud ~half as dense as the original at 357-360; S03/S04 spray a
  touch softer/taller; S02 long rider shadow still missing (T19); S15 522-525 carved rut = T16.
- **T14 residual**: gift TAG CARD now a dull tan (#c9b096 albedo) matching the original - re-check the
  colour gate when T05c runs; it should help, not hurt.
- **T10c/T10 residuals accepted**: S04 board tilt wobble 83-88/97-101 (T19); S02 deck-on read at 32-40;
  boot SOLE PADS read as black rectangles from above (T19); board BRIGHT pink vs deep crimson (colour);
  S08 stocking near-black at 219-229; S15 497/516 framing (T21); S12 tree mass + hard shade band
  424-454 (T19/T21); S15 side-on hop at 498-501 is the accepted cost of the calm chain.
- **Owed offline-only**: s04 fitLock O-map boardYaw at 78/84/90 (convention ambiguous, page never reads it).
- Seen on sheets: no trail lights/labels/greeting in S17 (T16); S16 526 object row vs groove (T16);
  S12 near-foreground beanie at 420; inter-key nose swaps invisible at scale - accepted.