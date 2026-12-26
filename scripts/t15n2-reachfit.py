#!/usr/bin/env python3
# T15n2 s165: per-shot fit of the sky gradient (top, hor, reach) against the original's sky
# calm-point colours. Model: pred_lin = (1-b)*hor + b*top, b = smoothstep(0, reach, dy);
# pred = pipeline(pred_lin) (scripts/t15n2-pipe.py, validated 0.5 Lab). LM + Huber IRLS.
# Reports per shot: off-count (>10 Lab) before vs after, fitted hexes + reach.
# Also: shared-reach sweep (reach fixed for all shots, top/hor refit per shot).
import json, math, re, sys, importlib.util
from PIL import Image
spec = importlib.util.spec_from_file_location("pipe", "scripts/t15n2-pipe.py")
pipe = importlib.util.module_from_spec(spec); spec.loader.exec_module(pipe)
_s2l, _l2s, lab, hex2lin, lin2hex = pipe._s2l, pipe._l2s, pipe.lab, pipe.hex2lin, pipe.lin2hex
pipeline = pipe.pipeline

K = json.load(open("reference/keys.json"))
DY = {(f, n): d for (f, n, d) in json.load(open("out/t15n2-dy.json"))}
DEFAULT_TOP, DEFAULT_HOR = "#7892a6", "#c9c2c1"

def shot_of(f):
    for s in K["shots"]:
        if s["from"] <= f <= s["to"]:
            return s["id"]
    return "?"

def src_sky():
    """current mod.sky per shot, parsed from src/shots/sNN.js"""
    out = {}
    for i in range(1, 18):
        sid = f"S{i:02d}"
        txt = open(f"src/shots/s{i:02d}.js").read()
        m = re.search(r"sky:\s*\{([^}]*)\}", txt)
        d = {}
        if m:
            for kv in re.finditer(r"(\w+):\s*(\"[^\"]*\"|\[[^\]]*\]|[\d.]+)", m.group(1)):
                k, v = kv.group(1), kv.group(2)
                d[k] = v.strip('"') if v.startswith('"') else (json.loads(v) if v.startswith("[") else float(v))
        out[sid] = {"top": d.get("top", DEFAULT_TOP), "hor": d.get("hor", DEFAULT_HOR)}
    return out

def med(v):
    s = sorted(v); return s[len(s) // 2]

def calm(im, x, y):
    k = im.size[0] / 720.0
    box = ((x - 24) * k, (y - 24) * k, (x + 24) * k, (y + 24) * k)
    c = im.crop(tuple(int(round(v)) for v in box)).resize((16, 16), Image.LANCZOS)
    d = list(c.getdata())
    return [med([p[j] for p in d]) for j in range(3)]

def blend(dy, reach):
    t = max(0.0, min(1.0, dy / reach))
    return t * t * (3 - 2 * t)

def collect():
    shots = {}
    for fs, k in K["keys"].items():
        f = int(fs); sid = shot_of(f)
        if sid == "S02":
            continue
        for (n, x, y) in (k.get("calm") or []):
            if "sky" not in n:
                continue
            dy = DY.get((f, n))
            if dy is None:
                continue
            o = Image.open(f"reference/frames/{f:03d}.jpg").convert("RGB")
            shots.setdefault(sid, []).append((dy, calm(o, x, y), n, f))
    return shots

def solve(A, b):
    n = len(A); M = [row[:] + [b[i]] for i, row in enumerate(A)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(M[r][c])); M[c], M[p] = M[p], M[c]
        piv = M[c][c]
        if abs(piv) < 1e-12: raise ValueError("singular")
        M[c] = [v / piv for v in M[c]]
        for r in range(n):
            if r != c and abs(M[r][c]) > 1e-12:
                f = M[r][c]; M[r] = [a - f * bb for a, bb in zip(M[r], M[c])]
    return [M[i][n] for i in range(n)]

def fit(pts, top0, hor0, reach0, fit_reach=True):
    """pts: (dy, orig_rgb, name, f). params: top(3) hor(3) [reach]. returns (top,hor,reach,off)."""
    NF = 7 if fit_reach else 6
    P = list(top0) + list(hor0) + ([reach0] if fit_reach else [])
    R = P[6] if fit_reach else reach0
    def unpack(P):
        return P[0:3], P[3:6], (P[6] if fit_reach else reach0)
    def resid(P):
        top, hor, r = unpack(P)
        out = []
        for (dy, og, n, f) in pts:
            b = blend(dy, r)
            pl = [hor[j] * (1 - b) + top[j] * b for j in range(3)]
            pr = pipeline(pl)
            lo, go = lab(*pr), lab(*og)
            out += [lo[0] - go[0], lo[1] - go[1], lo[2] - go[2]]
        return out
    def off(P):
        top, hor, r = unpack(P)
        c = 0
        for (dy, og, n, f) in pts:
            b = blend(dy, r)
            pl = [hor[j] * (1 - b) + top[j] * b for j in range(3)]
            if pipe.lab_d(pipeline(pl), og) > 10:
                c += 1
        return c
    def resid_w(P):
        # Huber IRLS on the Lab DISTANCE (one weight per point), so a cloud cannot drag the fit
        top, hor, r = unpack(P)
        out = []
        for (dy, og, n, f) in pts:
            b = blend(dy, r)
            pl = [hor[j] * (1 - b) + top[j] * b for j in range(3)]
            lo, go = lab(*pipeline(pl)), lab(*og)
            dd = math.dist(lo, go)
            w = 1.0 if dd <= 8.0 else 8.0 / dd
            out += [w * (lo[0] - go[0]), w * (lo[1] - go[1]), w * (lo[2] - go[2])]
        return out
    lam = 1e-3
    for it in range(120):
        top, hor, r = unpack(P)
        r0 = resid_w(P)
        n = len(r0)
        J = []
        for k in range(NF):
            h = 0.002 if k < 6 else 0.004
            P2 = list(P); P2[k] += h
            r2 = resid_w(P2)
            J.append([[(r2[i] - r0[i]) / h for i in range(n)]])
        A = [[sum(J[a][0][i] * J[b][0][i] for i in range(n)) + (lam if a == b else 0) for b in range(NF)] for a in range(NF)]
        gv = [-sum(J[a][0][i] * r0[i] for i in range(n)) for a in range(NF)]
        try:
            dp = solve(A, gv)
        except Exception:
            lam *= 10; continue
        P2 = [max(0.0, min(1.0, P[a] + dp[a])) for a in range(6)]
        if fit_reach:
            P2.append(max(0.04, min(0.55, P[6] + dp[6])))
        cost0 = sum(r0[i] * r0[i] for i in range(n))
        r2 = resid_w(P2)
        cost1 = sum(r2[i] * r2[i] for i in range(n))
        if cost1 < cost0:
            P = P2; lam = max(lam * 0.6, 1e-6)
        else:
            lam *= 3
            if lam > 1e3:
                break
    top, hor, r = unpack(P)
    return top, hor, r, off(P)

def offcount(pts, top, hor, reach):
    c = 0
    for (dy, og, n, f) in pts:
        b = blend(dy, reach)
        pl = [hor[j] * (1 - b) + top[j] * b for j in range(3)]
        if pipe.lab_d(pipeline(pl), og) > 10:
            c += 1
    return c

def offlist(pts, top, hor, reach):
    out = []
    for (dy, og, n, f) in pts:
        b = blend(dy, reach)
        pl = [hor[j] * (1 - b) + top[j] * b for j in range(3)]
        d = pipe.lab_d(pipeline(pl), og)
        if d > 10:
            out.append((f, n, dy, d))
    return out

if __name__ == "__main__":
    SRC = src_sky()
    shots = collect()
    mode = sys.argv[1] if len(sys.argv) > 1 else "per-shot"
    if mode == "list":
        # per-shot: every sky point with dy, orig colour, current-model distance
        for sid in sorted(shots):
            pts = shots[sid]
            top0 = hex2lin(SRC[sid]["top"]); hor0 = hex2lin(SRC[sid]["hor"])
            print(f"== {sid} top {SRC[sid]['top']} hor {SRC[sid]['hor']}")
            for (dy, og, n, f) in sorted(pts, key=lambda p: p[0]):
                b = blend(dy, 0.12)
                pl = [hor0[j] * (1 - b) + top0[j] * b for j in range(3)]
                d = pipe.lab_d(pipeline(pl), og)
                mark = "MISS" if d > 10 else "    "
                print(f"  {mark} f{f} {n:<9} dy={dy:.3f} orig={pipe.lab(*og) and '#%02x%02x%02x' % tuple(og)} d={d:.1f}")
    if mode == "sweep":
        # shared reach: fit top/hor per shot at fixed reach, report total off
        for reach in [0.06, 0.08, 0.10, 0.12, 0.15, 0.18, 0.22, 0.26, 0.30, 0.40]:
            tot_b = tot_a = 0
            for sid in sorted(shots):
                pts = shots[sid]
                top0 = hex2lin(SRC[sid]["top"]); hor0 = hex2lin(SRC[sid]["hor"])
                tot_b += offcount(pts, top0, hor0, 0.12)
                tl, hl, _, _ = fit(pts, top0, hor0, reach, fit_reach=False)
                tot_a += offcount(pts, tl, hl, reach)
            print(f"reach {reach:.2f}: sky off {tot_b} (current) -> {tot_a} (refit top/hor)")
    else:
        tot_b = tot_a = 0
        for sid in sorted(shots):
            pts = shots[sid]
            top0 = hex2lin(SRC[sid]["top"]); hor0 = hex2lin(SRC[sid]["hor"])
            b = offcount(pts, top0, hor0, 0.12)
            tl, hl, r, a = fit(pts, top0, hor0, 0.12, fit_reach=True)
            tot_b += b; tot_a += a
            # direction of the current misses
            dirs = []
            for (dy, og, n, f) in pts:
                bb = blend(dy, 0.12)
                pl = [hor0[j] * (1 - bb) + top0[j] * bb for j in range(3)]
                d = pipe.lab_d(pipeline(pl), og)
                if d > 10:
                    dl = [x - y for x, y in zip(lab(*pipeline(pl)), lab(*og))]
                    dirs.append(f"f{f}{n[4:]}{dy:+.2f}{'+' if dl[0]>0 else '-'}L{abs(dl[0]):.0f}")
            print(f"{sid}: off {b} -> {a}  reach {r:.3f}  top {lin2hex(tl)} hor {lin2hex(hl)}  (cur top {SRC[sid]['top']} hor {SRC[sid]['hor']})")
            if dirs: print("    cur misses:", " ".join(dirs))
        print(f"TOTAL sky off: {tot_b} -> {tot_a}  (of {sum(len(v) for v in shots.values())} pts)")