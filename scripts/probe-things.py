#!/usr/bin/env python3
"""probe-things.py: the `things` gate's numbers without a full check.

Replicates tools/film.mjs's things rule: for every key frame (S16/S17 excluded) with a
big (>40x30) box of a thing, the mean colour of the middle 2/3 of the box (16x16), the
per-channel median over the thing's frames, Lab distance to the original's median, limit 14.
The original's areas use {...boxes, ...covered} like the gate; the remake's use the MEASURED
remake box (scripts/probe-boxes.js eval output, the gate's own r.boxes) so the big() filter
and the sampling window match the gate; frames where the remake box is missing or small are
excluded from BOTH medians, like the gate.

usage: python3 scripts/probe-things.py [still-dir] [boxes.json]
(stills at --samples 4, default shots/still; boxes.json default /tmp/things-boxes.json)
"""
import json, os, sys
import numpy as np
from PIL import Image

K = json.load(open('reference/keys.json'))
KEYFRAMES = sorted(set(f for s in K['shots'] for f in s['keys']))
NAMES = ['gift', 'snowman', 'bauble', 'stocking', 'bell', 'wreath', 'beanie', 'house', 'banner2026', 'banner2027']
SHOT = {}
for s in K['shots']:
    for f in range(s['from'], s['to'] + 1):
        SHOT[f] = s['id']
big = lambda b: b and b[2] - b[0] >= 40 and b[3] - b[1] >= 30

RB = {}
if os.path.exists(sys.argv[2] if len(sys.argv) > 2 else '/tmp/things-boxes.json'):
    for q in json.load(open(sys.argv[2] if len(sys.argv) > 2 else '/tmp/things-boxes.json')):
        RB[q['f']] = q['boxes']


def lab(rgb):
    f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    R, G, B = [f(c / 255) for c in rgb]
    h = lambda t: np.cbrt(t) if t > .008856 else 7.787 * t + 16 / 116
    x = h((.4124 * R + .3576 * G + .1805 * B) / .95047)
    y = h(.2126 * R + .7152 * G + .0722 * B)
    z = h((.0193 * R + .1192 * G + .9505 * B) / 1.08883)
    return np.array([116 * y - 16, 500 * (x - y), 200 * (y - z)])


def area_mean(path, box):
    im = Image.open(path).convert('RGB')
    x1, y1, x2, y2 = box
    w, h = x2 - x1, y2 - y1
    c = im.crop((round(x1 + w / 6), round(y1 + h / 6), round(x1 + w * 5 / 6), round(y1 + h * 5 / 6)))
    c = c.resize((16, 16), Image.LANCZOS)
    return np.asarray(c, dtype=float).reshape(-1, 3).mean(0)


sd = sys.argv[1] if len(sys.argv) > 1 else 'shots/still'
acc = {n: [] for n in NAMES}
for f in KEYFRAMES:
    if SHOT.get(f) in ('S16', 'S17'):
        continue
    k = K['keys'].get(str(f))
    if not k:
        continue
    ob = {**k['boxes'], **k.get('covered', {})}
    for n in NAMES:
        b = k['boxes'].get(n)
        rb = (RB.get(f) or {}).get(n)
        if not big(b) or not big(rb) or not os.path.exists(f'{sd}/{f:04d}.jpg'):
            continue
        acc[n].append((area_mean(f'reference/frames/{f:03d}.jpg', ob.get(n) or b),
                       area_mean(f'{sd}/{f:04d}.jpg', rb)))

hx = lambda c: '#%02x%02x%02x' % tuple(int(round(v)) for v in c)
bad = 0
for n in NAMES:
    if not acc[n]:
        print(f'{n:11} no frames rendered yet')
        continue
    o = np.median([a for a, _ in acc[n]], axis=0)
    m = np.median([b for _, b in acc[n]], axis=0)
    d = float(np.linalg.norm(lab(o) - lab(m)))
    bad += d > 14
    note = '' if d <= 14 else ('  <-- too light' if lab(m)[0] > lab(o)[0] else '  <-- too dark')
    print(f'{n:11} {hx(m)} vs {hx(o)}  Lab {d:5.1f}  frames {len(acc[n]):2d}{note}')
print(f'things would {"PASS" if bad <= 2 else "FAIL"} ({bad} of 10 over 14, at most 2 may miss)')