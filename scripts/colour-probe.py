#!/usr/bin/env python3
"""PIL replica of tools/film.mjs window.cmp colour score. usage: colour-probe.py 526 49 ..."""
import sys
from PIL import Image

def lab(r, g, b):
    def f(v):
        v /= 255.0
        return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    R, G, B = f(r), f(g), f(b)
    h = lambda t: t ** (1 / 3) if t > .008856 else 7.787 * t + 16 / 116
    x = h((.4124 * R + .3576 * G + .1805 * B) / .95047)
    y = h(.2126 * R + .7152 * G + .0722 * B)
    z = h((.0193 * R + .1192 * G + .9505 * B) / 1.08883)
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)]

for s in sys.argv[1:]:
    a = Image.open(f'reference/frames/{int(s):03d}.jpg').resize((90, 160), Image.LANCZOS)
    b = Image.open(f'shots/still/{int(s):04d}.jpg').resize((90, 160), Image.LANCZOS)
    pa, pb = a.load(), b.load()
    tot, worst, at = 0.0, 0.0, ''
    cells = []
    for cy in range(16):
        for cx in range(9):
            sa = [0, 0, 0]; sb = [0, 0, 0]
            for y in range(cy * 10, cy * 10 + 10):
                for x in range(cx * 10, cx * 10 + 10):
                    for k in range(3):
                        sa[k] += pa[x, y][k]; sb[k] += pb[x, y][k]
            p = lab(*(v / 100 for v in sa)); q = lab(*(v / 100 for v in sb))
            e = ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2) ** .5
            tot += e
            cells.append((e, cx * 80 + 40, cy * 80 + 40))
            if e > worst:
                worst, at = e, f'x{cx * 80 + 40} y{cy * 80 + 40}'
    cells.sort(reverse=True)
    print(s, 'colour', round(tot / 144, 1), 'worst', round(worst, 1), at, '| top cells:', ' '.join(f'{e:.0f}@({x},{y})' for e, x, y in cells[:6]))