# T26: regenerate src/headcalm.js from the captured anchors.
# Run AFTER scripts/capture-calm.mjs (87 frames -> out/solve-calm.json) and
# scripts/capture-calm2.mjs (the 12 non-face keys -> out/solve-calm2.json).
# Re-capture only when the head's intended picture orientation changes (head-channel
# re-types, head-solve runs, camera re-solves at keys, head-geometry changes): the calm
# write pins headWorld = camQuat * calmAt(tf), so rig changes below the head do NOT
# invalidate the anchors.
import json, math
a = json.load(open('scripts/solve-calm.json'))
b = json.load(open('out/solve-calm2.json'))
m = {int(k): v for k, v in a.items()}
m.update({int(k): v for k, v in b.items()})
keys = json.load(open('reference/keys.json'))
want = set()
for s in keys['shots']:
    if s['id'] in [f"S{i:02d}" for i in range(1, 16)]:
        want.update(s['keys'])
assert set(m) == want, sorted(set(m) ^ want)
for k, v in m.items():
    n = math.sqrt(sum(c * c for c in v))
    assert abs(n - 1) < 1e-9, (k, n)
lines = []
for f in sorted(m):
    v = m[f]
    lines.append("  %d: [%s]," % (f, ", ".join("%.17g" % c for c in v)))
body = "\n".join(lines)
js = '''// T26: the calm head. The head's camera-relative world quaternion (the calm gate's
// T[f][15] = camera^-1 * head world quaternion, decomposed from matrixWorld) at the 99
// key frames of keys.json shots S01 to S15 - the 85 face frames (the headNod/headTurn/
// headTilt channel keys, captured by scripts/capture-calm.mjs) plus the 14 key frames
// that are keys but not channel keys (135 138 captured by capture-calm.mjs as extras,
// 57 96 186 272 366 426 435 464 513 516 522 525 by scripts/capture-calm2.mjs). Typed in
// here because the page must
// not read reference/ or fetch; the captures ran the real page through tools/film.mjs eval.
//
// The calm cure: within a shot the head slerps the SHORT way (the gate's own between4
// math) between two neighbouring anchors and holds the nearest anchor before the first
// and after the last; unifyRider writes it as the head's world rotation
// (head.quaternion = qBody^-1 * camQuat * Q), so the measured T[f][15] IS this slerp.
// At every anchor the write reproduces the orientation the channels had (the capture
// ran this very code), so face/place/size hold at every key and the calm gate's
// between4 over its own keys matches to floating point (d = 0).
import { SHOTS } from "./timeline.js";

export const CALM = {
%s
};

const LISTS = (() => {
  const m = new Map();
  for (const f of Object.keys(CALM).map(Number).sort((x, y) => x - y)) {
    const s = SHOTS.find(s => f >= s.from && f <= s.to);
    if (!s) continue;
    if (!m.has(s.id)) m.set(s.id, []);
    m.get(s.id).push(f);
  }
  return m;
})();

// the calm gate's own short-way slerp (tools/film.mjs between4), on [x, y, z, w]
function between4(a, b, w) {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (d < 0) { b = [-b[0], -b[1], -b[2], -b[3]]; d = -d; }
  if (d > 0.9995) return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w, a[3] + (b[3] - a[3]) * w];
  const o = Math.acos(d), s = Math.sin(o);
  return [(Math.sin((1 - w) * o) * a[0] + Math.sin(w * o) * b[0]) / s,
    (Math.sin((1 - w) * o) * a[1] + Math.sin(w * o) * b[1]) / s,
    (Math.sin((1 - w) * o) * a[2] + Math.sin(w * o) * b[2]) / s,
    (Math.sin((1 - w) * o) * a[3] + Math.sin(w * o) * b[3]) / s];
}

// the head's camera-relative quaternion at frame f (fractional), or null where the shot
// has no anchors (S16/S17 - the rider is not in their cast, so unifyRider never runs)
export function calmAt(f) {
  const s = SHOTS.find(s => f >= s.from && f <= s.to);
  if (!s) return null;
  const list = LISTS.get(s.id);
  if (!list || !list.length) return null;
  for (const k of list) if (Math.abs(f - k) < 1e-6) return CALM[k]; // exact at an anchor
  if (f < list[0]) return CALM[list[0]];
  if (f > list[list.length - 1]) return CALM[list[list.length - 1]];
  let i = 0;
  while (i + 1 < list.length && list[i + 1] < f) i++;
  return between4(CALM[list[i]], CALM[list[i + 1]], (f - list[i]) / (list[i + 1] - list[i]));
}
''' % body
open('src/headcalm.js', 'w').write(js)
print("wrote src/headcalm.js,", len(m), "anchors")
