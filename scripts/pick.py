#!/usr/bin/env python3
"""Sample box-relative regions in my still and the reference frame side by side.
usage: pick.py 'frame boxname x1f y1f x2f y2f label' ..."""
import sys
from PIL import Image
import json

K = json.load(open('reference/keys.json'))['keys']
MY = {str(f['f']): f['boxes'] for f in json.load(open('out/check.json'))['frames']}

def avg(im, x1, y1, x2, y2):
    px = im.load(); s = [0, 0, 0]; n = 0
    for y in range(y1, y2):
        for x in range(x1, x2):
            c = px[x, y]
            s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; n += 1
    return tuple(round(v / n) for v in s)

for spec in sys.argv[1:]:
    f, box, x1, y1, x2, y2, label = spec.split()
    x1, y1, x2, y2 = float(x1), float(y1), float(x2), float(y2)
    a = Image.open(f'reference/frames/{int(f):03d}.jpg')
    b = Image.open(f'shots/still/{int(f):04d}.jpg')
    ba = a.crop((0, 0, 720, 1280))
    bb = b.crop((0, 0, 720, 1280))
    # same box-relative rect in both: the ORIGINAL's box from keys.json, MINE from check.json
    X1, Y1, X2, Y2 = K[str(int(f))]['boxes'][box]
    w, h = X2 - X1, Y2 - Y1
    r1 = (int(X1 + x1 * w), int(Y1 + y1 * h), int(X1 + x2 * w), int(Y1 + y2 * h))
    mx1, my1, mx2, my2 = MY[str(int(f))][box]
    mw, mh = mx2 - mx1, my2 - my1
    r2 = (int(mx1 + x1 * mw), int(my1 + y1 * mh), int(mx1 + x2 * mw), int(my1 + y2 * mh))
    print(f'{f} {box} {label}: orig #%02x%02x%02x  mine #%02x%02x%02x' %
          (avg(a, *r1) + avg(b, *r2)))