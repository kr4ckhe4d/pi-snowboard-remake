// The 17 shots with their exact frames, and the key-frame helper every shot uses.
// Frame f is the moment f / 30 s; the film is 675 frames = 22.5 s.
export const FPS = 30;
export const FRAMES = 675;
export const DURATION = FRAMES / FPS;

export const SHOTS = [
  { id: "S01", from: 0, to: 31 },
  { id: "S02", from: 32, to: 49 },
  { id: "S03", from: 50, to: 77 },
  { id: "S04", from: 78, to: 119 },
  { id: "S05", from: 120, to: 134 },
  { id: "S06", from: 135, to: 169 },
  { id: "S07", from: 170, to: 211 },
  { id: "S08", from: 212, to: 239 },
  { id: "S09", from: 240, to: 272 },
  { id: "S10", from: 273, to: 360 },
  { id: "S11", from: 361, to: 392 },
  { id: "S12", from: 393, to: 454 },
  { id: "S13", from: 455, to: 463 },
  { id: "S14", from: 464, to: 487 },
  { id: "S15", from: 488, to: 525 },
  { id: "S16", from: 526, to: 554 },
  { id: "S17", from: 555, to: 674 },
];

export const shotOf = f => SHOTS.find(s => f >= s.from && f <= s.to) ?? SHOTS[SHOTS.length - 1];
export function shotAt(time) {
  const f = Math.min(FRAMES - 1, Math.max(0, Math.round(time * FPS)));
  return shotOf(f);
}
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// T15p: a LINEAR key track with a default of 1 outside its keys - the rider's build channel:
// "frame and factor, straight lines in between, 1 where nothing is given". Unlike track()
// (a Hermite spline) the joins are straight, and a frame before the first key or after the
// last one reads 1, not the endpoint value.
export function trackLinear(keys) {
  const n = keys.length;
  if (!n) return () => 1;
  return t => {
    if (t < keys[0][0] || t > keys[n - 1][0]) return 1;
    let i = 0;
    while (i < n - 2 && t > keys[i + 1][0]) i++;
    const [ta, va] = keys[i], [tb, vb] = keys[i + 1];
    return va + (vb - va) * (t - ta) / (tb - ta);
  };
}

const slope = (dv, dt) => (dt === 0 ? 0 : dv / dt);

// A key-frame track: keys are [time, value] with value a number or an array of numbers.
// Hermite interpolation with monotonicity-clamped tangents (Fritsch-Carlson style),
// so the joins between keys are smooth (C1) without overshoot or jitter.
export function track(keys) {
  const n = keys.length;
  if (!n) return () => 0;
  const ts = keys.map(k => k[0]);
  const vals = keys.map(k => (Array.isArray(k[1]) ? k[1] : [k[1]]));
  const dim = vals[0].length;
  if (n === 1) return () => (dim === 1 ? vals[0][0] : vals[0].slice());

  // tangents per component
  const m = vals.map((v, i) => v.map((_, c) => {
    if (i === 0) return slope(vals[1][c] - vals[0][c], ts[1] - ts[0]);
    if (i === n - 1) return slope(vals[n - 1][c] - vals[n - 2][c], ts[n - 1] - ts[n - 2]);
    const a = slope(v[c] - vals[i - 1][c], ts[i] - ts[i - 1]);
    const b = slope(vals[i + 1][c] - v[c], ts[i + 1] - ts[i]);
    if (a * b <= 0) return 0; // local extreme: flat, no overshoot
    return Math.sign(a + b) * Math.min((Math.abs(a) + Math.abs(b)) / 2, 3 * Math.min(Math.abs(a), Math.abs(b)));
  }));

  return function (t) {
    const tc = clamp(t, ts[0], ts[n - 1]);
    let i = 0;
    while (i < n - 2 && tc > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], u = (tc - ts[i]) / h;
    const h00 = (1 + 2 * u) * (1 - u) * (1 - u), h10 = u * (1 - u) * (1 - u);
    const h01 = u * u * (3 - 2 * u), h11 = u * u * (u - 1);
    const out = new Array(dim);
    for (let c = 0; c < dim; c++)
      out[c] = h00 * vals[i][c] + h10 * h * m[i][c] + h01 * vals[i + 1][c] + h11 * h * m[i + 1][c];
    return dim === 1 ? out[0] : out;
  };
}