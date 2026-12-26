#!/usr/bin/env python3
"""PIL replica of tools/film.mjs window.under() for the `things` branch of the touch gate.
usage: python3 scripts/touch-probe.py 366 393 ...
remake stills from shots/still/NNNN.jpg (render at --samples 4), remake boxes from out/check.json,
original from reference/keys.json + reference/frames/NNN.jpg."""
import json, sys
from PIL import Image

def lab(r, g, b):
    # sRGB -> Lab (D65), same intent as the gate
    def f(u):
        u /= 255.0
        return ((u + 0.055) / 1.055) ** 2.4 if u > 0.04045 else u / 12.92
    r, g, b = f(r), f(g), f(b)
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    def h(t):
        return t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    fx, fy, fz = h(x), h(y), h(z)
    return (116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz))

def med(l):
    l = sorted(l)
    return l[len(l) // 2]

def under(im, b):
    if not b:
        return None
    w = b[2] - b[0]
    x0 = max(0, round(b[0])); x1 = min(720, round(b[2]))
    m = max(8, round(.06 * w))
    y0 = max(0, round(b[1]) - m); y1 = min(1280, round(b[3]) + m + round(.55 * w))
    W2, H2 = x1 - x0, y1 - y0
    if w < 40 or W2 < 24 or H2 < 24:
        return None
    crop = im.crop((x0, y0, x1, y1)).convert('RGB')
    px = crop.load()
    at = lambda x, y: lab(*px[x, y])
    a = max(0, round(b[0] + .3 * w)) - x0
    e = min(720, round(b[2] - .3 * w)) - x0
    y = round(b[3]) - y0
    if e - a < 12 or round(b[3]) + .4 * w >= 1275:
        return None
    row = lambda j: med([at(a + i, j)[0] for i in range(e - a)])
    n = max(8, round(.05 * w))
    far = []
    for j in range(y + round(.28 * w), y + round(.4 * w), 2):
        if j < H2:
            far.append(row(j))
    if not far:
        return None
    near = min(row(min(H2 - 1, y + 3 + i)) for i in range(n))
    return round(med(far) - near, 1)

d = json.load(open('out/check.json'))
rb = {f['f']: f['boxes'] for f in d['frames']}
keys = json.load(open('reference/keys.json'))['keys']
for s in sys.argv[1:]:
    f = int(s)
    n = str(f).zfill(3)
    rem = Image.open(f'shots/still/{str(f).zfill(4)}.jpg')
    orig = Image.open(f'reference/frames/{n}.jpg')
    out = []
    ob = keys[str(f)].get('boxes', {})
    for name in ('gift', 'snowman', 'bauble', 'stocking', 'bell', 'wreath', 'beanie', 'house'):
        om = under(orig, ob.get(name))
        mm = under(rem, rb[f].get(name))
        if om is not None and mm is not None and om >= 12:
            out.append(f'{name} m={mm} o={om} need>={0.5 * om:.1f}')
    print(f, ' | '.join(out))