#!/usr/bin/env python3
"""Local replica of the check `skyline` gate (tools/film.mjs window.skyline).

The gate reads, per key frame with `sky` in keys.json, the 45-column outline where the
sky ends (sum of two adjacent 4-px columns of a 360x640 downscale; ~y in the 1280 picture,
-1 in keys.json = not measured). Per column error = min(25, |orig - mine| / 12.8); a shot
fails above 7% mean over its key frames, 4 shots may fail, none over 11%.

Only the remake side changes when we edit decor: render the still
(`node tools/film.mjs still fNNN --samples 4` -> shots/still/NNNN.jpg), measure here.

Usage:
  python3 scripts/t15o-skyline.py verify            # replica vs stored check.json (both sides)
  python3 scripts/t15o-skyline.py S01               # all sky key frames of S01
  python3 scripts/t15o-skyline.py S01 0 9 21 31     # named frames of S01
  python3 scripts/t15o-skyline.py all               # every shot, summary table
"""
import json, sys
from PIL import Image
import numpy as np

KEYS = json.load(open("reference/keys.json"))
CHECK = json.load(open("out/check.json"))
SHOTS = [("S01", 0, 31), ("S02", 32, 49), ("S03", 50, 77), ("S04", 78, 119), ("S05", 120, 134),
         ("S06", 135, 169), ("S07", 170, 211), ("S08", 212, 239), ("S09", 240, 272), ("S10", 273, 360),
         ("S11", 361, 392), ("S12", 393, 454), ("S13", 455, 463), ("S14", 464, 487), ("S15", 488, 525),
         ("S16", 526, 554), ("S17", 555, 674)]
W, H, SKYH = 360, 640, 470


def shot_of(f):
    for s, a, b in SHOTS:
        if a <= f <= b:
            return s
    return "?"


def lab_arr(px):
    """px: float array (h, w, 3) 0..255 -> Lab (h, w, 3)."""
    v = px / 255.0
    f = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    R, G, B = f[..., 0], f[..., 1], f[..., 2]
    h = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047)
    y = h(0.2126 * R + 0.7152 * G + 0.0722 * B)
    z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883)
    return np.stack([116 * y - 16, 500 * (x - y), 200 * (y - z)], axis=-1)


def soft(s, dx, dy):
    """(s[y-dy, x-dx] + 2 s + s[y+dy, x+dx]) / 4 with clamped edges (as in the gate)."""
    h, w = s.shape
    ys = np.clip(np.arange(h) - dy, 0, h - 1)
    xs = np.clip(np.arange(w) - dx, 0, w - 1)
    return (s[ys[:, None], xs[None, :]] + 2 * s + s[np.ix_(ys, xs)]) / 4


def skyline(path):
    im = Image.open(path).convert("RGB").resize((W, H), Image.LANCZOS)
    px = np.asarray(im).astype(np.float64)
    sm = np.empty_like(px)
    for k in range(3):
        s = px[..., k]
        for _ in range(2):
            s = soft(soft(s, 1, 0), 0, 1)
        sm[..., k] = s
    L = lab_arr(sm)[:SKYH]  # (470, 360, 3)
    # ok: L > 38 and low local contrast. The gate: far between the pixels 4 apart left/right
    # (X clamped to [2, w-3]; dropped at the border) and up/down (Y clamped to [2, H-3], so
    # rows 0-1 compare 4 vs 0 and the last rows compare H-1 vs H-5); max of the two < 2.6.
    fh = np.zeros((SKYH, W))
    fh[:, 2:W - 2] = np.sqrt(((L[:, 4:W] - L[:, 0:W - 4]) ** 2).sum(-1))
    fv = np.zeros((SKYH, W))
    fv[2:SKYH - 2] = np.sqrt(((L[4:, :] - L[0:SKYH - 4, :]) ** 2).sum(-1))
    fv[0] = fv[1] = np.sqrt(((L[4] - L[0]) ** 2).sum(-1))
    fv[SKYH - 2] = fv[SKYH - 1] = np.sqrt(((L[SKYH - 1] - L[SKYH - 5]) ** 2).sum(-1))
    ok = (L[..., 0] > 38) & (np.maximum(fh, fv) < 2.6)
    # flood fill from row 0 through ok pixels
    sky = np.zeros((SKYH, W), bool)
    sky[0] = ok[0]
    while True:
        grown = sky.copy()
        grown[1:] |= sky[:-1]
        grown[:-1] |= sky[1:]
        grown[:, 1:] |= sky[:, :-1]
        grown[:, :-1] |= sky[:, 1:]
        grown &= ok
        if (grown == sky).all():
            break
        sky = grown
    # 90 columns of 4 px: q(y) = >=2 of the 4 are sky; walk from the top
    q = sky.reshape(SKYH, 90, 4).sum(-1) >= 2  # (470, 90)
    qp = np.pad(q, ((0, 16), (0, 0)), constant_values=False)  # rows past H are false, as in JS
    anyq = np.zeros_like(q)
    for k in range(16):
        anyq |= qp[k:k + SKYH]
    out = np.zeros(90, int)
    for c in range(90):
        y = 0
        while y < 14 and not q[y, c]:
            y += 1
        if y == 14:
            out[c] = 0
            continue
        while y < SKYH - 2 and anyq[y, c]:
            y += 1
        out[c] = y
    return [int(out[2 * i] + out[2 * i + 1]) for i in range(45)]


def err(a, b):
    e = [min(25, abs(x - y) / 12.8) for x, y in zip(a, b) if x >= 0]
    return (sum(e) / len(e)) if len(e) >= 8 else None


def frame_line(f, side):
    path = f"reference/frames/{f:03d}.jpg" if side == "o" else f"shots/still/{f:04d}.jpg"
    return skyline(path)


def show(f):
    a = KEYS["keys"][str(f)]["sky"]
    b = frame_line(f, "m")
    e = err(a, b)
    print(f"f{f} ({shot_of(f)}): mean err {e:.1f}%")
    row = ""
    for i in range(45):
        if a[i] < 0:
            row += "  .  "
        else:
            row += f"{b[i] - a[i]:+4d}"
    print("   delta (mine - orig, px):")
    for i in range(0, 45, 15):
        print(f"   x{i*16:3d}: " + " ".join(f"{b[j]-a[j]:+4d}" if a[j] >= 0 else "   ." for j in range(i, min(i + 15, 45))))
    print("   orig:", " ".join(f"{v:4d}" for v in a))
    print("   mine:", " ".join(f"{v:4d}" for v in b))


def main():
    mode = sys.argv[1]
    if mode == "verify":
        wo = wm = 0.0
        for f, v in sorted(CHECK["skyline"].items(), key=lambda kv: int(kv[0])):
            f = int(f)
            po = frame_line(f, "o")
            eo = err(v["original"], po) or 0.0
            wo = max(wo, eo)
            import os
            p = f"shots/still/{f:04d}.jpg"
            if os.path.exists(p):
                pm = frame_line(f, "m")
                em = err(v["original"], pm) or 0.0
                wm = max(wm, em)
                print(f"f{f}: orig replica err {eo:.2f}%, mine replica-vs-stored err {em:.2f}%")
            else:
                print(f"f{f}: orig replica err {eo:.2f}%, no still")
        print(f"worst frame err: original {wo:.2f}%, mine {wm:.2f}% (filter noise; 1% = 12.8px)")
        return
    if mode == "all":
        print(f"{'shot':4s} {'n':>2s} {'mean':>6s} {'worst':>6s}  frames")
        for s, _, _ in SHOTS:
            fs = sorted(int(f) for f, k in KEYS["keys"].items() if k.get("sky") and shot_of(int(f)) == s)
            ds = []
            for f in fs:
                try:
                    e = err(KEYS["keys"][str(f)]["sky"], frame_line(f, "m"))
                except FileNotFoundError:
                    e = None
                if e is not None:
                    ds.append((f, e))
            if not ds:
                print(f"{s:4s}  no stills")
                continue
            mean = sum(e for _, e in ds) / len(ds)
            wf, we = max(ds, key=lambda x: x[1])
            flag = "  <== over 11" if mean > 11 else ("  (miss)" if mean > 7 else "")
            print(f"{s:4s} {len(ds):2d} {mean:6.1f} {we:5.1f}@{wf} {flag}")
        return
    if len(sys.argv) > 2:
        frames = [int(x) for x in sys.argv[2:]]
    else:
        s = mode
        frames = sorted(int(f) for f, k in KEYS["keys"].items() if k.get("sky") and shot_of(int(f)) == s)
    for f in frames:
        show(f)


if __name__ == "__main__":
    main()