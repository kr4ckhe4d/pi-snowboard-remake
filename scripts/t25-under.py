#!/usr/bin/env python3
# T25: replica of the check's `under()` (tools/film.mjs, window.under) for the ORIGINAL frames,
# so the contact-shade recipe can be aimed without running the browser. Board mode scans UP from
# below the box for the first row with a>28 && -12<b<32 (the board's crimson bottom edge / the
# original's dark warm contact edge), then near = median L of rows y+4..y+4+max(3,0.03w),
# far = median L of rows y+0.33w..+0.17w, m = far-near. Things mode: near = min over rows
# y+3..y+3+max(8,0.05w) of the row median, far = median of rows y+0.28w..y+0.4w.
# usage: python3 scripts/t25-under.py 60 150 498   (frame numbers, board boxes from keys.json)
import json, sys
import numpy as np
from PIL import Image

K = json.load(open('reference/keys.json'))

def lin(v):
    v = v / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)

def labimg(a):
    r, g, b = [lin(a[..., i]) for i in range(3)]
    X = 0.4124 * r + 0.3576 * g + 0.1805 * b
    Y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    Z = 0.0193 * r + 0.1192 * g + 0.9505 * b
    f = lambda t: np.where(t > 0.008856, t ** (1 / 3), 7.787 * t + 16 / 116)
    fx, fy, fz = f(X / 0.95047), f(Y / 1.0), f(Z / 1.08883)
    return np.stack([116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)], -1)

def under(f, box, board=True):
    a = np.asarray(Image.open(f'reference/frames/{f:03d}.jpg').convert('RGB')).astype(float)
    Lm = labimg(a)
    w = box[2] - box[0]
    x0, x1 = max(0, round(box[0])), min(720, round(box[2]))
    m = max(8, round(.06 * w))
    y0, y1 = max(0, round(box[1]) - m), min(1280, round(box[3]) + m + round(.55 * w))
    crop = Lm[y0:y1, x0:x1]
    H2 = y1 - y0
    med = lambda l: float(np.median(sorted(l)))
    if board:
        near, far, ys = [], [], []
        n = max(3, round(.03 * w))
        for x in range(round(box[0] + .2 * w), round(box[2] - .2 * w), 2):
            y = min(H2 - 1, round(box[3]) + m - y0); s = 0
            while y >= 0:
                p = crop[y, x - x0]
                if p[1] > 28 and p[2] > -12 and p[2] < 32:
                    s += 1; break
                y -= 1
            if not s or y0 + y + round(.5 * w) >= 1275 or y + round(.5 * w) >= H2:
                continue
            ys.append(y0 + y)
            near.append(med([crop[y + 4 + i, x - x0][0] for i in range(n)]))
            far.append(med([crop[y + round(.33 * w) + i, x - x0][0] for i in range(max(1, round(.17 * w)))]))
        if len(near) < 5:
            return None
        return round(med(far) - med(near), 1), ys[:6]
    a2 = max(0, round(box[0] + .3 * w)) - x0
    e2 = min(720, round(box[2] - .3 * w)) - x0
    y = round(box[3]) - y0
    if e2 - a2 < 12 or round(box[3]) + .4 * w >= 1275:
        return None
    row = lambda j: med([crop[j, i][0] for i in range(a2, e2)])
    n = max(8, round(.05 * w))
    nearv = [row(min(H2 - 1, y + 3 + i)) for i in range(n)]
    farv = [row(j) for j in range(y + round(.28 * w), y + round(.4 * w), 2) if j < H2]
    if not farv:
        return None
    return round(med(farv) - min(nearv), 1), y0 + y

if __name__ == "__main__":
    for f in sys.argv[1:]:
        f = int(f)
        k = K['keys'].get(str(f), {})
        for n, b in k.get('boxes', {}).items():
            if n in ('head', 'body') or n.startswith('banner'):
                continue
            print(f, n, under(f, b, n == 'board'))