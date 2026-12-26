// audio/make-music.mjs - the film's music, made entirely in code (T17).
// Writes audio/music.wav: 48 kHz stereo, 16-bit PCM, exactly 22.5 s (1 080 000 frames).
//
// A cheerful tune in D major for a music box, bells, plucked harp, soft bass,
// light shaker/tick and sleigh bells. Notes sit on the pulse grid measured in the
// original's sound (typed below from reference/sound.json - the numbers only, never
// its files); a clear accent (bell + chord strum + sleigh shake) falls on each moment
// a label lights up; a fast rising run climbs 18.62 -> 19.94 s while the trail lights
// up; a ringing final chord at 21.2 s; quiet ride sounds (carving, jumps, landings)
// underneath. Schroeder reverb, tanh soft limiting, peak at -1.3 dB, RMS near -16.5 dB.
// The original's melody is NOT used - this tune is composed here.
//
// Run: node audio/make-music.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const SR = 48000, DUR = 22.5, N = Math.round(SR * DUR); // 1 080 000
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------- timing data
// Typed from reference/sound.json (eighth-note pulse grid, 0.23-0.30 s apart).
const PULSE = [
  0.25, 0.51, 0.77, 1.03, 1.54, 1.8, 2.06, 2.28, 2.51, 2.73, 2.95, 3.29, 3.44, 3.67,
  3.91, 4.16, 4.41, 4.67, 4.92, 5.19, 5.47, 5.74, 6.01, 6.31, 6.6, 6.89, 7.19, 7.49,
  7.81, 8.11, 8.42, 8.68, 8.94, 9.21, 9.47, 9.8, 10.12, 10.45, 10.78, 11.03, 11.28,
  11.53, 11.79, 12.07, 12.35, 12.61, 12.91, 13.2, 13.49, 13.78, 14.07, 14.33, 14.62,
  14.95, 15.23, 15.52, 15.8, 16.08, 16.33, 16.86, 17.13, 17.4, 17.64, 17.89, 18.13,
];
// Accents: the moments a label lights up (gift, snowman, bauble, stocking, bell,
// wreath, beanie, house, banner 2027). Each gets bell + chord + sleigh shake.
const ACCENTS = [
  [2.06, 6], [3.44, 12], [4.67, 17], [7.19, 26], [9.47, 34],
  [10.78, 38], [12.61, 45], [14.95, 53], [16.86, 59],
];
const ACCENT_IDX = new Set(ACCENTS.map(a => a[1]));
// The rising run while the trail lights up: 9 notes, 0.165 s apart from 18.62.
const RUN_FROM = 18.62, RUN_EVERY = 0.165, RUN_NOTES = 9;
const RUN_MIDI = [67, 69, 71, 73, 74, 76, 78, 79, 81]; // G4 .. A5, rising
const CHORD_AT = 21.2; // the final chord
// Air moments of the ride (frames / 30): board off the snow 167-184, 346-361, 503-516.
const AIR = [[167 / 30, 184 / 30], [346 / 30, 361 / 30], [503 / 30, 516 / 30]];

// ---------------------------------------------------------------- helpers
let seed = 20261225;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const rr = (a, b) => a + (b - a) * rnd();
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

const L = new Float32Array(N), R = new Float32Array(N); // dry mix
const SEND = new Float32Array(N); // reverb send

function panGains(pan) { // -1 .. 1, equal power
  const a = (pan + 1) * Math.PI / 4;
  return [Math.cos(a), Math.sin(a)];
}
function put(i, l, r, send = 0) {
  if (i < 0 || i >= N) return;
  L[i] += l; R[i] += r;
  if (send) SEND[i] += (l + r) * 0.5 * send;
}

// ---------------------------------------------------------------- voices
// Music box / glockenspiel: bright inharmonic-ish partials, fast attack, long decay.
function musicBox(t0, midi, dur, amp = 0.42, pan = 0) {
  const f = mtof(midi) * (1 + rr(-0.0012, 0.0012));
  const s0 = Math.round(t0 * SR);
  const tau0 = clamp(dur * 0.85, 0.3, 1.5);
  const parts = [[1, 1, 1], [2.0, 0.32, 0.5], [3.01, 0.15, 0.3], [4.21, 0.06, 0.2]];
  const [gl, gr] = panGains(pan);
  for (const [ratio, a, dk] of parts) {
    const w = 2 * Math.PI * f * ratio / SR, ph = rr(0, 6.283), tau = tau0 * dk;
    const len = Math.min(N - s0, Math.round(tau * 6));
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.003) * Math.exp(-t / tau);
      const v = a * env * Math.sin(w * i + ph) * amp;
      put(s0 + i, v * gl, v * gr, 0.35);
    }
  }
}

// Bell strike: inharmonic partials (2.76, 5.4, 8.93), long ring.
function bell(t0, midi, amp = 0.3, pan = 0, tau0 = 1.9) {
  const f = mtof(midi);
  const s0 = Math.round(t0 * SR);
  const parts = [[1, 1, 1], [2.76, 0.42, 0.62], [5.4, 0.2, 0.4], [8.93, 0.09, 0.28]];
  const [gl, gr] = panGains(pan);
  for (const [ratio, a, dk] of parts) {
    const w = 2 * Math.PI * f * ratio / SR, ph = rr(0, 6.283), tau = tau0 * dk;
    const len = Math.min(N - s0, Math.round(tau * 5));
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.004) * Math.exp(-t / tau);
      const v = a * env * Math.sin(w * i + ph) * amp;
      put(s0 + i, v * gl, v * gr, 0.5);
    }
  }
}

// Plucked string (harp): Karplus-Strong.
function pluck(t0, midi, amp = 0.11, pan = 0.2, dur = 1.3) {
  const f = mtof(midi);
  const NP = Math.max(2, Math.round(SR / f));
  const buf = new Float32Array(NP);
  for (let i = 0; i < NP; i++) buf[i] = rr(-1, 1);
  const s0 = Math.round(t0 * SR);
  const len = Math.min(N - s0, Math.round(dur * SR));
  const [gl, gr] = panGains(pan);
  const g = 0.996;
  let p = 0;
  for (let i = 0; i < len; i++) {
    const cur = buf[p], nxt = buf[(p + 1) % NP];
    buf[p] = g * 0.5 * (cur + nxt);
    const env = Math.min(1, i / (0.002 * SR));
    const v = cur * env * amp;
    put(s0 + i, v * gl, v * gr, 0.25);
    p = (p + 1) % NP;
  }
}

// Soft bass: sine with a couple of harmonics, quick attack, gentle release.
function bass(t0, midi, dur, amp = 0.2) {
  const f = mtof(midi);
  const s0 = Math.round(t0 * SR);
  const len = Math.min(N - s0, Math.round((dur + 0.3) * SR));
  const w1 = 2 * Math.PI * f / SR, w2 = 2 * w1, w3 = 3 * w1;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const atk = Math.min(1, t / 0.015);
    const rel = clamp((dur + 0.28 - t) / 0.28, 0, 1);
    const env = atk * (0.55 + 0.45 * Math.exp(-t / (dur * 0.8))) * rel * rel;
    const v = (Math.sin(w1 * i) + 0.25 * Math.sin(w2 * i) + 0.08 * Math.sin(w3 * i)) * env * amp;
    put(s0 + i, v, v, 0.05);
  }
}

// Filtered noise helper: one-pole LP then HP, arbitrary envelope fn(t, T) -> 0..1.
function noise(t0, dur, amp, pan, { hp = 0, lp = 20000, env = (t, T) => Math.exp(-t / (T * 0.3)), send = 0.2, sweep = 0 } = {}) {
  const s0 = Math.round(t0 * SR);
  const len = Math.min(N - s0, Math.round(dur * SR));
  const [gl, gr] = panGains(pan);
  let y1 = 0, y2 = 0, px = 0;
  const aLP = fc => 1 - Math.exp(-2 * Math.PI * fc / SR);
  const aHP = fc => Math.exp(-2 * Math.PI * fc / SR);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const x = rr(-1, 1);
    const fc = sweep ? lp * Math.pow(sweep, t / dur) : lp; // sweep: ratio end/start
    y1 += aLP(fc) * (x - y1);
    const h = hp ? aHP(hp) : 0;
    y2 = hp ? h * (y2 + y1 - px) : y1;
    px = y1;
    const v = y2 * env(t, dur) * amp;
    put(s0 + i, v * gl, v * gr, send);
  }
}

const shaker = (t0, amp = 0.04) => noise(t0, 0.05, amp, rr(-0.3, 0.3), { hp: 5500, lp: 14000, env: (t, T) => Math.exp(-t / (T * 0.25)), send: 0.1 });
const tick = (t0, amp = 0.05) => noise(t0, 0.03, amp, rr(-0.2, 0.2), { hp: 1200, lp: 3200, env: (t, T) => Math.exp(-t / (T * 0.2)), send: 0.15 });

// Sleigh bells: a shake of bright noise bursts + a metallic ring.
function sleigh(t0, big = false, amp = 0.03) {
  const n = big ? 5 : 1;
  for (let k = 0; k < n; k++) {
    const t = t0 + k * (big ? rr(0.05, 0.09) : 0) + rr(0, 0.012);
    noise(t, big ? 0.09 : 0.045, amp * rr(0.8, 1.2), rr(-0.6, 0.6),
      { hp: 3800, lp: 11000, env: (tt, T) => Math.exp(-tt / (T * 0.3)), send: 0.3 });
    const f = rr(4800, 6200);
    const s0 = Math.round(t * SR), len = Math.min(N - s0, Math.round(0.08 * SR));
    const w = 2 * Math.PI * f / SR;
    for (let i = 0; i < len; i++) {
      const v = Math.exp(-i / SR / 0.02) * Math.sin(w * i) * amp * 0.5;
      put(s0 + i, v, v, 0.3);
    }
  }
}

// Ride sounds, quietly under the music.
const carve = (t0, dur, pan = 0) => noise(t0, dur, 0.04, pan,
  { hp: 500, lp: 2300, env: (t, T) => Math.pow(Math.sin(Math.PI * t / T), 2), send: 0.25 });
function whoosh(t0, amp = 0.055) {
  const s0 = Math.round(t0 * SR), dur = 0.4;
  const len = Math.min(N - s0, Math.round(dur * SR));
  let y1 = 0, y2 = 0, px = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR, x = rr(-1, 1);
    const fc = 380 * Math.pow(2600 / 380, t / dur);
    y1 += (1 - Math.exp(-2 * Math.PI * fc / SR)) * (x - y1);
    const h = Math.exp(-2 * Math.PI * 300 / SR);
    y2 = h * (y2 + y1 - px); px = y1;
    const env = Math.pow(Math.sin(Math.PI * clamp(t / dur, 0, 1)), 1.5);
    const v = y2 * env * amp;
    put(s0 + i, v * 0.9, v * 1.1, 0.3);
  }
}
function thud(t0, amp = 0.11) {
  const s0 = Math.round(t0 * SR), len = Math.min(N - s0, Math.round(0.2 * SR));
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const f = 80 - 30 * clamp(t / 0.12, 0, 1);
    const v = Math.sin(2 * Math.PI * f * t) * Math.exp(-t / 0.05) * amp;
    put(s0 + i, v, v, 0.1);
  }
  noise(t0, 0.015, amp * 0.5, 0, { hp: 0, lp: 900, env: (t, T) => Math.exp(-t / (T * 0.3)), send: 0.1 });
}

// Sustained pad voice (final chord, bridge).
function pad(t0, midis, dur, amp = 0.14, attack = 0.02) {
  for (const m of midis) {
    const f = mtof(m) * (1 + rr(-0.001, 0.001));
    const s0 = Math.round(t0 * SR);
    const len = Math.min(N - s0, Math.round((dur + 0.5) * SR));
    const w1 = 2 * Math.PI * f / SR;
    const [gl, gr] = panGains(rr(-0.25, 0.25));
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const atk = Math.min(1, t / attack);
      const rel = clamp((dur + 0.48 - t) / 0.48, 0, 1);
      const v = (Math.sin(w1 * i) + 0.3 * Math.sin(2 * w1 * i) + 0.1 * Math.sin(3 * w1 * i))
        * atk * rel * rel * amp / midis.length * 2.2;
      put(s0 + i, v * gl, v * gr, 0.45);
    }
  }
}

// ---------------------------------------------------------------- arrangement
const CH = { // chord tones per bar, MIDI
  D: [62, 66, 69, 74],
  G: [55, 59, 62, 67],
  A: [57, 61, 64, 69],
};
const BARS = ["D", "D", "G", "G", "G", "A", "D", "A", "G", "A", "D", "A", "G", "D", "A", "D"];
const BASS_ROOT = { D: 50, G: 43, A: 45 };

// Melody: one note per pulse (index into PULSE), D major, composed here.
const MELODY = [
  78, 76, 74, 71, 69, 71, 74, 78, 76, 74, 71, 69, 71, 74, 76, 78,
  76, 74, 71, 69, 66, 69, 71, 74, 76, 74, 78, 76, 74, 71, 69, 71,
  74, 76, 79, 81, 79, 76, 74, 71, 69, 71, 74, 76, 78, 81, 78, 76,
  74, 71, 69, 71, 74, 76, 78, 76, 76, 74, 71, 81, 74, 76, 78, 79, 81,
];

// Melody + held notes (idx 3 and 58 are held longer).
for (let i = 0; i < PULSE.length; i++) {
  const held = i === 3 || i === 57;
  const nextT = i + 1 < PULSE.length ? PULSE[i + 1] : RUN_FROM;
  const dur = held ? nextT - PULSE[i] + 0.2 : (nextT - PULSE[i]) * 0.9;
  const acc = ACCENT_IDX.has(i);
  musicBox(PULSE[i], MELODY[i], dur, acc ? 0.55 : 0.42, (i % 2 ? 0.14 : -0.14));
}

// Bass + harp + percussion per bar.
for (let b = 0; b < BARS.length; b++) {
  const i0 = b * 4;
  if (i0 >= PULSE.length) break;
  const t0 = PULSE[i0];
  const tEnd = i0 + 4 < PULSE.length ? PULSE[i0 + 4] : RUN_FROM;
  bass(t0, BASS_ROOT[BARS[b]], tEnd - t0, 0.2);
  // harp arpeggio on the off-beat
  const tones = CH[BARS[b]];
  pluck(t0 + (tEnd - t0) * 0.5, tones[(b + 1) % 4] + 12, 0.1, b % 2 ? 0.25 : -0.25, 1.1);
  if (b % 4 === 2) pluck(t0 + (tEnd - t0) * 0.75, tones[(b + 2) % 4] + 12, 0.07, b % 2 ? -0.2 : 0.2, 0.9);
  // wood tick at bar starts (not the very first)
  if (b > 0) tick(t0, 0.045);
}
// shaker on the off pulses, small sleigh tick every other bar beat
for (let i = 1; i < PULSE.length; i += 2) shaker(PULSE[i], 0.035);
for (let i = 2; i < PULSE.length; i += 4) sleigh(PULSE[i], false, 0.028);

// Accents: bell on the chord root + strummed chord + big sleigh shake.
for (const [t, i] of ACCENTS) {
  const bar = Math.floor(i / 4);
  const tones = CH[BARS[Math.min(bar, BARS.length - 1)]];
  bell(t, tones[0] + 12, 0.3, rr(-0.15, 0.15), 2.0);
  pluck(t, tones[0] + 12, 0.09, -0.2, 1.2);
  pluck(t + 0.014, tones[1] + 12, 0.08, 0.0, 1.2);
  pluck(t + 0.028, tones[2] + 12, 0.08, 0.2, 1.2);
  sleigh(t, true, 0.1);
}

// The rising run while the trail lights up.
for (let k = 0; k < RUN_NOTES; k++) {
  const t = RUN_FROM + k * RUN_EVERY;
  musicBox(t, RUN_MIDI[k], RUN_EVERY * 0.8, 0.4 + k * 0.02, -0.2 + k * 0.05);
  if (k % 2 === 0) sleigh(t, false, 0.03);
}

// Bridge 20.0 -> 21.2: soft pad, harp notes, a rising swell into the chord.
pad(20.05, CH.D, 1.1, 0.1, 0.25);
pluck(20.15, 74, 0.09, -0.2, 1.2);
pluck(20.45, 78, 0.08, 0.2, 1.2);
pluck(20.75, 81, 0.09, -0.15, 1.2);
noise(20.55, 0.62, 0.045, 0, { hp: 2500, lp: 9000, env: (t, T) => Math.pow(t / T, 2), send: 0.35 }); // swell
sleigh(20.95, false, 0.04);

// The final chord at 21.2: bell, pad, high box notes, big sleigh, shimmer.
bell(CHORD_AT, 50, 0.34, 0, 3.0);          // D3 bell, long ring
bell(CHORD_AT, 74, 0.22, 0.1, 2.4);        // D5
pad(CHORD_AT, [62, 66, 69, 74], 1.15, 0.17, 0.018);
musicBox(CHORD_AT, 86, 1.0, 0.3, -0.15);   // D6
musicBox(CHORD_AT + 0.02, 81, 1.0, 0.26, 0.15); // A5
musicBox(CHORD_AT + 0.04, 78, 1.0, 0.24, 0);    // F#5
bass(CHORD_AT, 38, 1.2, 0.2);              // D2 under it all
sleigh(CHORD_AT, true, 0.12);
noise(CHORD_AT, 0.9, 0.05, 0, { hp: 5000, lp: 13000, env: (t, T) => Math.exp(-t / (T * 0.35)), send: 0.45 }); // shimmer

// Ride sounds, quietly under everything.
carve(3.45, 0.35, -0.3);  // S04 carve
carve(4.95, 0.7, 0.25);   // S06 carve
carve(14.25, 0.85, -0.2); // S12 dive
for (const [a, b] of AIR) { whoosh(a - 0.03); thud(b); }

// Intro: a soft D swell gluing the first bars together.
pad(0.02, [50, 62], 0.7, 0.05, 0.3);

// ---------------------------------------------------------------- reverb (Schroeder)
function reverb(x) {
  const out = new Float32Array(N);
  const PRE = Math.round(0.012 * SR);
  const combs = [[1694, 0.84], [1760, 0.83], [1623, 0.82], [1547, 0.81]];
  const acc = new Float32Array(N);
  for (const [D, g] of combs) {
    const buf = new Float32Array(D);
    let idx = 0, lp = 0;
    for (let i = 0; i < N; i++) {
      const xi = i >= PRE ? x[i - PRE] : 0;
      const y = buf[idx];
      lp += 0.35 * (y - lp); // gentle damping in the feedback
      buf[idx] = xi + g * lp;
      idx = (idx + 1) % D;
      acc[i] += y;
    }
  }
  // two all-passers in series: y[n] = -g*x[n] + x[n-D] + g*y[n-1]
  for (const [D, g] of [[245, 0.7], [371, 0.7]]) {
    const xbuf = new Float32Array(D);
    let idx = 0, yprev = 0;
    for (let i = 0; i < N; i++) {
      const xn = acc[i];
      const xd = xbuf[idx]; // x[n-D]
      const yn = -g * xn + xd + g * yprev;
      xbuf[idx] = xn;
      idx = (idx + 1) % D;
      yprev = yn;
      acc[i] = yn;
    }
  }
  return acc;
}
const wet = reverb(SEND);
const WETG = 0.32;
for (let i = 0; i < N; i++) { L[i] += wet[i] * WETG; R[i] += wet[i] * WETG; }

// ---------------------------------------------------------------- soft limit + level
// Find the smallest tanh drive whose crest factor is <= 14 dB.
function crestOf(d) {
  let pk = 0, sq = 0;
  const step = 7;
  for (let i = 0; i < N; i += step) {
    const v = Math.tanh(d * L[i]) / Math.tanh(d);
    const w = Math.tanh(d * R[i]) / Math.tanh(d);
    if (Math.abs(v) > pk) pk = Math.abs(v);
    if (Math.abs(w) > pk) pk = Math.abs(w);
    sq += v * v + w * w;
  }
  const n2 = (N / step) * 2;
  return { crest: 20 * Math.log10(pk / Math.sqrt(sq / n2)), pk };
}
let drive = 0.8;
for (const d of [0.8, 1.4, 2.2, 3.2, 4.5, 6]) {
  drive = d;
  if (crestOf(d).crest <= 14) break;
}
const dnorm = Math.tanh(drive);
for (let i = 0; i < N; i++) {
  L[i] = Math.tanh(drive * L[i]) / dnorm;
  R[i] = Math.tanh(drive * R[i]) / dnorm;
}
let pk = 0, sq = 0;
for (let i = 0; i < N; i++) {
  const a = Math.abs(L[i]), b = Math.abs(R[i]);
  if (a > pk) pk = a; if (b > pk) pk = b;
  sq += L[i] * L[i] + R[i] * R[i];
}
const rms = Math.sqrt(sq / (2 * N)); // per-channel RMS (sq holds both channels)
let gain = Math.pow(10, -16.5 / 20) / rms;          // target RMS -16.5 dB
const peakLim = Math.pow(10, -1.3 / 20);            // peak at -1.3 dB
if (pk * gain > peakLim) gain = peakLim / pk;
// fades: 25 ms in, last 0.45 s out (the player loops it)
const fi = Math.round(0.025 * SR), fo = Math.round(0.45 * SR);
for (let i = 0; i < N; i++) {
  let g = gain;
  if (i < fi) g *= i / fi;
  if (i > N - fo) g *= 0.5 * (1 + Math.cos(Math.PI * (i - (N - fo)) / fo));
  L[i] *= g; R[i] *= g;
}

// ---------------------------------------------------------------- write WAV
function writeWav(path, l, r) {
  const buf = Buffer.alloc(44 + N * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
  let o = 44;
  for (let i = 0; i < N; i++) {
    buf.writeInt16LE(clamp(Math.round(l[i] * 32767), -32768, 32767), o); o += 2;
    buf.writeInt16LE(clamp(Math.round(r[i] * 32767), -32768, 32767), o); o += 2;
  }
  writeFileSync(path, buf);
}
const outPath = join(ROOT, "audio/music.wav");
writeWav(outPath, L, R);
let fp = 0, fsq = 0;
for (let i = 0; i < N; i++) {
  const a = Math.abs(L[i]), b = Math.abs(R[i]);
  if (a > fp) fp = a; if (b > fp) fp = b;
  fsq += L[i] * L[i] + R[i] * R[i];
}
console.log(`audio/music.wav: ${DUR} s, ${SR} Hz stereo, drive ${drive}, ` +
  `peak ${(20 * Math.log10(fp)).toFixed(1)} dB, rms ${(20 * Math.log10(Math.sqrt(fsq / (2 * N)))).toFixed(1)} dB`);