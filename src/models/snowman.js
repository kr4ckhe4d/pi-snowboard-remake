// T75 PART 2: the snowman - ONE turned body (a single smooth shape, no three balls), a round
// head, a knitted crimson hat tilted back with two wavy stripes of snow and a lumpy pompom, a
// knitted scarf with a fringed end hanging over his belly, coal eyes/smile/buttons, a carrot nose
// and dark twig arms: "Qwen3.6" in gold on the scarf. All numbers are parts of his height above
// the snow and the model is raised by .0929 parts; the whole figure is turned .19 to the viewer's
// left. s358: the task's 1 part = .8124 units rendered him x0.74-0.77 of the original's size at
// S04 (probe out/t75/snowprobe.js); 1 part = 1.08 units (the task's x1.33) makes his ~1.197 units
// stand, the original's ~1.15-1.21, and the S04 size tracks read x1 at every frame. The older
// fitted tracks (s05 .75, s09 1.2, s10 .615/.692/.608) are divided by 1.33 so those renders hold.
import * as THREE from "three";
import { TEXTS } from "../labels.js";
import { withLabel } from "./props.js";
import { TURNED, knitTexture, mottleTexture, fluffyTexture } from "./kit.js";
import { makeCanvas, toTexture, textCanvas, drawSnowflake } from "./canvas.js";

const PART = 1.08;

// a swept band of rectangular section along a path (the scarf's hanging end): width along W,
// thickness along N, closed ends, winding fixed by its own signed volume
function sweepBand(path, width, thick, widthDir) {
  const pts = path.map(([y, z]) => new THREE.Vector3(path[0] ? 0.16 : 0, y, z));
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
  const steps = 32;
  const pos = [], ix = [];
  const P = new THREE.Vector3(), T = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3();
  const rings = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    curve.getPoint(t, P);
    curve.getTangent(t, T);
    W.copy(widthDir).addScaledVector(T, -widthDir.dot(T)).normalize();
    N.crossVectors(T, W).normalize();
    if (N.dot(new THREE.Vector3(P.x, 0, P.z)) < 0) N.negate();
    const ring = [];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      ring.push(new THREE.Vector3(
        P.x + W.x * a * width / 2 + N.x * b * thick / 2,
        P.y + W.y * a * width / 2 + N.y * b * thick / 2,
        P.z + W.z * a * width / 2 + N.z * b * thick / 2,
      ));
    }
    rings.push(ring);
  }
  for (const r of rings) for (const v of r) pos.push(v.x, v.y, v.z);
  for (let i = 0; i < steps; i++) for (let j = 0; j < 4; j++) {
    const a = i * 4 + j, b = i * 4 + (j + 1) % 4, c = b + 4, d = a + 4;
    ix.push(a, b, c, a, c, d);
  }
  // end caps
  const cap = (ring, flipIt) => {
    const base = pos.length / 3;
    for (const v of ring) pos.push(v.x, v.y, v.z);
    if (flipIt) ix.push(base, base + 1, base + 2, base, base + 2, base + 3);
    else ix.push(base, base + 2, base + 1, base, base + 3, base + 2);
  };
  cap(rings[0], true);
  cap(rings[steps], false);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

// the snow's own surface at a height of the turned body (the buttons sit on it)
function bodyRadius(y, prof) {
  for (let i = 0; i < prof.length - 1; i++) {
    const [r0, y0] = prof[i], [r1, y1] = prof[i + 1];
    if (y >= y0 && y <= y1) return r0 + (r1 - r0) * (y - y0) / (y1 - y0);
  }
  return 0;
}

export function makeSnowman() {
  const g = new THREE.Group();
  const part = new THREE.Group();
  part.scale.setScalar(PART);
  part.position.y = 0.0929 * PART;
  const fig = new THREE.Group();
  fig.rotation.y = -0.19;
  part.add(fig);
  g.add(part);

  const snow = new THREE.MeshStandardMaterial({ color: "#a298aa", roughness: 0.93 });
  snow.userData.fillT = 0.15;
  snow.userData.fillCol = "#b0a8b8";
  snow.userData.noCut = true;
  const mottle = mottleTexture(21, 70);
  snow.bumpMap = mottle;
  snow.bumpScale = 0.02;

  // the body: one turned shape, uneven by 1 %
  const prof = [[0, -.06], [.12, -.058], [.165, -.035], [.205, 0], [.248, .035], [.280, .09], [.292, .17], [.287, .24], [.270, .29], [.241, .348], [.20, .40], [.13, .45], [0, .47]];
  const body = new THREE.Mesh(TURNED(prof, {
    sides: 72, rows: 96,
    rib: (th, y) => 1 + 0.01 * (0.5 * Math.sin(3 * th + 0.7) + 0.3 * Math.sin(7 * th + y * 11) + 0.2 * Math.sin(13 * th + 2.1)),
  }), snow);
  fig.add(body);

  // the head
  const head = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), snow);
  head.scale.set(0.197, 0.170, 0.190);
  head.position.y = 0.636;
  fig.add(head);
  const headZ = (x, y) => 0.190 * Math.sqrt(Math.max(0, 1 - (x / 0.197) ** 2 - ((y - 0.636) / 0.170) ** 2));

  // the knitted hat: a group at y .635, tilted back .47, its right side .09 lower
  const knitTex = knitTexture(31, 26);
  const knit = new THREE.MeshStandardMaterial({ color: "#3a0318", roughness: 0.92 });
  knit.userData.noCut = true;
  knit.userData.fillT = 0.012;
  knit.userData.fillCol = "#5a0028";
  knit.bumpMap = knitTex;
  knit.bumpScale = 0.012;
  const hat = new THREE.Group();
  hat.position.y = 0.635;
  hat.rotation.set(-0.47, 0, 0.21);
  fig.add(hat);
  const rim = new THREE.Mesh(TURNED(
    [[.192, -.012], [.206, -.004], [.216, .022], [.217, .062], [.210, .095], [.197, .108]],
    { sides: 72, rows: 40, rib: th => 1 + 0.01 * Math.sin(44 * th) },
  ), knit);
  const domeR = y => 0.199 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (y - 0.085) / 0.222), 2.15)), 0.49);
  const domeProf = [];
  for (let i = 0; i <= 24; i++) {
    const y = 0.085 + (0.307 - 0.085) * (i / 24);
    domeProf.push([i === 24 ? 0 : domeR(y), y]);
  }
  const dome = new THREE.Mesh(TURNED(domeProf, { sides: 72, rows: 48, rib: th => 1 + 0.008 * Math.sin(40 * th + 0.5) }), knit);
  hat.add(rim, dome);
  // two thin uneven stripes of snow round the dome, waving .0035
  const white = new THREE.MeshStandardMaterial({ color: "#cfc4c8", roughness: 0.9 });
  white.userData.fillT = 0.12;
  for (const [sy, tube, ph] of [[0.126, 0.0072, 0.4], [0.194, 0.0066, 2.2]]) {
    const sp = [];
    const r0 = domeR(sy) + 0.001;
    for (let i = 0; i < 64; i++) {
      const th = (i / 64) * Math.PI * 2;
      sp.push(new THREE.Vector3(Math.cos(th) * r0, sy + 0.0035 * Math.sin(7 * th + ph), Math.sin(th) * r0));
    }
    hat.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp, true), 96, tube, 6, true), white));
  }
  // the pompom: a smooth ball, fluffy by the height picture (T77c PART 0)
  const pomMat = new THREE.MeshStandardMaterial({ color: "#cfc4c8", roughness: 0.9 });
  pomMat.userData.fillT = 0.12;
  pomMat.bumpMap = fluffyTexture(78);
  pomMat.bumpScale = 2;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.071, 24, 18), pomMat);
  pom.position.y = 0.352;
  hat.add(pom);

  // the scarf: a turned ring at y .458, leaning forward .10, its right side up .065
  const scarf = new THREE.Group();
  scarf.position.y = 0.458;
  scarf.rotation.set(0.10, 0, -0.13);
  fig.add(scarf);
  const ring = new THREE.Mesh(TURNED(
    [[.165, -.080], [.205, -.090], [.234, -.072], [.244, -.026], [.243, .020], [.232, .054], [.205, .075], [.150, .080], [.120, .060], [.100, .030], [.090, -.020], [.115, -.060]],
    { sides: 72, rows: 72, closed: true },
  ), knit);
  scarf.add(ring);
  // the name lies on the scarf: a cylinder of radius .2555, .150 high, 1.74 wide
  const tagMat = new THREE.MeshBasicMaterial({
    map: toTexture(textCanvas(TEXTS.snowman, { aspect: (0.2555 * 1.74) / 0.150, color: "#ffffff" })),
    transparent: true, toneMapped: false, depthWrite: false, side: THREE.FrontSide,
  });
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.2555, 0.2555, 0.150, 28, 1, true, -0.87, 1.74), tagMat);
  scarf.add(tag);
  // T99d: the lit name is (1.12 .77 .26) in linear light handed to withLabel, before applyGlow's
  // factor 1 + 1.4 g
  withLabel(scarf, tag, "#e6c79a", new THREE.Color().setRGB(1.12, 0.77, 0.26));
  g.userData.label = scarf.userData.label;

  // the end hangs .62 to his left over the belly, with eight tassels and one faint snowflake.
  // s358: the top sits BELOW the name band (scarf y .383-.533, its right edge ~.35) so the end
  // emerges from under the band's right edge like the original's and clears the glyphs; the old
  // top .410 covered the right third of "Qwen3.6".
  const endPath = [[.372, .232], [.340, .248], [.300, .268], [.245, .290], [.185, .300], [.140, .302]];
  const end = new THREE.Mesh(sweepBand(endPath, 0.184, 0.013, new THREE.Vector3(0.862, 0, -0.507)), knit);
  fig.add(end);
  const twigMat = new THREE.MeshStandardMaterial({ color: "#281114", roughness: 0.9 });
  for (let i = 0; i < 8; i++) {
    const o = (i / 7 - 0.5) * 0.16;
    const x = 0.16 + 0.862 * o, z = 0.302 - 0.507 * o;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0085, 0.050, 6), knit);
    t.position.set(x, 0.125, z);
    fig.add(t);
  }
  const fc = makeCanvas(128, 128);
  const fg = fc.getContext("2d");
  fg.globalAlpha = 0.5;
  drawSnowflake(fg, 64, 64, 52, "#e8b8c8", 0.3);
  const flake = new THREE.Mesh(
    new THREE.PlaneGeometry(0.11, 0.11),
    new THREE.MeshStandardMaterial({ map: toTexture(fc), transparent: true, roughness: 0.9, depthWrite: false }),
  );
  flake.position.set(0.16 + 0.862 * 0.01, 0.288, 0.291 - 0.507 * 0.01);
  flake.lookAt(flake.position.x + 0.5, 0.288, flake.position.z + 0.86);
  fig.add(flake);

  // the face: coal eyes, a six-dot smile, the carrot nose, three buttons
  const coal = new THREE.MeshStandardMaterial({ color: "#0c0a0c", roughness: 0.4 });
  coal.userData.fillT = 0.004;
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.0195, 12, 10), coal);
    e.position.set(s * 0.070, 0.662, headZ(s * 0.070, 0.662) - 0.006);
    fig.add(e);
  }
  for (const [x, y] of [[-.085, .588], [-.056, .560], [-.022, .545], [.022, .545], [.056, .561], [.083, .589]]) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 10, 8), coal);
    d.position.set(x, y, headZ(x, y) - 0.004);
    fig.add(d);
  }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.027, 0.060, 12), new THREE.MeshStandardMaterial({ color: "#b0664a", roughness: 0.7 }));
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.614, headZ(0, 0.614) + 0.020);
  fig.add(nose);
  for (const y of [0.320, 0.219, 0.110]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.0235, 12, 10), coal);
    b.position.set(0, y, bodyRadius(y, prof) - 0.008);
    fig.add(b);
  }

  // the arms: dark twigs at z .03, three fingers each
  const seg = (a, b, r1, r2) => {
    const va = new THREE.Vector3(a[0], a[1], 0.03), vb = new THREE.Vector3(b[0], b[1], 0.03);
    const dir = vb.clone().sub(va);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, dir.length(), 8), twigMat);
    m.position.copy(va).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    fig.add(m);
  };
  seg([-0.215, 0.335], [-0.318, 0.443], 0.0115, 0.0085);
  seg([-0.318, 0.443], [-0.327, 0.522], 0.0078, 0.0058);
  seg([-0.318, 0.443], [-0.378, 0.500], 0.0078, 0.0058);
  seg([-0.318, 0.443], [-0.374, 0.446], 0.0078, 0.0058);
  seg([0.200, 0.355], [0.300, 0.450], 0.0115, 0.0085);
  seg([0.300, 0.450], [0.305, 0.508], 0.0078, 0.0058);
  seg([0.300, 0.450], [0.371, 0.502], 0.0078, 0.0058);
  seg([0.300, 0.450], [0.367, 0.446], 0.0078, 0.0058);

  return g;
}