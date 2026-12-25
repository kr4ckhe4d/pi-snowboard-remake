#!/usr/bin/env python3
# T15g1: type the fit-t02.mjs --freepose fit into the pos / lean / boardOff tracks of
# src/shots/sXX.js. ONLY these three channels move: the board chain (boardYaw/boardRoll/
# boardPitch) stays exactly where fit-t10c/t10d left it (plain-mode fits would break `steady`),
# and yaw/headTilt/crouch/scales are untouched.
#
# Track policy per channel:
#   sparse (the original grid is small): keep the original keys, replace the values of the
#     fitted frames, insert a fitted frame the grid does not have yet. Frames the fitter skipped
#     (covered boxes) keep their typed value as a waypoint.
#   dense (the track is keyed on (nearly) every frame of the shot): keep the original frame grid,
#     put the fitted values at the fitted frames and LINEARLY INTERPOLATE the frames between them
#     (the old per-frame values were fitted against the old build; between the new keys they are
#     stale).
#
# Usage: python3 scripts/type-freepose.py out/fit-t15g1-run2.txt [--apply]
import re, sys

fitfile = sys.argv[1]
apply = "--apply" in sys.argv

shots, cur = {}, None
for line in open(fitfile):
    m = re.match(r"// ===== (S\d+)", line)
    if m:
        cur = m.group(1); shots[cur] = {}; continue
    m = re.match(r"f(\d+): pos \[([^\]]+)\](.*?)(?:\s+\(err [\d.]+\))", line)
    if not m or cur is None:
        continue
    f = int(m.group(1))
    d = {"pos": [float(x) for x in m.group(2).split(",")]}
    lm = re.search(r"\blean ([-\d.]+)", m.group(3))
    bm = re.search(r"boardOff \[([^\]]+)\]", m.group(3))
    if lm: d["lean"] = float(lm.group(1))
    if bm: d["boardOff"] = [float(x) for x in bm.group(1).split(",")]
    shots[cur][f] = d

def find_call(text, pat, start=0):
    """Span (start, end) of the track(...) CALL for `pat` at/after start. Handles the s03 alias
    (`pos: riderPos` -> the `track(...)` of `const riderPos = track(...)`); the `pos: ` prefix and
    the alias name are never touched, only the call itself."""
    m = re.compile(pat + r":\s*(track\(|[A-Za-z_$][\w$]*)").search(text, start)
    if not m:
        return None
    if m.group(1) == "track(":
        i = text.index("track(", m.start())
    else:
        a = re.compile(r"const\s+" + re.escape(m.group(1)) + r"\s*=\s*track\(").search(text)
        if not a:
            return None
        i = a.end() - len("track(")
    depth = 0
    for j in range(i, len(text)):
        if text[j] == "(": depth += 1
        elif text[j] == ")":
            depth -= 1
            if depth == 0:
                return (i, j + 1)
    return None

KEY_RE = re.compile(r"\[\s*(\d+)\s*,\s*(\[[^\]]*\]|[-+0-9.eE]+)\s*\]")

def parse_track(text, span):
    body = text[span[0]:span[1]]
    return [(int(m.group(1)), m.group(2)) for m in KEY_RE.finditer(body)]

def fmt_vec(v, dec):
    return "[" + ", ".join(f"{x:.{dec}f}" for x in v) + "]"

def build(name, fitted, orig):
    """-> (new track expression or None, list of (frame, old raw, new raw))"""
    K = [f for f, _ in orig]
    V = dict(orig)
    dense = len(K) >= 12 and len(K) > 2 * len(fitted)
    vec = name != "lean"
    if dense:
        fs = sorted(fitted)
        def val(f):
            if f in fitted:
                v = fitted[f]
                return fmt_vec(v, 2) if vec else f"{v:.2f}"
            lo = max([x for x in fs if x <= f], default=None)
            hi = min([x for x in fs if x >= f], default=None)
            if lo is None: lo = hi
            if hi is None: hi = lo
            if lo == hi:
                v = fitted[lo]
                return fmt_vec(v, 3) if vec else f"{v:.3f}"
            t = (f - lo) / (hi - lo)
            if vec:
                return "[" + ", ".join(f"{fitted[lo][i] + (fitted[hi][i] - fitted[lo][i]) * t:.3f}" for i in range(3)) + "]"
            return f"{fitted[lo] + (fitted[hi] - fitted[lo]) * t:.3f}"
        new = [(f, val(f)) for f in sorted(set(K) | set(fitted))]
    else:
        new = []
        for f in sorted(set(K) | set(fitted)):
            if f in fitted:
                v = fitted[f]
                new.append((f, fmt_vec(v, 2) if vec else f"{v:.2f}"))
            else:
                new.append((f, V[f]))
    changed = [(f, V.get(f), w) for f, w in new if f not in V or V[f].replace(" ", "") != w.replace(" ", "")]
    if not changed:
        return None, []
    return "track([" + ", ".join(f"[{f}, {w}]" for f, w in new) + "])", changed

for sid, fitted_all in sorted(shots.items()):
    path = f"src/shots/s{sid[1:]}.js"
    text = open(path).read()
    report = []
    for ch in ("pos", "lean", "boardOff"):
        fitted = {f: d[ch] for f, d in fitted_all.items() if ch in d}
        if not fitted:
            continue
        rstart = text.index("rider:")
        span = find_call(text, ch, rstart)
        if not span:
            print(f"!! {sid} {ch}: track not found"); continue
        orig = parse_track(text, span)
        expr, changed = build(ch, fitted, orig)
        if expr is None:
            report.append(f"{ch}: no change"); continue
        text = text[:span[0]] + expr + text[span[1]:]
        mx = 0.0
        for f, o, w in changed:
            if o is None: mx = max(mx, 9.9)
            elif ch == "lean": mx = max(mx, abs(float(o) - float(w)))
            else:
                ov = [float(x) for x in o.strip("[]").split(",")]
                nv = [float(x) for x in w.strip("[]").split(",")]
                mx = max(mx, max(abs(a - b) for a, b in zip(ov, nv)))
        report.append(f"{ch}: {len(changed)} keys, max delta {mx:.2f}")
    if apply:
        open(path, "w").write(text)
    print(f"{sid}: " + ("; ".join(report) if report else "nothing to do"))
print("APPLIED" if apply else "DRY RUN (add --apply to write)")