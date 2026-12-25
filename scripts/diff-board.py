#!/usr/bin/env python3
"""diff-board.py: per-frame board-box pixel diff, old stills vs new stills.

For every board key frame (the gate's own filter), sample the middle 80% of the remake board box
(the same 20x20 px() as things-gate.py) from /tmp/still-old and shots/still, and count pixels near
the gate's new extra cluster #202b6b (Lab tol 13). Prints per-frame old/new counts and the delta,
worst first, plus the aggregate share.
"""
import json, sys
import numpy as np
from PIL import Image

K = json.load(open('reference/keys.json'))
SHOT = {}
for s in K['shots']:
    for f in range(s['from'], s['to'] + 1):
        SHOT[f] = s['id']
TOL = 13
RB = {q['f']: q['boxes'] for q in json.load(open('/tmp/things-boxes.json'))}
OLD = sys.argv[1] if len(sys.argv) > 1 else '/tmp/still-old'
NEW = sys.argv[2] if len(sys.argv) > 2 else 'shots/still'
TARGET = (32, 43, 107)  # #202b6b


def lab(r, g, b):
    f = lambda v: v / 255 if v / 255 <= .04045 else (((v / 255) + .055) / 1.055) ** 2.4
    R, G, B = f(r), f(g), f(b)
    h = lambda t: np.cbrt(t) if t > .008856 else 7.787 * t + 16 / 116
    x = h((.4124 * R + .3576 * G + .1805 * B) / .95047)
    y = h(.2126 * R + .7152 * G + .0722 * B)
    z = h((.0193 * R + .1192 * G + .9505 * B) / 1.08883)
    return 116 * y - 16, 500 * (x - y), 200 * (y - z)


def cut(b):
    return [max(0, b[0]), max(0, b[1]), min(720, b[2]), min(1280, b[3])]


def px(path, box):
    im = Image.open(path).convert('RGB')
    k = im.width / 720
    x1, y1, x2, y2 = box
    w, h = x2 - x1, y2 - y1
    sx, sy, sw, sh = (x1 + .1 * w) * k, (y1 + .1 * h) * k, .8 * w * k, .8 * h * k
    c = im.resize((20, 20), Image.LANCZOS, box=(sx, sy, sx + sw, sy + sh))
    d = np.asarray(c, dtype=float).reshape(-1, 3)
    L, a, b = zip(*[lab(*p) for p in d])
    return np.column_stack([np.array(L) / 2, a, b, d[:, 0], d[:, 1], d[:, 2]])


TL, Ta, Tb = lab(*TARGET)
rows, to, tn, no, nn = [], 0, 0, 0, 0
for f in sorted(K['keys'], key=int):
    f = int(f)
    if SHOT.get(f) in ('S16', 'S17'):
        continue
    k = K['keys'][str(f)]['boxes'].get('board')
    rb = RB.get(f, {}).get('board')
    if not k or not rb:
        continue
    a, bb = cut(k), cut(rb)
    if min(a[2] - a[0], bb[2] - bb[0]) < 40 or min(a[3] - a[1], bb[3] - bb[1]) < 30:
        continue
    cnt = []
    for d in (OLD, NEW):
        l = px(f'{d}/{f:04d}.jpg', bb)
        cnt.append(int(np.count_nonzero(np.linalg.norm(l[:, :3] - [TL, Ta, Tb], axis=1) < TOL)))
    o, n = cnt
    to += o
    tn += n
    rows.append((n - o, f, SHOT[f], o, n))
rows.sort(reverse=True)
print(f'aggregate #202b6b pixels: old {to} ({100*to/(len(rows)*400):.1f}%)  new {tn} ({100*tn/(len(rows)*400):.1f}%)')
print('delta frame shot old new   (worst first)')
for d, f, s, o, n in rows[:24]:
    print(f'{d:+6d} {f:4d} {s} {o:4d} {n:4d}')