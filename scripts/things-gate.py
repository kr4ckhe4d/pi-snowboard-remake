#!/usr/bin/env python3
"""things-gate.py: an offline replica of tools/film.mjs's `things` rule (the k-means share gate).

Reproduces mixAdd + mixSay exactly: per thing, 20x20 samples of the middle 80% of the original
box (reference/keys.json) and of the remake's MEASURED box (/tmp/things-boxes.json) at every key
frame outside S16/S17, pixels as [L/2, a, b, r, g, b]; 5-cluster k-means-ish grouping (seed at the
median-nearest pixel, then the 97th-percentile farthest, 15 Lloyd rounds), clusters >= 12% kept;
lack = original group with remake share < 0.5 * original share, extra = remake group with
original share < 0.4 * remake share (shares rounded, tol 13 on [L/2,a,b]).

Remake stills must be rendered with --samples 4 (the check's own sample count): shots/still/NNNN.jpg.

usage: python3 scripts/things-gate.py [--all] [--boxes PATH] [--stills DIR]
  --all   print every group of both sides, not only the failures
"""
import json, sys
import numpy as np
from PIL import Image

K = json.load(open('reference/keys.json'))
FRAMES = [f for s in K['shots'] for f in s['keys']]          # check's order
SHOT = {}
for s in K['shots']:
    for f in range(s['from'], s['to'] + 1):
        SHOT[f] = s['id']
TOL = 13
args = sys.argv[1:]
SHOW_ALL = '--all' in args
BOXES = '/tmp/things-boxes.json'
STILLS = 'shots/still'
if '--boxes' in args:
    BOXES = args[args.index('--boxes') + 1]
if '--stills' in args:
    STILLS = args[args.index('--stills') + 1]

RB = {}
for q in json.load(open(BOXES)):
    RB[q['f']] = q['boxes']


def lab(r, g, b):
    f = lambda v: v / 255 if v / 255 <= .04045 else (((v / 255) + .055) / 1.055) ** 2.4
    R, G, B = f(r), f(g), f(b)
    h = lambda t: np.cbrt(t) if t > .008856 else 7.787 * t + 16 / 116
    x = h((.4124 * R + .3576 * G + .1805 * B) / .95047)
    y = h(.2126 * R + .7152 * G + .0722 * B)
    z = h((.0193 * R + .1192 * G + .9505 * B) / 1.08883)
    return 116 * y - 16, 500 * (x - y), 200 * (y - z)


def cut(b):
    return [max(0, b[0]), max(0, b[1]), min(720, b[2]), min(1280, b[3])]


def px(path, box):
    """20x20 samples of the middle 80% of box -> (400, 6) array [L/2, a, b, r, g, b]."""
    im = Image.open(path).convert('RGB')
    k = im.width / 720
    x1, y1, x2, y2 = box
    w, h = x2 - x1, y2 - y1
    sx, sy, sw, sh = (x1 + .1 * w) * k, (y1 + .1 * h) * k, .8 * w * k, .8 * h * k
    c = im.resize((20, 20), Image.LANCZOS, box=(sx, sy, sx + sw, sy + sh))
    d = np.asarray(c, dtype=float).reshape(-1, 3)
    L, a, b = zip(*[lab(*p) for p in d])
    return np.column_stack([np.array(L) / 2, a, b, d[:, 0], d[:, 1], d[:, 2]])


def groups(A):
    N = len(A)
    P = A[:, :3]
    m = np.median(P, axis=0)
    c = [A[int(np.argmin(np.linalg.norm(P - m, axis=1)))]]
    while len(c) < 5:
        C = np.array([p[:3] for p in c])
        d = np.min(np.linalg.norm(P[:, None, :] - C[None, :, :], axis=2), axis=1)
        order = np.argsort(d, kind='stable')
        c.append(A[order[int(.97 * len(order))]])
    lab_idx = [[i] for i in range(N)]
    for _ in range(15):
        C = np.array([p[:3] for p in c])
        dist = np.linalg.norm(P[:, None, :] - C[None, :, :], axis=2)
        j = np.argmin(dist, axis=1)                       # first minimum wins ties (argmin)
        c = []
        for i in range(5):
            idx = np.nonzero(j == i)[0]
            c.append(P[idx].mean(0) if len(idx) else C[i])
        lab_idx = [list(idx) for idx in (np.nonzero(j == i)[0] for i in range(5))]
    out = [(c[i], lab_idx[i]) for i in range(5) if len(lab_idx[i]) >= .12 * N]
    out.sort(key=lambda q: -len(q[1]))
    return out


def share(l, cent):
    return int(np.floor(100 * np.count_nonzero(np.linalg.norm(l[:, :3] - cent, axis=1) < TOL) / len(l) + .5))  # Math.round


def hexof(l):
    return '#' + ''.join(f'{int(sorted(l[:, k].tolist())[len(l) >> 1]):02x}' for k in (3, 4, 5))  # v[len>>1], not np.median


MIX = {}
for f in FRAMES:
    if SHOT[f] in ('S16', 'S17'):
        continue
    k = K['keys'][str(f)]
    rb = RB.get(f) or {}
    for n, b in k['boxes'].items():
        if n == 'head' or not b or not rb.get(n):
            continue
        a, bb = cut(b), cut(rb[n])
        if min(a[2] - a[0], bb[2] - bb[0]) < 40 or min(a[3] - a[1], bb[3] - bb[1]) < 30:
            continue
        m = MIX.setdefault(n, [[], []])
        m[0].append(px(f'reference/frames/{f:03d}.jpg', a))
        m[1].append(px(f'{STILLS}/{f:04d}.jpg', bb))
MIX = {n: (np.concatenate(o), np.concatenate(r)) for n, (o, r) in MIX.items()}

total, rows = 0, []
for n, (o, r) in MIX.items():
    go, gr = groups(o), groups(r)
    lack = [(hexof(o[idx]), share(o, c), share(r, c)) for c, idx in go if share(r, c) < .5 * share(o, c)]
    extra = [(hexof(r[idx]), share(o, c), share(r, c)) for c, idx in gr if share(o, c) < .4 * share(r, c)]
    total += len(lack) + len(extra)
    if lack or extra or SHOW_ALL:
        seg = []
        if lack:
            seg.append('too little ' + ', '.join(f'{h} {rr}% instead of {oo}%' for h, oo, rr in lack))
        if extra:
            seg.append('not in the original ' + ', '.join(f'{h} {rr}%' for h, oo, rr in extra))
        rows.append(f'{n}: ' + '; '.join(seg))
    if SHOW_ALL:
        print(f'  {n} ORIGINAL: ' + ', '.join(f'{hexof(o[idx])} {share(o, c)}%' for c, idx in go))
        print(f'  {n} REMAKE:   ' + ', '.join(f'{hexof(r[idx])} {share(r, c)}%' for c, idx in gr))
print(f'{total} main colours are wrong (at most 12)')
print('\n'.join(rows))
