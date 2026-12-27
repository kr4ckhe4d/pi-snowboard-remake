#!/usr/bin/env python3
# T88 done-when: compare the remake's picture with the original's at OPEN-SKY points.
#
# The open-sky points come from out/t88-mask.json, produced by a debug eval (out/t88-mask.js):
# a render with the sky dome hidden marks where the dome shows (the mask), and a pair of renders
# with the dome's clouds/sun uniforms zeroed and restored marks the clouds; points 6 px inside
# the mask and 4 px clear of any cloud are the remake's open sky. A point counts only when the
# ORIGINAL also shows sky there: its 3-pixel-softened colour must lie within SKY_T of the
# nine-colour field of reference/sky.json evaluated at that pixel (the field the author measured
# in about 280 open-sky points per frame; trees, hills, things and snow sit far from it).
# Both pictures are softened by 2 pixels (about 3) before any pixel is read.
#
# usage: python3 scripts/sky-delta.py            (needs shots/still/NNNN.jpg: node tools/film.mjs still f...)
import json, sys
from PIL import Image, ImageFilter

FRAMES = [57, 84, 105, 142, 160, 222, 252, 285, 306, 327, 345, 372, 395, 459, 485, 505]
SKY_T = 18          # how far the original's softened pixel may sit from the field and still be sky
BLUR = 3            # softening of both pictures

# ---- the film's round, forward (src/film.js COMP_FRAG, uR = 0 outside the closing map)
LUM = (0.2126, 0.7152, 0.0722)
def forward(L):
    c = [v * 1.1 for v in L]
    out = []
    for x in c:
        x = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)
        out.append(min(1.0, max(0.0, x)))
    c = [(v - 0.5) * 1.02 + 0.5 for v in out]
    l = sum(LUM[i] * c[i] for i in range(3))
    c = [l + (v - l) * 1.05 for v in c]
    out = []
    for v in c:
        v = max(0.0, v)
        s = 1.055 * v ** (1 / 2.4) - 0.055 if v >= 0.0031308 else v * 12.92
        out.append(min(1.0, max(0.0, s)))
    return [v * 255 for v in out]

def inv_srgb(p):
    return p / 12.92 if p <= 0.0031308 else ((p + 0.055) / 1.055) ** 2.4

def invert(pix):
    c = [inv_srgb(v / 255) for v in pix]
    l = sum(LUM[i] * c[i] for i in range(3))
    c = [l + (v - l) / 1.05 for v in c]
    c = [(v - 0.5) / 1.02 + 0.5 for v in c]
    out = []
    for y in c:
        if y <= 0: out.append(0.0); continue
        if y >= 1: out.append(7.2417); continue
        a = 2.51 - 2.43 * y; b = 0.03 - 0.59 * y; cc = -0.14 * y
        out.append((-b + (b * b - 4 * a * cc) ** 0.5) / (2 * a))
    return [v / 1.1 for v in out]

SKY = json.load(open("reference/sky.json"))["keys"]
KEYF = sorted(int(k) for k in SKY)
ROOTS = {f: [[c ** (1 / 3) for c in invert(p)] for p in SKY[str(f)]] for f in KEYF}

def field(f, x, y):
    """the picture colour of the nine-colour field at pixel (x, y) of frame f"""
    i = 0
    while i + 1 < len(KEYF) and KEYF[i + 1] <= f: i += 1
    a, b = KEYF[i], KEYF[min(i + 1, len(KEYF) - 1)]
    t = 0.0 if b == a else min(1.0, max(0.0, (f - a) / (b - a)))
    px = (x + 0.5) / 720.0
    py = (y + 0.5) / 1280.0
    rows = []
    for r in range(3):
        g = [ROOTS[a][r * 3 + k][j] + (ROOTS[b][r * 3 + k][j] - ROOTS[a][r * 3 + k][j]) * t for k in (0, 1, 2) for j in range(3)]
        # g is [L0r,L0g,L0b, L1r,L1g,L1b, L2r,L2g,L2b] of this row
        u = min(1.0, max(0.0, px)) * 2.0
        if u <= 1.0:
            row = [g[0 + j] + (g[3 + j] - g[0 + j]) * u for j in range(3)]
        else:
            row = [g[3 + j] + (g[6 + j] - g[3 + j]) * (u - 1.0) for j in range(3)]
        rows.append(row)
    if py <= 0.175:
        w = py / 0.175; cr = [rows[0][j] + (rows[1][j] - rows[0][j]) * w for j in range(3)]
    elif py <= 0.35:
        w = (py - 0.175) / 0.175; cr = [rows[1][j] + (rows[2][j] - rows[1][j]) * w for j in range(3)]
    else:
        cr = rows[2]
    return forward([v * v * v for v in cr])

# ---- run
mask = json.load(open("out/t88-mask.json"))
allmean, rows = [], []
for f in FRAMES:
    orig = Image.open(f"reference/frames/{f:03d}.jpg").convert("RGB").filter(ImageFilter.GaussianBlur(BLUR))
    rem = Image.open(f"shots/still/{f:04d}.jpg").convert("RGB").filter(ImageFilter.GaussianBlur(BLUR))
    po, pr = orig.load(), rem.load()
    pts = mask[str(f)]
    diffs, kept, skipped = [], 0, 0
    for i in range(0, len(pts), 2):
        x, y = pts[i], pts[i + 1]
        fld = field(f, x, y)
        op = po[x, y]
        if max(abs(op[k] - fld[k]) for k in range(3)) > SKY_T:
            skipped += 1
            continue
        rp = pr[x, y]
        d = sum(abs(rp[k] - op[k]) for k in range(3)) / 3
        diffs.append(d); kept += 1
    if not kept:
        rows.append((f, 0, 0.0, 0.0, skipped)); continue
    m = sum(diffs) / len(diffs)
    allmean += diffs
    rows.append((f, kept, m, max(diffs), skipped))

print(f"{'frame':>5} {'points':>6} {'mean':>6} {'worst':>6} {'not-sky':>7}")
for f, k, m, w, s in rows:
    print(f"{f:>5} {k:>6} {m:>6.2f} {w:>6.2f} {s:>7}")
if allmean:
    fm = [r[2] for r in rows if r[1]]
    print(f"ALL  mean {sum(allmean)/len(allmean):.2f}  worst frame {max(fm):.2f}  (limit mean 4, frame 7)")