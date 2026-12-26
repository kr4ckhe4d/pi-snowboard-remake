#!/usr/bin/env python3
# T15n2: offline replica of the check's `trees` gate (scan.dark): per key frame, the share of
# pixels above the horizon, outside all measured boxes, with Lab L* < 42; per shot the median
# over its key frames; a shot misses when median < half of the original's (2 misses allowed).
# Usage: python3 scripts/t15n2-dark.py [S09 S14 ...]   (default: the shots that missed)
import json, sys, math
import numpy as np
from PIL import Image

K = json.load(open("reference/keys.json"))
CHK = json.load(open("out/check.json"))
RB = {str(r["f"]): r.get("boxes") or {} for r in CHK["frames"]}

def labL(rgb):
    r, g, b = [v / 255.0 for v in rgb]
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    R, G, B = f(r), f(g), f(b)
    y = 0.2126 * R + 0.7152 * G + 0.0722 * B
    t = y ** (1 / 3) if y > 0.008856 else 7.787 * y + 16 / 116
    return 116 * t - 16

def dark(path, horizon, boxes):
    im = Image.open(path).convert("RGB").resize((360, 640), Image.LANCZOS)
    a = np.asarray(im, dtype=float)
    L = np.empty((640, 360))
    for c in range(3):
        pass
    # vectorised lab L
    v = a / 255.0
    f = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    R, G, B = f[..., 0], f[..., 1], f[..., 2]
    y = 0.2126 * R + 0.7152 * G + 0.0722 * B
    t = np.where(y > 0.008856, np.cbrt(np.maximum(y, 1e-9)), 7.787 * y + 16 / 116)
    L = 116 * t - 16
    hy = int((horizon or 0) * 640)
    yy, xx = np.mgrid[0:640, 0:360]
    above = yy < hy
    skip = np.zeros((640, 360), bool)
    for b in boxes:
        if not b or b[2] - b[0] < 1 or b[3] - b[1] < 1: continue
        x0, y0, x1, y1 = b[0] / 2 - 3, b[1] / 2 - 3, b[2] / 2 + 3, b[3] / 2 + 3
        skip |= (xx >= x0) & (xx <= x1) & (yy >= y0) & (yy <= y1)
    m = above & ~skip
    n = int(m.sum())
    if n <= 2000: return None
    return round(100 * float((L[m] < 42).sum()) / n, 1)

def main(shots):
    shotof = {}
    for s in K["shots"]:
        for f in s["keys"]: shotof[str(f)] = s["id"]
    per = {}
    for f, s in shotof.items():
        if shots and s not in shots: continue
        k = K["keys"].get(f) or {}
        hor = 0.25 if k.get("horizon") == "above" else (k.get("horizon") or 0)
        o = dark(f"reference/frames/{int(f):03d}.jpg", hor, list((k.get("boxes") or {}).values()))
        m = dark(f"shots/still/{int(f):04d}.jpg", hor, list((RB.get(f) or {}).values()))
        per.setdefault(s, []).append((int(f), o, m))
    bad = []
    for s in sorted(per):
        rows = sorted(per[s])
        pairs = [(o, m) for _, o, m in rows if o is not None and m is not None and o >= 5]
        if not pairs: continue
        mo = sorted(p[0] for p in pairs)[len(pairs) // 2]
        mm = sorted(p[1] for p in pairs)[len(pairs) // 2]
        ok = mm >= mo * 0.5
        print(f"{s}: median o {mo} m {mm} need >= {round(mo*0.5,1)} {'ok' if ok else 'MISS'}  per-frame {rows}")
        if not ok: bad.append(s)
    print("missing:", bad, "(2 allowed)")

if __name__ == "__main__":
    main(sys.argv[1:] or ["S01", "S03", "S09", "S14"])