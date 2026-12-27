// furrows.js: T79 PART 2 + T96 - the furrows and edges he leaves, as the original's sit in the
// PICTURE. A furrow is a band on the snow with ONE sharp edge, the lower one: a strip of 72
// pieces whose lower edge is a smooth line (Catmull-Rom, resampled by arc length) through the
// table's picture points with the height given at each; put on the ground .006 above the snow,
// under rider and things (depth test on), drawn before the clouds (renderOrder 1 against their
// 6). Every vertex stands on the ray of its pixel: the lower edge on the ray of (x, y), the
// upper on the ray of (x, y - EXT h), both met with the ground plane, so the band lies exactly
// where the picture puts it whatever the camera. It MULTIPLIES the snow by a factor (red green
// blue, linear light) mixed in by m = strength x endFade x lowerFade x (1 - smoothstep(a, b,
// v/top)), v = the height above the lower edge in parts of the given height, top = 1 + bumps x
// a noise of 19 and 7 pixels along the strip, so the upper edge is soft and bumpy; a, b = the
// row's `soft` (the shade fades out between them; the mesh reaches at least to b); lowerFade
// fades the sharp lower edge in over the row's `lowerEdge` share of the height when that is
// above 0. The ends fade within `leftFade` / `rightFade` px (a strip beginning at x 8 or less
// has no left fade); `pad` rows are not strips but a round patch on the ground, full up to
// .35 of the way from its middle to its rim and gone at the rim; `overThings` rows draw
// without the depth test. Straight lines between the table's frames; nothing before the first
// and after the last. A pure function of tf.
import * as THREE from "three";

const NS = 72;                 // pieces -> 73 samples
const STRIP_Y = 0.006;         // above the snow
const PW = 720, PH = 1280;
// pad rings: radial fractions (the fade is smoothstep(.35, 1) of this) and angular pieces
const PRING = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1.0];
const PSEG = 26;

// id; name; factor (linear light); bumps; soft [a, b]; lowerEdge; leftFade/rightFade px;
// pad (round patch); overThings (no depth test); edgeRule (file rows: no left fade when the
// strip begins at x 8 or less); frame strength: x,y,height of the sharp lower edge
const TABLE = [
  { id: "S04", name: "foot of the thrown snow", factor: [0.369, 0.35, 0.402], bumps: 0.3, soft: [0.6, 1.3], lowerEdge: 0, leftFade: 26, rightFade: 18, pad: 0, overThings: 0, edgeRule: 0,
    frames: [
      [107, 0, [[130, 732, 5], [170, 736, 6], [212, 742, 7]]],
      [111, 0.45, [[100, 726, 6], [165, 734, 8], [232, 743, 7]]],
      [114, 0.75, [[60, 723, 7], [145, 731, 9], [238, 743, 9]]],
      [118, 1, [[0, 727, 9], [65, 736, 8], [127, 743, 9], [250, 756, 9]]],
      [119, 1, [[0, 728, 9], [65, 737, 8], [127, 744, 9], [250, 757, 9]]],
    ] },
  { id: "S07", name: "furrow of the take-off", factor: [0.433, 0.439, 0.511], bumps: 0.35, soft: [0.6, 1.3], lowerEdge: 0, leftFade: 26, rightFade: 18, pad: 0, overThings: 0, edgeRule: 0,
    frames: [
      [168, 0, [[395, 905, 8], [500, 905, 12], [610, 900, 13], [720, 896, 18]]],
      [170, 0.85, [[372, 909, 6], [443, 913, 13], [590, 907, 13], [720, 902, 21]]],
      [172, 1, [[340, 924, 5], [404, 931, 14], [538, 925, 12], [720, 915, 12]]],
      [175, 1, [[285, 918, 5], [360, 925, 12], [513, 913, 13], [720, 896, 20]]],
      [178, 1, [[252, 874, 5], [325, 886, 15], [493, 873, 16], [720, 848, 24]]],
      [182, 0.8, [[225, 826, 6], [330, 826, 16], [456, 814, 20], [720, 790, 20]]],
      [186, 0.5, [[200, 760, 6], [330, 758, 14], [456, 748, 18], [720, 728, 18]]],
      [188, 0, [[200, 735, 6], [330, 733, 14], [456, 723, 18], [720, 703, 18]]],
    ] },
  { id: "S09", name: "body of the bank", factor: [0.478, 0.494, 0.58], bumps: 0.55, soft: [0.6, 1.3], lowerEdge: 0, leftFade: 26, rightFade: 130, pad: 0, overThings: 0, edgeRule: 0,
    frames: [
      [247, 0, [[0, 650, 22], [110, 671, 20], [215, 692, 10]]],
      [250, 0.7, [[0, 652, 26], [110, 673, 22], [222, 694, 10]]],
      [252, 1, [[0, 663, 34], [96, 681, 26], [235, 700, 11]]],
      [255, 1.15, [[0, 689, 50], [127, 700, 34], [250, 710, 12]]],
      [258, 1.1, [[0, 698, 46], [157, 707, 33], [285, 713, 10]]],
      [261, 0.6, [[0, 709, 50], [115, 712, 42], [320, 717, 13]]],
      [264, 0.5, [[0, 715, 44], [126, 714, 34], [365, 713, 11]]],
      [267, 0.5, [[0, 713, 32], [167, 712, 24], [390, 711, 9]]],
      [270, 0.4, [[0, 710, 20], [167, 707, 15], [365, 706, 7]]],
      [272, 0.2, [[0, 709, 12], [167, 706, 10], [365, 705, 6]]],
    ] },
  { id: "S09", name: "foot of the bank", factor: [0.328, 0.34, 0.37], bumps: 0.45, soft: [0.6, 1.3], lowerEdge: 0, leftFade: 26, rightFade: 130, pad: 0, overThings: 0, edgeRule: 0,
    frames: [
      [248, 0, [[40, 655, 8], [120, 674, 8], [215, 692, 8]]],
      [250, 0.7, [[0, 652, 8], [110, 673, 8], [222, 694, 7]]],
      [252, 0.9, [[0, 663, 9], [96, 681, 8], [235, 700, 7]]],
      [255, 1, [[0, 689, 9], [127, 700, 8], [250, 710, 7]]],
      [258, 1, [[0, 698, 9], [157, 707, 9], [285, 713, 8]]],
      [261, 0.95, [[0, 709, 14], [115, 712, 12], [320, 717, 7]]],
      [264, 0.9, [[0, 715, 16], [126, 714, 13], [365, 713, 8]]],
      [267, 0.7, [[0, 713, 12], [167, 712, 11], [390, 711, 8]]],
      [270, 0.4, [[0, 710, 10], [167, 707, 8], [365, 705, 5]]],
      [272, 0.3, [[0, 709, 8], [167, 706, 7], [365, 705, 4]]],
    ] },
  // T99j item 5: the hollow behind the tail ends early (its 336 and 338 rows go, 335 closes it
  // at strength 0); its 340/342/344 rows become a band of their own with a 339 ramp-in, and a
  // new band lies between them and the board so no clean snow is left under it
  { id: "S10", name: "hollow behind the tail", factor: [0.26, 0.258, 0.311], bumps: 0.25, soft: [0.6, 1.3], lowerEdge: 0, leftFade: 26, rightFade: 18, pad: 0, overThings: 0, edgeRule: 0,
    frames: [
      [329, 0, [[20, 770, 20], [60, 772, 34], [110, 778, 20]]],
      [332, 0.8, [[34, 776, 20], [76, 786, 44], [112, 794, 40], [140, 792, 16]]],
      [334, 1, [[0, 798, 30], [50, 806, 44], [98, 816, 40], [150, 815, 14]]],
      [335, 0, [[0, 812, 30], [54, 821, 40], [105, 830, 34], [157, 825, 12]]],
    ] },
  { id: "S10", name: "hollow behind the tail, later", factor: [0.26, 0.258, 0.311], bumps: 0.25, soft: [0.6, 1.3], lowerEdge: 0, leftFade: 26, rightFade: 18, pad: 0, overThings: 0, edgeRule: 1,
    frames: [
      [339, 0, [[0, 879, 23], [62, 877, 20], [120, 874, 16], [165, 866, 6]]],
      [340, 0.95, [[0, 879, 23], [62, 877, 20], [120, 874, 16], [165, 866, 6]]],
      [342, 0.95, [[0, 905, 28], [58, 900, 22], [112, 891, 18], [165, 880, 7]]],
      [344, 0.95, [[0, 924, 42], [50, 917, 34], [110, 907, 27], [180, 892, 8]]],
    ] },
  { id: "S10", name: "hollow, up to the board", factor: [0.30, 0.30, 0.35], bumps: 0.15, soft: [0.15, 1.55], lowerEdge: 0, leftFade: 26, rightFade: 14, pad: 0, overThings: 0, edgeRule: 1,
    frames: [
      [334, 0, [[0, 837, 36], [70, 842, 36], [140, 845, 30], [165, 834, 18], [182, 820, 6]]],
      [335, 1, [[0, 837, 36], [70, 842, 36], [140, 845, 30], [165, 834, 18], [182, 820, 6]]],
      [336, 1, [[0, 837, 36], [70, 842, 36], [140, 845, 30], [165, 834, 18], [182, 820, 6]]],
      [337, 1, [[0, 840, 38], [60, 850, 38], [118, 853, 34], [155, 842, 22], [180, 829, 6]]],
      [338, 1, [[0, 862, 44], [75, 862, 40], [130, 855, 34], [180, 846, 22], [215, 840, 6]]],
      [339, 0.95, [[0, 876, 46], [85, 870, 40], [170, 861, 32], [250, 853, 18], [300, 849, 6]]],
      [340, 0, [[0, 876, 46], [85, 870, 40], [170, 861, 32], [250, 853, 18], [300, 849, 6]]],
    ] },
  // T96: the file's rows (reference/grooves.json) take the place of the old "furrow of the
  // jump" (S10) and "groove behind the board" (S14) and add the new ones
  { id: "S10", name: "groove of the jump", factor: [0.335, 0.385, 0.5], bumps: 0.16, soft: [0.12, 1.7], lowerEdge: 0, leftFade: 26, rightFade: 26, pad: 0, overThings: 0, edgeRule: 1,
    frames: [
      [345, 0.95, [[-24, 927.1, 36], [66, 914.9, 36], [132, 904.1, 36], [200, 891.1, 20]]],
      [346, 1, [[-24, 948, 42], [85, 935.1, 42], [170, 923.9, 42], [258, 911.7, 23]]],
      [347, 1, [[-24, 983.5, 46], [90, 970.7, 46], [180, 959.9, 46], [272, 948.3, 25]]],
      [348, 1, [[-24, 1023.7, 48], [97, 1012.6, 48], [193, 1002.9, 48], [293, 992.1, 26]]],
      [349, 1, [[-24, 1066.3, 50], [101, 1052.7, 50], [201, 1042.9, 50], [305, 1033.8, 28]]],
      [350, 1, [[-24, 1068.9, 52], [102, 1057.4, 52], [203, 1048, 52], [308, 1038.4, 29]]],
    ] },
  { id: "S10", name: "groove of the jump, later", factor: [0.43, 0.46, 0.58], bumps: 0.32, soft: [0.5, 1.35], lowerEdge: 0, leftFade: 26, rightFade: 26, pad: 0, overThings: 0, edgeRule: 1,
    frames: [
      [350.01, 1, [[-24, 1110, 50], [106, 1101.1, 50], [213, 1093.1, 50], [322, 1084.3, 28]]],
      [351, 1, [[-24, 1110, 50], [106, 1101.1, 50], [213, 1093.1, 50], [322, 1084.3, 28]]],
      [352, 1, [[-24, 1148.4, 42], [114, 1140.6, 42], [228, 1135.2, 42], [345, 1130.7, 23]]],
      [353, 1, [[-24, 1134.4, 38], [123, 1129.7, 38], [246, 1125.2, 38], [372, 1120, 21]]],
      [354, 0.86, [[-24, 1102.7, 30], [130, 1099.6, 30], [261, 1097.3, 30], [395, 1095.5, 16]]],
      [355, 0.86, [[-24, 1102.5, 30], [130, 1099.8, 30], [261, 1097.3, 30], [395, 1094.6, 16]]],
      [356, 0.93, [[-24, 1052.8, 27], [140, 1053.9, 27], [280, 1053.1, 27], [425, 1050.4, 15]]],
      [357, 0.93, [[-24, 972.3, 24], [149, 975.4, 24], [298, 977.2, 24], [452, 978.2, 13]]],
      [358, 0.93, [[-24, 935.1, 21], [162, 939, 21], [323, 942.2, 21], [490, 945.3, 12]]],
      [359, 0.72, [[-24, 937.3, 20], [176, 941.5, 20], [351, 946.4, 20], [532, 952.4, 11]]],
      [360, 0.72, [[-24, 937.5, 20], [176, 941.3, 20], [351, 946.3, 20], [532, 953, 11]]],
    ] },
  { id: "S10", name: "lit lip at the groove's end", factor: [1.42, 1.38, 1.33], bumps: 0.1, soft: [0.5, 1.35], lowerEdge: 0, leftFade: 1, rightFade: 1, pad: 1, overThings: 0, edgeRule: 1,
    frames: [
      [346, 0, [[220, 919, 40], [267, 913.5, 40], [298, 908, 30]]],
      [347, 1, [[232, 955, 50], [284, 951, 50], [320, 947, 34]]],
      [348, 1, [[254, 999, 48], [306.5, 996, 48], [343, 993, 34]]],
      [349, 1, [[266, 1041, 48], [326, 1036, 48], [370, 1031, 34]]],
      [350, 1, [[268, 1044, 48], [329, 1039, 48], [374, 1034, 34]]],
      [351, 1, [[282, 1092, 50], [346, 1087.5, 50], [394, 1083, 36]]],
      [352, 1, [[308, 1136, 50], [371, 1131.5, 50], [418, 1127, 34]]],
      [353, 1, [[332, 1127, 42], [392, 1124, 42], [436, 1121, 30]]],
      [354, 1, [[354, 1102, 24], [404, 1100.5, 24], [438, 1099, 18]]],
      [355, 1, [[354, 1102, 24], [404, 1100.5, 24], [438, 1099, 18]]],
      [356, 1, [[382, 1058, 24], [433, 1057, 24], [468, 1056, 18]]],
      [357, 1, [[412, 984, 22], [469, 983, 22], [510, 982, 16]]],
      [358, 1, [[450, 951, 22], [504.5, 950.5, 22], [543, 950, 16]]],
      [359, 1, [[494, 959, 28], [554, 958.5, 28], [598, 958, 22]]],
      [360, 1, [[494, 959, 28], [554, 958.5, 28], [598, 958, 22]]],
    ] },
  { id: "S10", name: "his shadow as he lifts off", factor: [0.4, 0.51, 0.64], bumps: 0, soft: [0.8, 1.16], lowerEdge: 0.22, leftFade: 30, rightFade: 1, pad: 0, overThings: 0, edgeRule: 1,
    frames: [
      [345.9, 0, [[238, 886, 6], [273, 891, 40], [420, 878, 52], [570, 864, 53], [724, 850, 52]]],
      [346, 1, [[238, 886, 6], [273, 891, 40], [420, 878, 52], [570, 864, 53], [724, 850, 52]]],
      [347, 1, [[363, 893, 6], [415, 925, 45], [450, 930, 60], [590, 908, 64], [724, 885, 65]]],
      [348, 1, [[548, 944, 4], [600, 966, 40], [660, 974, 72], [700, 977, 90], [724, 978, 100]]],
      [349, 1, [[655, 967, 4], [672, 971, 14], [690, 975, 25], [706, 978, 35], [724, 980, 45]]],
      [350.5, 1, [[655, 967, 4], [672, 971, 14], [690, 975, 25], [706, 978, 35], [724, 980, 45]]],
      [351, 0, [[655, 967, 4], [672, 971, 14], [690, 975, 25], [706, 978, 35], [724, 980, 45]]],
    ] },
  { id: "S11", name: "broad shade under hat and board", factor: [0.74, 0.82, 0.94], bumps: 0.1, soft: [0.62, 1.25], lowerEdge: 0.42, leftFade: 60, rightFade: 1, pad: 0, overThings: 0, edgeRule: 1,
    frames: [
      [365.5, 0, [[430, 905, 70], [560, 900, 80], [724, 890, 90]]],
      [367, 0.8, [[400, 915, 60], [560, 918, 90], [724, 910, 110]]],
      [369, 0.9, [[-24, 850, 60], [250, 880, 70], [480, 872, 76], [724, 858, 92]]],
      [372, 1, [[-24, 838, 62], [250, 872, 66], [480, 864, 74], [724, 850, 90]]],
      [381, 1, [[-24, 836, 62], [250, 862, 62], [480, 860, 74], [724, 850, 92]]],
      [391, 1, [[-24, 830, 62], [250, 852, 60], [480, 852, 74], [724, 846, 92]]],
      [392.9, 1, [[-24, 830, 62], [250, 852, 60], [480, 852, 74], [724, 846, 92]]],
    ] },
  { id: "S11", name: "groove he came from", factor: [0.42, 0.445, 0.56], bumps: 0.3, soft: [0.55, 1.35], lowerEdge: 0, leftFade: 26, rightFade: 18, pad: 0, overThings: 0, edgeRule: 1,
    frames: [
      [361, 1, [[-24, 848.6, 18], [185, 857.2, 18], [370, 864.9, 18], [560, 872.8, 10]]],
      [362, 1, [[-24, 827, 16], [185, 835.8, 16], [370, 844.1, 16], [560, 853.1, 9]]],
      [363, 1, [[-24, 807.1, 16], [185, 817.7, 16], [370, 828.6, 16], [560, 840.9, 9]]],
      [364, 1, [[-24, 787.8, 16], [185, 799.5, 16], [370, 812, 16], [560, 825.7, 9]]],
      [365, 1, [[-24, 787.8, 16], [185, 799.5, 16], [370, 812, 16], [560, 825.7, 9]]],
      [366, 1, [[-24, 765.3, 14], [109, 774.5, 14], [218, 783.4, 14], [330, 793.7, 8]]],
      [367, 1, [[-24, 758.5, 16], [91, 764.8, 16], [182, 772.2, 16], [275, 781.9, 9]]],
      [368, 1, [[-24, 752.8, 14], [73, 759.2, 14], [145, 765.6, 14], [220, 773.5, 8]]],
      [369, 1, [[-24, 742.7, 15], [61, 750.5, 15], [122, 756.1, 15], [185, 761.8, 8]]],
      [370, 1, [[-24, 732.1, 14], [48, 738.3, 14], [96, 742.4, 14], [145, 746.7, 8]]],
      [372, 1, [[-24, 728.9, 14], [41, 734.4, 14], [82, 738, 14], [125, 741.6, 8]]],
      [375, 1, [[-24, 727.3, 14], [38, 732.6, 14], [76, 735.9, 14], [115, 739.2, 8]]],
      [378, 1, [[-24, 721.7, 14], [35, 727.4, 14], [69, 730.8, 14], [105, 734.3, 8]]],
      [381, 1, [[-24, 718.4, 16], [33, 723.7, 16], [66, 726.9, 16], [100, 730.1, 9]]],
      [384, 1, [[-24, 714.9, 15], [32, 720.2, 15], [65, 723.2, 15], [98, 726.4, 8]]],
      [387, 1, [[-24, 712.4, 14], [31, 717.4, 14], [63, 720.1, 14], [95, 723, 8]]],
      [390, 1, [[-24, 711.2, 15], [35, 716.7, 15], [69, 719.9, 15], [105, 723.3, 8]]],
      [392, 1, [[-24, 711.2, 15], [35, 716.7, 15], [69, 719.9, 15], [105, 723.3, 8]]],
    ] },
  { id: "S12", name: "groove left of the hat", factor: [0.62, 0.63, 0.67], bumps: 0.45, soft: [0.55, 1.35], lowerEdge: 0, leftFade: 26, rightFade: 18, pad: 0, overThings: 1, edgeRule: 1,
    frames: [
      [393, 1, [[-24, 646.4, 18], [58, 658.2, 18], [116, 666.6, 18], [175, 675.2, 10]]],
      [396, 1, [[-24, 631.3, 15], [66, 644.3, 15], [132, 653.8, 15], [200, 663.7, 8]]],
      [399, 0.6, [[-24, 590.8, 14], [79, 601.8, 14], [158, 610.3, 14], [240, 619.1, 7]]],
      [402, 0, [[-24, 590.8, 14], [79, 601.8, 14], [158, 610.3, 14], [240, 619.1, 7]]],
    ] },
  { id: "S14", name: "groove behind the board", factor: [0.3, 0.305, 0.335], bumps: 0.2, soft: [0.3, 1.5], lowerEdge: 0, leftFade: 26, rightFade: 14, pad: 0, overThings: 0, edgeRule: 1,
    frames: [
      [464, 1, [[-24, 751.8, 24], [37, 753.5, 24], [74, 754.6, 24], [112, 755.7, 13]]],
      [466, 1, [[-24, 751.8, 24], [37, 753.5, 24], [74, 754.6, 24], [112, 755.7, 13]]],
      [467, 1, [[-24, 745.3, 24], [54, 755.8, 24], [109, 763.1, 24], [165, 770.6, 13]]],
      [468, 1, [[-24, 741.8, 24], [79, 757.9, 24], [158, 768.8, 24], [240, 779.2, 13]]],
      [469, 0.92, [[-24, 736.5, 24], [84, 755.3, 24], [168, 769.9, 24], [255, 784.7, 13]]],
      [470, 0.74, [[-24, 734, 25], [94, 755.9, 25], [188, 772.3, 25], [285, 788.2, 14]]],
      [471, 0.72, [[-24, 733.8, 25], [94, 756.1, 25], [188, 772.5, 25], [285, 788.3, 14]]],
      [472, 0.66, [[-24, 724.5, 26], [107, 750.1, 26], [214, 768.3, 26], [325, 784.6, 14]]],
      [473, 0.5, [[-24, 704.3, 26], [107, 734.7, 26], [214, 757, 26], [325, 778.6, 14]]],
      [474, 0.4, [[-24, 692.2, 28], [106, 724.2, 28], [211, 749.9, 28], [320, 776.2, 15]]],
      [475, 0.4, [[-24, 682.8, 28], [89, 714.2, 28], [178, 738, 28], [270, 761.7, 15]]],
      [476, 0.4, [[-24, 684.5, 28], [89, 712.6, 28], [178, 736.5, 28], [270, 762.1, 15]]],
      [477, 0.4, [[-24, 667.8, 28], [89, 699, 28], [178, 724.2, 28], [270, 750.4, 15]]],
      [478, 0.4, [[-24, 649, 28], [94, 686.2, 28], [188, 712.1, 28], [285, 736.6, 15]]],
      [479, 0.4, [[-24, 656.2, 28], [94, 689.4, 28], [188, 715.5, 28], [285, 742, 15]]],
      [480, 0.4, [[-24, 673.5, 28], [116, 703.7, 28], [231, 733.8, 28], [350, 768.8, 15]]],
      [481, 0.4, [[-24, 673.5, 28], [116, 703.7, 28], [231, 733.8, 28], [350, 768.8, 15]]],
      [482, 0.4, [[-24, 687, 28], [122, 715.7, 28], [244, 744.5, 28], [370, 778.1, 15]]],
      [483, 0.4, [[-24, 715.5, 28], [129, 740.9, 28], [257, 761.4, 28], [390, 781.9, 15]]],
      [484, 0.4, [[-24, 731.4, 28], [130, 751.8, 28], [261, 772.4, 28], [395, 796.6, 15]]],
      [485, 0.4, [[-24, 747.8, 28], [135, 764.3, 28], [271, 780.5, 28], [410, 799.2, 15]]],
      [486, 0.4, [[-24, 747.8, 28], [135, 764.7, 28], [271, 780.5, 28], [410, 798, 15]]],
      [487, 0.4, [[-24, 753.2, 28], [140, 764.5, 28], [280, 777.3, 28], [425, 793.3, 15]]],
    ] },
  // T98: scene 6's lift-off - the dark hollow under the tail while he stays on the snow and the
  // thin mark he leaves as he pops off (reference/liftoff.json, read-only; the numbers only).
  // At the END of the table: the rows above keep the noise places they were measured with
  { id: "S06", name: "hollow under the tail, lift", factor: [0.22, 0.215, 0.26], bumps: 0.1, soft: [0.6, 1.2], lowerEdge: 0, leftFade: 26, rightFade: 1, pad: 0, overThings: 0, edgeRule: 0,
    frames: [
      [158, 0, [[414, 818, 6], [446, 820, 7], [476, 830, 12], [500, 843, 28], [580, 841, 32], [724, 836, 20]]],
      [160, 1, [[414, 818, 6], [446, 820, 7], [476, 830, 12], [500, 843, 28], [580, 841, 32], [724, 836, 20]]],
      [162, 1, [[408, 828, 6], [440, 830, 7], [466, 840, 12], [490, 852, 30], [572, 850, 34], [724, 844, 20]]],
      [163, 1, [[408, 828, 6], [440, 830, 7], [466, 840, 12], [490, 852, 30], [572, 850, 34], [724, 844, 20]]],
      [164, 1, [[410, 832, 6], [440, 834, 7], [464, 843, 12], [486, 854, 28], [572, 853, 32], [724, 847, 21]]],
      [165, 1, [[412, 845, 6], [440, 847, 7], [456, 853, 12], [472, 858, 22], [572, 860, 28], [724, 854, 24]]],
      [166.4, 1, [[412, 845, 6], [440, 847, 7], [456, 853, 12], [472, 858, 22], [572, 860, 28], [724, 854, 24]]],
      [166.9, 0, [[412, 845, 6], [440, 847, 7], [456, 853, 12], [472, 858, 22], [572, 860, 28], [724, 854, 24]]],
    ] },
  { id: "S06", name: "mark he leaves", factor: [0.62, 0.62, 0.7], bumps: 0.35, soft: [0.3, 1.2], lowerEdge: 0, leftFade: 30, rightFade: 1, pad: 0, overThings: 0, edgeRule: 0,
    frames: [
      [166.9, 0, [[335, 853, 5], [450, 857, 7], [590, 856, 7], [724, 853, 6]]],
      [167, 1, [[335, 853, 5], [450, 857, 7], [590, 856, 7], [724, 853, 6]]],
      [168, 1, [[328, 860, 5], [440, 865, 7], [580, 863, 7], [724, 859, 6]]],
      [169, 1, [[350, 881, 5], [460, 885, 7], [600, 883, 7], [724, 879, 6]]],
      [169.9, 1, [[355, 890, 5], [465, 894, 7], [600, 892, 7], [724, 888, 6]]],
    ] },
  // T99q item 3: the thin, faint, nearly straight track of scene 10 - the two rows the task
  // measured (reference/far-things.json "track10", read-only; the numbers typed here), at the
  // END of the table so the rows above keep the noise places they were measured with. They take
  // the place of the s10 fx.groove world curve (a dark zigzag band the original does not have).
  { id: "S10", name: "thin track across the slope, first", factor: [0.66, 0.65, 0.695], bumps: 0.35, soft: [0.15, 1.1], lowerEdge: 0, leftFade: 26, rightFade: 1, pad: 0, overThings: 0, edgeRule: 1,
    frames: [[293, 0, [[-20, 655, 8], [300, 675, 8], [740, 703, 8]]], [294, 1, [[-20, 645.5, 8], [300, 665, 8], [740, 693, 8]]], [296, 1, [[-20, 637, 8], [300, 657, 8], [740, 684, 8]]], [298, 1, [[-20, 618, 8], [300, 639, 8], [740, 667, 8]]], [300, 1, [[-20, 587, 8], [300, 603, 8], [740, 625, 8]]], [302, 1, [[-20, 574, 8], [300, 591, 8], [740, 615, 8]]], [304, 1, [[-20, 557, 8], [300, 575, 8], [740, 599, 8]]], [306, 1, [[-20, 546, 8], [300, 562, 8], [740, 584, 8]]], [308, 1, [[60, 541, 8], [300, 553, 8], [740, 574, 8]]], [310, 0.85, [[220, 546, 8], [400, 553, 8], [740, 566, 8]]], [312, 0.8, [[220, 542, 8], [400, 550, 8], [740, 564.5, 8]]], [314, 0.7, [[220, 542, 8], [400, 549, 8], [740, 563.5, 8]]], [316, 0.45, [[220, 543, 8], [400, 550, 8], [740, 566, 8]]], [318, 0, [[220, 544, 8], [400, 551, 8], [740, 567, 8]]]] },
  { id: "S10", name: "thin track across the slope, later", factor: [0.55, 0.53, 0.61], bumps: 0.3, soft: [0.15, 1.15], lowerEdge: 0, leftFade: 26, rightFade: 1, pad: 0, overThings: 0, edgeRule: 1,
    frames: [[319, 0, [[420, 737.3, 14], [560, 725.3, 14], [740, 709.3, 14]]], [322, 1, [[420, 731.3, 14], [560, 719.9, 14], [740, 705, 14]]], [324, 1, [[420, 722.3, 14], [560, 712.3, 14], [740, 699.3, 14]]], [326, 1, [[420, 719.3, 14], [560, 710.3, 14], [740, 697.3, 14]]], [328, 1, [[420, 709.3, 14], [560, 702.3, 14], [740, 692.8, 14]]], [329, 1, [[420, 703.3, 14], [560, 696.8, 14], [740, 688.3, 14]]], [330, 1, [[420, 699.3, 14], [560, 689.3, 14], [740, 676.3, 14]]], [332, 1, [[420, 690.3, 14], [560, 677.8, 14], [740, 662.3, 14]]], [333, 1, [[400, 680.3, 14], [560, 665.3, 14], [740, 648.3, 14]]], [334, 1, [[360, 667.3, 14], [560, 647.3, 14], [740, 629.3, 14]]], [336, 1, [[-20, 695.3, 14], [360, 645.3, 14], [520, 623.3, 14], [740, 597.3, 14]]], [337, 1, [[-20, 673.3, 14], [360, 624.3, 14], [520, 604.3, 14], [740, 576.3, 14]]], [338, 1, [[-20, 656.9, 13], [360, 607.9, 13], [520, 586.9, 13], [740, 560.4, 13]]], [339, 1, [[-20, 640.6, 12], [360, 589.6, 12], [520, 566.6, 12], [740, 539.1, 12]]], [340, 1, [[-20, 639.4, 11.5], [360, 587.4, 11.5], [520, 563.4, 11.5], [740, 533.4, 11.5]]], [341, 1, [[-20, 623.2, 11], [360, 570.2, 11], [520, 548.2, 11], [740, 516.7, 11]]], [342, 1, [[-20, 609, 10.5], [360, 554, 10.5], [520, 531, 10.5], [740, 498, 10.5]]], [343, 1, [[-20, 607, 10.5], [360, 553, 10.5], [520, 530, 10.5], [740, 498, 10.5]]], [345, 1, [[-20, 613, 10.5], [360, 560, 10.5], [520, 538, 10.5], [740, 506.5, 10.5]]], [346, 0.62, [[-20, 643.8, 10], [360, 589.8, 10], [520, 566.3, 10], [740, 535.8, 10]]], [347, 0.65, [[-20, 679.4, 9], [360, 622.4, 9], [520, 604.9, 9], [740, 571.4, 9]]], [348, 0.6, [[-20, 721.4, 9], [360, 673.4, 9], [520, 653.9, 9], [740, 626.4, 9]]], [349, 0.5, [[-20, 775.4, 9], [360, 729.4, 9], [520, 709.9, 9], [740, 683.4, 9]]], [350, 0.45, [[-20, 771.4, 9], [360, 724.4, 9], [520, 706.9, 9], [740, 681.4, 9]]], [351, 0.3, [[-20, 811.4, 9], [360, 779.4, 9], [520, 766.4, 9], [740, 748.4, 9]]], [352, 0, [[-20, 883.4, 9], [360, 853.4, 9], [520, 841.4, 9], [740, 823.4, 9]]]] },
  // T99r item 3: scene 9's one thin faint line across the snow behind him - the task's
  // measured row (reference/last-round.json "scene9_line", read-only; the numbers typed
  // here), at the END of the table so the rows above keep the noise places they were
  // measured with. It takes the place of the s09 fx.groove world curve (the wide dark
  // band the original does not have).
  { id: "S09", name: "thin line behind him", factor: [0.64, 0.64, 0.7], bumps: 0.35, soft: [0.15, 1.1], lowerEdge: 0, leftFade: 26, rightFade: 1, pad: 0, overThings: 0, edgeRule: 1,
    frames: [[239.4, 1, [[400, 662.5, 7], [560, 663.5, 7], [740, 664.5, 7]]], [240, 1, [[400, 662.5, 7], [560, 663.5, 7], [740, 664.5, 7]]], [244, 1, [[380, 654, 7], [560, 655.5, 7], [740, 657.5, 7]]], [248, 1, [[330, 642.5, 7], [540, 643, 7], [740, 643.5, 7]]], [252, 1, [[40, 638, 7], [336, 624, 7], [740, 623.5, 7]]], [254, 1, [[-20, 613, 7], [330, 609.5, 7], [740, 606, 7]]], [256, 1, [[-20, 607.5, 7], [300, 596.5, 7], [740, 592, 7]]], [258, 1, [[-20, 592, 7], [330, 580.5, 7], [740, 567, 7]]], [260, 1, [[-20, 582.5, 7], [320, 563, 7], [500, 545, 7]]], [262, 1, [[-20, 576.5, 7], [270, 557, 7], [400, 540, 7]]], [264, 1, [[-20, 566, 7], [160, 549, 7], [262, 534, 7]]], [267, 1, [[-60, 552, 7], [30, 541, 7], [80, 533, 7]]], [268, 0, [[-70, 548, 7], [20, 537, 7], [60, 530, 7]]]] },
  // T99r item 4: the shaded flank of the snow he throws up as he lifts off in scene 6
  // (f167-169) - the original's bank has its right flank in the shade where ours stayed
  // pale; the task's measured row (reference/last-round.json "scene6_flank", read-only;
  // the numbers typed here), after the row above, at the END of the table.
  { id: "S06", name: "shaded flank of the lift-off bank", factor: [0.45, 0.44, 0.54], bumps: 0.25, soft: [0.55, 1.1], lowerEdge: 0, leftFade: 110, rightFade: 1, pad: 0, overThings: 0, edgeRule: 1,
    frames: [[166, 0, [[470, 872, 20], [560, 866, 30], [640, 862, 24], [724, 864, 20]]], [166.6, 1, [[470, 874, 30], [560, 864, 46], [640, 860, 30], [724, 864, 22]]], [167.4, 1, [[470, 874, 30], [560, 864, 46], [640, 860, 30], [724, 864, 22]]], [168, 1, [[520, 870, 64], [580, 880, 74], [640, 886, 56], [724, 878, 30]]], [168.4, 1, [[520, 870, 64], [580, 880, 74], [640, 886, 56], [724, 878, 30]]], [169, 1, [[540, 874, 58], [600, 880, 64], [660, 888, 54], [724, 898, 40]]], [169.6, 1, [[540, 874, 58], [600, 880, 64], [660, 888, 54], [724, 898, 40]]]] },
];
TABLE.forEach((w, wi) => {
  w.ext = w.soft[1] * (1 + w.bumps);   // the strip reaches at least to b of the height
  w.seed = 4177 + wi * 6151;
  w.cache = w.frames.map(() => null);
});

// the smooth line through a frame's points, resampled by arc length into NS+1 (x, y, h)
function resample(pts) {
  const at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const dense = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    for (let k = 0; k < 16; k++) {
      const u = k / 16, u2 = u * u, u3 = u2 * u;
      dense.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3),
        p1[2] + (p2[2] - p1[2]) * u,
      ]);
    }
  }
  dense.push([pts[pts.length - 1][0], pts[pts.length - 1][1], pts[pts.length - 1][2]]);
  const cum = [0];
  for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const total = cum[cum.length - 1] || 1e-6;
  const out = new Float32Array((NS + 1) * 3);
  let j = 0;
  for (let i = 0; i <= NS; i++) {
    const s = (i / NS) * total;
    while (j < cum.length - 2 && cum[j + 1] < s) j++;
    const f = (s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j]);
    out[i * 3] = dense[j][0] + (dense[j + 1][0] - dense[j][0]) * f;
    out[i * 3 + 1] = dense[j][1] + (dense[j + 1][1] - dense[j][1]) * f;
    out[i * 3 + 2] = dense[j][2] + (dense[j + 1][2] - dense[j][2]) * f;
  }
  return out;
}

// the bumpy top: value noise of 19 and 7 pixels along the strip, -1 to 1
const hsh = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const vn1 = (x, seed) => {
  const i = Math.floor(x), f = x - i;
  const t = f * f * (3 - 2 * f);
  const a = hsh(i * 13.7 + seed), b = hsh((i + 1) * 13.7 + seed);
  return a + (b - a) * t;
};
// the two scales of the task (19 and 7 pixels), but the 7 px octave is low-passed: the strip's
// 73 samples sit ~4 px apart at the long windows, so an unblurred 7 px noise aliases into a
// sawtooth comb on the top edge (f348 at 3x); 0.75/0.25 plus one 1-2-1 pass keeps both scales
// present and the edge gentle like the original's
const noiseRaw = (s, seed) => 0.75 * (2 * vn1(s / 19, seed) - 1) + 0.25 * (2 * vn1(s / 7, seed + 57) - 1);

const smooth01 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export function makeFurrows() {
  const group = new THREE.Group();
  const meshes = TABLE.map(w => {
    const geo = new THREE.BufferGeometry();
    let nv;
    if (w.pad) nv = 1 + PRING.length * PSEG;
    else nv = (NS + 1) * 2;
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(nv * 3), 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aV", new THREE.BufferAttribute(new Float32Array(nv), 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aTop", new THREE.BufferAttribute(new Float32Array(nv), 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aEnd", new THREE.BufferAttribute(new Float32Array(nv), 1).setUsage(THREE.DynamicDrawUsage));
    const idx = [];
    if (w.pad) {
      for (let k = 0; k < PSEG; k++) idx.push(0, 1 + k, 1 + (k + 1) % PSEG);
      for (let r = 0; r < PRING.length - 1; r++) {
        const b0 = 1 + r * PSEG, b1 = b0 + PSEG;
        for (let k = 0; k < PSEG; k++) {
          const k2 = (k + 1) % PSEG;
          idx.push(b0 + k, b1 + k, b0 + k2, b0 + k2, b1 + k, b1 + k2);
        }
      }
    } else {
      for (let i = 0; i < NS; i++) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, c, b, b, c, d);
      }
    }
    geo.setIndex(idx);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: !w.overThings,
      side: THREE.DoubleSide,
      blending: THREE.MultiplyBlending,
      premultipliedAlpha: true,
      uniforms: {
        uFactor: { value: new THREE.Vector3(w.factor[0], w.factor[1], w.factor[2]) },
        uStrength: { value: 0 },
        uExt: { value: w.pad ? 1 : w.ext },
        uSoft: { value: new THREE.Vector2(w.soft[0], w.soft[1]) },
        uLower: { value: w.lowerEdge },
        uPad: { value: w.pad ? 1 : 0 },
      },
      vertexShader: `
        attribute float aV;
        attribute float aTop;
        attribute float aEnd;
        varying float vV;
        varying float vTop;
        varying float vEnd;
        void main() {
          vV = aV; vTop = aTop; vEnd = aEnd;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 uFactor;
        uniform float uStrength;
        uniform float uExt;
        uniform vec2 uSoft;
        uniform float uLower;
        uniform float uPad;
        varying float vV;
        varying float vTop;
        varying float vEnd;
        void main() {
          float m;
          if (uPad > 0.5) {
            m = uStrength * vEnd * (1.0 - smoothstep(0.35, 1.0, vV));
          } else {
            float v = vV * uExt;
            float lf = uLower > 0.001 ? smoothstep(0.0, uLower, v) : 1.0;
            m = uStrength * vEnd * lf * (1.0 - smoothstep(uSoft.x, uSoft.y, v / vTop));
          }
          if (m < 0.002) discard;
          gl_FragColor = vec4(mix(vec3(1.0), uFactor, m), 1.0);
        }`,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    mesh.visible = false;
    group.add(mesh);
    return { mesh, geo, mat };
  });

  const _v = new THREE.Vector3();
  // stand one picture point on the ground plane; false when the ray never meets it
  function groundHit(camera, X, Y, out) {
    _v.set((X / PW) * 2 - 1, 1 - (Y / PH) * 2, 0.5).unproject(camera);
    _v.sub(camera.position);
    if (_v.y > -1e-6) return false;
    const t = (STRIP_Y - camera.position.y) / _v.y;
    if (t <= 0) return false;
    out.set(camera.position.x + _v.x * t, STRIP_Y, camera.position.z + _v.z * t);
    return true;
  }
  const lo = new THREE.Vector3(), hi = new THREE.Vector3();

  function update({ tf, mod, camera }) {
    for (let wi = 0; wi < TABLE.length; wi++) {
      const w = TABLE[wi], M = meshes[wi];
      const fr = w.frames;
      if (w.id !== mod.id || tf < fr[0][0] || tf > fr[fr.length - 1][0]) { M.mesh.visible = false; continue; }
      let i = 0;
      while (i < fr.length - 2 && tf > fr[i + 1][0]) i++;
      const A = fr[i], B = fr[i + 1];
      const t = Math.max(0, Math.min(1, (tf - A[0]) / (B[0] - A[0] || 1)));
      const strength = A[1] + (B[1] - A[1]) * t;
      if (!w.cache[i]) w.cache[i] = resample(A[2]);
      if (!w.cache[i + 1]) w.cache[i + 1] = resample(B[2]);
      const ca = w.cache[i], cb = w.cache[i + 1];
      if (w.pad) {
        // the round patch: middle of the line, half its height up; rim = 1.4 x the height
        const mid = 1;
        const cx = ca[mid * 3] + (cb[mid * 3] - ca[mid * 3]) * t;
        const cy = ca[mid * 3 + 1] + (cb[mid * 3 + 1] - ca[mid * 3 + 1]) * t;
        const h = ca[mid * 3 + 2] + (cb[mid * 3 + 2] - ca[mid * 3 + 2]) * t;
        const ccx = cx, ccy = cy - h * 0.5;
        const R = h * 1.4;
        const pos = M.geo.attributes.position.array;
        const aV = M.geo.attributes.aV.array;
        const aTop = M.geo.attributes.aTop.array;
        const aEnd = M.geo.attributes.aEnd.array;
        aV[0] = 0; aTop[0] = 1; aEnd[0] = 1;
        if (!groundHit(camera, ccx, ccy, lo)) { M.mesh.visible = false; continue; }
        pos[0] = lo.x; pos[1] = lo.y; pos[2] = lo.z;
        for (let r = 0; r < PRING.length; r++) {
          const rf = PRING[r];
          for (let k = 0; k < PSEG; k++) {
            const th = (k / PSEG) * Math.PI * 2;
            const rb = R * (1 + w.bumps * noiseRaw(rf * R * th, w.seed));
            const X = ccx + Math.cos(th) * rb * rf;
            const Y = ccy + Math.sin(th) * rb * rf;
            const vi = 1 + r * PSEG + k;
            aV[vi] = rf; aTop[vi] = 1; aEnd[vi] = 1;
            if (groundHit(camera, X, Y, lo)) {
              pos[vi * 3] = lo.x; pos[vi * 3 + 1] = lo.y; pos[vi * 3 + 2] = lo.z;
            } else {
              pos[vi * 3] = ccx; pos[vi * 3 + 1] = STRIP_Y; pos[vi * 3 + 2] = ccy;
            }
          }
        }
        M.mat.uniforms.uStrength.value = strength;
        M.mesh.visible = strength > 0.004;
        M.geo.attributes.position.needsUpdate = true;
        M.geo.attributes.aV.needsUpdate = true;
        M.geo.attributes.aTop.needsUpdate = true;
        M.geo.attributes.aEnd.needsUpdate = true;
        continue;
      }
      const pos = M.geo.attributes.position.array;
      const aV = M.geo.attributes.aV.array;
      const aTop = M.geo.attributes.aTop.array;
      const aEnd = M.geo.attributes.aEnd.array;
      // the interpolated line in picture pixels, and its arc length for the bumps and fades
      const px = new Float32Array(NS + 1), py = new Float32Array(NS + 1);
      const arc = new Float32Array(NS + 1);
      for (let s = 0; s <= NS; s++) {
        px[s] = ca[s * 3] + (cb[s * 3] - ca[s * 3]) * t;
        py[s] = ca[s * 3 + 1] + (cb[s * 3 + 1] - ca[s * 3 + 1]) * t;
        if (s) arc[s] = arc[s - 1] + Math.hypot(px[s] - px[s - 1], py[s] - py[s - 1]);
      }
      const topN = new Float32Array(NS + 1);
      for (let s = 0; s <= NS; s++) topN[s] = noiseRaw(arc[s], w.seed);
      const topB = new Float32Array(NS + 1);
      for (let s = 0; s <= NS; s++) {
        topB[s] = 0.25 * topN[Math.max(0, s - 1)] + 0.5 * topN[s] + 0.25 * topN[Math.min(NS, s + 1)];
      }
      // the ends: a file row whose strip begins at x 8 or less runs off the picture edge and
      // does not fade on the left
      const noLeft = w.edgeRule === 1 && px[0] <= 8;
      for (let s = 0; s <= NS; s++) {
        const h = ca[s * 3 + 2] + (cb[s * 3 + 2] - ca[s * 3 + 2]) * t;
        const endF = (noLeft ? 1 : smooth01((px[s] - px[0]) / w.leftFade)) * smooth01((px[NS] - px[s]) / w.rightFade);
        const top = 1 + w.bumps * topN[s];
        const okLo = groundHit(camera, px[s], py[s], lo);
        const okHi = groundHit(camera, px[s], py[s] - w.ext * h, hi);
        const a = s * 2, b = a + 1;
        if (okLo && okHi) {
          pos[a * 3] = lo.x; pos[a * 3 + 1] = lo.y; pos[a * 3 + 2] = lo.z;
          pos[b * 3] = hi.x; pos[b * 3 + 1] = hi.y; pos[b * 3 + 2] = hi.z;
        } else {
          const bx = okLo ? lo.x : 0, bz = okLo ? lo.z : 0;
          pos[a * 3] = bx; pos[a * 3 + 1] = STRIP_Y; pos[a * 3 + 2] = bz;
          pos[b * 3] = bx; pos[b * 3 + 1] = STRIP_Y; pos[b * 3 + 2] = bz;
        }
        aV[a] = 0; aV[b] = 1;
        aTop[a] = top; aTop[b] = top;
        const e = okLo && okHi ? endF : 0;
        aEnd[a] = e; aEnd[b] = e;
      }
      M.mat.uniforms.uStrength.value = strength;
      M.mesh.visible = strength > 0.004;
      M.geo.attributes.position.needsUpdate = true;
      M.geo.attributes.aV.needsUpdate = true;
      M.geo.attributes.aTop.needsUpdate = true;
      M.geo.attributes.aEnd.needsUpdate = true;
    }
  }
  return { group, update };
}