#!/usr/bin/env python3
# T15n2 s161: cloth-gate replica. Reads the probe positions (scripts/t15n2-cloth-positions.js,
# one eval per frame) from out/t15n2-cloth-pos.json, samples the 8x8 dots from
# shots/still/NNNN.jpg (mine) vs reference/frames/NNN.jpg (original) exactly like
# tools/film.mjs dots()+pct(.5)+toLab, and reports per-frame and overall medians.
# T29 s204: frame 39 added to FRAMES (the gate cd uses both S02 frames 39 and 49); its probe
# positions are in out/t15n2-cloth-pos.json.
# Usage: python3 scripts/t15n2-cloth.py [--part jacket]
import json, sys, math
import numpy as np
from PIL import Image

K = json.load(open("reference/keys.json"))
KEYS = K["keys"]
FRAMES = [21, 39, 49, 90, 162, 222, 258, 300, 309, 321, 399, 471, 477, 483, 492, 498, 504, 507, 510]
POS = json.load(open("out/t15n2-cloth-pos.json"))

def lab(r, g, b):
    def f(v):
        v /= 255.0
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    R, G, B = f(r), f(g), f(b)
    h = lambda t: math.cbrt(t) if t > 0.008856 else 7.787 * t + 16 / 116
    x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047)
    y = h(0.2126 * R + 0.7152 * G + 0.0722 * B)
    z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883)
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)]

def hexs(c):
    return "#" + "".join(f"{max(0,min(255,round(v))):02x}" for v in c)

def dots(im, pts):
    w, h = im.size
    k = w / 720.0
    out = []
    for (x, y) in pts:
        if not (5 < x < 715 and 5 < y < 1275):
            continue
        c = im.crop((int(round((x - 4) * k)), int(round((y - 4) * k)),
                     int(round((x + 4) * k)), int(round((y + 4) * k)))).resize((8, 8))
        d = list(c.getdata())
        out.append([sorted(p[j] for p in d)[32] for j in range(3)])
    return out

part = "jacket"
if "--part" in sys.argv:
    part = sys.argv[sys.argv.index("--part") + 1]

allm, allo = [], []
print(f"{'f':>4} {'mine':>8} {'orig':>8} {'d':>5}")
for f in FRAMES:
    mine = dots(Image.open(f"shots/still/{f:04d}.jpg"), POS[str(f)][part])
    orig = dots(Image.open(f"reference/frames/{f:03d}.jpg"), KEYS[str(f)]["cloth"][part])
    allm += mine; allo += orig
    if len(mine) < 2 or len(orig) < 1:
        print(f"{f:>4}  too few dots ({len(mine)}/{len(orig)})")
        continue
    cm = np.median(mine, axis=0)
    co = np.median(orig, axis=0)
    d = math.dist(lab(*cm), lab(*co))
    print(f"{f:>4} {hexs(cm):>8} {hexs(co):>8} {d:>5.1f}")

M = np.array(allm); O = np.array(allo)
# the gate's pct(a, .5) = sorted[floor(n/2)] (lower median), not numpy's average-of-middles
cm = np.sort(M, axis=0)[len(M) // 2]; co = np.sort(O, axis=0)[len(O) // 2]
a, b = lab(*cm), lab(*co)
d = math.dist(a, b)
print(f"\noverall {part}: mine {hexs(cm)} orig {hexs(co)} -> {d:.1f} apart (limit 13)")