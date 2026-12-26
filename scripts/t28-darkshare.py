#!/usr/bin/env python3
# T28 s176 probe: the `trees` gate's quantity offline - share of above-horizon, outside-skip
# pixels with Lab L < 42, original frame vs remake still, for a few key frames.
import json
import numpy as np
from PIL import Image

FR = [0, 15, 51, 78, 96, 135, 212, 222, 272, 384, 450, 477]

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

keys = json.load(open("reference/keys.json"))["keys"]
for f in FR:
    k = keys.get(str(f))
    if not k:
        continue
    hz = k.get("horizon")
    hz = 0.75 if hz == "below" else (hz or 0.5)
    skip = [b for b in list(k.get("boxes", {}).values()) + list((k.get("covered") or {}).values()) if b]
    row = []
    for tag, path in (("o", f"reference/frames/{f:03d}.jpg"), ("m", f"shots/still/{f:04d}.jpg")):
        try:
            im = Image.open(path).convert("RGB").resize((360, 640), Image.BILINEAR)
        except FileNotFoundError:
            row.append(f"{tag} --")
            continue
        P = lab(np.asarray(im))
        L = P[..., 0]
        ys, xs = np.mgrid[0:640, 0:360]
        above = ys < hz * 640
        ins = np.zeros_like(above)
        for (x0, y0, x1, y1) in skip:
            ins |= (xs * 2 >= x0 - 6) & (xs * 2 <= x1 + 6) & (ys * 2 >= y0 - 6) & (ys * 2 <= y1 + 6)
        sel = above & ~ins
        n = int(sel.sum())
        row.append(f"{tag} {100 * (L[sel] < 42).sum() / max(1, n):5.1f}% (n={n})")
    print(f"f{f:03d} hz {hz:.2f} | " + " | ".join(row))