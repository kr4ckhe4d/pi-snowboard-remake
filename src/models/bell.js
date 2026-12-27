// T76 PART 1: the bell - a wide shallow bowl of a rim, a slim body and a round head, turned
// through the measured outline (80 sides); the gold is a mirror WITHOUT a white spot of the sun:
// soft sky and sun light (Lambert, #54451f) with 74 % of a painted picture of the surroundings
// laid over it, so no metalness and no envMap. A velvet bow of two cushions and two notched
// tails, two holly leaves folded along a lighter middle line and one dull berry, a crimson word
// band with lighter edges and flat swallowtails behind. Whole model x .874 and raised by .036.
// FAR OFF (S10 from f338, S11) the original's bell is another, rounder bronze one with a knob,
// no bow, leaves, band or name: both live in ONE inner group each and main.js switches the two
// direct children of the returned group anew for every picture.
import * as THREE from "three";
import { TURNED, RIBBON } from "./kit.js";
import { TEXTS } from "../labels.js";
import { withLabel } from "./props.js";
import { makeCanvas, toTexture, textCanvas } from "./canvas.js";

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// the gold's painted picture of the surroundings, 512 x 256: a sky-to-snow gradient with five
// soft dark brown patches and one faint red one (the rider's reflection), then 26 % of #54451f
// laid under it so the surface still takes the soft light of its base colour
function goldCanvas() {
  const c = makeCanvas(512, 256);
  const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 256);
  for (const [v, col] of [[0, "#a8945f"], [.25, "#cdb97e"], [.40, "#fff2cc"], [.49, "#cdb681"],
    [.56, "#83693a"], [.68, "#cbb585"], [.82, "#98804c"], [1, "#5f4a26"]]) gr.addColorStop(v, col);
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  const patch = (x, y, hx, hy, col, strength) => {
    g.save();
    g.translate(x, y);
    g.scale(hx, hy);
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    rg.addColorStop(0, `rgba(${col},${strength})`);
    rg.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = rg;
    g.beginPath();
    g.arc(0, 0, 1, 0, 7);
    g.fill();
    g.restore();
  };
  const dark = "66,50,26";
  [[40, 38], [140, 20], [222, 42], [330, 22], [425, 40]].forEach(([x, hx], i) => {
    patch(x, 118, hx, 62, dark, [.82, .66, .82, .66, .80][i]);
  });
  patch(225, 140, 16, 40, "120,30,34", .55);
  // 74 % of the picture over 26 % of the base colour
  const img = g.getImageData(0, 0, 512, 256);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = d[i] * 0.74 + 0x54 * 0.26;
    d[i + 1] = d[i + 1] * 0.74 + 0x45 * 0.26;
    d[i + 2] = d[i + 2] * 0.74 + 0x1f * 0.26;
  }
  g.putImageData(img, 0, 0);
  return c;
}

// a bow cushion: a pillow `len` long and `hgt` high growing along +x from the knot, full at the
// outer end (height share .36 + .64 u^.8), corners rounded (a superellipse), a few soft folds
// towards the knot
function cushion(len, hgt, thick) {
  const nu = 26, nv = 14;
  const pos = [], ix = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu;
    const hh = (hgt / 2) * (0.36 + 0.64 * Math.pow(u, 0.8));
    const hw = thick / 2;
    const fold = 1 + 0.10 * Math.sin(u * 24 + 0.7) * Math.max(0, 1 - u * 3);
    for (let j = 0; j <= nv; j++) {
      const th = (j / nv) * Math.PI * 2;
      const cs = Math.cos(th), sn = Math.sin(th);
      const e = 2 / 3; // superellipse exponent: rounded corners
      pos.push(u * len,
        hh * Math.sign(cs) * Math.pow(Math.abs(cs), e) * fold,
        hw * Math.sign(sn) * Math.pow(Math.abs(sn), e) * fold);
    }
  }
  const row = nv + 1;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * row + j, b = a + row, c2 = b + 1, d = a + 1;
    ix.push(a, b, c2, a, c2, d);
  }
  // caps at both ends so no open hole shows
  const c0 = pos.length / 3; pos.push(0, 0, 0);
  const c1 = pos.length / 3; pos.push(len, 0, 0);
  for (let j = 0; j < nv; j++) {
    ix.push(c0, j + 1, j);
    ix.push(c1, nu * row + j, nu * row + j + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

// a holly leaf: three points a side, folded along its middle line, length along +y
function hollyLeaf(len, halfW) {
  // right edge from base to tip: spikes at .22 / .45 / .70 with notches between
  const prof = [[0, 0], [.55, .12], [1, .22], [.45, .32], [.95, .45], [.45, .58],
    [1, .70], [.5, .82], [.7, .92], [0, 1]];
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  for (const [w, t] of prof.slice(1)) s.lineTo(w * halfW, t * len);
  for (let i = prof.length - 2; i >= 1; i--) s.lineTo(-prof[i][0] * halfW, prof[i][1] * len);
  s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.010, bevelEnabled: false });
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    // folded along the middle line: the two halves angle towards the viewer
    p.setZ(i, p.getZ(i) + Math.abs(p.getX(i)) * 0.30);
  }
  p.needsUpdate = true;
  g.computeVertexNormals();
  return g;
}

// a flat swallowtail wing in XY growing along +x from the origin
function wingShape(len, hgt, notch) {
  const s = new THREE.Shape();
  s.moveTo(0, -hgt * 0.5);
  s.lineTo(len * 0.72, -hgt * 0.5);
  s.lineTo(len, -hgt * 0.5 + notch);
  s.lineTo(len * 0.8, 0);
  s.lineTo(len, hgt * 0.5 - notch);
  s.lineTo(len * 0.72, hgt * 0.5);
  s.lineTo(0, hgt * 0.5);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false });
}

// the painted strip by height for the far bell, used as map and emissiveMap alike
function bronzeStrip() {
  const c = makeCanvas(16, 256);
  const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 256);
  const stops = [[-.02, "#8a5a48"], [.045, "#a07560"], [.085, "#96806e"], [.15, "#6e5e56"],
    [.21, "#8d7a6c"], [.29, "#b3a08e"], [.38, "#b3a18e"], [.45, "#827a6c"], [.56, "#786f60"],
    [.63, "#a88a6e"], [.812, "#c0a27c"]];
  for (const [y, col] of stops) gr.addColorStop(Math.min(1, Math.max(0, (y + 0.02) / 0.832)), col);
  g.fillStyle = gr;
  g.fillRect(0, 0, 16, 256);
  return toTexture(c);
}

// TURNED maps v along the curve, not by height; rewrite it so the strip lands by y
function uvByHeight(g, y0, y1) {
  const p = g.getAttribute("position"), uv = g.getAttribute("uv");
  for (let i = 0; i < p.count; i++) uv.setY(i, Math.min(1, Math.max(0, (p.getY(i) - y0) / (y1 - y0))));
  uv.needsUpdate = true;
  return g;
}

export function makeBell() {
  const g = new THREE.Group();
  // one inner group each; main.js switches the two direct children (near / far) every picture
  const near = new THREE.Group();
  const far = new THREE.Group();
  for (const part of [near, far]) {
    part.scale.setScalar(0.874);
    part.position.y = 0.036;
    // T76: the map-things reset in main.js re-shows every direct child from its init visibility;
    // the near/far switch owns these two, so the reset skips them
    part.userData.nearFar = true;
    g.add(part);
  }

  // ---- the near (dressed) bell ----
  const gold = new THREE.MeshStandardMaterial({ map: toTexture(goldCanvas()), roughness: 0.85, metalness: 0 });
  gold.userData.fillT = 0.02;
  // T76 fix: the picture of the surroundings reads top to bottom of the bell, so the gold body
  // takes its uv from its height (TURNED's own uv left the whole body on the bright band)
  const body = new THREE.Mesh(uvByHeight(TURNED([
    [0, -.040], [.366, -.018], [.378, -.004], [.390, .025], [.396, .055], [.391, .088],
    [.374, .118], [.346, .146], [.322, .178], [.306, .210], [.284, .250], [.264, .300],
    [.248, .350], [.236, .400], [.222, .450], [.204, .510], [.184, .560], [.150, .610],
    [.105, .642], [.05, .656], [0, .660],
  ], { sides: 80, rows: 110 }), -.040, .660), gold);
  near.add(body);

  // the dark ring under the rim
  near.add(new THREE.Mesh(TURNED([
    [0, -.088], [.300, -.080], [.340, -.050], [.366, -.022], [.378, -.004],
  ], { sides: 80, rows: 40 }), (() => {
    const m = new THREE.MeshStandardMaterial({ color: "#4a3322", roughness: 0.8 });
    m.userData.fillT = 0.01;
    return m;
  })()));

  // fine raised lines round it
  for (const [y, r] of [[.140, .3515], [.206, .3075], [.522, .2005]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0040, 8, 72), gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    near.add(ring);
  }

  // the clapper peeps out under the rim in front
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), gold);
  clapper.position.set(0, -0.042, 0.300);
  near.add(clapper);

  // the bow of velvet: two cushions full at the outer end, a small knot, two notched tails
  const velvet = new THREE.MeshStandardMaterial({ color: "#300217", roughness: 0.85, side: THREE.DoubleSide });
  velvet.userData.fillT = 0.009;
  velvet.userData.fillCol = "#440022";
  const bow = new THREE.Group();
  bow.position.set(0, 0.722, 0.19);
  near.add(bow);
  for (const s of [-1, 1]) {
    const cush = new THREE.Mesh(cushion(0.238, 0.182, 0.062), velvet);
    cush.position.set(s * 0.018, 0.010, 0);
    cush.rotation.z = s * 0.10;
    if (s < 0) cush.scale.x = -1;
    bow.add(cush);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.034, 18, 12), velvet);
  knot.scale.set(1.05, 0.9, 0.8);
  knot.position.set(0, 0.006, 0.026);
  bow.add(knot);
  const tailPath = [[.020, .705, .205], [.075, .640, .245], [.135, .562, .262], [.190, .492, .262]];
  for (const s of [-1, 1]) {
    const t = new THREE.Mesh(RIBBON(tailPath.map(([x, y, z]) => [x * s, y, z]), 0.140, 1.5, { kind: "tail" }), velvet);
    near.add(t);
  }

  // two holly leaves leaning .86 to the sides, tips towards the camera, folded along a lighter
  // middle line; one dull berry between them
  // T76: the original's leaves are dark and glossy, not flat mid-green
  const leafMat = new THREE.MeshStandardMaterial({ color: "#27441f", roughness: 0.45, side: THREE.DoubleSide });
  leafMat.userData.fillT = 0.03;
  const veinMat = new THREE.MeshStandardMaterial({ color: "#4d7a40", roughness: 0.7 });
  for (const s of [-1, 1]) {
    const grp = new THREE.Group();
    grp.position.set(s * 0.012, 0.800, 0.165);
    grp.rotation.set(-0.30, 0, -s * 0.86);
    const leaf = new THREE.Mesh(hollyLeaf(0.240, 0.125), leafMat);
    grp.add(leaf);
    const vein = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.20, 0.006), veinMat);
    vein.position.set(0, 0.10, 0.012);
    grp.add(vein);
    near.add(grp);
  }
  const berry = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 10),
    new THREE.MeshStandardMaterial({ color: "#7d8468", roughness: 0.6 }));
  berry.position.set(-0.006, 0.872, 0.185);
  near.add(berry);

  // the word band: radius .336, .165 high, 2.66 wide, middle y .325, hanging .030 lower in front
  const bandMat = new THREE.MeshStandardMaterial({ color: "#440320", roughness: 0.8, side: THREE.DoubleSide });
  bandMat.userData.fillT = 0.012;
  bandMat.userData.fillCol = "#5a0030";
  const band = new THREE.Group();
  band.position.y = 0.325;
  band.rotation.x = 0.0893; // .030 lower in front at radius .336
  near.add(band);
  band.add(new THREE.Mesh(new THREE.CylinderGeometry(0.336, 0.336, 0.165, 48, 1, true, -1.33, 2.66), bandMat));
  const edgeMat = new THREE.MeshStandardMaterial({ color: "#6a1a34", roughness: 0.8, side: THREE.DoubleSide });
  for (const dy of [0.075, -0.075]) {
    const edge = new THREE.Mesh(new THREE.CylinderGeometry(0.3375, 0.3375, 0.015, 48, 1, true, -1.33, 2.66), edgeMat);
    edge.position.y = dy;
    band.add(edge);
  }
  // flat swallowtails behind it at both sides, x .235 to .395
  const wing = wingShape(0.160, 0.115, 0.038);
  for (const s of [-1, 1]) {
    const end = new THREE.Mesh(wing, bandMat);
    end.position.set(s * 0.235, 0.010, -0.16);
    end.rotation.set(0, s > 0 ? 0.42 : Math.PI - 0.42, 0);
    if (s < 0) end.scale.x = -1;
    band.add(end);
  }
  // the name on radius .342, .165 high, 2.06 wide
  const tagMat = new THREE.MeshBasicMaterial({
    map: toTexture(textCanvas(TEXTS.bell, { aspect: (0.342 * 2.06) / 0.165, color: "#ffffff" })),
    transparent: true, toneMapped: false, depthWrite: false, side: THREE.FrontSide,
  });
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.342, 0.342, 0.165, 48, 1, true, -1.03, 2.06), tagMat);
  band.add(tag);
  // T76 fix: withLabel re-parents the mesh into the group it is given; the tag was authored in
  // `band` space (the band rides at y .325 and tilts), so it must stay there or the name sinks
  // to the bell's origin inside the body
  withLabel(band, tag, "#f3e2c0");
  near.userData.label = band.userData.label;

  // the snow ring at the foot, .010 high
  const snow = new THREE.Mesh(new THREE.TorusGeometry(0.372, 0.030, 10, 48),
    new THREE.MeshStandardMaterial({ color: "#a89fb2", roughness: 0.95 }));
  snow.rotation.x = Math.PI / 2;
  snow.scale.set(1, 1, 0.33);
  snow.position.y = 0.002;
  near.add(snow);

  // ---- the far (bronze) bell: rounder, a knob, no dress ----
  const strip = bronzeStrip();
  const bronze = new THREE.MeshStandardMaterial({
    map: strip, emissive: "#ffffff", emissiveMap: strip, emissiveIntensity: 0.45,
    metalness: 0.60, roughness: 0.30,
  });
  bronze.userData.fillT = 0.30;
  bronze.userData.fillCol = "#ffffff";
  far.add(new THREE.Mesh(uvByHeight(TURNED([
    [0, -.040], [.330, -.020], [.388, .010], [.396, .045], [.372, .085], [.318, .130],
    [.290, .185], [.282, .260], [.280, .360], [.272, .450], [.246, .540], [.196, .610],
    [.120, .655], [0, .672],
  ], { sides: 80, rows: 100 }), -.020, .812), bronze));
  far.add(new THREE.Mesh(uvByHeight(TURNED([
    [0, .640], [.085, .650], [.066, .690], [.060, .730], [.066, .765], [.050, .800], [0, .812],
  ], { sides: 48, rows: 40 }), -.020, .812), bronze));

  g.userData.near = near;
  g.userData.far = far;
  g.userData.label = near.userData.label;
  return g;
}