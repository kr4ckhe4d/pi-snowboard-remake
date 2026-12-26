#!/usr/bin/env python3
# T15n2 probe: replicates the check's `backdrop` (calm), `colour` (cmp) and `pines` gates
# offline, from shots/still/NNNN.jpg (rendered with `still --samples 4`) vs reference/frames.
# Usage: python3 scripts/t15n2-probe.py [--frames f1,f2,...] [--shots S02,S05] [--top]
import json, sys, math
import numpy as np
from PIL import Image

K = json.load(open("reference/keys.json"))
KEYS = K["keys"]
MISS_PTS = []
CHK = json.load(open("out/check.json"))
FRBOX = {str(r["f"]): r.get("boxes") or {} for r in CHK["frames"]}
FRCOL = {str(r["f"]): r for r in CHK["frames"]}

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

def med(v):
    s = sorted(v); return s[len(s) // 2]

def calm_points(im, x, y):
    # 48x48 crop -> 16x16 (high smoothing), median per channel
    w, h = im.size
    k = w / 720.0
    box = ((x - 24) * k, (y - 24) * k, (x + 24) * k, (y + 24) * k)
    c = im.crop(tuple(int(round(v)) for v in box)).resize((16, 16), Image.LANCZOS)
    d = list(c.getdata())
    return [med([p[j] for p in d]) for j in range(3)]

def colour_cells(im):
    c = im.resize((90, 160), Image.LANCZOS)
    d = c.load()
    cells = []
    for cy in range(16):
        for cx in range(9):
            s = [0, 0, 0]
            for y in range(cy * 10, cy * 10 + 10):
                for x in range(cx * 10, cx * 10 + 10):
                    p = d[x, y]
                    for j in range(3):
                        s[j] += p[j]
            cells.append([v / 100.0 for v in s])
    return cells

def lab_np(rgb):
    # rgb: (..., 3) float 0..255 -> Lab (..., 3), same formula as tools/film.mjs
    v = rgb / 255.0
    f = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    R, G, B = f[..., 0], f[..., 1], f[..., 2]
    h = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047)
    y = h(0.2126 * R + 0.7152 * G + 0.0722 * B)
    z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883)
    return np.stack([116 * y - 16, 500 * (x - y), 200 * (y - z)], axis=-1)

def pines_stats(im, skip):
    a = np.asarray(im.resize((360, 640), Image.LANCZOS), dtype=np.float64)
    P = lab_np(a)  # (640, 360, 3)
    L, A, B = P[..., 0], P[..., 1], P[..., 2]
    fir = ((L < 46) & (np.abs(A) < 16)) | ((L < 60) & (A < -5) & (B > -4))
    # skip coverage per pixel
    cov = np.zeros((640, 360), dtype=bool)
    if skip:
        X, Y = np.meshgrid(np.arange(360) * 2, np.arange(640) * 2)
        for b in skip:
            cov |= (X >= b[0] - 8) & (X <= b[2] + 8) & (Y >= b[1] - 8) & (Y <= b[3] + 8)
    # cell sums 20x20 -> 32x18
    fn = fir.reshape(32, 20, 18, 20).sum(axis=(1, 3))
    cn = cov.reshape(32, 20, 18, 20).sum(axis=(1, 3))
    tree = (fn >= 0.15 * 400) & (cn <= 0.05 * 400)
    # neighbours >= 3
    nb = np.zeros_like(tree, dtype=int)
    nb[1:, :] += tree[:-1, :]
    nb[:-1, :] += tree[1:, :]
    nb[:, 1:] += tree[:, :-1]
    nb[:, :-1] += tree[:, 1:]
    tree = tree & (nb >= 3)
    o = {"cells": 0, "l": [0] * 101, "na": [0] * 81, "nb": [0] * 81, "sa": [0] * 81, "sb": [0] * 81}
    o["cells"] = int(tree.sum())
    if not o["cells"]:
        return o
    # gather pixels of tree cells
    ys, xs = np.nonzero(tree)
    mask = np.zeros((32, 18), dtype=bool)
    mask[ys, xs] = True
    px_mask = np.repeat(np.repeat(mask, 20, axis=0), 20, axis=1)
    lL, lA, lB = L[px_mask], A[px_mask], B[px_mask]
    keep = lA < 18
    lL, lA, lB = lL[keep], lA[keep], lB[keep]
    li = np.clip(np.round(lL).astype(int), 0, 100)
    o["l"] = np.bincount(li, minlength=101).tolist()
    snow = lL > 58
    needle = (~snow) & (lL < 46)
    ba = np.clip(np.round(lA[snow]) + 40, 0, 80).astype(int)
    bb = np.clip(np.round(lB[snow]) + 40, 0, 80).astype(int)
    o["sa"] = np.bincount(ba, minlength=81).tolist()
    o["sb"] = np.bincount(bb, minlength=81).tolist()
    na = np.clip(np.round(lA[needle]) + 40, 0, 80).astype(int)
    nbb = np.clip(np.round(lB[needle]) + 40, 0, 80).astype(int)
    o["na"] = np.bincount(na, minlength=81).tolist()
    o["nb"] = np.bincount(nbb, minlength=81).tolist()
    return o

def cut2(h2, p):
    n = sum(h2) * p
    s = 0
    for i, v in enumerate(h2):
        s += v
        if s >= n:
            return i
    return 0

def sums_pair(l, k):
    out = None
    for q in l:
        if out is None:
            out = list(q[k])
        else:
            out = [a + b for a, b in zip(out, q[k])]
    return out

args = sys.argv[1:]
only_frames, only_shots, show_top = None, None, False
for i, a in enumerate(args):
    if a == "--frames":
        only_frames = set(args[i + 1].split(","))
    if a == "--shots":
        only_shots = set(args[i + 1].split(","))
    if a == "--top":
        show_top = True

def shot_of(f):
    for s in K["shots"]:
        if s["from"] <= f <= s["to"]:
            return s["id"]
    return "?"

frames = sorted(int(x) for x in KEYS)
if only_frames:
    frames = [f for f in frames if str(f) in only_frames]
if only_shots:
    frames = [f for f in frames if shot_of(f) in only_shots]

tot_bq = off_bq = 0
bad_pts = {}
col_sum = col_n = 0
col_worst = (0, 0)
pine_acc = {}
for f in frames:
    fs = str(f)
    o = Image.open(f"reference/frames/{f:03d}.jpg").convert("RGB")
    m = Image.open(f"shots/still/{f:04d}.jpg").convert("RGB")
    # ---- backdrop (calm)
    calm = KEYS[fs].get("calm") or []
    if calm:
        for i, (name, x, y) in enumerate(calm):
            co = calm_points(o, x, y)
            cm = calm_points(m, x, y)
            po, pm = lab(*co), lab(*cm)
            d = math.dist(po, pm)
            tot_bq += 1
            if d > 10:
                off_bq += 1
                bad_pts.setdefault((shot_of(f), name), []).append((f, d, cm, co, [pm[j] - po[j] for j in range(3)]))
                MISS_PTS.append({ "f": f, "shot": shot_of(f), "name": name, "x": x, "y": y, "d": round(d, 1),
                                  "mine": hexs(cm), "orig": hexs(co), "dl": [round(pm[j] - po[j], 1) for j in range(3)] })
    # ---- colour (cmp)
    A, B = colour_cells(o), colour_cells(m)
    ssum = 0.0
    worst = (0, 0)
    zone = [[0.0] * 4 for _ in range(3)]
    for k in range(144):
        po, pm = lab(*A[k]), lab(*B[k])
        d = [pm[j] - po[j] for j in range(3)]
        e = math.dist(d, [0, 0, 0])
        ssum += e
        if e > worst[0]:
            worst = (e, k)
        z = zone[0 if k // 9 < 5 else (1 if k // 9 < 10 else 2)]
        for j in range(3):
            z[j] += d[j]
        z[3] += 1
    col = ssum / 144.0
    col_sum += col
    col_n += 1
    if col > col_worst[0]:
        col_worst = (col, f)
    print(f"f{f:3d} {shot_of(f)} colour {col:5.1f} worst {worst[0]:4.1f} at x{worst[1]%9*80+40} y{worst[1]//9*80+40}  "
          f"top {' '.join(('Lab'[j]+('%+.0f'%(zone[0][j]/zone[0][3]))) for j in range(3))}  "
          f"mid {' '.join(('Lab'[j]+('%+.0f'%(zone[1][j]/zone[1][3]))) for j in range(3))}  "
          f"low {' '.join(('Lab'[j]+('%+.0f'%(zone[2][j]/zone[2][3]))) for j in range(3))}")
    # ---- pines
    s = shot_of(f)
    if s not in ("S16", "S17"):
        k = KEYS[fs]
        skip = [b for b in list((k.get("boxes") or {}).values()) + list((k.get("covered") or {}).values())
                + list((FRBOX.get(fs) or {}).values()) if b]
        po = pines_stats(o, skip)
        pm = pines_stats(m, skip)
        pine_acc.setdefault(s, []).append((po, pm))

print(f"\n== colour: mean {col_sum/max(1,col_n):.2f} over {col_n} frames, worst f{col_worst[1]} {col_worst[0]:.1f}")
print(f"== backdrop: {off_bq} of {tot_bq} places off (>10 Lab); need <= {(1-0.8)*tot_bq:.0f}")
json.dump(MISS_PTS, open("out/t15n2-misses.json", "w"), indent=1)
if show_top:
    for key, l in sorted(bad_pts.items(), key=lambda kv: -sum(q[1] for q in kv[1])):
        f, d, cm, co, dl = sorted(l, key=lambda q: -q[1])[len(l) // 2]
        print(f"  {key[0]} {key[1]} at {f}: x d{d:.0f} mine {hexs(cm)} {dl[0]:+.0f}/{dl[1]:+.0f}/{dl[2]:+.0f} vs orig {hexs(co)}")
# ---- pines per shot
print("\n== pines (l = mean |lightness| off, n = needle ab dist, w = snow ab dist; caps 12/7/8):")
pn_bad = []
for s in sorted(pine_acc):
    l = pine_acc[s]
    a = [x[0] for x in l]
    b = [x[1] for x in l]
    n = [sum(x["cells"] for x in a), sum(x["cells"] for x in b)]
    if min(n) < 12:
        print(f"  {s}: skipped (cells {n})")
        continue
    p = []
    for q in (a, b):
        p.append([cut2(sums_pair(q, "l"), v) for v in (0.1, 0.25, 0.5, 0.75, 0.9)])
    c = []
    for q in (a, b):
        c.append([cut2(sums_pair(q, k), 0.5) - 40 for k in ("na", "nb", "sa", "sb")])
    ls = sum(abs(p[0][i] - p[1][i]) for i in range(5)) / 5
    nn = math.hypot(c[0][0] - c[1][0], c[0][1] - c[1][1])
    ww = math.hypot(c[0][2] - c[1][2], c[0][3] - c[1][3])
    bad = ls > 12 or nn > 7 or ww > 8
    if bad:
        pn_bad.append(s)
    print(f"  {s}: {'BAD ' if bad else 'ok  '} l {ls:4.1f}  light {p[1]} vs {p[0]}  needles ab {c[1][:2]} vs {c[0][:2]} (d{nn:.0f})  snow ab {c[1][2:]} vs {c[0][2:]} (d{ww:.0f})  cells {n}")
print(f"  pines bad shots: {len(pn_bad)} (cap 4): {pn_bad}")