#!/usr/bin/env python3
"""Attribute backdrop calm MISS points to the decor trees/hills covering them.

For a shot and its calm frames, reads the remake still, finds the calm points that MISS
(Lab dist > 10, same rule as the backdrop gate), and projects every decor tree cone and hill
through the shot's rendered camera (cam-proj2 model) to report which decor covers each miss.
A DARK tree covering a point whose original is WHITE/bright is a decor-caused miss: moving or
removing that tree gains backdrop budget.

Usage: python3 scripts/t15o-attr.py S12 [frame ...]
       python3 scripts/t15o-attr.py S06 138 150 169
"""
import json, math, sys
import numpy as np
from PIL import Image
sys.path.insert(0, "scripts")
from importlib import import_module
cp = import_module("cam-proj2")

KEYS = json.load(open("reference/keys.json"))["keys"]
SHOTS = [("S01",0,31),("S02",32,49),("S03",50,77),("S04",78,119),("S05",120,134),
         ("S06",135,169),("S07",170,211),("S08",212,239),("S09",240,272),("S10",273,360),
         ("S11",361,392),("S12",393,454),("S13",455,463),("S14",464,487),("S15",488,525)]
LIMIT = 10.0


def lab(rgb):
    r, g, b = [v / 255.0 for v in rgb]
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    R, G, B = f(r), f(g), f(b)
    h = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047)
    y = h(0.2126 * R + 0.7152 * G + 0.0722 * B)
    z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883)
    return np.array([116 * y - 16, 500 * (x - y), 200 * (y - z)])


def mid(im, x, y):
    k = im.width / 720.0
    box = im.crop((int(round((x - 24) * k)), int(round((y - 24) * k)),
                   int(round((x + 24) * k)), int(round((y + 24) * k)))).resize((16, 16), Image.LANCZOS)
    a = np.asarray(box).reshape(-1, 3)
    return [int(np.median(a[:, j])) for j in range(3)]


def miss_points(f):
    A = Image.open(f"reference/frames/{f:03d}.jpg").convert("RGB")
    B = Image.open(f"shots/still/{f:04d}.jpg").convert("RGB")
    out = []
    for name, x, y in KEYS[str(f)]["calm"]:
        o, m = mid(A, x, y), mid(B, x, y)
        d = float(np.linalg.norm(lab(o) - lab(m)))
        if d > LIMIT:
            out.append((name, x, y, o, m, d))
    return out


def shot_of(f):
    for s, a, b in SHOTS:
        if a <= f <= b:
            return s
    return "?"


def main():
    shot = sys.argv[1]
    frames = [int(a) for a in sys.argv[2:]]
    if not frames:
        lo = hi = None
        for s, a, b in SHOTS:
            if s == shot:
                lo, hi = a, b
        frames = sorted(int(f) for f in KEYS if KEYS[f].get("calm") and lo <= int(f) <= hi)
    pos, look, fov = cp.parse_shot(shot)
    VT = math.tan(math.radians(fov / 2)); HT = VT * 720 / 1280
    # decor from the shot file: extract each { ... } object in the decor array
    import re as _re
    src = open(f"src/shots/s{shot[1:].lower()}.js").read()
    i = src.index("decor: [")
    depth, j = 1, i + len("decor: [")
    while depth:
        if src[j] == "[": depth += 1
        elif src[j] == "]": depth -= 1
        j += 1
    body = src[i + len("decor: "):j - 1]
    decor = []
    for m in _re.finditer(r"\{([^{}]*)\}", body):
        o = m.group(1)
        def num(key):
            mm = _re.search(key + r":\s*(-?[\d.]+)", o)
            return float(mm.group(1)) if mm else None
        def strf(key):
            mm = _re.search(key + r":\s*\"([^\"]*)\"", o)
            return mm.group(1) if mm else None
        pm = _re.search(r"p:\s*\[\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\]", o)
        t = strf("t")
        if not t or not pm:
            continue
        decor.append({"t": t, "p": [float(pm.group(1)), float(pm.group(2))],
                      "s": num("s"), "y": num("y") if num("y") is not None else 0,
                      "look": strf("look"), "nosh": "nosh" in o})
    for f in frames:
        mps = miss_points(f)
        if not mps:
            continue
        P = cp.hermite(pos, f); L = cp.hermite(look, f)
        B = cp.basis(P, L)
        print(f"=== f{f} ({shot_of(f)})  {len(mps)} miss")
        for name, x, y, o, m, d in mps:
            # is the original white/bright and mine dark?  (decor-caused signature)
            origL = lab(o)[0]; mineL = lab(m)[0]
            tag = "DECOR?" if (origL > 55 and mineL < origL - 15) else "sky/shade"
            print(f"  {name:9s} x{x:3d} y{y:4d} orig={tuple(o)} mine={tuple(m)} d={d:4.1f} [{tag}]")
            for ti, t in enumerate(decor):
                if t["t"] not in ("tree", "hill"):
                    continue
                tx, tz = t["p"]
                if t["t"] == "tree":
                    s = t["s"]; dy = t.get("y", 0)
                    # sample the cone: base, mid, tip and a few widths
                    pts = [(tx, dy, tz), (tx, dy + s, tz), (tx, dy + 2 * s, tz),
                           (tx - 0.4 * s, dy + 0.6 * s, tz), (tx + 0.4 * s, dy + 0.6 * s, tz)]
                else:
                    s = t["s"]; sy = t.get("sy", 0.55)
                    pts = [(tx, 0.7 * s * sy - 0.3 * s * sy, tz), (tx, 0.7 * s * sy, tz)]
                for (px, py, pz) in pts:
                    pr = cp.proj(P, B, px, py, pz, VT, HT)
                    if not pr:
                        continue
                    # point covered if within ~half the local width
                    if abs(pr[0] - x) < 30 and abs(pr[1] - y) < 40:
                        print(f"      -> tree[{ti}] p={t['p']} s={t['s']} y={t.get('y',0)} look={t.get('look')} covers")
                        break


if __name__ == "__main__":
    main()