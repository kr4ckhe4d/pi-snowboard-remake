#!/usr/bin/env python3
"""diff-board2.py: exact pixel diff of the remake board-box region, base stills vs T1 stills.

The board box is identical on both sides (measured), and the only src change of s116 is the
head-mounted rim/lens, so any pixel change inside the board box IS the rim/lens (or their bloom)
appearing in that region. Lists per frame: changed pixels (any channel |d| > 12), their mean colour
and how many sit near the gate's extra cluster #202b6b (Lab tol 13).
"""
import json
import numpy as np
from PIL import Image

K = json.load(open('reference/keys.json'))
SHOT = {}
for s in K['shots']:
    for f in range(s['from'], s['to'] + 1):
        SHOT[f] = s['id']
RB = {q['f']: q['boxes'] for q in json.load(open('/tmp/things-boxes-base.json'))}
OLD, NEW = 'out/still-base', 'shots/still'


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


TL, Ta, Tb = lab(32, 43, 107)
rows, tot_o, tot_n, tot_ch = [], 0, 0, 0
for f in sorted(K['keys'], key=int):
    f = int(f)
    if SHOT.get(f) in ('S16', 'S17'):
        continue
    b = RB.get(f, {}).get('board')
    k = K['keys'][str(f)]['boxes'].get('board')
    if not b or not k:
        continue
    a, bb = cut(k), cut(b)
    if min(a[2] - a[0], bb[2] - bb[0]) < 40 or min(a[3] - a[1], bb[3] - bb[1]) < 30:
        continue
    A = np.asarray(Image.open(f'{OLD}/{f:04d}.jpg').convert('RGB'), dtype=int)
    B = np.asarray(Image.open(f'{NEW}/{f:04d}.jpg').convert('RGB'), dtype=int)
    ca, cb = A[bb[1]:bb[3], bb[0]:bb[2]], B[bb[1]:bb[3], bb[0]:bb[2]]
    d = np.abs(ca - cb).max(axis=2)
    m = d > 12
    n = int(m.sum())
    tot_ch += n
    info = ''
    if n:
        pix = cb[m]
        mean = pix.mean(axis=0).round().astype(int)
        L, aa, bb2 = zip(*[lab(*p) for p in pix])
        near = int(np.count_nonzero(np.abs(np.array(L) - TL) + np.abs(np.array(aa) - Ta) + np.abs(np.array(bb2) - Tb) < 39))
        info = f' mean #{mean[0]:02x}{mean[1]:02x}{mean[2]:02x} near202b6b {near}'
    rows.append((n, f, SHOT[f], tuple(bb), info))
rows.sort(reverse=True)
print('frames with changed board-box pixels (|d|>12), worst first:')
for n, f, s, bb, info in rows:
    if n:
        print(f'{n:6d} px  f{f:4d} {s} box {bb}{info}')
print(f'total changed pixels: {tot_ch} over {len(rows)} frames')