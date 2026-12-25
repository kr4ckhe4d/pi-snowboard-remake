#!/usr/bin/env python3
"""Fast local replica of the check `forest` gate's fir test (tools/film.mjs window.firs).

The original side of the comparison is static: out/check.json holds the original fir map of
every key frame. Only the remake side changes when we edit decor. So: render the remake
still (`node tools/film.mjs still fNNN --samples 2` -> shots/still/NNNN.jpg), compute its fir
map here, compare with the stored original map. No full check needed while placing.

Usage:
  python3 scripts/forest-loop.py verify 488 510        # replica vs stored original map
  python3 scripts/forest-loop.py S15 488 492 498 ...   # remake stills vs stored original
Maps: 18 cols x 32 rows of 40px cells; col*40 = x, row*40 = y.
"""
import json, sys
from PIL import Image

SHOTS = [("S01",0,31),("S02",32,49),("S03",50,77),("S04",78,119),("S05",120,134),
         ("S06",135,169),("S07",170,211),("S08",212,239),("S09",240,272),("S10",273,360),
         ("S11",361,392),("S12",393,454),("S13",455,463),("S14",464,487),("S15",488,525),
         ("S16",526,554),("S17",555,674)]
KEYS = json.load(open("reference/keys.json"))

def lab(r, g, b):
    def f(v):
        v /= 255.0
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    R, G, B = f(r), f(g), f(b)
    h = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047)
    y = h(0.2126 * R + 0.7152 * G + 0.0722 * B)
    z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883)
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)]

def fir_map(path, skip):
    im = Image.open(path).convert("RGB")
    px = im.resize((360, 640), Image.BOX).load()
    out = []
    C = 20
    for r in range(32):
        row = []
        for c in range(18):
            n = cov = 0
            for y in range(r * C, r * C + C):
                for x in range(c * C, c * C + C):
                    if any(b[0] - 8 <= x * 2 <= b[2] + 8 and b[1] - 8 <= y * 2 <= b[3] + 8 for b in skip):
                        cov += 1
                    q = lab(*px[x, y])
                    if (q[0] < 46 and abs(q[1]) < 16) or (q[0] < 60 and q[1] < -5 and q[2] > -4):
                        n += 1
            row.append(-1.0 if cov > 0.3 * C * C else n / (C * C))
        out.append(row)
    return [[v >= 0.12 if v >= 0 else False for v in row] for row in out]

def skip_of(f):
    k = KEYS["keys"].get(str(f), {})
    bs = list(k.get("boxes", {}).values()) + list(k.get("covered", {}).values())
    return [b for b in bs if b]

def near(M, y, x):
    return any(0 <= y + j < len(M) and 0 <= x + i < len(M[0]) and M[y + j][x + i]
               for j in (-1, 0, 1) for i in (-1, 0, 1))

def stats(A, B):
    a = ha = b = hb = 0
    miss, more = [], []
    for y in range(32):
        for x in range(18):
            if A[y][x]:
                a += 1
                if near(B, y, x): ha += 1
                else: miss.append((x, y))
            if B[y][x]:
                b += 1
                if near(A, y, x): hb += 1
                else: more.append((x, y))
    u = ha / max(1, a); v = hb / max(1, b)
    return dict(a=a, ha=ha, b=b, hb=hb, u=u, v=v, k=2 * u * v / max(1e-6, u + v), miss=miss, more=more)

def show(A, B, st):
    mb = {(x, y) for x, y in st["miss"]}; mo = {(x, y) for x, y in st["more"]}
    print("    " + "".join(str((x // 10) % 10) for x in range(18)))
    for y in range(32):
        l = "".join("o" if (x, y) in mb else ("#" if A[y][x] else ".") for x in range(18))
        r = "".join("x" if (x, y) in mo else ("#" if B[y][x] else ".") for x in range(18))
        if l.strip(".") or r.strip("."):
            print(f"{y:3d} {l} | {r}")

def main():
    mode = sys.argv[1]
    forest = json.load(open("out/check.json"))["forest"]
    if mode == "verify":
        for fs in sys.argv[2:]:
            f = int(fs)
            P = fir_map(f"reference/frames/{f:03d}.jpg", skip_of(f))
            O = [[c == "#" for c in r] for r in forest[str(f)]["original"]]
            diff = sum(1 for y in range(32) for x in range(18) if P[y][x] != O[y][x])
            print(f"f{f}: replica-vs-stored-original cell diffs = {diff} of 576")
            if diff: show(O, P, stats(O, P))
        return
    frames = [int(x) for x in sys.argv[2:]]
    shot = sys.argv[1]
    agg = dict(a=0, ha=0, b=0, hb=0)
    for f in frames:
        st_s = stats(*[P for P in (
            [[c == "#" for c in r] for r in forest[str(f)]["original"]],
            fir_map(f"shots/still/{f:04d}.jpg", skip_of(f)))])
        for key in agg: agg[key] += st_s[key]
        print(f"f{f} k={st_s['k']:.2f} a={st_s['a']} ha={st_s['ha']} b={st_s['b']} hb={st_s['hb']} "
              f"miss={st_s['miss'][:8]} more={st_s['more'][:8]}")
        show([[c == "#" for c in r] for r in forest[str(f)]["original"]],
             fir_map(f"shots/still/{f:04d}.jpg", skip_of(f)), st_s)
    u = agg["ha"] / max(1, agg["a"]); v = agg["hb"] / max(1, agg["b"])
    print(f"\n{shot} aggregate over {len(frames)} frames: k={2*u*v/max(1e-6,u+v):.2f} "
          f"(u={u:.2f} v={v:.2f} a={agg['a']} b={agg['b']})")

if __name__ == "__main__":
    main()