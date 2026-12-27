// The exact texts and the schedule of the labels that light up (frames, from reference/keys.json).
export const TEXTS = {
  gift: "Qwen3.5",
  snowman: "Qwen3.6",
  bauble: "Qwen3.7",
  stocking: "Qwen3.8-Max",
  bell: "Qwen3.8-27B",
  wreath: "Qwen3.8-Flash",
  beanie: "Qwen4-Max",
  house: "Qwen4-35B-A3B",
  banner2026: "2026",
  banner2027: "2027",
  greeting: "Happy Holidays!",
  subtitle: "New year. New peaks.",
};

// first and last frame in which each label glows
export const LIT = {
  gift: [62, 87],
  snowman: [102, 119],
  bauble: [142, 169],
  stocking: [217, 234],
  bell: [284, 302],
  wreath: [323, 339],
  // T97 s447: the start is 378, not keys.json's 380 - the reference's own frames switch between
  // f376 (dark maroon) and f378 (fully gold), so 380 with the 2-frame ramp left the text dark at
  // the f378 done-when sheet; the end stays 426, until the hat has left the picture
  beanie: [378, 426],
  house: [423, 465],
  banner2027: [508, 525],
  goggles: [450, 463],
};

export const GLOW_NAMES = Object.keys(LIT);

// 0 before the label lights up, 1 while it glows, 0 after; ramps of 2 frames at each edge
// so the switch happens within 2 to 3 frames as the brief asks.
export function glowAt(name, time) {
  const L = LIT[name];
  if (!L) return 0;
  const f = time * 30;
  const ramp = 2;
  let g = 1;
  if (f < L[0]) g = (f - (L[0] - ramp)) / ramp;
  if (f > L[1]) g = ((L[1] + ramp) - f) / ramp;
  return Math.min(1, Math.max(0, g));
}