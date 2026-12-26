#!/usr/bin/env python3
# T29 s204: offline replica of the check's `spray` gate (tools/film.mjs window.white).
# Counts 20px cells where MY frame is white (L > 87) and more than 4 L brighter than the
# original's plain snow, outside the thing boxes (20px margin). A frame fails at n > 14.
# Inputs: shots/still/NNNN.jpg (mine, --samples 4), reference/frames/NNN.jpg (original),
# out/t29-spray-boxes.json (MY measured boxes per frame, dumped with out/t29-measure.js)
# and keys.json (the nearest key frame's boxes, like the gate).
# Usage: python3 scripts/t29-spray.py [frames...]
import json, sys, math
import numpy as np
from PIL import Image

SPRAY = {24: 512, 28: 512, 30: 512, 110: 560, 153: 520, 154: 520, 168: 700, 169: 700,
         190: 600, 196: 580, 232: 580, 345: 540, 348: 640, 349: 660, 350: 680, 351: 690,
         363: 560, 375: 540, 512: 620, 514: 620}
# the gate's counts on the s202 run3 build (out/check-t15t-s202-run3.log), for calibration
GATE = {24: 33, 28: 38, 30: 44, 154: 15, 168: 53, 169: 67, 345: 36, 348: 88, 349: 114,
        350: 90, 351: 73, 363: 17, 512: 47, 514: 35}
MYBOX = json.load(open("out/t29-spray-boxes.json"))
KEYS = json.load(open("reference/keys.json"))["keys"]
SKIP = {"head", "body", "board"}

def labL(px):
    def f(v):
        v /= 255.0
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    R, G, B = f(px[0]), f(px[1]), f(px[2])
    y = 0.2126 * R + 0.7152 * G + 0.0722 * B
    h = math.cbrt(y) if y > 0.008856 else 7.787 * y + 16 / 116
    return 116 * h - 16

def cells(im):
    d = np.asarray(im.resize((36, 64), Image.BOX), dtype=np.uint8)
    return d

def things(boxes):
    return [q for n, q in (boxes or {}).items() if q and n not in SKIP]

frames = [int(a) for a in sys.argv[1:]] or sorted(SPRAY)
print(f"{'f':>4} {'mine':>5} {'gate':>5}  at")
tot = 0
for f in frames:
    y0 = SPRAY[f]
    A = cells(Image.open(f"reference/frames/{f:03d}.jpg"))
    B = cells(Image.open(f"shots/still/{f:04d}.jpg"))
    near = min(KEYS, key=lambda b: abs(int(b) - f))
    # gate merges my boxes and the near key frame's boxes (mine win where both exist)
    merged = {**(KEYS[near].get("boxes") or {}), **MYBOX[str(f)]}
    boxes = things(merged)
    n = 0
    at = None
    x1, y1, x2, y2 = 99, 99, -1, -1
    for cy in range(math.ceil((y0 + 45) / 20), 64):
        for cx in range(36):
            if any(cx * 20 + 20 > b[0] - 20 and cx * 20 < b[2] + 20 and
                   cy * 20 + 20 > b[1] - 20 and cy * 20 < b[3] + 20 for b in boxes):
                continue
            i = (cy * 36 + cx) * 4
            a = labL(A[cy, cx])
            b = labL(B[cy, cx])
            if b > 87 and b - a > 4:
                n += 1
                x1, x2 = min(x1, cx), max(x2, cx)
                y1, y2 = min(y1, cy), max(y2, cy)
    at = f"x{x1*20}-{x2*20+20} y{y1*20}-{y2*20+20}" if n else ""
    g = GATE.get(f, "<=14")
    flag = " FAIL" if n > 14 else ""
    print(f"{f:>4} {n:>5} {str(g):>5}  {at}{flag}")
    tot += 1 if n > 14 else 0
print(f"frames over 14: {tot} (limit 3)")