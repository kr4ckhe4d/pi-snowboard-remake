#!/usr/bin/env python3
"""T15z-b2 s194: mix the unconstrained (A) and occlusion-constrained (B) solves into the place/
scale track lines to type into src/shots/s09-s14.js.

The s193 solves knew nothing about the decor trees and parked 44 of the 62 `far` things behind
the tree wall (scripts/t15zb-occl.js: self=0 on the sheets). scripts/t15zb-place2.py re-solves
each flagged box at a distance nearer than its nearest tree occluder; the sky-band boxes (top of
frame, above the horizon) have NO front solution on flat snow (d > 8%) and stay hidden (accepted).

A whole (shot, thing) group is retyped only when EVERY one of its far frames has a gate-OK B
solve: then the row stands in front of the wall at every key frame with no slide through the
foliage between keys. Groups with a BAD frame keep their current (deep) tracks; their hidden
boxes are listed for the handoff.
Usage: python3 scripts/t15zb-mix.py > out/t15zb-mix-s194.txt
"""
import json, re

def parse(path):
    """-> {(shot, name): {frame: (x, z, s, ok)}}"""
    out, cur = {}, None
    for line in open(path):
        m = re.match(r"^(S\d\d) (\w+):$", line.strip())
        if m:
            cur = (m.group(1), m.group(2)); out.setdefault(cur, {})
            continue
        m = re.match(r"^\s+f(\d+) far=\[.*-> x=\s*(-?[\d.]+) z=\s*(-?[\d.]+) s=([\d.]+) .*? (OK|BAD)$", line)
        if m and cur:
            out[cur][int(m.group(1))] = (float(m.group(2)), float(m.group(3)), float(m.group(4)), m.group(5) == "OK")
    return out

A = parse("out/t15zb-placeA-s194.txt")
B = parse("out/t15zb-place4-s194.txt")
OCCL = json.load(open("out/t15zb-occl2-s194.json"))
FLAG = {(f, n) for f, n, frac, _ in OCCL if frac is not None and frac < 0.5}
BASE = {"snowman": 1.3}
SHOT0 = {"S09": 240, "S10": 273, "S11": 361, "S12": 393, "S13": 455, "S14": 464}
SHOT1 = {"S09": 272, "S10": 360, "S11": 392, "S12": 454, "S13": 463, "S14": 487}

retype, keep = [], []
for key in sorted(B):
    sh, n = key
    frames = sorted(B[key])
    if all(B[key][f][3] for f in frames) and any((f, n) in FLAG for f in frames):
        retype.append(key)
    else:
        keep.append(key)

print("== RETYPE (whole group, front-constrained solve at every far frame) ==")
for sh, n in retype:
    rows = sorted(B[(sh, n)])
    pk = [[f, [round(B[(sh, n)][f][0], 3), 0, round(B[(sh, n)][f][1], 3)]] for f in rows]
    f0, fL = rows[0], rows[-1]
    sk = []
    if f0 - 2 > SHOT0[sh]: sk += [[SHOT0[sh], 0], [f0 - 2, 0]]
    elif f0 > SHOT0[sh]: sk += [[SHOT0[sh], 0], [f0 - 1, 0]]
    sk += [[f, round(B[(sh, n)][f][2] / BASE.get(n, 1), 3)] for f in rows]
    if fL + 2 < SHOT1[sh]: sk += [[fL + 2, 0], [SHOT1[sh], 0]]
    elif fL < SHOT1[sh]: sk += [[fL + 1, 0], [SHOT1[sh], 0]]
    print(f"\n  // {sh} {n}  (far frames {f0}..{fL})")
    print(f"    {n}: track({json.dumps(pk)}),")
    print(f"    {n}: trackLinear({json.dumps(sk)}),")
    for f in rows:
        x, z, s, ok = B[(sh, n)][f]
        ax, az, as_, aok = A[(sh, n)][f]
        print(f"      f{f}: deep z={az:7.2f} s={as_:.2f} -> front z={z:7.2f} s={s:.2f} d/k from place4")

print("\n== KEEP (current deep tracks; hidden boxes accepted) ==")
for sh, n in keep:
    hid = [f for f in sorted(B[(sh, n)]) if (f, n) in FLAG]
    vis = [f for f in sorted(B[(sh, n)]) if (f, n) not in FLAG]
    bad = [f for f in sorted(B[(sh, n)]) if not B[(sh, n)][f][3]]
    print(f"  {sh} {n}: frames {sorted(B[(sh, n)])} hidden={hid} visible={vis} no-front-solve={bad}")