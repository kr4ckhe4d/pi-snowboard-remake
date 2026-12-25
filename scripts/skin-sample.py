#!/usr/bin/env python3
"""skin-sample.py: the skin gate's four spots on the remake stills, median over the
32 near key frames, Lab distance to the original's medians (the tool's own numbers).

usage: python3 scripts/skin-sample.py <boxes.json> [still-dir]
boxes.json = the probe output of `node tools/film.mjs eval "$(cat /tmp/skinbox.js)"`
(still-dir defaults to shots/still; the stills must be rendered at --samples 4 like the check)
"""
import json, sys, numpy as np
from PIL import Image

SPOTS = {'hood': (.04, -.53), 'lens': (.04, -.27), 'cheek': (-.2, 0), 'muzzle': (-.03, .13)}
TARGET = {'hood': (0x45, 0x46, 0x84), 'lens': (0x89, 0x58, 0x60), 'cheek': (0xc0, 0x7e, 0x67), 'muzzle': (0x67, 0x30, 0x32)}

def lab(rgb):
    f = lambda v: v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4
    R, G, B = [f(c/255) for c in rgb]
    h = lambda t: np.cbrt(t) if t > .008856 else 7.787*t + 16/116
    x = h((.4124*R+.3576*G+.1805*B)/.95047); y = h(.2126*R+.7152*G+.0722*B); z = h((.0193*R+.1192*G+.9505*B)/1.08883)
    return np.array([116*y-16, 500*(x-y), 200*(y-z)])

boxes = json.load(open(sys.argv[1]))
sd = sys.argv[2] if len(sys.argv) > 2 else 'shots/still'
acc = {k: [] for k in SPOTS}
for q in boxes:
    f, b, at = q['f'], q['box'], q['at']
    im = np.asarray(Image.open(f'{sd}/{f:04d}.jpg').convert('RGB'), dtype=float)
    w = b[2]-b[0]; h = b[3]-b[1]; r = max(3, .03*w)
    for name, (ox, oy) in SPOTS.items():
        x, y = at[0]+ox*w, at[1]+oy*h
        patch = im[max(0,int(y-r)):int(y+r), max(0,int(x-r)):int(x+r)]
        acc[name].append(patch.reshape(-1, 3).mean(0))
bad = 0
for name in SPOTS:
    m = np.median(acc[name], axis=0).round().astype(int)
    t = TARGET[name]
    d = np.linalg.norm(lab(m)-lab(t))
    bad += d > 12
    hx = lambda c: '#%02x%02x%02x' % tuple(c)
    print(f'{name:6s} remake {hx(m)}  original {hx(t)}  Lab {d:5.1f}  {"PASS" if d <= 12 else "FAIL"}')
print('skin would', 'PASS' if not bad else 'FAIL')