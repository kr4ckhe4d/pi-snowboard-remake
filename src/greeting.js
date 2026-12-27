// T55: the greeting over the blurred map, as the original writes it: "Happy Holidays!" is a
// satin ribbon in one flowing hand - 29 pen strokes measured in the original picture
// (reference/greeting-strokes.txt, copied here; reference/ is never committed), smoothed
// through Catmull-Rom, drawn on a canvas four times the picture in the box x 30-690,
// y 540-680, a round pen of the given width with neighbours joined, flat cut ends on p1 and
// q1 (both ends) and e1 (start), two gradient dots, and below it "New year. New peaks." in
// Roboto 700 green. Satin: the base colour goes slowly to and fro between (107,0,26) and
// (126,0,34) along each stroke (a wave every 57 steps, another phase per stroke); where the
// stroke runs up to the right at 40 degrees (bell over 25 degrees) it goes .45-.85 of the way
// with the same wave to (196,0,78). Every stroke is painted three times - full width x .72,
// .82 of the width x .90, .62 of the width x 1 - so its edges are darker, and before each one
// its own shape in (52,0,10), blurred 7 px and moved 2,5 px, falls at .55 on what is already
// there and only there: a soft shadow at every crossing. A white glow (241,236,237) sits
// behind both. None of the three is blurred, bloomed or graded: the planes are drawn after
// film.compose() in an orthographic pixel camera, like T16 had them.
import * as THREE from "three";

// the 29 pen strokes in the order of the file: name, then x,y,width in picture pixels
const STROKES = [
  ["H1", [[77.7, 594.6, 2.8], [72.8, 592.7, 4.0], [70.0, 586.0, 7.4], [72.2, 578.8, 11.2], [78.1, 571.2, 11.7], [87.0, 566.4, 13.5], [96.3, 561.9, 12.5], [107.0, 560.0, 10.5], [116.0, 562.0, 8.4], [121.9, 568.3, 8.8], [121.4, 576.9, 13.0], [117.1, 586.7, 13.6], [112.3, 596.5, 13.9], [107.5, 606.4, 14.2], [103.0, 616.4, 13.9], [97.6, 627.3, 13.6], [90.9, 637.9, 12.9], [83.6, 646.5, 11.0], [75.0, 652.0, 6.6], [65.7, 650.0, 4.3], [60.6, 641.2, 8.2], [62.3, 629.6, 10.2]]],
  ["Hb", [[45.1, 644.4, 3.0], [51.0, 636.0, 9.0], [57.8, 627.6, 11.7], [66.0, 620.2, 12.0], [75.8, 614.4, 10.0], [86.6, 610.0, 8.4], [97.4, 607.1, 6.9], [110.2, 604.5, 6.8], [122.1, 603.5, 7.0], [134.0, 601.0, 7.0]]],
  ["H2", [[139.7, 601.0, 8.0], [150.0, 594.5, 8.9], [160.5, 587.5, 7.0], [169.3, 578.4, 5.4], [174.6, 567.2, 5.8], [173.6, 560.5, 5.0], [169.1, 558.5, 6.5], [161.9, 563.0, 10.9], [153.5, 573.4, 12.4], [146.0, 586.0, 12.6], [139.6, 600.2, 13.6], [135.2, 613.2, 13.0], [133.0, 625.0, 12.7], [134.6, 635.5, 11.6], [141.5, 640.0, 6.5], [148.1, 636.0, 4.3], [153.2, 629.2, 2.6]]],
  ["a1", [[184.5, 596.1, 4.4], [177.0, 594.5, 7.0], [168.9, 599.0, 10.1], [161.3, 607.2, 11.0], [157.3, 617.1, 11.2], [158.0, 625.5, 11.0], [163.5, 628.0, 6.1], [170.0, 623.0, 4.8], [177.0, 614.0, 4.0], [183.5, 604.3, 5.6]]],
  ["a2", [[187.7, 599.4, 9.1], [184.5, 606.0, 10.3], [181.0, 615.5, 10.6], [180.0, 623.0, 10.3], [183.9, 628.5, 6.2], [190.7, 624.7, 5.0], [196.8, 617.0, 4.8], [201.7, 608.9, 3.4]]],
  ["p1", [[210.9, 588.0, 10.1], [207.3, 602.4, 11.9], [202.4, 617.3, 10.3], [196.5, 633.0, 12.1], [191.0, 648.0, 12.2], [185.9, 662.7, 10.5]], true, true],
  ["p2", [[212.8, 601.2, 5.5], [220.7, 594.9, 4.5], [226.5, 593.5, 8.0], [230.6, 600.9, 10.2], [229.0, 610.0, 11.5], [224.3, 619.3, 11.3], [217.3, 625.7, 7.8], [210.0, 626.5, 4.2], [207.6, 622.4, 4.6], [213.5, 618.4, 3.0], [222.9, 616.5, 4.0]]],
  ["pc", [[231.2, 616.3, 6.2], [238.5, 610.1, 3.0]]],
  ["q1", [[249.0, 588.3, 10.1], [245.5, 602.5, 11.9], [239.5, 617.0, 11.8], [234.1, 632.9, 12.3], [228.4, 647.8, 12.2], [224.1, 661.8, 10.2]], true, true],
  ["q2", [[250.8, 601.2, 6.1], [258.7, 594.9, 3.9], [264.2, 594.0, 8.3], [268.3, 601.0, 10.5], [266.6, 609.9, 11.1], [262.3, 619.2, 10.6], [255.3, 625.5, 8.2], [247.9, 626.8, 3.6], [245.5, 622.5, 4.4], [251.4, 618.4, 3.6], [259.1, 615.8, 2.4]]],
  ["qc", [[267.5, 616.3, 3.8], [279.2, 610.5, 5.0]]],
  ["y1", [[282.5, 590.5, 3.0], [286.5, 592.3, 7.9], [287.1, 598.0, 10.4], [283.1, 606.6, 10.5], [278.5, 615.8, 11.0], [278.1, 623.5, 8.0], [283.7, 624.0, 7.5], [291.0, 620.0, 5.0], [297.8, 612.6, 5.1], [305.0, 601.6, 5.0]]],
  ["y2", [[310.1, 594.4, 8.5], [307.1, 602.2, 11.6], [303.4, 614.4, 10.6], [298.3, 626.1, 10.9], [293.0, 638.0, 10.6], [286.9, 648.7, 11.0], [279.5, 658.1, 10.5], [271.5, 665.0, 7.3], [262.1, 665.4, 5.3], [256.2, 658.1, 5.5], [259.3, 650.4, 6.9], [266.8, 643.6, 6.3], [277.1, 638.3, 5.3], [290.0, 633.5, 4.8]]],
  ["I1", [[338.4, 593.7, 2.5], [333.6, 592.4, 3.1], [330.0, 586.0, 7.1], [331.4, 578.4, 10.8], [336.8, 570.6, 12.1], [344.6, 564.5, 12.5], [354.1, 560.3, 10.4], [364.0, 559.7, 8.5], [371.2, 563.9, 7.5], [375.4, 571.1, 11.1], [374.2, 580.9, 12.5], [370.1, 591.8, 12.5], [366.6, 603.7, 12.5], [363.4, 613.4, 12.5], [358.0, 625.0, 12.5], [351.7, 636.8, 12.2], [344.1, 645.5, 9.8], [335.5, 650.0, 5.8], [326.6, 646.9, 4.4], [323.1, 637.4, 8.1], [325.5, 627.5, 10.6], [331.5, 618.8, 9.9], [340.0, 612.7, 9.5], [351.3, 607.4, 7.6], [363.3, 604.8, 7.0], [376.2, 602.5, 7.0], [388.6, 599.7, 6.6]]],
  ["I2", [[394.7, 599.0, 7.1], [403.8, 592.7, 8.1], [413.2, 585.8, 6.7], [421.0, 576.4, 5.3], [426.0, 566.0, 5.5], [424.7, 559.9, 5.5], [420.1, 557.5, 6.6], [414.1, 561.7, 10.6], [406.8, 570.9, 11.7], [400.4, 583.7, 12.6], [395.0, 597.5, 12.9], [391.1, 611.4, 13.2], [389.0, 623.0, 12.3], [390.1, 634.2, 11.5], [395.9, 640.9, 7.4], [403.1, 638.8, 4.5], [409.2, 631.1, 3.4]]],
  ["o1", [[427.3, 604.9, 5.5], [426.5, 607.6, 5.4], [431.5, 611.0, 4.0], [438.2, 611.0, 4.5], [444.4, 609.4, 4.5]]],
  ["o2", [[426.3, 599.3, 8.0], [420.4, 601.3, 9.1], [414.9, 608.3, 11.6], [410.6, 617.6, 11.1], [410.6, 628.0, 10.2], [418.0, 632.5, 6.5], [426.2, 628.7, 5.5], [432.9, 618.4, 5.0], [434.8, 607.5, 6.2], [432.2, 601.1, 6.2], [427.5, 598.8, 7.0]]],
  ["l1", [[452.6, 602.1, 8.6], [460.3, 596.3, 6.2], [468.5, 587.4, 6.0], [475.3, 576.9, 7.0], [479.0, 567.2, 6.5], [478.4, 563.6, 2.8], [474.6, 563.5, 6.9], [467.2, 569.1, 10.1], [460.1, 579.6, 11.5], [453.0, 592.0, 10.8], [448.0, 606.0, 11.0], [445.0, 619.0, 10.4], [445.1, 629.4, 9.6], [451.0, 632.5, 5.9], [457.0, 628.5, 4.6], [462.8, 621.5, 5.5], [467.0, 614.2, 4.6]]],
  ["i1", [[473.5, 602.0, 7.3], [473.2, 607.3, 11.1], [469.3, 615.1, 10.0], [467.0, 623.0, 9.5], [468.3, 631.3, 7.8], [475.0, 630.3, 5.0], [480.8, 624.6, 3.9], [485.8, 616.8, 4.0]]],
  ["d1", [[507.7, 597.7, 6.0], [500.1, 597.8, 7.9], [493.7, 603.6, 10.7], [488.8, 611.7, 10.9], [487.0, 620.4, 11.2], [489.8, 628.3, 7.5], [496.0, 626.5, 4.9], [502.5, 620.0, 4.5], [508.1, 611.8, 5.0]]],
  ["d2", [[514.5, 602.9, 7.0], [522.0, 594.5, 5.7], [529.0, 585.0, 5.2], [534.4, 574.2, 6.7], [538.0, 564.5, 6.0], [535.1, 560.9, 6.0], [530.9, 562.3, 9.1], [524.8, 569.1, 10.5], [518.9, 580.9, 10.9], [514.1, 593.2, 11.1], [510.5, 606.2, 10.9], [509.1, 619.0, 10.3], [510.2, 628.7, 9.6], [515.0, 631.5, 6.7], [521.4, 627.9, 4.4], [525.8, 621.0, 3.5]]],
  ["b1", [[554.1, 594.7, 4.8], [548.5, 594.0, 6.4], [540.7, 598.3, 9.8], [534.0, 606.3, 11.4], [529.8, 616.1, 11.3], [530.8, 624.8, 9.5], [535.3, 626.0, 7.5], [541.5, 623.0, 4.4], [548.0, 614.5, 4.5], [554.9, 605.7, 3.9]]],
  ["b2", [[558.8, 599.1, 9.3], [555.7, 605.9, 10.0], [552.5, 615.5, 10.7], [552.0, 623.0, 9.3], [555.5, 626.2, 6.6], [561.7, 623.7, 5.0], [567.3, 616.5, 3.9], [571.9, 609.4, 4.7]]],
  ["z1", [[574.0, 591.5, 2.4], [577.7, 592.6, 7.0], [579.5, 598.0, 10.0], [576.5, 606.0, 10.6], [572.7, 614.9, 10.3], [572.1, 621.9, 8.5], [576.9, 623.0, 6.7], [582.6, 620.0, 4.7], [589.0, 613.0, 4.9], [595.6, 603.4, 5.1]]],
  ["z2", [[602.2, 593.2, 8.9], [600.0, 600.0, 11.3], [596.5, 612.0, 11.0], [591.6, 623.9, 11.0], [587.1, 634.6, 10.8], [580.6, 644.9, 11.6], [573.6, 655.2, 10.0], [565.0, 661.0, 9.0], [556.5, 663.7, 6.8], [548.3, 660.6, 4.1], [547.6, 652.6, 6.6], [552.5, 645.9, 7.5], [560.8, 639.9, 6.7], [571.4, 635.8, 5.2], [584.2, 631.4, 4.2]]],
  ["s1", [[594.0, 628.6, 5.0], [599.6, 625.8, 3.4], [607.5, 620.3, 3.9], [617.0, 613.6, 2.9]]],
  ["s2", [[628.8, 597.5, 2.5], [632.1, 592.4, 4.4], [627.5, 587.5, 5.0], [621.1, 589.6, 7.0], [617.6, 594.8, 10.3], [617.0, 603.0, 11.7], [621.9, 610.6, 12.5], [626.4, 618.4, 12.4], [624.1, 626.8, 11.4], [617.8, 633.7, 7.0], [609.5, 636.0, 5.0], [602.1, 632.0, 5.8], [603.5, 625.0, 5.5], [609.0, 619.5, 4.0], [617.2, 615.5, 2.5]]],
  ["s3", [[620.6, 610.4, 3.0], [629.1, 610.1, 4.1], [638.0, 609.5, 3.0]]],
  ["e1", [[664.4, 565.9, 13.2], [659.0, 579.7, 13.0], [654.3, 593.7, 11.5], [650.9, 606.8, 9.2], [648.0, 617.0, 4.2]], false, true],
];
// the two dots: x,y,radius in picture pixels; the gradient runs from the upper left out
const DOTS = [[480, 591, 6.3], [645.5, 630.5, 7.3]];
// "New year. New peaks." - Roboto 700, ink from x 174 to 543, capitals from y 680 to 706
// s306: measured at 660 the green ink runs x 173-543, y 679-714 (capitals 680-706, the
// descenders of y and p reach 714); the plane carries the whole ink, not the capitals alone
const SUB = { text: "New year. New peaks.", box: [173, 679, 543, 714], color: "#1f6848" };
// the white glow behind both: strength .96 x exp(-((x-352)/318)^4) x exp(-((y-640)/72)^2)
const GLOW = { box: [10, 500, 700, 764], color: [241, 236, 237], cx: 352, cy: 640, sx: 318, sy: 72 };
// opacity by frame, linear between the keys (T94: the letters come in pinker and a little
// later - 0 until f635.2)
const RAMP_GREET = [[635.2, 0], [636, 0.11], [637, 0.36], [638, 0.57], [639, 0.62], [640, 0.64],
  [641, 0.81], [642, 0.955], [643, 1]];
const RAMP_SUB = [[635.5, 0], [637, 0.2], [638, 0.35], [639, 0.35], [641, 0.5], [643, 0.8], [645, 1]];
const RAMP_GLOW = [[636, 0], [638, 0.4], [639, 0.47], [641, 0.8], [643, 1]];

const SATIN_A = [107, 0, 26], SATIN_B = [126, 0, 34], SATIN_HI = [196, 0, 78];
const X0 = 30, Y0 = 540, S = 4; // the canvas box x 30-690, y 540-680 at four times

function ramp(T, tf) {
  if (tf <= T[0][0]) return T[0][1];
  for (let i = 1; i < T.length; i++) {
    if (tf <= T[i][0]) {
      const [f0, v0] = T[i - 1], [f1, v1] = T[i];
      return v0 + ((tf - f0) / (f1 - f0)) * (v1 - v0);
    }
  }
  return T[T.length - 1][1];
}

// Catmull-Rom through the points, 14 steps a segment; width interpolated with the position
function samples(pts) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    for (let k = 0; k < 14; k++) {
      const t = k / 14, t2 = t * t, t3 = t2 * t;
      const c = (a, b, cc, d) => 0.5 * (2 * b + (cc - a) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (3 * b - a - 3 * cc + d) * t3);
      out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1]), p1[2] + (p2[2] - p1[2]) * t]);
    }
  }
  out.push([pts[n - 1][0], pts[n - 1][1], pts[n - 1][2]]);
  return out;
}

function greetCanvas() {
  const cv = document.createElement("canvas");
  cv.width = (690 - 30) * S; cv.height = (680 - 540) * S;
  const g = cv.getContext("2d");
  const shadow = document.createElement("canvas");
  shadow.width = cv.width; shadow.height = cv.height;
  const sg = shadow.getContext("2d");

  STROKES.forEach((st, si) => {
    const [, pts, flatStart, flatEnd] = st;
    const sm = samples(pts).map(p => [(p[0] - X0) * S, (p[1] - Y0) * S, p[2]]);
    const n = sm.length;
    // the tangent per sample, in picture coordinates (y down)
    const tan = sm.map((p, i) => {
      const a = sm[Math.max(0, i - 1)], b = sm[Math.min(n - 1, i + 1)];
      const tx = (b[0] - a[0]) / S, ty = (b[1] - a[1]) / S;
      const tl = Math.hypot(tx, ty) || 1e-6;
      return [tx / tl, ty / tl];
    });
    // the satin colour per sample: the wave along the stroke and the up-right highlight
    const phase = si * 2.39996;
    const col = sm.map((p, i) => {
      const wv = 0.5 + 0.5 * Math.sin((2 * Math.PI * i) / 57 + phase);
      const base = [0, 1, 2].map(k => SATIN_A[k] + (SATIN_B[k] - SATIN_A[k]) * wv);
      const [tx, ty] = tan[i];
      const ang = (Math.atan2(-ty, tx) * 180) / Math.PI;
      const dirW = Math.exp(-(((ang - 40) / 25) ** 2));
      const hb = dirW * (0.45 + 0.4 * wv);
      return [0, 1, 2].map(k => base[k] + (SATIN_HI[k] - base[k]) * hb);
    });
    const rgb = (c, m) => `rgb(${Math.round(c[0] * m)},${Math.round(c[1] * m)},${Math.round(c[2] * m)})`;
    // the shape of the stroke at width scale m (for the shadow and the three passes)
    const shape = (m, paint) => {
      const nn = sm.length;
      const perps = sm.map((p, i) => {
        const a = sm[Math.max(0, i - 1)], b = sm[Math.min(nn - 1, i + 1)];
        let tx = b[0] - a[0], ty = b[1] - a[1];
        const tl = Math.hypot(tx, ty) || 1e-6;
        return [-ty / tl, tx / tl];
      });
      for (let i = 0; i < nn - 1; i++) {
        const [x0, y0, w0] = sm[i], [x1, y1, w1] = sm[i + 1];
        const h0 = w0 * S * m * 0.5, h1 = w1 * S * m * 0.5;
        paint(i, x0, y0, perps[i], h0, x1, y1, perps[i + 1], h1);
      }
      for (const [i, flat] of [[0, flatStart], [nn - 1, flatEnd]]) {
        if (flat) continue;
        const [x, y, w] = sm[i];
        paint(i, x, y, null, w * S * m * 0.5, x, y, null, w * S * m * 0.5);
      }
    };
    // the soft shadow of this stroke on what is already there, and only there
    sg.clearRect(0, 0, shadow.width, shadow.height);
    sg.fillStyle = "rgb(52,0,10)";
    shape(1.0, (i, x0, y0, p0, h0, x1, y1, p1, h1) => {
      sg.beginPath();
      if (p0 && p1) {
        sg.moveTo(x0 + p0[0] * h0, y0 + p0[1] * h0);
        sg.lineTo(x1 + p1[0] * h1, y1 + p1[1] * h1);
        sg.lineTo(x1 - p1[0] * h1, y1 - p1[1] * h1);
        sg.lineTo(x0 - p0[0] * h0, y0 - p0[1] * h0);
      } else {
        sg.arc(x0, y0, h0, 0, Math.PI * 2);
      }
      sg.closePath();
      sg.fill();
    });
    g.save();
    g.filter = "blur(7px)";
    g.globalAlpha = 0.55;
    g.globalCompositeOperation = "source-atop";
    g.drawImage(shadow, 2, 5);
    g.restore();
    // three passes: full width x .72, .82 of the width x .90, .62 of the width x 1
    for (const [m, mul] of [[1.0, 0.72], [0.82, 0.9], [0.62, 1.0]]) {
      shape(m, (i, x0, y0, p0, h0, x1, y1, p1, h1) => {
        g.beginPath();
        if (p0 && p1) {
          const gr = g.createLinearGradient(x0, y0, x1, y1);
          gr.addColorStop(0, rgb(col[i], mul)); gr.addColorStop(1, rgb(col[i + 1], mul));
          g.fillStyle = gr;
          g.moveTo(x0 + p0[0] * h0, y0 + p0[1] * h0);
          g.lineTo(x1 + p1[0] * h1, y1 + p1[1] * h1);
          g.lineTo(x1 - p1[0] * h1, y1 - p1[1] * h1);
          g.lineTo(x0 - p0[0] * h0, y0 - p0[1] * h0);
        } else {
          g.fillStyle = rgb(col[i], mul);
          g.arc(x0, y0, h0, 0, Math.PI * 2);
        }
        g.closePath();
        g.fill();
      });
    }
  });

  // the two dots, the gradient from the upper left out
  for (const [x, y, r] of DOTS) {
    const cx = (x - X0) * S, cy = (y - Y0) * S, rr = r * S;
    const gr = g.createLinearGradient(cx - rr, cy - rr, cx + rr, cy + rr);
    gr.addColorStop(0, "rgb(150,0,44)"); gr.addColorStop(0.5, "rgb(116,0,28)"); gr.addColorStop(1, "rgb(84,0,18)");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cy, rr, 0, Math.PI * 2);
    g.fill();
  }
  return cv;
}

function subCanvas() {
  // Roboto 700 sized so the capitals fill y 680-706 (26 px) and the ink x 173-543
  const capH = 26 * S;
  let size = Math.round(capH / 0.71);
  const probe = document.createElement("canvas").getContext("2d");
  const ink = cv2 => {
    const g = cv2.getContext("2d");
    const d = g.getImageData(0, 0, cv2.width, cv2.height).data;
    let x1 = cv2.width, y1 = cv2.height, x2 = 0, y2 = 0;
    for (let y = 0; y < cv2.height; y++) for (let x = 0; x < cv2.width; x++) {
      if (d[(y * cv2.width + x) * 4 + 3] > 8) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
    }
    return [x1, y1, x2, y2];
  };
  let cv = document.createElement("canvas");
  const draw = (c, fs) => {
    const g = c.getContext("2d");
    g.font = `700 ${fs}px Roboto, sans-serif`;
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    g.fillStyle = SUB.color;
    const w = Math.ceil(g.measureText(SUB.text).width);
    c.width = w + 40; c.height = Math.ceil(fs * 1.6);
    const g2 = c.getContext("2d");
    g2.font = `700 ${fs}px Roboto, sans-serif`;
    g2.textAlign = "left"; g2.textBaseline = "alphabetic";
    g2.fillStyle = SUB.color;
    g2.fillText(SUB.text, 20, Math.ceil(fs * 1.1));
    return ink(c);
  };
  let [x1, y1, x2, y2] = draw(cv, size);
  // scale the font so the ink width is exactly the box width
  size = Math.max(8, Math.round(size * ((SUB.box[2] - SUB.box[0]) * S) / (x2 - x1)));
  cv = document.createElement("canvas");
  [x1, y1, x2, y2] = draw(cv, size);
  // s306: the crop is in CANVAS pixels (S times the picture); the first version cut the
  // picture-space box height (28) out of a 4x canvas - a 7 px strip of the capitals
  const out = document.createElement("canvas");
  out.width = x2 - x1 + 2; out.height = y2 - y1 + 2;
  const og = out.getContext("2d");
  og.drawImage(cv, x1 - 1, y1, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

function glowCanvas() {
  const cv = document.createElement("canvas");
  const [bx1, by1, bx2, by2] = GLOW.box;
  cv.width = (bx2 - bx1) * 2; cv.height = (by2 - by1) * 2;
  const g = cv.getContext("2d");
  const im = g.createImageData(cv.width, cv.height);
  for (let y = 0; y < cv.height; y++) {
    for (let x = 0; x < cv.width; x++) {
      const px = bx1 + x / 2, py = by1 + y / 2;
      const a = 0.96 * Math.exp(-(((px - GLOW.cx) / GLOW.sx) ** 4)) * Math.exp(-(((py - GLOW.cy) / GLOW.sy) ** 2));
      const o = (y * cv.width + x) * 4;
      im.data[o] = GLOW.color[0]; im.data[o + 1] = GLOW.color[1]; im.data[o + 2] = GLOW.color[2];
      im.data[o + 3] = Math.round(a * 255);
    }
  }
  g.putImageData(im, 0, 0);
  return cv;
}

export function makeGreeting() {
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 720, 0, 1280, -100, 100);
  const group = new THREE.Group();
  scene.add(group);
  let built = false;
  const planes = {};

  const plane = (key, box, cv, order) => {
    const [bx1, by1, bx2, by2] = box;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(bx2 - bx1, by2 - by1),
      new THREE.MeshBasicMaterial({
        map: tex, transparent: true, opacity: 0,
        toneMapped: false, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      }),
    );
    mesh.position.set((bx1 + bx2) / 2, (by1 + by2) / 2, 0);
    // the ortho camera's +y runs DOWN the picture; flipping about x keeps it upright
    mesh.rotation.x = Math.PI;
    mesh.renderOrder = order;
    group.add(mesh);
    planes[key] = mesh;
  };

  function build() {
    plane("glow", GLOW.box, glowCanvas(), 8);
    plane("greet", [X0, Y0, 690, 680], greetCanvas(), 9);
    plane("sub", SUB.box, subCanvas(), 10);
  }

  function update(tf) {
    if (!built) { build(); built = true; }
    const vis = tf >= RAMP_GLOW[0][0];
    group.visible = vis;
    if (!vis) return;
    // T94: while the letters come in their blue is stronger: the linear colour times
    // (1.12, 1, b) with b = 3.0 until f640, then 3.0 - 1.88 ((f - 640)/10)^.45, 1.12 from f650
    const bb = tf <= 640 ? 3.0 : Math.max(1.12, 3.0 - 1.88 * Math.pow((tf - 640) / 10, 0.45));
    planes.greet.material.color.setRGB(1.12, 1.0, bb);
    planes.glow.material.opacity = ramp(RAMP_GLOW, tf);
    planes.greet.material.opacity = ramp(RAMP_GREET, tf);
    planes.sub.material.opacity = ramp(RAMP_SUB, tf);
    planes.glow.visible = planes.glow.material.opacity > 0.004;
    planes.greet.visible = planes.greet.material.opacity > 0.004;
    planes.sub.visible = planes.sub.material.opacity > 0.004;
  }

  return { scene, cam, group, update };
}