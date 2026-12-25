import { track } from "../timeline.js";

// S06 135-169: bauble centre front, the rider behind it, then leaning on it as in S03; from 160
// it rides left upright, the bauble leaves right (165) and it pops off the snow at 167-169.
export default {
  id: "S06",
  // T15: spray at the carve (150) and a burst as it pops off the snow (167)
  fx: {
    groove: { w: 0.5 },
    spray: [{ f0: 146, f1: 158, n: 300, life: 18, size: 0.16, push: 2.0, lift: 0.9, grav: 2.6, lat: 0.8, turb: 1.3, op: 0.32, seed: 61 }],
    burst: [{ f: 167, n: 90, life: 22, size: 0.3, push: 1.2, lift: 2.0, op: 0.5, ground: true, seed: 62 }],
  },
  cast: ["rider", "bauble"],
  fov: 36,
  // T04: lens radius in world units at the focused plane: small for the close shots so the
  // subject stays sharp, large for the wide shots so the background goes soft (project.md)
  lens: 0.015,
  sky: { top: "#7f97a8" },
  snow: 1.03,
  cam: {
    pos: track([[135, [-0.29, 0.73, -1.16]], [138, [-0.14, 0.71, -0.87]], [144, [0.17, 0.77, 0.53]], [150, [0.26, 0.9, 1.49]], [156, [0.26, 0.89, 1.49]], [162, [0.26, 0.75, 1.49]], [169, [0.26, 0.6, 1.49]]]),
    look: track([[135, [-0.29, 0.28, -11.15]], [138, [-0.14, 0.26, -10.86]], [144, [0.17, 0.25, -9.46]], [150, [0.26, 0.16, -8.48]], [156, [0.26, 0.18, -8.48]], [162, [0.26, 0.55, -8.51]], [169, [0.26, 1.35, -8.48]]]),
  },
  place: { bauble: track([[135, [-0.3, 0, -4.85]], [156, [-0.3, 0, -4.85]], [165, [2.6, 0, -4.6]]]) },
  rider: {
    // T09 session 28: pos re-centred under the new lean (lean rotates the body about the root,
    // so +lean slides the head picture-right; the root moves back by ~0.53 rad * 0.74)
    // T10b session 38: recenter pass (fit-t02 --recenter, board boxes measured at 144-169):
    // root pos + boardOff only, every pose channel stays; 135 is covered and untouched
    pos: track([[135, [0.3, 0, -5.6]], [144, [0.53, -0.09, -5.74]], [150, [0.6, -0.1, -5.65]], [156, [0.73, -0.09, -5.59]], [162, [0.55, 0.06, -5.18]], [169, [0.38, 0.92, -5.51]]]),
    yaw: track([[135, 0], [144, -0.11], [150, -0.67], [156, 0.47], [162, -0.42], [169, 1.42]]),
    // T10c fit (out/fit-t10c-run2.txt, YXZ order); 135 is covered and keeps its old yaw as the
    // waypoint; 169 is the pop off the snow (the fit lifts it with pitch 0.41)
    boardYaw: track([[135, -0.46], [144, 2.3], [150, -0.88], [156, -2.97], [162, 0.74], [169, 1.51]]),
    boardRoll: track([[144, 0.25], [150, -0.21], [156, 0.41], [162, -0.37], [169, 0.28]]),
    // 164: flat waypoint (T10c sheet pass) - without it the 162->169 pop interpolation stands the
    // board on one end (8 deg steep) at 164, the last frame the ground gate samples before 165
    boardPitch: track([[144, 0.1], [150, -0.1], [156, -0.1], [162, 0.06], [164, 0.03], [169, 0.41]]),
    // T09 session 28 sheet: 144/150 lean harder onto the bauble (the original's torso is ~35 deg
    // over); 156 is the upright ride-left again (old 0.68 tilted the whole body into the pop).
    lean: track([[135, 0.1], [144, 0.52], [150, 0.56], [156, 0.4], [162, 0.01], [169, 0.2]]),
    // T09: 135-150 lean on the bauble with the left arm reaching and the right raised;
    // 156-169 arms folded in front while riding left and popping off the snow
    armL: track([[135, [0.8, 0, 0]], [144, [1.0, -0.5, 0]], [150, [1.0, -0.5, 0]], [156, [0.15, -1.25, -0.3]], [162, [0.15, -1.25, -0.3]], [169, [0.15, -1.25, -0.3]]]),
    // T09 session 28 sheet: 144 the right arm reaches DOWN-out to the hip (old 1.2/-0.5 read as a
    // horizontal stick); 150 the original raises it with the mitten beside the head (forward swing
    // lifts the apparent mitten in this camera); 156-169 folds tighten as before.
    armR: track([[135, [1.2, -0.4, 0]], [144, [1.0, -0.3, 0]], [150, [0.9, -0.9, 0]], [156, [0.15, -1.25, 0.3]], [162, [0.15, -1.25, 0.3]], [169, [0.15, -1.25, 0.3]]]),
    headTurn: track([[135, 0.2], [144, -0.1], [150, -0.1], [156, 0], [162, 0], [169, 0.2]]),
    headTilt: track([[135, 0], [144, -0.08], [150, -0.08], [156, -0.3], [162, 0.47], [169, 0.48]]),
    // T09 session 28 sheet: at 156 the old [-0.25,-0.1,-0.01] left the board detached under and
    // right of the boots; the original's board sits centred under them on the snow.
    // T10b session 38: recenter pass (boots ride the board since T10b, so boardOff moves board+boots
    // together and the leg bridge follows; y is corrected by the ground trick, not here)
    // T10c fit (out/fit-t10c-run2.txt): the board centred under the boots at the fitted offsets
    boardOff: track([[144, [-0.04, 0.0, -0.34]], [150, [-0.17, -0.12, -0.34]], [156, [-0.33, 0.05, 0.5]], [162, [0.12, -0.01, 0.11]], [169, [-0.44, -0.08, -0.02]]])
  },
  decor: [
    // T06 session 23: the original's cluster sits LEFT of the props at every key; the row was
    // centred on x 0 and put trees at the picture-right where the original has open snow
    { t: "tree", p: [-7.5, -11], s: 1.4 }, { t: "tree", p: [-5.5, -13], s: 1.2 }, { t: "tree", p: [-2.5, -14], s: 1.5 },
    { t: "tree", p: [-0.2, -12], s: 1.3 }, { t: "tree", p: [1.6, -14], s: 1.2 },
    { t: "hill", p: [6, -26], s: 5 }, { t: "hill", p: [-6, -30], s: 4 },
  ],
};