// The rider as a stand-in: a tree of groups (root -> board, body -> head, arms) with the
// right proportions, so shots can pose it and T07/T08 can replace the shapes one by one.
// Standing upright on the board it is about 1.0 tall, the head about 45% of that.
import * as THREE from "three";

const C = {
  hood: "#3f4aa0", jacket: "#3d4a9e", face: "#a9765f", muzzle: "#8a5a44",
  pants: "#efe6d8", boots: "#2e3f8f", board: "#b0173c", silver: "#c9cdd5",
  ear: "#7a4a32", goggle: "#e8f0f8",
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

  // ---- head: hood, ears, headphones, face, goggles
  const head = new THREE.Group();
  head.position.y = 0.74;
  body.add(head);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.175, 20, 16), mat(C.hood, 0.85)));
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), mat(C.face, 0.9));
  face.position.set(0, -0.01, 0.07);
  head.add(face);
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.08), mat(C.muzzle, 0.9));
  muzzle.position.set(0, -0.03, 0.15);
  head.add(muzzle);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat(C.ear, 0.9));
    ear.position.set(s * 0.1, 0.145, -0.02);
    head.add(ear);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 14), mat(C.silver, 0.4));
    cup.rotation.z = Math.PI / 2;
    cup.position.set(s * 0.185, 0, 0);
    head.add(cup);
  }
  const goggleMat = new THREE.MeshStandardMaterial({ color: C.goggle, roughness: 0.15, transparent: true, opacity: 0.85 });
  const goggles = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), goggleMat);
  goggles.scale.set(1, 0.62, 0.55);
  goggles.position.set(0, 0.03, 0.09);
  head.add(goggles);

  return { root, head, body, board, arms, goggleMat };
}