// T40/T44 (from outside the loop): the presents he has already passed, in the background. The
// original shows earlier things and the 2026 gate small in the background of S04 to S08, S11 and
// S15; ours were missing or popped in and out. This is ONE general helper: a table of measured
// entries (frame, x and y of the FOOT, width in pixels of 720 x 1280) becomes, per frame, the
// place and the scale of the thing.
//   - smooth between the frames (linear between entries);
//   - shown from 0.6 frames before the first entry to 0.6 frames after the last, otherwise far
//     below the snow (out of the picture and under the ground plane);
//   - the ray of the shot's own camera through the foot point meets the snow, but at most 24 m of
//     depth is taken (further than that the trees would hide the thing); the foot sits on the snow
//     there, so the thing always stands, never in the air;
//   - size = width in pixels x metres per pixel at that depth / natural width.
// They are scenery, not the named object of the shot: no gate measures them (keys.json has no box
// for them in these shots, and the cloth of the gate is ~0.3% of the frame, under the `extra`
// line's 1%).
import * as THREE from "three";

const H = 1280, W = 720, MAX_D = 24;

// natural widths of the things in the table (the gate's cloth is the measured 1.81 wide)
export const SCENERY_W = { banner2026: 1.81, banner2027: 1.81, snowman: 0.80, gift: 0.68, bell: 0.7, ball: 1 };

const v = new THREE.Vector3(), r = new THREE.Vector3(), u = new THREE.Vector3(), dir = new THREE.Vector3();

// T44: the balls of S15 (and from T99g the far balls of S13/S14) - glossy dark red with one
// cream band (reference frame 495: a maroon sphere with a specular glint and a cream stripe low
// round the body). Natural width 1 (the diameter); the group's origin is the foot, the ball sunk
// 0.03 into the snow the way the named things are, so the table's foot lands on the snow and
// nothing hovers.
export function makeSceneryBall() {
  const g = new THREE.Group();
  // T99g: the plain red ball, rebuilt from the task's turned profile - the old one was a sphere
  // whose gold cap hovered above it and whose cream band hid INSIDE the body. The turned body
  // (these radii at these heights, smooth in between) is widest (.5) at .34 and closes at .92;
  // the foot is the origin and the body starts at -.03, sunk into the snow as before.
  const ballMat = new THREE.MeshStandardMaterial({ color: "#4c0526", roughness: 0.22, metalness: 0 });
  ballMat.userData.fillT = 0.004;
  const prof = [[0.40, -0.03], [0.445, 0.06], [0.482, 0.18], [0.5, 0.34], [0.492, 0.48],
    [0.455, 0.62], [0.385, 0.74], [0.27, 0.85], [0.13, 0.905], [0, 0.92]];
  const curve = new THREE.SplineCurve(prof.map(([r, y]) => new THREE.Vector2(r, y)));
  const body = new THREE.Mesh(new THREE.LatheGeometry(curve.getPoints(48), 24), ballMat);
  body.castShadow = true;
  g.add(body);
  // the cream band: .15 high, its middle at .32, radius .507 at its upper edge and .500 at its
  // lower - just OUTSIDE the body there (the body is .494-.497 at those heights), so it wraps
  // the body and shows instead of hiding inside it
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.507, 0.500, 0.15, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: "#b39a70", roughness: 0.5, side: THREE.DoubleSide }),
  );
  band.position.y = 0.32;
  g.add(band);
  // the cap: a small cylinder, radius .085 at the top and .10 at the bottom, .15 high, its middle
  // at .965 - it SEATS on the body's shoulder (the body is ~.17 wide at .89) instead of hovering
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.10, 0.15, 12),
    new THREE.MeshStandardMaterial({ color: "#a89878", roughness: 0.34, metalness: 0.6 }),
  );
  cap.position.y = 0.965;
  g.add(cap);
  return g;
}

// table in, place and scale out at frame f of the shot's own camera
export function sceneryAt(spec, f, camera, naturalW) {
  // spec is either the table itself or a { w, table } spec (what the shots carry)
  const table = Array.isArray(spec) ? spec : spec.table;
  const n = table.length;
  if (!n) return { p: [0, -80, 0], s: 1, on: false };
  const first = table[0][0], last = table[n - 1][0];
  // T44: a spec may carry `hold` - the frame the window runs to instead of last + 0.6, for the
  // entries whose table stops before the original stops showing them (S15's ballA and ballC are
  // still in the original at f525, the shot's last frame, the cut to S16 is f526). The other S15
  // balls and the gate really do leave the original at f522-523, so they keep last + 0.6. Past
  // the last entry the place HOLDS.
  const end = spec && spec.hold != null ? spec.hold : last;
  if (f < first - 0.6 || f > end + 0.6) return { p: [0, -80, 0], s: 1, on: false };
  // smooth between the frames: linear between the entries, held at the ends
  let a = table[0], b = table[n - 1];
  for (let i = 0; i < n - 1; i++) if (f >= table[i][0] && f <= table[i + 1][0]) { a = table[i]; b = table[i + 1]; break; }
  if (f > last) { a = table[n - 1]; b = table[n - 1]; }
  const t = b[0] === a[0] ? 0 : (f - a[0]) / (b[0] - a[0]);
  const fx = a[1] + (b[1] - a[1]) * t, fy = a[2] + (b[2] - a[2]) * t, w = a[3] + (b[3] - a[3]) * t;
  // the ray of the camera through the foot pixel
  camera.updateMatrixWorld();
  r.setFromMatrixColumn(camera.matrixWorld, 0);
  u.setFromMatrixColumn(camera.matrixWorld, 1);
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  const aspect = W / H;
  dir.copy(camera.getWorldDirection(v)).addScaledVector(r, ((fx - W / 2) / (W / 2)) * tan * aspect).addScaledVector(u, ((H / 2 - fy) / (H / 2)) * tan).normalize();
  // where it meets the snow, at most MAX_D out - or the spec's own `cap` (T99g: the greatest
  // distance at which THIS thing may be placed instead of 24 m; the caps keep the stocking, the
  // snowman, the gate and the far ball of S13 behind the wreath). T40: a foot at or above the
  // horizon (the S06 gate stands on a far rise in the original) never meets the snow within the
  // cap; flattening such a foot to y 0 lands the whole gate behind the rider's head instead of
  // where the original shows it, so a capped ray keeps the height it has at the cap - at the
  // horizon that is a far rise, and the foot's own snow heap reads as the rise it stands on.
  const cap = Array.isArray(spec) ? MAX_D : (spec.cap ?? MAX_D);
  let d = cap;
  if (dir.y < -1e-4) d = Math.min(-camera.position.y / dir.y, cap);
  const fy0 = dir.y < -1e-4 && -camera.position.y / dir.y <= cap ? 0 : camera.position.y + dir.y * d;
  const p = [camera.position.x + dir.x * d, fy0, camera.position.z + dir.z * d];
  // metres per pixel at that depth
  const mpp = d * 2 * tan / H;
  return { p, s: w * mpp / (naturalW || SCENERY_W[table.natural] || 1), on: true };
}