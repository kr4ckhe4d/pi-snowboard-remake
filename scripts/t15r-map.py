#!/usr/bin/env python3
# T15r probe: replicates the check's `map` sub-numbers (mapLook: shade/groove/glow/gold/fine at
# 560/618/660) and the `furrow` gate (across at the 8 FURROW points) offline, from
# shots/still/NNNN.jpg (rendered with `still --samples 4`) vs reference/frames.
# Usage: python3 scripts/t15r-map.py            # all three map frames + furrow
#        python3 scripts/t15r-map.py --map 618   # one map frame
#        python3 scripts/t15r-map.py --fur       # furrow only
import json, sys, math
import numpy as np
from PIL import Image

MAP = json.load(open("reference/map.json"))
TRAIL = [tuple(p) for p in MAP["trail"]]
BOXES = [o["box"] for o in MAP["ornaments"].values()] + list(MAP["banners"].values())
LABELS = [l["box"] for l in MAP["labels"]]
FURROW = [[522, 310, 860], [526, 345, 1000], [526, 345, 1200], [530, 350, 900],
          [530, 350, 1200], [534, 342, 1200], [537, 342, 1200], [540, 342, 1180]]

def lab_np(rgb):
    v = np.asarray(rgb, dtype=np.float64) / 255.0
    f = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    h = lambda t: np.where(t > 0.008856, np.cbrt(np.maximum(t, 1e-12)), 7.787 * t + 16 / 116)
    x = h((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047)
    y = h(0.2126 * r + 0.7152 * g + 0.0722 * b)
    z = h((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883)
    return np.stack([116 * y - 16, 500 * (x - y), 200 * (y - z)], axis=-1)

def load_lab(path):
    im = Image.open(path).convert("RGB")
    a = np.asarray(im, dtype=np.uint8)
    return lab_np(a)

def inside(x, y, boxes, m):
    for a, b, p, q in boxes:
        if x > a - m and x < p + m and y > b - m and y < q + m:
            return True
    return False

def med(v, p=0.5):
    s = sorted(v)
    return s[int(math.floor(p * (len(s) - 1)))]

def px(L, x, y):
    xi = min(719, max(0, int(round(x))))
    yi = min(1279, max(0, int(round(y))))
    return L[yi, xi]

def map_look(L):
    grid = []
    for x in range(150, 560, 10):
        for y in range(130, 1190, 10):
            if inside(x, y, BOXES, 18) or inside(x, y, LABELS, 8):
                continue
            if all(math.hypot(p[0] - x, p[1] - y) > 40 for p in TRAIL):
                grid.append(px(L, x, y)[0])
    bright = med(grid, 0.8)
    rings = []
    for r in [0, 2, 4, 6, 8, 10, 12, 32]:
        ls, bs = [], []
        for i in range(1, len(TRAIL) - 1):
            x, y = TRAIL[i]
            if x < 20 or x > 700 or inside(x, y, BOXES, 14):
                continue
            dx = TRAIL[i + 1][0] - TRAIL[i - 1][0]
            dy = TRAIL[i + 1][1] - TRAIL[i - 1][1]
            n = math.hypot(dx, dy) or 1
            for s in (-r, r):
                q = px(L, x - s * dy / n, y + s * dx / n)
                ls.append(q[0]); bs.append(q[2])
        rings.append((med(ls), med(bs)))
    far = rings[7]
    groove = far[0] - min(r[0] for r in rings[:6])
    glow = sum(r[1] for r in rings[1:7]) / 6 - far[1]
    golds = []
    for a, b, p, q in LABELS:
        l = [px(L, x, y) for y in range(b, q) for x in range(a, p)]
        t = med([v[0] for v in l], 0.88)
        golds.append(med([v[2] for v in l if v[0] >= t]))
    gold = med(golds)
    fines = []
    for a, b, p, q in BOXES:
        s, n = 0, 0
        for y in range(b, q, 2):
            for x in range(a, p - 3):
                s += abs(px(L, x + 3, y)[0] - px(L, x, y)[0]); n += 1
        fines.append(s / n)
    shade = sum(1 for v in grid if v < bright - 9) / len(grid)
    return dict(shade=shade, groove=groove, glow=glow, gold=gold, fine=sum(fines) / len(fines))

def wide_at(L):
    # the gate's mapLook `wide`: half-max width of the lit trail cross-section, median
    out = []
    for i in range(1, len(TRAIL) - 1):
        x, y = TRAIL[i]
        if x < 40 or x > 680 or inside(x, y, BOXES, 14):
            continue
        dx = TRAIL[i + 1][0] - TRAIL[i - 1][0]
        dy = TRAIL[i + 1][1] - TRAIL[i - 1][1]
        n = math.hypot(dx, dy) or 1
        c = [px(L, x - r * dy / n, y + r * dx / n)[0] for r in range(-30, 31, 2)]
        base = med(c[0:4] + c[-4:])
        k = 8
        for j in range(8, 23):
            if c[j] > c[k]:
                k = j
        top = c[k] - base
        if top < 4:
            continue
        a = b = k
        while a > 0 and c[a - 1] - base > top / 2:
            a -= 1
        while b < 30 and c[b + 1] - base > top / 2:
            b += 1
        out.append(2 * (b - a + 1))
    return med(out) if len(out) > 20 else 0

INK1 = MAP["greeting"]["line1"]["box"]
INK2 = [MAP["greeting"]["line2"]["box"][0] - 10, MAP["greeting"]["line2"]["box"][1] - 6,
        MAP["greeting"]["line2"]["box"][2] + 10, MAP["greeting"]["line2"]["box"][3] + 10]

def stroke_at(L, box, j):
    a, b, p, q = box
    sub = L[b:q, a:p]
    m = np.zeros(sub.shape[:2], dtype=np.uint8)
    if j:
        m = ((sub[..., 1] < -9) & (sub[..., 0] < 62)).astype(np.uint8)
    else:
        m = ((sub[..., 1] > 28) & (sub[..., 0] < 48)).astype(np.uint8)
    n = int(m.sum())
    e = int((m[:, 1:] != m[:, :-1]).sum() + (m[1:, :] != m[:-1, :]).sum())
    return n / (0.395 * max(1, e))

def across_lab(L, x, y):
    x0, y0 = x - 90, y - 14
    crop = L[max(0, y0):y0 + 28, max(0, x0):x0 + 180]
    # browser drawImage 180x28 -> 36x1: box downsample 5 wide x 28 tall
    cols = []
    for i in range(36):
        a = i * 5
        cols.append(crop[:, a:a + 5, 0].mean())
    return max(cols) - min(cols)

def main():
    args = sys.argv[1:]
    only_map = "--map" in args
    only_fur = "--fur" in args
    frames = [560, 618, 660]
    if "--map" in args:
        frames = [int(args[args.index("--map") + 1])]
    if not only_fur:
        for f in frames:
            o = map_look(load_lab(f"reference/frames/{f:03d}.jpg"))
            m = map_look(load_lab(f"shots/still/{f:04d}.jpg"))
            print(f"f{f}: shade  orig {o['shade']*100:4.1f}%  mine {m['shade']*100:4.1f}%  (cap 17)")
            print(f"      groove orig {o['groove']:5.1f}  mine {m['groove']:5.1f}  (cap 12)")
            print(f"      glow   orig {o['glow']:5.1f}  mine {m['glow']:5.1f}  (floor 3)")
            print(f"      gold   orig {o['gold']:5.1f}  mine {m['gold']:5.1f}  (floor 10.5)")
            print(f"      fine   orig {o['fine']:5.2f}  mine {m['fine']:5.2f}  (ratio {m['fine']/o['fine']:.2f}, want 0.7-1.5)")
            if f == 618:
                print(f"      wide   orig {wide_at(load_lab('reference/frames/618.jpg')):5.1f}  mine {wide_at(load_lab('shots/still/0618.jpg')):5.1f}  (cap 14)")
            if f == 660:
                so = [stroke_at(load_lab('reference/frames/660.jpg'), INK1, 0), stroke_at(load_lab('reference/frames/660.jpg'), INK2, 1)]
                sm = [stroke_at(load_lab('shots/still/0660.jpg'), INK1, 0), stroke_at(load_lab('shots/still/0660.jpg'), INK2, 1)]
                print(f"      stroke orig {so[0]:5.2f} {so[1]:5.2f}  mine {sm[0]:5.2f} {sm[1]:5.2f}  (x1.25: {sm[0]/so[0]:.2f} {sm[1]/so[1]:.2f})")
    if not only_map:
        bad = 0
        for f, x, y in FURROW:
            o = across_lab(load_lab(f"reference/frames/{f:03d}.jpg"), x, y)
            m = across_lab(load_lab(f"shots/still/{f:04d}.jpg"), x, y)
            ok = m >= 0.5 * o
            bad += 0 if ok else 1
            print(f"furrow f{f} x{x} y{y}: orig {o:5.1f} mine {m:5.1f} need >={0.5*o:5.1f} {'ok' if ok else 'MISS'}")
        print(f"furrow misses {bad} (cap 1)")

if __name__ == "__main__":
    main()