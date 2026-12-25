#!/usr/bin/env python3
# T15e probe: the `trees` gate's dark% replica, computed from rendered stills.
# The gate (tools/film.mjs ~line 417): per shot S01-S15, median over key frames of
# dark% = share of pixels with Lab L < 42 ABOVE the keys.json horizon, skipping every
# measured box (+6px at 2x scale); shot counted when the original's median >= 5;
# remake passes when m >= 0.5 * o; at most 2 shots may miss.
# Usage: probe-t15e.py [shot ...]   (stills must exist: shots/still/NNNN.jpg)
import json, sys, os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
keys = json.load(open(os.path.join(ROOT, "reference/keys.json")))

def lab_L(a):
    v = a.astype(np.float64) / 255.0
    f = np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
    y = .2126 * f[..., 0] + .7152 * f[..., 1] + .0722 * f[..., 2]
    return 116 * np.where(y > .008856, np.cbrt(y), 7.787 * y + 16 / 116) - 16

def dark_pct(path, horizon, skip):
    im = Image.open(path).convert("RGB").resize((360, 640), Image.LANCZOS)
    a = np.asarray(im)  # noqa: fresh decode here is fine (once per frame)
    L = lab_L(a)
    hy = int(round((horizon or 0) * 640))
    yy, xx = np.mgrid[0:640, 0:360]
    mask = yy < hy
    for b in skip:
        if not b: continue
        x1, y1, x2, y2 = b
        mask &= ~((xx * 2 >= x1 - 6) & (xx * 2 <= x2 + 6) & (yy * 2 >= y1 - 6) & (yy * 2 <= y2 + 6))
    n = mask.sum()
    if n <= 2000: return None
    return 100.0 * ((L < 42) & mask).sum() / n

_cache = {}
def cache_arr(p):
    if p not in _cache:
        _cache[p] = np.asarray(Image.open(p).convert("RGB"))
    return _cache[p]

def patch_med(a, x, y):
    H, W = a.shape[:2]
    x1, y1 = max(0, x - 24), max(0, y - 24)
    p = a[y1:min(H, y + 24), x1:min(W, x + 24)].reshape(-1, 3)
    return np.median(p, axis=0)

want = [a.upper() for a in sys.argv[1:]] or None
rows = []
damage = []
for s in keys["shots"]:
    if s["id"] in ("S16", "S17"): continue
    if want and s["id"] not in want: continue
    ov, mv, per = [], [], []
    for f in s["keys"]:
        k = keys["keys"].get(str(f))
        if not k: continue
        hz = .25 if k.get("horizon") == "above" else (k.get("horizon") or 0)
        boxes = list(k.get("boxes", {}).values()) + list(k.get("covered", {}).values())
        op = os.path.join(ROOT, f"reference/frames/{f:03d}.jpg")
        mp = os.path.join(ROOT, f"shots/still/{f:04d}.jpg")
        if not os.path.exists(mp): continue
        o = dark_pct(op, hz, boxes)
        m = dark_pct(mp, hz, boxes)
        if o is not None and m is not None:
            ov.append(o); mv.append(m); per.append((f, o, m))
        # keep-out damage: a calm spot that is pale sky in the original must not be a tree in
        # the remake (the `backdrop` gate compares exactly these patches)
        for c in k.get("calm", []):
            x, y = c[1], c[2]
            if y >= hz * 1280 - 30: continue
            if not os.path.exists(op) or not os.path.exists(mp): continue
            oa = cache_arr(op)
            ma = cache_arr(mp)
            ol = lab_L(patch_med(oa, x, y)[None, None])[0, 0]
            ml = lab_L(patch_med(ma, x, y)[None, None])[0, 0]
            if ol > 90 and ml < 70:
                damage.append((s["id"], f, x, y, round(ol), round(ml)))
    if not ov: continue
    ov.sort(); mv.sort()
    om, mm = ov[len(ov) // 2], mv[len(mv) // 2]
    rows.append((s["id"], om, mm, per))

npass = nfail = 0
for sid, om, mm, per in rows:
    if om < 5:
        print(f"{sid}: original {om:.1f}% < 5, not counted")
        continue
    need = 0.5 * om
    ok = mm >= need
    npass += ok; nfail += not ok
    lag = [f"{f} o{oo:.0f} m{m2:.0f}" for f, oo, m2 in per if m2 < 0.5 * oo]
    print(f"{sid}: original {om:5.1f}%  remake {mm:5.1f}%  need {need:5.1f}  {'PASS' if ok else 'FAIL'}"
          + (f"   lagging frames: {', '.join(lag[:8])}" if lag else ""))
print(f"\n{npass} pass / {nfail} fail of {npass + nfail} counted (at most 2 may fail)")
if damage:
    print(f"keep-out damage (tree on a calm sky spot, backdrop gate): {len(damage)}")
    for d in damage[:24]: print("   ", d)