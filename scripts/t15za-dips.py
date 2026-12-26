#!/usr/bin/env python3
"""T15z-a: offline replica of the `track` gate's dips() measurement (tools/film.mjs line 193).

Prints, for every TRACK place, the original dip `a` and my dip `b` and whether the gate
(0.4a <= b <= 2.5a) passes. Sources: reference/frames/NNN.jpg for `a`, shots/still/NNNN.jpg
for `b` (render with `node tools/film.mjs still ... --samples 4` first).
"""
import sys
from PIL import Image
import numpy as np

TRACK = [
    (258, 100, 590), (258, 300, 582), (258, 600, 572),
    (264, 60, 555),
    (300, 60, 592), (300, 200, 598),
    (342, 450, 545), (342, 620, 515),
    (345, 400, 555), (345, 600, 528),
    (459, 660, 430),
    (463, 640, 450),
    (471, 560, 560), (471, 680, 564),
    (477, 120, 342), (477, 300, 350), (477, 600, 366),
    (483, 60, 360), (483, 200, 355),
    (487, 180, 502),
    (504, 560, 712), (504, 660, 708),
]

def lab_L(px):
    # px: (N,3) float 0-255 sRGB -> L* (N,)
    v = px / 255.0
    f = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    R, G, B = f[..., 0], f[..., 1], f[..., 2]
    Y = 0.2126 * R + 0.7152 * G + 0.0722 * B
    h = np.where(Y > 0.008856, np.cbrt(Y), 7.787 * Y + 16 / 116)
    return 116 * h - 16

def dips(path, pts):
    im = Image.open(path).convert("RGB")
    out = []
    for (x, y) in pts:
        c = im.crop((x - 20, y - 46, x + 20, y + 46)).resize((8, 92), Image.LANCZOS)
        d = np.asarray(c, dtype=np.float64)
        a = lab_L(d).mean(axis=1)  # (92,)
        def m(i, j):
            return a[i:j].mean()
        best = 0.0
        for i in range(23, 68):
            best = max(best, min(m(i - 21, i - 7), m(i + 8, i + 22)) - m(i - 2, i + 3))
        out.append(best)
    return out

def main():
    ref = {}
    mine = {}
    for f, x, y in TRACK:
        ref.setdefault(f, []).append((x, y))
    ra = {f: dips(f"reference/frames/{f:03d}.jpg", ps) for f, ps in ref.items()}
    import os
    for f, ps in ref.items():
        p = f"shots/still/{f:04d}.jpg"
        if os.path.exists(p):
            mine[f] = dips(p, ps)
    nbad = 0
    for (f, x, y) in TRACK:
        i = ref[f].index((x, y))
        a = ra[f][i]
        b = mine.get(f, [None] * len(ref[f]))[i] if f in mine else None
        ok = b is not None and 0.4 * a <= b <= 2.5 * a
        if not ok:
            nbad += 1
        bs = f"{b:5.1f}" if b is not None else "  -- "
        print(f"f{f} x{x:3d} y{y:4d}  a={a:5.1f}  b={bs}  {'ok' if ok else 'MISS'}")
    print(f"misses: {nbad} (cap 8)")

if __name__ == "__main__":
    main()