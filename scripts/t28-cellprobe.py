#!/usr/bin/env python3
# T28 s176 probe: inside the kept fir cells of `pines`, what are the pixels? Splits them by
# Lab L band (<46 needle, 46-58 middle, >58 snow/sky) and prints median Lab of each band plus
# the band shares, for the original frame and the remake still side by side.
import json, sys
import numpy as np
from PIL import Image

FRAMES = {"S01": [0, 15], "S03": [51, 60], "S04": [78, 96], "S06": [135, 150], "S08": [212, 222], "S15": [498, 510]}

def s2l(u):
    u = u / 255.0
    return np.where(u <= 0.04045, u / 12.92, ((u + 0.055) / 1.055) ** 2.4)

def lab(arr):
    r, g, b = s2l(arr[..., 0].astype(np.float64)), s2l(arr[..., 1].astype(np.float64)), s2l(arr[..., 2].astype(np.float64))
    X = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047
    Y = r * 0.2126 + g * 0.7152 + b * 0.0722
    Z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883
    f = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    fx, fy, fz = f(X), f(Y), f(Z)
    return np.stack([116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)], -1)

def down(path):
    im = Image.open(path).convert("RGB").resize((360, 640), Image.BILINEAR)
    return lab(np.asarray(im))

def cells(P, skip):
    L, A, B = P[..., 0], P[..., 1], P[..., 2]
    firpix = ((L < 46) & (np.abs(A) < 16)) | ((L < 60) & (A < -5) & (B > -4))
    C = 20
    cov = np.zeros((640 // C, 360 // C))
    for (x0, y0, x1, y1) in skip:
        xs = np.arange(360) * 2
        ys = np.arange(640) * 2
        m = (xs[None, :] >= x0 - 8) & (xs[None, :] <= x1 + 8) & (ys[:, None] >= y0 - 8) & (ys[:, None] <= y1 + 8)
        cov += m.reshape(640 // C, C, 360 // C, C).sum((1, 3))
    nc = firpix.reshape(640 // C, C, 360 // C, C).sum((1, 3))
    t = (nc >= 0.15 * C * C) & (cov <= 0.05 * C * C)
    nb = np.zeros(t.shape, dtype=int)
    nb[1:, :] += t[:-1, :]; nb[:-1, :] += t[1:, :]; nb[:, 1:] += t[:, :-1]; nb[:, :-1] += t[:, 1:]
    return t & (nb >= 3)

keys = json.load(open("reference/keys.json"))["keys"]
def shot_skip(f):
    k = keys.get(str(f), {})
    return [b for b in list(k.get("boxes", {}).values()) + list((k.get("covered") or {}).values()) if b]

med = lambda v: float(np.median(v)) if len(v) else 0.0
for s, fl in FRAMES.items():
    for f in fl:
        skip = shot_skip(f)
        for tag, path in (("orig", f"reference/frames/{f:03d}.jpg"), ("mine", f"shots/still/{f:04d}.jpg")):
            P = down(path)
            k = cells(P, skip)
            ys, xs = np.mgrid[0:640, 0:360]
            sel = k[ys // 20, xs // 20]
            L = P[..., 0][sel]; A = P[..., 1][sel]; B = P[..., 2][sel]
            m = A < 18
            L, A, B = L[m], A[m], B[m]
            bands = {"n<46": (L < 46), "m46-58": (L >= 46) & (L <= 58), "s>58": (L > 58)}
            out = []
            for name, bm in bands.items():
                n = int(bm.sum())
                out.append(f"{name} {100*n/max(1,len(L)):4.1f}% a{med(A[bm]):+4.1f} b{med(B[bm]):+5.1f} L{med(L[bm]):4.1f}" if n else f"{name}    -")
            print(f"{s} f{f:03d} {tag} cells {int(k.sum()):3d} px {len(L):6d} | " + " | ".join(out))