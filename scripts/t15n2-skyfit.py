#!/usr/bin/env python3
# T15n2 sky sweep: for each shot, solve the mod.sky top/hor (linear) that lands the rendered
# sky on the original's sky calm-point colours. The render pipeline is exact (validated 0.5 Lab),
# the gradient blend is linear in linear space: pred_lin = (1-b)*hor + b*top, b=smoothstep(0,.12,dy).
# Levenberg-Marquardt with numeric Jacobian + Huber IRLS (clouds/sun are outliers to suppress).
import json, math, sys, importlib.util
from PIL import Image
spec = importlib.util.spec_from_file_location("pipe", "scripts/t15n2-pipe.py")
pipe = importlib.util.module_from_spec(spec); spec.loader.exec_module(pipe)
_s2l, _l2s, lab = pipe._s2l, pipe._l2s, pipe.lab

K = json.load(open("reference/keys.json"))
DY = {(f, n): d for (f, n, d) in json.load(open("out/t15n2-dy.json"))}
SKY = json.load(open("out/t15n2-skysrc.json"))
DEFAULT_HOR = "#c9c2c1"

def shot_of(f):
    for s in K["shots"]:
        if s["from"] <= f <= s["to"]:
            return s["id"]
    return "?"

def med(v):
    s = sorted(v); return s[len(s) // 2]

def calm(im, x, y):
    k = im.size[0] / 720.0
    box = ((x - 24) * k, (y - 24) * k, (x + 24) * k, (y + 24) * k)
    c = im.crop(tuple(int(round(v)) for v in box)).resize((16, 16), Image.LANCZOS)
    d = list(c.getdata())
    return [med([p[j] for p in d]) for j in range(3)]

def blend(dy):
    t = max(0.0, min(1.0, dy / 0.12))
    return t * t * (3 - 2 * t)

def pipeline(lin):
    return pipe.pipeline(lin)

def collect():
    """per shot: list of (dy, orig_rgb, name, frame). Skip S02 (sun glow tuned separately)."""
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

def fit(points, top0, hor0, fit_hor=False):
    """LM fit of top (and optionally hor) linear. points: list of (dy, orig_rgb).
    hor is held fixed unless fit_hor (the horizon band must stay pale for the skyline gate)."""
    NF = 6 if fit_hor else 3
    P = list(top0) + (list(hor0) if fit_hor else [])
    def resid(P):
        top = P[0:3]; hor = hor0 if not fit_hor else P[3:6]
        r = []
        for (dy, og, n, f) in points:
            b = blend(dy)
            pl = [hor[j] * (1 - b) + top[j] * b for j in range(3)]
            pr = pipeline(pl)
            lo, go = lab(*pr), lab(*og)
            r += [lo[0] - go[0], lo[1] - go[1], lo[2] - go[2]]
        return r
    def jac(P):
        J = []
        r0 = resid(P)
        for k in range(NF):
            h = 0.004
            P2 = list(P); P2[k] += h
            r2 = resid(P2)
            J += [[(r2[i] - r0[i]) / h for i in range(len(r0))]]
        return [[J[k][i] for k in range(NF)] for i in range(len(r0))], r0
    lam = 1e-3
    for it in range(80):
        J, r0 = jac(P)
        n = len(r0)
        w = [1.0] * n
        for i in range(n):
            if abs(r0[i]) > 6.0:
                w[i] = 6.0 / abs(r0[i])
        A = [[sum(w[i] * J[i][a] * J[i][b] for i in range(n)) + (lam if a == b else 0) for b in range(NF)] for a in range(NF)]
        gv = [-sum(w[i] * J[i][a] * r0[i] for i in range(n)) for a in range(NF)]
        try:
            dp = solve6(A, gv)
        except Exception:
            lam *= 10; continue
        P2 = [max(0.0, min(1.0, P[a] + dp[a])) for a in range(NF)]
        cost0 = sum(w[i] * r0[i] * r0[i] for i in range(n))
        r2 = resid(P2)
        cost1 = sum(w[i] * r2[i] * r2[i] for i in range(n))
        if cost1 < cost0:
            P = P2; lam = max(lam * 0.6, 1e-6)
        else:
            lam *= 3
            if lam > 1e3:
                break
    return P[0:3], (P[3:6] if fit_hor else list(hor0))

def solve6(A, b):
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

def offcount(points, top, hor):
    off = 0
    for (dy, og, n, f) in points:
        b = blend(dy)
        pl = [hor[j] * (1 - b) + top[j] * b for j in range(3)]
        if pipe.lab_d(pipeline(pl), og) > 10:
            off += 1
    return off

if __name__ == "__main__":
    shots = collect()
    out = {}
    tot_before = tot_after = 0
    for sid in sorted(shots):
        pts = shots[sid]
        top0 = pipe.hex2lin(SKY["top"].get(sid, "#7892a6"))
        hor0 = pipe.hex2lin(SKY["hor"].get(sid, DEFAULT_HOR))
        fit_hor = "--fit-hor" in sys.argv
        tl, hl = fit(pts, top0, hor0, fit_hor=fit_hor)
        before = offcount(pts, top0, hor0)
        after = offcount(pts, tl, hl)
        tot_before += before; tot_after += after
        th, hh = pipe.lin2hex(tl), pipe.lin2hex(hl)
        out[sid] = {"top": th, "hor": hh}
        horstr = f"hor {SKY['hor'].get(sid,DEFAULT_HOR)} -> {hh}" if fit_hor else f"hor {SKY['hor'].get(sid,DEFAULT_HOR)} (fixed)"
        print(f"{sid}: sky pts {len(pts):2d}  off {before:2d} -> {after:2d}   top {SKY['top'].get(sid,'#7892a6')} -> {th}   {horstr}")
    print(f"\nTOTAL sky off (excl S02): {tot_before} -> {tot_after}")
    json.dump(out, open("out/t15n2-skyfit.json", "w"), indent=1)