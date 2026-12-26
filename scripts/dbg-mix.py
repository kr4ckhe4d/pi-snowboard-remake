#!/usr/bin/env python3
# T15x debug: reproduce tools/film.mjs mixSay/mixAdd offline for chosen things,
# comparing reference/frames originals against shots/still remake renders.
import json, sys
from PIL import Image

def lab(r, g, b):
    def f(v):
        v /= 255.0
        return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    R, G, B = f(r), f(g), f(b)
    def h(t): return t ** (1/3) if t > .008856 else 7.787 * t + 16/116
    x = h((.4124*R + .3576*G + .1805*B) / .95047)
    y = h(.2126*R + .7152*G + .0722*B)
    z = h((.0193*R + .1192*G + .9505*B) / 1.08883)
    return [116*y - 16, 500*(x - y), 200*(y - z)]

def samples(path, box):
    im = Image.open(path).convert("RGB")
    W, H = im.size
    x0, y0, x1, y1 = box
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(W, x1), min(H, y1)
    w, h = x1 - x0, y1 - y0
    cx, cy = x0 + .1*w, y0 + .1*h
    cw, ch = .8*w, .8*h
    c = im.resize((20, 20), Image.BOX, box=None) if False else im.crop((int(cx), int(cy), int(cx+cw), int(cy+ch))).resize((20, 20), Image.BOX)
    d = list(c.getdata())
    out = []
    for (r, g, b) in d:
        l = lab(r, g, b)
        out.append([l[0]/2, l[1], l[2], r, g, b])
    return out

def groups(A):
    import math
    def dist(p, q): return math.hypot(p[0]-q[0], p[1]-q[1], p[2]-q[2])
    def med(l, k):
        v = sorted(p[k] for p in l)
        return v[len(v)//2]
    m = [med(A, k) for k in (0, 1, 2)]
    c = [min(A, key=lambda p: dist(p, m))]
    while len(c) < 5:
        d = sorted((min(dist(p, q) for q in c), i) for i, p in enumerate(A))
        c.append(A[d[int(.97*len(d))][1]])
    for _ in range(15):
        l = [[] for _ in c]
        for p in A:
            j = 0
            for i in range(1, 5):
                if dist(p, c[i]) < dist(p, c[j]): j = i
            l[j].append(p)
        c = [ [sum(p[k] for p in l[i])/len(l[i]) for k in range(3)] if l[i] else c[i] for i in range(len(c)) ]
        c = [q for q in c]
        if any(not x for x in l): pass
    res = []
    l = [[] for _ in c]
    for p in A:
        j = min(range(5), key=lambda i: dist(p, c[i]))
        l[j].append(p)
    for q, lp in zip(c, l):
        if len(lp) >= .12*len(A): res.append((q, lp))
    res.sort(key=lambda t: -len(t[1]))
    return res

def hexof(l):
    return "#" + "".join(f"{int(sorted(p[k] for p in l)[len(l)//2]):02x}" for k in (3, 4, 5))

def share(l, c, tol):
    import math
    n = sum(1 for p in l if math.hypot(p[0]-c[0], p[1]-c[1], p[2]-c[2]) < tol)
    return 100*n/len(l)

def mixsay(name, of, rf, tol=13):
    O = []
    R = []
    ks = json.load(open("reference/keys.json"))["keys"]
    for f in of:
        O += samples(f"reference/frames/{int(f):03d}.jpg", ks[str(f)]["boxes"][name])
        R += samples(f"shots/still/{int(f):04d}.jpg", ks[str(f)]["boxes"][name])
    lack, extra = [], []
    for q, l in groups(O):
        s = share(O, q, tol)
        r = share(R, q, tol)
        if r < .5*s: lack.append((hexof(l), s, r))
    for q, l in groups(R):
        r = share(R, q, tol)
        s = share(O, q, tol)
        if s < .4*r: extra.append((hexof(l), r, s))
    return lack, extra

if __name__ == "__main__":
    for name, frames in [("snowman", [96, 102, 108, 114]), ("board", [32, 49, 60, 120, 306, 483])]:
        lack, extra = mixsay(name, frames, frames)
        print(name, "lack:", lack)
        print(name, "extra:", extra)