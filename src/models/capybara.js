// The rider as a stand-in: a tree of groups (root -> board, body -> head, arms) with the
// right proportions, so shots can pose it and T07/T08 can replace the shapes one by one.
// Standing upright on the board it is about 1.0 tall, the head about 45% of that.
import * as THREE from "three";

const C = {
  hood: "#47509f", jacket: "#3d4a9e", face: "#b98a68", muzzle: "#976649",
  pants: "#efe6d8", boots: "#2e3f8f", board: "#b0173c", silver: "#dfe3e9",
  ear: "#8a5a3c", tuft: "#6e4530", goggle: "#eef3f8", lens: "#dfe9f2",
  dash: "#4a3a30", carve: "#6e4531", cyan: "#35e0e8",
};
const mat = (color, rough = 0.75) => new THREE.MeshStandardMaterial({ color, roughness: rough });

// T03d: the stand-in read ~15% small against the measured boxes (head 0.84, body 0.90, board 0.80);
// scale the whole rig up about the board so head/body/board centred nearer 1.0.
const RIDER_SCALE = 1.15;

export function makeCapybara() {
  const root = new THREE.Group();
  root.scale.setScalar(RIDER_SCALE);

  // ---- board: crimson, both ends turned up (rocker) so the side-on silhouette has real height
  // like the original; a touch shorter than 1.0 so spin frames don't read too big.
  const board = new THREE.Group();
  const deckMat = mat(C.board, 0.45);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.045, 0.21), deckMat);
  deck.position.y = 0.03;
  board.add(deck);
  for (const s of [-1, 1]) {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.21), deckMat);
    tip.position.set(s * 0.33, 0.075, 0);
    tip.rotation.z = s * 0.6; // ends turn up
    board.add(tip);
  }
  root.add(board);

  // ---- body: the rider without the board, head included
  const body = new THREE.Group();
  body.position.y = 0.07;
  root.add(body);

  const bootMat = mat(C.boots, 0.6);
  for (const s of [-1, 1]) {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.2), bootMat);
    boot.position.set(s * 0.12, 0.06, 0);
    body.add(boot);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.12, 4, 10), mat(C.pants, 0.9));
    leg.position.set(s * 0.12, 0.22, 0);
    body.add(leg);
  }
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.18, 6, 14), mat(C.jacket, 0.8));
  torso.position.y = 0.45;
  body.add(torso);

  const armMat = mat(C.jacket, 0.8);
  const arms = {};
  for (const [name, s] of [["armL", -1], ["armR", 1]]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.17, 0.54, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 4, 10), armMat);
    upper.position.y = -0.14;
    arm.add(upper);
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(C.boots, 0.8));
    mitten.position.y = -0.3;
    arm.add(mitten);
    arm.rotation.z = s * 0.16; // arms hang close to the body, as in the clip
    body.add(arm);
    arms[name] = arm;
  }

  // ---- head (T07): hood dome + rim, clay face, big rounded muzzle with carved T,
  // dash eyes, round ears, 3-finger tuft, silver cups with cyan rings, transparent goggles.
  const head = new THREE.Group();
  head.position.y = 0.74;
  body.add(head);

  const hoodMat = mat(C.hood, 0.85);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.175, 24, 18), hoodMat);
  hood.scale.set(1.0, 1.02, 0.98);
  hood.position.set(0, 0.005, -0.03);
  head.add(hood);
  // rim of the hood around the face opening (hides the face/hood seam); wide hole so the
  // face fills the opening like the reference, not a narrow slit
  const hoodRim = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.026, 10, 28), hoodMat);
  hoodRim.position.set(0, -0.005, 0.095);
  head.add(hoodRim);

  const face = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 16), mat(C.face, 0.9));
  face.scale.set(0.98, 1.0, 0.85);
  face.position.set(0, -0.005, 0.07);
  head.add(face);

  // muzzle: big darker rounded mass on the lower face, carved T (bar + stem) in a darker tone
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), mat(C.muzzle, 0.9));
  muzzle.scale.set(1.02, 0.95, 0.6);
  muzzle.position.set(0, -0.045, 0.15);
  head.add(muzzle);
  const carveMat = mat(C.carve, 0.9);
  const tBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.06, 4, 8), carveMat);
  tBar.rotation.z = Math.PI / 2;
  tBar.position.set(0, 0.0, 0.198);
  head.add(tBar);
  const tStem = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.07, 4, 8), carveMat);
  tStem.position.set(0, -0.045, 0.205);
  head.add(tStem);

  // eyes: two small dark dashes, calm and a little smug
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.032, 4, 8), mat("#3a2d25", 0.8));
    eye.rotation.z = Math.PI / 2 + s * 0.08;
    eye.position.set(s * 0.06, 0.05, 0.175);
    head.add(eye);
  }

  // ears: round brown on the hood top; tuft: three small fingers between them
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), mat(C.ear, 0.9));
    ear.scale.set(1, 1, 0.8);
    ear.position.set(s * 0.1, 0.145, -0.03);
    head.add(ear);
  }
  for (const [dx, rz] of [[-0.028, 0.5], [0, 0], [0.028, -0.5]]) {
    const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.03, 4, 8), mat(C.tuft, 0.9));
    t.position.set(dx, 0.185, -0.01);
    t.rotation.z = rz;
    head.add(t);
  }

  // headphones: silver cups with a pale-cyan ring on the outer face
  const cupMat = mat(C.silver, 0.35);
  const ringMat = new THREE.MeshStandardMaterial({
    color: "#bfeef2", roughness: 0.3, emissive: new THREE.Color(C.cyan), emissiveIntensity: 0.25,
  });
  for (const s of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.05, 16), cupMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(s * 0.185, 0, -0.005);
    head.add(cup);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.009, 8, 24), ringMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(s * 0.212, 0, -0.005);
    head.add(ring);
  }

  // goggles: transparent lens (eyes read through it), pale rim, strap over the hood
  const goggleMat = new THREE.MeshStandardMaterial({
    color: C.lens, roughness: 0.25, transparent: true, opacity: 0.16, depthWrite: false,
  });
  // lens: a shallow eye-band visor, clearly in front of the face so the transparent
  // surface never tangents (tangent transparent surfaces patch the face)
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 14), goggleMat);
  lens.scale.set(0.95, 0.5, 0.48);
  lens.position.set(0, 0.04, 0.128);
  head.add(lens);
  const gRim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.008, 8, 32), mat(C.goggle, 0.3));
  gRim.scale.set(0.95, 0.5, 1);
  gRim.position.set(0, 0.04, 0.128);
  {
    const pos = gRim.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, pos.getZ(i) - 0.8 * x * x);
    }
    gRim.geometry.computeVertexNormals();
  }
  head.add(gRim);

  return { root, head, body, board, arms, goggleMat };
}