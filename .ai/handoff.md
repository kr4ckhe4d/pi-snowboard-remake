# Handoff

## Current state (session 207 end)

**T17 (Music) is [x] DONE.** `audio/make-music.mjs` (deterministic, pure Node, no reference/ files -
the pulse grid, the nine accent moments, the run 18.62+9x0.165 s and the chord at 21.2 s are TYPED
from sound.json, which the rules allow) writes `audio/music.wav`: 48 kHz stereo 16-bit, exactly
22.5 s. The tune is composed here in D major - music-box melody on the pulse grid, bell + strummed
chord + sleigh-shake accents at ALL NINE label-light moments (gift 2.06, snowman 3.44, bauble 4.67,
stocking 7.19, bell 9.47, wreath 10.78, beanie 12.61, house 14.95, banner2027 16.86 - the task says
"eight accents", sound.json lists nine; all nine are covered so any 8 reading passes, decisions s207),
harp Karplus-Strong plucks, soft sine bass, shaker/wood tick, the rising run G4->A5 18.62-19.94 s,
the final D chord at 21.2 s, Schroeder reverb, tanh soft limiting, and quiet ride sounds (carve
0.04 at 3.45/4.95/14.25 s; whoosh+thud at the three air moments, frames 167-184 / 346-361 /
503-516 over 30). The original's melody is not used.

Verified: `scripts/check-music.mjs` (my script; spectral-flux onsets with a 1024-pt FFT + adaptive
median threshold + VALUE-FIRST 40 ms NMS) reports **9/9 accents with an onset within 4-13 ms,
run 9/9 notes, final chord OK, peak -4.2 dB, average RMS -16.9 dB** (T17 wants peak < -1, average
-22..-14). ffmpeg volumedetect cross-check: mean -16.9 / max -4.2 (the check tool's own sound gate,
which only runs with `--final` + out/remake.mp4, wants -26..-10 / <= -0.5 - satisfied).
`render --draft` -> out/draft.mp4 prints "with sound" and ffprobe shows AAC 22.5 s 48 kHz stereo.
Full CLOTH=1 check `out/check-t17-s207-run1.log`: **byte-identical fail set to the session-206
baseline run3 - only `skyline` and `colour` fail (both allowed/blocked)**; player 60 fps, errors
none. Commits: 972e49b (music + check script), then this wrap.

## Next session

The first `[ ]` task with `[x]` deps is **T18 First full film** (Part 6): `render --draft`, then
strips of all 17 shots and the joins between them; score the rubric honestly; list the ten most
visible differences to the original with frame numbers in the handoff and fix as many as fit, the
biggest first; turn the rest into tasks. Done when: scores and list are in the handoff, `check`
passes everything except video and sound. NOTE: the `sound` gate of `check --final` will now pass
(music.wav is real and in level); `video` needs `render` (full, 48 samples) to have run - that is
T22's territory; T18's own line says "check passes everything except video and sound", so a plain
`check` (no --final) is the bar there.

## Music facts worth keeping (T18/T22 may touch them)

- `node audio/make-music.mjs` regenerates music.wav byte-identically (seeded LCG, no clock/random).
  If you change the arrangement, re-run `node scripts/check-music.mjs` - it is the T17 gate.
- ffmpeg `volumedetect` mean_volume IS per-channel RMS (verified: full-scale sine -> -3.0 dB).
- The onset picker needs VALUE-FIRST non-maximum suppression: a sustained bass note's frame jitter
  makes a weak false flux bump ~40 ms before an accent (it did so at the gift accent, 2.016 s);
  time-ordered NMS let the false bump block the real one. Detected onsets sit ~10 ms early (Hann
  window-centre convention) - inside the 40 ms budget.
- The peak/RMS gain stage divides by `2*N` (both channels) - a sqrt(2) bug lived there once; do not
  "simplify" it away.
- The player (`src/main.js`) plays `audio/music.wav` with `loop = true`; the master fades out over
  the last 0.45 s and in over 25 ms, so the loop point is clean. Do not remove those fades.

## The measurement loop (carried forward, still apply)

- `CLOTH=1 node tools/film.mjs check` - authoritative, prints per-frame soft + spray counts and
  verifies cloth (foreground, timeout 600). `pgrep -fx "node tools/film.mjs check"` first (a parallel
  session may run one; never two at once).
- `node tools/film.mjs still fN fN --samples 4` writes shots/still/NNNN.jpg; `--samples 16` for looks.
- `python3 scripts/t29-spray.py [frames...]` spray replica; `python3 scripts/t15r-map.py
  [--map 560|618|660]` map replica (shade/groove/glow/gold/fine/wide/stroke); `python3
  scripts/t15n2-cloth.py --part trousers` cloth replica (needs the 19 stills + out/t15n2-cloth-pos.json).
- **CAUTION**: t15r-map.py `wide` read 14 where the gate read 16 on identical code for bright saturated
  hues - the replica is NOT exact on `wide`; keep replica wide <=12 for margin and confirm at the gate.
  The inline python `letters()` replica DISAGREES with the labels gate - trust the gate + a visual crop.
- `node scripts/check-music.mjs` - the T17 music gate (levels + onsets); `node audio/make-music.mjs`
  regenerates the wav (deterministic).

## Carry-forward gotchas (still apply)

- film.mjs `lettering()` crops MY frame at MY label mesh's projected box; keep other geometry out of
  the tag's projected box. Under brighter surroundings a DARK band reads as "dark lettering" - the
  labels `dark` metric is local-contrast based, so a dark scarf/hat margin fails once snow brightens.
- alike: per thing MEDIAN Lab over whole-frame cells in the OUTLINE silhouette, at most 2 of 8 may miss
  (bell 13.6 / wreath 10.3 are the accepted misses). things 9 wrong colours of 12 (snowman #7c364f is
  an accepted residual - brightening the scarf toward it helps). labels PASS x0.51. behind 1/62 (S12
  banner2026 f399 accepted, do NOT re-solve).
- One-change-at-a-time in the alike loop; a fill floor's HUE tints any albedo on the same material.
- toneMapped:false decal materials flood their cells with their own hue at alpha ~1.
- Under the warm sun (R/G ~1.39) albedos with G/R below ~1.4 render red-brown.
- t15t-dumpboxes.mjs writes its input file itself; never `>` its stdout. out/t15o-s12-data.json STALE.
- Occlusion audit samples each thing's OWN DRAWN box; S14 cameras z ~ -7.
- place tracks use track(); scale windows use trackLinear; `stay` skips F.objects meshes; scale->0
  removes a thing from `extra`; trackLinear must span the shot end. Track band darkness limited by
  DEFOCUS; trackTex only for the abs pool.
- window.__dbg = { decorCache, scene, camera, THREE }; window.__film.objects.<thing> world group;
  place tracks are CAMERA-relative.
- Sky gradient smoothstep(0.0,uReach,d.y); every mod.sky top must RENDER to L>=46.
- Head solve: scripts/solve-head.mjs FULL + type-head.mjs after ANY head-affecting change.
- s10.js focusDist+focus pin: ANY head-position change re-blurs every shot without it.
- Board Euler YXZ; boot toes along board LOCAL Z; board LENGTH = LOCAL X; grazing cameras: vertical
  world motion ~240px/m. S07 TURN budget minimal-turn chain; S08 232/234 ground misses.
- TWO other sessions may run film.mjs against copies AND commit here: never run two checks at once,
  verify logs with ps before trusting; a check started by another session may run in a COPY and write
  no files here; re-read git log at start; start Chrome only through tools/film.mjs; never kill by name.
- reference/ is UNTRACKED (68M); keys.json frames are 720x1280 PORTRAIT; `absent` = [[banner2027,
  488,496]]; reference/frames NNN.jpg (3 digits), stills shots/still/NNNN.jpg (4 digits).
- S01 decor is LOAD-BEARING for the spray gate: the dark-look left wall tree (-2.7,-12.5) and the two
  s0.5 dark spruces at (1.34,-11.4)/(-1.0,-11.44) cover the gate's right/middle clusters; keep their
  tops below the banner (y~490). Do not revert.
- Greeting/stroke metric is mask AREA / edges: thinner or no halo is better for line 1; line 2 has no
  lower bound. Trail lit ribbon: wide = L half-max width; glow = mean b* of rings 2-12 minus ring 32;
  use a narrow bright + wide DIM saturated-yellow pair to get thin wide AND glow >= 3.
- Offline gate replicas: t15n2-*.py, t15r-map.py, t15r2-*.py, t28-*.py, notch-probe.js, t15o-*.py,
  forest-loop.py, t15za-*.py, t15zb-*.py, t15t-alike.py, t15t-things.py, t15t-grid.py, t29-spray.py,
  t15n2-cloth.py. /tmp/letters.py disagrees with the gate - do not use.
- Air moments of the ride (board off the snow): frames 167-184, 346-361, 503-516 (the music's
  whoosh/thud ride sounds sit there - keep them in sync if the jumps are ever re-timed).

## Blocked / not to re-prove (carry forward)

- S12 banner2026 f399 (9% off) accepted permanent residual of `behind`; T15o `skyline` UNREACHABLE;
  T15n2 `colour` (mean 10.7-10.9 vs 10) BLOCKED behind other work - both stay allowed fails in any
  check. S03 skyline unreachable; S12 mid-row push-back committed; decor tree rows load-bearing;
  f452-454 S12 tail gap intentional.
- Stocking cuff luminance + S08 default sun + multiplier 1.4 + knit fill pair load-bearing for
  labels/things; raised S08/S10 sun not retryable without a label-safe fix.
- Wreath/bauble/snowman look residuals are written in decisions s203 (T15t closed, do not reopen).
- 168/169 spray misses accepted (2 <= sprayMiss 3); 24/28/30 fixed by S01 decor (do not revert).
- T15t residuals and label-gate gotchas: see decisions s200-s203; T29 close in decisions s206;
  T17 music decisions (9 accents, RMS metric, NMS order) in decisions s207.