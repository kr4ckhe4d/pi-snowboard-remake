#!/usr/bin/env python3
# T15n2: offline replica of the check's `things` gate (mixAdd/mixSay), verbatim.
# Samples the middle 80% of each thing's box (keys.json box on reference/frames,
# check.json box on shots/still), clusters Lab(L/2,a,b) into 5 groups, reports lack/extra.
# Usage: python3 scripts/t15n2-things.py [snowman bauble ...]   (--frames f1,f2 limits frames)
import json, sys, math
import numpy as np
from PIL import Image

K = json.load(open("reference/keys.json"))
CHK = json.load(open("out/check.json"))
TOL = 13.0

def lab(rgb):
    r, g, b = [v / 255.0 for v in rgb]
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    R, G, B = f(r), f(g), f(b)
    h = lambda t: math.cbrt(t) if t > 0.008856 else 7.787 * t + 16 / 116
    x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047)
    y = h(0.2126 * R + 0.7152 * G + 0.0722 * B)
    z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883)
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)]

def px(path, box):
    im = Image.open(path).convert("RGB")
    k = im.width / 720.0
    x0, y0, x1, y1 = box
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(720, x1), min(1280, y1)
    w, h = x1 - x0, y1 - y0
    if min(w, h) < 1: return None
    sx, sy = (x0 + .1 * w) * k, (y0 + .1 * h) * k
    sw, sh = .8 * w * k, .8 * h * k
    if sw < 2 or sh < 2: return None
    c = im.crop((int(sx), int(sy), int(sx + sw), int(sy + sh))).resize((20, 20), Image.LANCZOS)
    d = np.asarray(c, dtype=float).reshape(400, 3)
    return [[lab(p)[0] / 2, lab(p)[1], lab(p)[2], p[0], p[1], p[2]] for p in d]

def dist(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])

def groups(A):
    med = [sorted(p[k] for p in A)[len(A) // 2] for k in range(3)]
    c = [min(A, key=lambda p: dist(p, med))]
    while len(c) < 5:
        d = sorted(((min(dist(p, q) for q in c), i) for i, p in enumerate(A)))
        c.append(A[d[int(.97 * len(d))][1]])
    l = []
    for _ in range(15):
        l = [[] for _ in c]
        for p in A:
            j = 0
            for i in range(1, 5):
                if dist(p, c[i]) < dist(p, c[j]): j = i
            l[j].append(p)
        c = [([sum(p[k] for p in v) / len(v) for k in range(3)] if v else q) for q, v in zip(c, l)]
    out = [(q, v) for q, v in zip(c, l) if len(v) >= .12 * len(A)]
    out.sort(key=lambda t: -len(t[1]))
    return out

def share(l, c):
    return round(100 * sum(1 for p in l if dist(p, c) < TOL) / len(l))

def hexs(v):
    return "#" + "".join(f"{max(0,min(255,round(sorted(p[k] for p in v)[len(v)//2]))):02x}" for k in (3, 4, 5))

def main(names, only=None):
    MIX = {n: [[], []] for n in names}
    for r in CHK["frames"]:
        f = str(r["f"])
        if only and int(f) not in only: continue
        kb = (K["keys"].get(f) or {}).get("boxes", {})
        for n in names:
            a, b = kb.get(n), (r.get("boxes") or {}).get(n)
            if not a or not b: continue
            pa = px(f"reference/frames/{int(f):03d}.jpg", a)
            pb = px(f"shots/still/{f.zfill(4)}.jpg", b)
            if pa is None or pb is None: continue
            MIX[n][0] += pa; MIX[n][1] += pb
    bad = 0
    for n in names:
        o, m = MIX[n]
        if not o or not m: continue
        go, gm = groups(o), groups(m)
        lacks = [(hexs(v), share(o, q), share(m, q)) for q, v in go if share(m, q) < .5 * share(o, q)]
        extras = []
        for q, v in gm:
            sh_o = sum(1 for p in o if dist(p, q) < TOL) / len(o) * 100
            if sh_o < .4 * (len(v) / len(m) * 100):
                extras.append((hexs(v), round(len(v) / len(m) * 100), round(sh_o)))
        bad += len(lacks) + len(extras)
        if lacks or extras:
            print(f"{n}: lack {['%s %d%%->%d%%' % x for x in lacks]} extra {['%s %d%%(orig %d%%)' % x for x in extras]}")
    print("total wrong:", bad)

if __name__ == "__main__":
    args = sys.argv[1:]
    only = None
    if "--frames" in args:
        i = args.index("--frames")
        only = set(int(x) for x in args[i + 1].split(","))
        args = args[:i] + args[i + 2:]
    main(args or ["snowman", "bauble"], only)