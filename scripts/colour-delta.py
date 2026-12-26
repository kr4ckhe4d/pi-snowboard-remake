# Offline replica of tools/film.mjs's colour metric: downscale both pictures to 90x160,
# mean RGB in each 10x10 cell, Lab, euclidean distance, sum over 144 cells / 144.
# usage: python3 scripts/colour-delta.py REF.jpg REMAKE.jpg [REF2.jpg REMAKE2.jpg ...]
import sys
from PIL import Image

def lab(r, g, b):
    f = lambda v: (v / 255 / 12.92 if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4)
    R, G, B = f(r), f(g), f(b)
    h = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047)
    y = h(0.2126 * R + 0.7152 * G + 0.0722 * B)
    z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883)
    return (116 * y - 16, 500 * (x - y), 200 * (y - z))

def cells(path):
    im = Image.open(path).convert("RGB").resize((90, 160), Image.LANCZOS)
    d = im.load()
    out = [[0, 0, 0] for _ in range(144)]
    for cy in range(16):
        for cx in range(9):
            m = [0, 0, 0]
            for y in range(10):
                for x in range(10):
                    p = d[cx * 10 + x, cy * 10 + y]
                    for k in range(3):
                        m[k] += p[k]
            out[cy * 9 + cx] = [v / 100 for v in m]
    return out

def delta(a, b):
    A, B = cells(a), cells(b)
    tot = 0.0
    worst = (0, "")
    for i in range(144):
        p, q = lab(*A[i]), lab(*B[i])
        e = ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2) ** 0.5
        tot += e
        if e > worst[0]:
            worst = (e, "x%d y%d" % ((i % 9) * 80 + 40, (i // 9) * 80 + 40))
    return tot / 144, worst

args = sys.argv[1:]
pairs = [(args[i], args[i + 1]) for i in range(0, len(args), 2)]
vals = []
for a, b in pairs:
    d, w = delta(a, b)
    vals.append(d)
    print("%-28s vs %-28s colour %5.1f  worst %5.1f at %s" % (a.split("/")[-1], b.split("/")[-1], d, w[0], w[1]))
if len(vals) > 1:
    print("mean %.1f  worst %.1f" % (sum(vals) / len(vals), max(vals)))