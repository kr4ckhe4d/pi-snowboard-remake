// T27: the middle of the jacket's hem in the original, in widths of the head from the
// middle of the head box (+ right, + down). keys.json measures it at 73 key frames; the
// numbers are typed here (the film never loads reference/). Within a shot dx and dy run
// in straight lines between its hem keys and hold before the first and after the last.
const HEM = [
  // S01 (0-31) - T91 (s412): the measured scene-1 hem rows (reference/start.json scene1.hem)
  [0, 0.27, 1.01],
  [9, 0.285, 1.05],
  [21, 0.3, 1.05],
  [31, 0.31, 1.17],
  // S02 (32-49) - T90: the close-up's measured hem row (reference/start.json scene2.hem)
  [39, 0.22, 0.95],
  // S03 (50-77)
  [51, 0.44, 0.95],
  [60, 0.61, 0.85],
  [66, 0.62, 0.9],
  [72, 0.54, 0.91],
  // S04 (78-119)
  [78, 0.27, 0.99],
  [84, 0.21, 1.02],
  [90, 0.3, 1.12],
  [102, -0.28, 0.72],
  [108, -0.61, 0.65],
  [114, -0.79, 0.5],
  [119, -0.5, 1.01],
  // S05 (120-134)
  [126, 0.28, 0.94],
  [134, 0.61, 0.86],
  // S06 (135-169)
  [144, 0.57, 0.95],
  [150, 0.57, 1.02],
  [156, 0.3, 1.11],
  [162, 0.16, 1.12],
  [169, 0.21, 1.05],
  // S07 (170-211)
  [170, 0.41, 1.26],
  [174, 0.45, 0.99],
  [180, 0.39, 0.97],
  [192, 0.5, 0.92],
  [198, -0.44, 0.97],
  [204, -0.39, 0.87],
  [211, -0.15, 0.93],
  // S08 (212-239)
  [222, 0.12, 1.01],
  [231, 0.03, 0.98],
  [239, -0.04, 0.96],
  // S09 (240-272)
  [240, 0.08, 1.05],
  [249, 0.2, 1.17],
  [258, 0.34, 0.88],
  [264, 0.53, 0.76],
  // S10 (273-360)
  [273, 0.93, 0.68],
  [282, 1.21, 0.72],
  [291, 0.55, 0.385],
  [300, 0.24, 1.03],
  [309, 0.26, 1.11],
  [315, 0.31, 1.01],
  [321, 0.38, 1.01],
  [327, 0.12, 1.02],
  [330, -0.11, 1.04],
  [333, -0.34, 0.83],
  [339, -0.25, 0.69],
  [342, 0, 0.77],
  [345, 0.12, 0.88],
  [346, 0.12, 1.14],
  [347, 0.07, 1.09],
  [348, -0.05, 0.95],
  // the big air's lean-away angle a (degrees, T73 PART 10); every other row is 0
  [350, -0.245, 1, 18],
  [351, -0.42, 0.94, 22],
  [352, -0.476, 0.8, 36],
  [353, -0.25, 0.72, 46],
  [354, 0.05, 0.74, 48],
  [356, 0.23, 0.79, 42],
  [357, 0.72, 1.07, 14],
  [358, 0.69, 1.1, 10],
  [360, 0.66, 0.94],
  // S11 (361-392)
  [361, 0.76, 0.9],
  [372, 0.9, 0.84],
  [384, 0.99, 1.01],
  [392, 0.85, 1.02],
  // S12 (393-454) - T95b item 10: the measured hem rows of the big jump's first beats
  [393, 0.47, 0.93],
  [396, 0.42, 0.94],
  [399, 0.36, 0.95],
  [402, 0.29, 0.95],
  [405, 0.24, 0.93],
  [414, 0.22, 0.95],
  [426, 0.31, 0.85],
  [444, 0.33, 0.73],
  [450, 0.16, 0.81],
  [454, 0.19, 0.92],
  // S13 (455-463)
  [459, 0.03, 0.86],
  // S14 (464-487)
  [471, 0.19, 0.91],
  [477, 0.37, 0.89],
  [483, 0.59, 0.81],
  [487, 0.62, 0.9],
  // S15 (488-525)
  [492, 0.33, 1.0],
  [498, 0.4, 1.06],
  [501, 0.47, 0.98],
  [504, 0.15, 1.08],
  [507, 0.16, 1.08],
  [510, 0.14, 1.17],
  [512, 0.11, 1.21],
  [514, 0.106, 1.235],
  [516, 0.1, 1.24],
];
// the shot ranges S01..S15 (the rider's cast; S16/S17 have no rider and no hem keys)
const TO = [31, 49, 77, 119, 134, 169, 211, 239, 272, 360, 392, 454, 463, 487, 525];

// hemAt: the hem offset [dx, dy, a] for a (fractional) frame - a is the big air's lean-away
// angle in degrees (T73 PART 10; 0 where no row gives one), lerped like dx and dy - or null
// before the first shot's keys
export function hemAt(f) {
  let si = 0;
  while (si < TO.length && f > TO[si]) si++;
  if (si >= TO.length) return null;
  const lo = si ? TO[si - 1] + 1 : -1e9;
  let a = null, b = null;
  for (let i = 0; i < HEM.length; i++) {
    const k = HEM[i];
    if (k[0] < lo) continue;
    if (k[0] > TO[si]) break;
    if (k[0] <= f) a = k; else { b = k; break; }
  }
  if (!a && !b) return null;
  if (!a) return [b[1], b[2], b[3] || 0];
  if (!b) return [a[1], a[2], a[3] || 0];
  const t = (f - a[0]) / (b[0] - a[0]);
  return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, (a[3] || 0) + ((b[3] || 0) - (a[3] || 0)) * t];
}
