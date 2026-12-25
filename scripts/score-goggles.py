#!/usr/bin/env python3
# Score a probe-t15p.mjs goggles output against reference/keys.json (replicates gogglesSay in tools/film.mjs).
import json, sys, math
K = json.load(open('reference/keys.json'))['keys']
rows = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/p-gog.json'))
HW, HH = 1.2, 1.3   # gogglesWide, gogglesHigh
CT = 0.12           # centre limit
miss = 0
print(f'{"f":>4} {"o.w":>5} {"m.w":>5} {"rw":>5} | {"o.h":>5} {"m.h":>5} {"rh":>5} | {"off":>5} {"dy":>6} | verdict')
for r in rows:
    f = str(r['f']); k = K[f]; g = r['rim']; h = r['head']; t = r['at']
    b = k['boxes']['head']; face = k['face']
    w = h[2] - h[0]
    part = lambda box, hw, tx, ty: (( (box[0]+box[2])/2 - tx)/hw, ((box[1]+box[3])/2 - ty)/hw, (box[2]-box[0])/hw, (box[3]-box[1])/hw)
    o = part(k['goggles'], b[2]-b[0], b[0]+face[0]*(b[2]-b[0]), b[1]+face[1]*(b[3]-b[1]))
    m = part(g, w, t[0], t[1])
    rw, rh = m[2]/o[2], m[3]/o[3]
    off = math.hypot(m[0]-o[0], m[1]-o[1])
    say = []
    if not (1/HW <= rw <= HW): say.append(f'wide x{rw:.2f}')
    if not (1/HH <= rh <= HH): say.append(f'high x{rh:.2f}')
    if off > CT: say.append(f'off {off:.2f} {"low" if m[1] > o[1] else "high"} dy{m[1]-o[1]:+.2f}')
    miss += bool(say)
    print(f'{f:>4} {o[2]:5.2f} {m[2]:5.2f} {rw:5.2f} | {o[3]:5.2f} {m[3]:5.2f} {rh:5.2f} | {off:5.2f} {m[1]-o[1]:+6.2f} | {"; ".join(say) or "ok"}')
print(f'misses {miss}/{len(rows)} (budget 3)')