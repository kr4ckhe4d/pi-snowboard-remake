// T75 PART 4: the hat - a plain cone-like ribbed crimson crown rising out of a thick white
// ribbed brim that carries "Qwen4-Max" in dark brown, and a fluffy white pompom on top.
// B = .352 is half the brim's width; every other number is a part of B. In S11 the whole thing
// leans .15 towards the camera, turned about its front edge (z .33), built into the model.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { withLabel } from "./props.js";
import { TURNED, knitTexture, fluffyTexture } from "./kit.js";
import { makeRng } from "../rng.js";
import { toTexture, textCanvas } from "./canvas.js";

const B = 0.352;

// the chance depth of each rib (.5 to 1.4 of the given depth), one per rib
function ribDepths(n, depth, seed) {
  const rng = makeRng(seed);
  const ch = Array.from({ length: n }, () => rng.range(0.5, 1.4));
  // s359: the index wraps - at the seam a finite-difference probe calls rib(th - eps) with
  // th < 0 and floor gives -1, which read ch[-1] = undefined and put NaN normals in the mesh
  // (black bloom tiles over S11). The modulo is applied twice so -1 becomes n - 1.
  return th => 1 - depth * ch[((Math.floor(th / (Math.PI * 2 / n)) % n) + n) % n] * (0.5 + 0.5 * Math.cos(n * th));
}

export function makeBeanie() {
  const g = new THREE.Group();
  // the lean: about the front edge (z .33) towards the camera, then the model in parts of B
  const lean = new THREE.Group();
  lean.position.set(0, 0, 0.33);
  lean.rotation.x = 0.15;
  const upright = new THREE.Group();
  upright.position.set(0, 0, -0.33);
  const part = new THREE.Group();
  part.scale.setScalar(B);
  lean.add(upright);
  upright.add(part);
  g.add(lean);

  // the brim: a closed turned ring, 56 round ribs of .020 times a chance from .5 to 1.4
  // T77c PART 0: 448 sides - a rib needs 8 sides of its own or 56 ribs alias into a few broad
  // folds (kit.js); the crown below takes 320 for its 40
  const brimMat = new THREE.MeshStandardMaterial({ color: "#a2968d", roughness: 0.95 });
  brimMat.userData.fillT = 0.095;
  brimMat.userData.fillCol = "#c4b6ac";
  const brimBump = knitTexture(41, 24);
  brimMat.bumpMap = brimBump;
  brimMat.bumpScale = 0.012;
  const brim = new THREE.Mesh(TURNED(
    [[.86, -.02], [.93, -.01], [.975, .03], [.995, .12], [1.0, .32], [.995, .52], [.975, .62], [.93, .672], [.86, .68], [.80, .64], [.78, .45], [.775, .10], [.80, -.02]],
    { sides: 448, rows: 72, closed: true, rib: ribDepths(56, 0.020, 57) },
  ), brimMat);
  part.add(brim);

  // the crown: from y .60, 1.10 high, radius .905 x (1 - t^2.5)^.4545, 40 ribs of .030 the same
  // way; its open bottom hides inside the brim
  // s357: noCut removed and the fill's blue raised (#580026 -> #580030) against the alike
  // gate's quadrants at f392: the shade side had no blue (1-13 vs the original's 15-24);
  // the cut darkens it toward #5c182a (replica d 6.7 -> 6.0, out/t75/alike.py)
  const crownMat = new THREE.MeshStandardMaterial({ color: "#3a031c", roughness: 0.95 });
  // no cut removed (s357): the albedo cut darkens the shade side toward the original's #5c182a
  crownMat.userData.fillT = 0.015;
  crownMat.userData.fillCol = "#580030";
  const crownBump = knitTexture(43, 40);
  crownMat.bumpMap = crownBump;
  crownMat.bumpScale = 0.0132;
  const prof = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    prof.push([i === 32 ? 0 : 0.905 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.5)), 0.4545), 0.60 + 1.10 * t]);
  }
  const crown = new THREE.Mesh(TURNED(prof, { sides: 320, rows: 64, rib: ribDepths(40, 0.030, 59) }), crownMat);
  part.add(crown);

  // the pompom: a smooth ball, fluffy by the height picture below (T77c: the geometric lumps
  // rendered smooth at picture size), half sizes .335 wide and .30 high at y 1.88
  const pomMat = new THREE.MeshStandardMaterial({ color: "#c4b8b4", roughness: 1 });
  pomMat.userData.fillT = 0.12;
  pomMat.bumpMap = fluffyTexture(77);
  pomMat.bumpScale = 2;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), pomMat);
  pom.scale.set(0.335, 0.30, 0.335);
  pom.position.y = 1.88;
  part.add(pom);

  // "Qwen4-Max" fills the whole width of its picture (T77c: at f372 it runs x 120 to x 365, the
  // old 0.88 share on a 72-side-wrapped 2.42 rad arc left it at 143 to 319)
  const tagMat = new THREE.MeshBasicMaterial({
    map: toTexture(textCanvas(TEXTS.beanie, { aspect: (1.028 * 2.06) / 0.392, color: "#ffffff", weight: 800, widthShare: 0.99, fill: 0.96 })),
    transparent: true, toneMapped: false, depthWrite: false, side: THREE.FrontSide,
  });
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(1.028, 1.028, 0.392, 48, 1, true, -1.03, 2.06), tagMat);
  tag.position.y = 0.375;
  part.add(tag);
  withLabel(part, tag, "#4a2218", new THREE.Color().setRGB(1.45, 1.36, 0.92));
  g.userData.label = part.userData.label;
  return g;
}