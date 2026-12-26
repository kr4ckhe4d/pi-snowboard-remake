#!/usr/bin/env python3
# T28 offline replica of the check's `pines` gate (tools/film.mjs window.pines) for a few
# key frames of the shots the gate measures. Original = reference/frames, remake = shots/still.
# Prints, per shot: the L percentiles [10,25,50,75,90] and the needle/snow a,b medians of both,
# and the gate distances (l <= 12, needle <= 7, snow <= 8).
import json, sys
import numpy as np
from PIL import Image

FRAMES = {
    "S01": [0, 15, 31], "S03": [51, 60, 72], "S04": [78, 96, 114], "S06": [135, 150, 169],
    "S08": [212, 222, 239], "S12": [420, 444], "S15": [498, 510, 525],
}

def s2l(u):
    u = u / 255.0
    return np.where(u <= 0.04045, u / 12.92, ((u + 0.055) / 1.055) ** 2.4)

def lab(arr):  # arr: (h,w,3) uint8 -> (h,w,3) lab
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

def pines(P, skip):
    # P: (640,360,3) lab; skip: list of [x0,y0,x1,y1] in 720x1280 picture coords
    L, A, B = P[..., 0], P[..., 1], P[..., 2]
    firpix = ((L < 46) & (np.abs(A) < 16)) | ((L < 60) & (A < -5) & (B > -4))
    C = 20
    # coverage of skip boxes per cell (vectorised per cell via integral image)
    cov = np.zeros((640 // C, 360 // C))
    for (x0, y0, x1, y1) in skip:
        xs = np.arange(360) * 2
        ys = np.arange(640) * 2
        m = (xs[None, :] >= x0 - 8) & (xs[None, :] <= x1 + 8) & (ys[:, None] >= y0 - 8) & (ys[:, None] <= y1 + 8)
        mc = m.reshape(640 // C, C, 360 // C, C).sum((1, 3))
        cov += mc
    nc = firpix.reshape(640 // C, C, 360 // C, C).sum((1, 3))
    t = (nc >= 0.15 * C * C) & (cov <= 0.05 * C * C)
    # >= 3 fir neighbours
    nb = np.zeros(t.shape, dtype=int)
    nb[1:, :] += t[:-1, :]
    nb[:-1, :] += t[1:, :]
    nb[:, 1:] += t[:, :-1]
    nb[:, :-1] += t[:, 1:]
    keep = t & (nb >= 3)
    out = dict(cells=int(keep.sum()), l=np.zeros(101), na=np.zeros(81), nb=np.zeros(81), sa=np.zeros(81), sb=np.zeros(81))
    ys, xs = np.mgrid[0:640, 0:360]
    cell = keep[ys // C, xs // C]
    a = A[cell]; b = B[cell]; l = L[cell]
    m = a < 18
    l = l[m]; a = a[m]; b = b[m]
    np.add.at(out["l"], np.clip(np.round(l).astype(int), 0, 100), 1)
    binv = lambda v: np.clip(np.round(v) + 40, 0, 80).astype(int)
    snow = l > 58
    needle = l < 46
    np.add.at(out["sa"], binv(a[snow]), 1)
    np.add.at(out["sb"], binv(b[snow]), 1)
    np.add.at(out["na"], binv(a[needle]), 1)
    np.add.at(out["nb"], binv(b[needle]), 1)
    return out

def cut2(h, p):
    n = h.sum() * p
    s = np.cumsum(h)
    i = int(np.searchsorted(s, n - 1e-9)) + 0
    # match JS: first i with (s += h[i]) >= n
    s = 0.0
    for i in range(len(h)):
        s += h[i]
        if s >= n:
            return i
    return 0

keys = json.load(open("reference/keys.json"))["keys"]

def shot_skip(f):
    k = keys.get(str(f), {})
    boxes = list(k.get("boxes", {}).values()) + list((k.get("covered") or {}).values())
    return [b for b in boxes if b]

for s, fl in FRAMES.items():
    acc_o = acc_m = None
    for f in fl:
        skip = shot_skip(f)
        o = pines(down(f"reference/frames/{f:03d}.jpg"), skip)
        m = pines(down(f"shots/still/{f:04d}.jpg"), skip)
        for k in o:
            if k == "cells":
                continue
        if acc_o is None:
            acc_o, acc_m = {k: (v.copy() if hasattr(v, "copy") else v) for k, v in o.items()}, {k: (v.copy() if hasattr(v, "copy") else v) for k, v in m.items()}
        else:
            for k in acc_o:
                if k != "cells":
                    acc_o[k] = acc_o[k] + o[k]
                    acc_m[k] = acc_m[k] + m[k]
    po = [cut2(acc_o["l"], p) for p in (.1, .25, .5, .75, .9)]
    pm = [cut2(acc_m["l"], p) for p in (.1, .25, .5, .75, .9)]
    co = [cut2(acc_o[k], .5) - 40 for k in ("na", "nb", "sa", "sb")]
    cm = [cut2(acc_m[k], .5) - 40 for k in ("na", "nb", "sa", "sb")]
    dl = sum(abs(a - b) for a, b in zip(po, pm)) / 5
    dn = ((co[0] - cm[0]) ** 2 + (co[1] - cm[1]) ** 2) ** 0.5
    dw = ((co[2] - cm[2]) ** 2 + (co[3] - cm[3]) ** 2) ** 0.5
    bad = dl > 12 or dn > 7 or dw > 8
    print(f"{s} cells {acc_o['cells']}/{acc_m['cells']}  {'BAD ' if bad else 'ok  '} l {dl:.1f} n {dn:.1f} w {dw:.1f}")
    print(f"   orig L {po} needles a{co[0]} b{co[1]} snow a{co[2]} b{co[3]}")
    print(f"   mine L {pm} needles a{cm[0]} b{cm[1]} snow a{cm[2]} b{cm[3]}")