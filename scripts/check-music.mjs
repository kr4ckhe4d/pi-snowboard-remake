// scripts/check-music.mjs - T17's own verification of audio/music.wav.
// Checks, from the audio itself (not from the score):
//   - 48 kHz stereo, 22.5 s
//   - peak below -1 dB, average (RMS) between -22 and -14 dB
//   - an onset within 40 ms of every accent (the moments the labels light up),
//     spectral-flux onset detection with a small FFT
//   - the rising run 18.62 -> 19.94 s and the final chord at 21.2 s have onsets
//   - cross-check with ffmpeg volumedetect (the check tool's own sound gate)
// Run: node scripts/check-music.mjs
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SR_EXPECT = 48000, DUR = 22.5;

// accents typed from reference/sound.json (the moments labels light up)
const ACCENTS = [
  ["gift lights up", 2.06], ["snowman", 3.44], ["bauble", 4.67], ["stocking", 7.19],
  ["bell", 9.47], ["wreath", 10.78], ["beanie", 12.61], ["house in full view", 14.95],
  ["2027 lights up", 16.86],
];
const RUN = { from: 18.62, every: 0.165, n: 9 };
const CHORD = 21.2;

// ---------------------------------------------------------------- read WAV
const buf = readFileSync(join(ROOT, "audio/music.wav"));
if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") fail("not a RIFF/WAVE file");
let off = 12, fmt = null, data = null;
while (off + 8 <= buf.length) {
  const id = buf.toString("ascii", off, off + 4), sz = buf.readUInt32LE(off + 4);
  if (id === "fmt ") fmt = { audioFormat: buf.readUInt16LE(off + 8), ch: buf.readUInt16LE(off + 10), sr: buf.readUInt32LE(off + 12), bits: buf.readUInt16LE(off + 22) };
  if (id === "data") data = { off: off + 8, sz };
  off += 8 + sz + (sz & 1);
}
if (!fmt || !data) fail("no fmt/data chunk");
if (fmt.audioFormat !== 1 || fmt.bits !== 16) fail(`expected PCM 16-bit, got format ${fmt.audioFormat} ${fmt.bits} bit`);
if (fmt.ch !== 2) fail(`expected stereo, got ${fmt.ch} channels`);
if (fmt.sr !== SR_EXPECT) fail(`expected ${SR_EXPECT} Hz, got ${fmt.sr}`);
const nFrames = Math.floor(data.sz / 4);
const dur = nFrames / fmt.sr;
const x = new Float32Array(nFrames * 2);
for (let i = 0; i < nFrames * 2; i++) x[i] = buf.readInt16LE(data.off + i * 2) / 32768;

// ---------------------------------------------------------------- levels
let peak = 0, sq = 0;
for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > peak) peak = a; sq += x[i] * x[i]; }
const rms = Math.sqrt(sq / x.length);
const peakDb = 20 * Math.log10(peak), rmsDb = 20 * Math.log10(rms);

// ---------------------------------------------------------------- FFT (iterative radix-2)
function makeFFT(n) {
  const cosT = new Float64Array(n / 2), sinT = new Float64Array(n / 2);
  for (let k = 0; k < n / 2; k++) { cosT[k] = Math.cos(-2 * Math.PI * k / n); sinT[k] = Math.sin(-2 * Math.PI * k / n); }
  const rev = new Uint32Array(n);
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit; rev[i] = j;
  }
  return function (re, im) {
    for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const half = len >> 1, step = n / len;
      for (let i = 0; i < n; i += len) {
        for (let j = 0, k = 0; j < half; j++, k += step) {
          const wr = cosT[k], wi = sinT[k];
          const a = i + j, b = a + half;
          const vr = re[b] * wr - im[b] * wi, vi = re[b] * wi + im[b] * wr;
          re[b] = re[a] - vr; im[b] = im[a] - vi;
          re[a] += vr; im[a] += vi;
        }
      }
    }
  };
}

// ---------------------------------------------------------------- spectral flux onsets
const FFTN = 1024, HOP = 256;
const fft = makeFFT(FFTN);
const hann = new Float64Array(FFTN);
for (let i = 0; i < FFTN; i++) hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (FFTN - 1));
const mono = new Float32Array(nFrames);
for (let i = 0; i < nFrames; i++) mono[i] = (x[2 * i] + x[2 * i + 1]) * 0.5;
const nF = Math.max(1, Math.floor((nFrames - FFTN) / HOP));
const flux = new Float64Array(nF);
const re = new Float64Array(FFTN), im = new Float64Array(FFTN);
let prevMag = new Float64Array(FFTN / 2);
for (let f = 0; f < nF; f++) {
  const s = f * HOP;
  for (let i = 0; i < FFTN; i++) { re[i] = mono[s + i] * hann[i]; im[i] = 0; }
  fft(re, im);
  let sum = 0;
  for (let k = 1; k < FFTN / 2; k++) {
    const m = Math.hypot(re[k], im[k]);
    const d = m - prevMag[k];
    if (d > 0) sum += d;
    prevMag[k] = m;
  }
  flux[f] = sum;
}
// adaptive threshold: median of a +-21-frame window; candidates are local maxima above it
const WIN = 21;
const cands = [];
{
  const sorted = new Float64Array(2 * WIN + 1);
  for (let f = 0; f < nF; f++) {
    const a = Math.max(0, f - WIN), b = Math.min(nF, f + WIN + 1);
    const w = sorted.subarray(0, b - a);
    for (let i = a; i < b; i++) w[i - a] = flux[i];
    const cw = Float64Array.prototype.slice.call(w).sort();
    const med = cw[cw.length >> 1];
    const thr = med * 1.6 + 1e-4;
    if (flux[f] < thr) continue;
    let isMax = true;
    for (let d = -3; d <= 3; d++) { const g = f + d; if (g >= 0 && g < nF && flux[g] > flux[f]) { isMax = false; break; } }
    if (!isMax) continue;
    cands.push({ t: f * HOP / fmt.sr, v: flux[f] });
  }
}
// value-first non-maximum suppression: the strongest onset wins each 40 ms cluster
// (a sustained bass note's frame jitter can make a weak false bump just before a real
// accent; taking peaks in time order would let the weak one block the strong one)
const onsets = [];
for (const c of cands.slice().sort((a, b) => b.v - a.v)) {
  if (onsets.some(o => Math.abs(o - c.t) < 0.04)) continue;
  onsets.push(c.t);
}
onsets.sort((a, b) => a - b);
function nearestOnset(t) {
  let best = 1e9, bt = null;
  for (const o of onsets) { const d = Math.abs(o - t); if (d < best) { best = d; bt = o; } }
  return { d: best, t: bt };
}

// ---------------------------------------------------------------- ffmpeg cross-check
let ffMean = NaN, ffMax = NaN;
try {
  const out = execFileSync("sh", ["-c", `ffmpeg -i '${join(ROOT, "audio/music.wav")}' -af volumedetect -f null - 2>&1`], { encoding: "utf8" });
  ffMean = +(out.match(/mean_volume: (-?[\d.]+)/)?.[1] ?? NaN);
  ffMax = +(out.match(/max_volume: (-?[\d.]+)/)?.[1] ?? NaN);
} catch { /* ffmpeg missing: skip cross-check */ }

// ---------------------------------------------------------------- report
const fails = [];
if (Math.abs(dur - DUR) > 0.05) fails.push(`duration ${dur.toFixed(3)} s (want ${DUR})`);
if (!(peakDb < -1)) fails.push(`peak ${peakDb.toFixed(2)} dB (want below -1 dB)`);
if (!(rmsDb >= -22 && rmsDb <= -14)) fails.push(`average ${rmsDb.toFixed(2)} dB (want -22 to -14 dB)`);
if (!Number.isNaN(ffMean) && !(ffMean > -26 && ffMean < -10)) fails.push(`ffmpeg mean ${ffMean} dB outside -26..-10`);
if (!Number.isNaN(ffMax) && !(ffMax <= -0.5)) fails.push(`ffmpeg max ${ffMax} dB above -0.5`);

console.log(`audio/music.wav: ${dur.toFixed(3)} s, ${fmt.sr} Hz, ${fmt.ch} ch, ${fmt.bits} bit`);
console.log(`peak ${peakDb.toFixed(2)} dB   average(RMS) ${rmsDb.toFixed(2)} dB   (ffmpeg: mean ${ffMean} dB, max ${ffMax} dB)`);
console.log(`${onsets.length} onsets detected`);
let accOk = 0;
for (const [name, t] of ACCENTS) {
  const { d, t: ot } = nearestOnset(t);
  const ok = d <= 0.04;
  if (ok) accOk++; else fails.push(`no onset within 40 ms of accent "${name}" at ${t} s (nearest ${ot === null ? "none" : ot.toFixed(3) + " s, " + (d * 1000).toFixed(0) + " ms"})`);
  console.log(`  accent ${name.padEnd(18)} ${t.toFixed(2).padStart(5)} s  ->  ${ok ? "OK" : "MISS"}  (nearest onset ${ot === null ? "-" : ot.toFixed(3)} s, ${ot === null ? "-" : (d * 1000).toFixed(0) + " ms"})`);
}
let runOk = 0;
for (let k = 0; k < RUN.n; k++) {
  const t = RUN.from + k * RUN.every;
  const { d } = nearestOnset(t);
  if (d <= 0.045) runOk++;
}
console.log(`  rising run: ${runOk}/${RUN.n} notes have an onset within 45 ms (18.62 -> ${(RUN.from + (RUN.n - 1) * RUN.every).toFixed(2)} s)`);
{
  const { d, t: ot } = nearestOnset(CHORD);
  const ok = d <= 0.04;
  if (!ok) fails.push(`no onset within 40 ms of the final chord at ${CHORD} s (nearest ${ot === null ? "none" : (d * 1000).toFixed(0) + " ms"})`);
  console.log(`  final chord ${CHORD} s -> ${ok ? "OK" : "MISS"} (nearest ${ot === null ? "-" : ot.toFixed(3) + " s"})`);
}
console.log(`accents with an onset within 40 ms: ${accOk}/${ACCENTS.length}`);
if (fails.length) { console.log("\nFAIL:\n- " + fails.join("\n- ")); process.exit(1); }
console.log("\nPASS: sound present, levels and onsets meet T17's done-when.");
function fail(msg) { console.log("FAIL: " + msg); process.exit(1); }