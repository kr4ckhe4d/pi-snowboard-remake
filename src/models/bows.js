// T18f look batch: ONE ribbon-bow recipe for gift, bell and wreath, so a bow reads as ribbon and
// not like a disc or a ring (the outside reviewer's recipe, 26 December). A loop is ONE band of
// ribbon swept along a smooth curve through the given points, 40 steps along, 8 across:
//   - the ribbon's width lies along (0, -sin b, cos b), made perpendicular to the curve at every
//     step; it bulges by 0.12 of its width in the middle;
//   - near the knot (first and last fifth of the curve) three folds of 0.10 of the width run
//     along it;
//   - the width along the curve t = 0..1 is W x (0.34 + 0.66 sin(pi t)^0.7): narrow at the knot,
//     broad outside.
// The second loop is mirrored. The knot is a ball squeezed to the given half axes with grooves
// that run up and down. Two tails are bands too: 0.45 of their width at the knot, full after half
// the way, end cut in as a V. Both sides drawn, computed normals.
import * as THREE from "three";
import { mat } from "./props.js";

const STEPS = 40, ACROSS = 8;

// one swept band; vcut (0 for loops) pulls the end middle back into a V notch
function band(curve, W, b, vcut = 0) {
  const w0 = new THREE.Vector3(0, -Math.sin(b), Math.cos(b));
  const pos = [], idx = [];
  const P = new THREE.Vector3(), T = new THREE.Vector3(), w = new THREE.Vector3(), nrm = new THREE.Vector3();
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    curve.getPoint(t, P);
    curve.getTangent(t, T);
    w.copy(w0).addScaledVector(T, -w0.dot(T)).normalize();
    nrm.crossVectors(T, w).normalize();
    const wT = W * (0.34 + 0.66 * Math.pow(Math.sin(Math.PI * t), 0.7));
    const bulge = 0.12 * wT * (0.3 + 0.7 * Math.sin(Math.PI * t));
    const win = t < 0.2 || t > 0.8 ? Math.min(1, Math.min(t, 1 - t) / 0.2) : 0;
    const folds = 0.1 * wT * win;
    const back = vcut * Math.max(0, (t - 0.8) / 0.2);
    for (let j = 0; j <= ACROSS; j++) {
      const u = j / ACROSS;
      const off = (u - 0.5) * wT;
      const bump = bulge * Math.sin(Math.PI * u) + folds * Math.sin(3 * Math.PI * u);
      const pull = back * (1 - Math.abs(2 * u - 1));
      pos.push(
        P.x + w.x * off + nrm.x * bump - T.x * pull,
        P.y + w.y * off + nrm.y * bump - T.y * pull,
        P.z + w.z * off + nrm.z * bump - T.z * pull,
      );
    }
  }
  for (let i = 0; i < STEPS; i++) {
    for (let j = 0; j < ACROSS; j++) {
      const a = i * (ACROSS + 1) + j, c = a + ACROSS + 1;
      idx.push(a, c, a + 1, a + 1, c, c + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// a ball squeezed to the half axes, with grooves that run up and down
function knotGeo(hx, hy, hz) {
  const g = new THREE.SphereGeometry(1, 28, 18);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const az = Math.atan2(z, x);
    const f = 1 + 0.09 * Math.cos(8 * az) * (1 - y * y);
    p.setXYZ(i, x * f * hx, y * hy, z * f * hz);
  }
  g.computeVertexNormals();
  return g;
}

// spec: loop = absolute points of one loop (the caller scales them by L/H/D), W, b,
// knot = [hx, hy, hz], tails = { pts, W, b }, color, rough
export function makeRibbonBow(spec) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: spec.color, roughness: spec.rough, side: THREE.DoubleSide });
  const loopCurve = (s) => new THREE.CatmullRomCurve3(spec.loop.map(([x, y, z]) => new THREE.Vector3(s * x, y, z)), false, "catmullrom", 0.5);
  for (const s of [-1, 1]) g.add(new THREE.Mesh(band(loopCurve(s), spec.W, spec.b), m));
  if (spec.tails) {
    const tailCurve = (s) => new THREE.CatmullRomCurve3(spec.tails.pts.map(([x, y, z]) => new THREE.Vector3(s * x, y, z)), false, "catmullrom", 0.5);
    for (const s of [-1, 1]) g.add(new THREE.Mesh(band(tailCurve(s), spec.tails.W, spec.tails.b, 0.5 * spec.tails.W), m));
  }
  g.add(new THREE.Mesh(knotGeo(spec.knot[0], spec.knot[1], spec.knot[2]), m));
  return g;
}

export const bowMat = (color, rough) => mat(color, rough);