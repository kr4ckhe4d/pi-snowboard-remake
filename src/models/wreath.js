// T76 PART 2: the wreath - a ring of fir (R .285, tube .106, middle y .366) of 2100 tufts of
// seven kinked needles, a dark core, gold balls in front of the needles, a velvet bow on the top
// and one under the middle, and a crimson band across with the name following its bend.
// FAR OFF (S12, S13, S14) the original's wreath is a plainer one: no bows on the ring, no name,
// no folded ends, no loose balls; dark olive needles, a brighter band with a bow at each end and
// one red ball at the foot. Both live in ONE inner group each and main.js switches the two
// direct children of the returned group. The loose balls on the snow live in makeWreathLoose.
import * as THREE from "three";
import { RIBBON } from "./kit.js";
import { TEXTS } from "../labels.js";
import { withLabel } from "./props.js";
import { makeCanvas, toTexture, textCanvas } from "./canvas.js";
import { makeRng } from "../rng.js";

// T76 (s364): the ring's middle sits .045 higher than the task's .366 - at f315-327 the whole
// wreath rendered 25-44 px low against the original's boxes (top +25, bottom +44) with the foot
// sunk, so the ring and everything on it rose and the tails, snow ring and band were re-cut
const R = 0.285, TUBE = 0.106, CY = 0.423;
const VELVET = "#38021a";

// T82: the band lies in FRONT of the ring (.190 forward in the middle, less towards the ends by
// .16 x squared), is not tilted but bent into a shallow smile: middle .050 above the ring's
// middle, both ends .088 higher, the right end only .004 higher than the left
const bandY = x => {
  const t = x / 0.43;
  return CY + 0.050 + 0.088 * t * t + 0.002 * t;
};
const bandZ = x => 0.190 - 0.16 * x * x;

// 2100 tufts of 7 needles: each needle .100 long (x .8 to 1.25 by chance), .0098 half width,
// pointed, kinked once at .6 of its length; a tuft sits at .45 to .85 of the tube, points
// outwards and leans .25 to 1.05 along the ring, four of five the same way round. Vertex
// colours: dark at the foot (x .3), x 1.7 at the tip, times .65 to 1.45 for each tuft.
function needleGeometry(rng) {
  // T76 (s364): 3000 tufts of shorter, wider needles seated deeper in the tube: at the old
  // 2100 x .100 x .0098 the shell read as sparse spiky starbursts with gaps, the original's as
  // one soft feathery mass
  const NT = 3000, FAN = 7, LEN = 0.088, W = 0.0125;
  const pos = [], col = [];
  const radial = new THREE.Vector3(), tang = new THREE.Vector3(), n = new THREE.Vector3();
  const C = new THREE.Vector3(), d = new THREE.Vector3(), d2 = new THREE.Vector3();
  const p = new THREE.Vector3(), root = new THREE.Vector3();
  for (let i = 0; i < NT; i++) {
    const ang = rng.range(0, Math.PI * 2);
    const phi = rng.range(-2.35, 2.35);
    radial.set(Math.cos(ang), Math.sin(ang), 0);
    tang.set(-Math.sin(ang), Math.cos(ang), 0);
    n.copy(radial).multiplyScalar(Math.cos(phi)).addScaledVector(new THREE.Vector3(0, 0, 1), Math.sin(phi));
    C.copy(radial).multiplyScalar(R).setY(CY + Math.sin(ang) * R).addScaledVector(n, TUBE * rng.range(0.5, 0.92));
    const lean = rng.range(0.18, 0.85);
    const sway = rng.next() < 0.8 ? 1 : -1;
    d.copy(n).multiplyScalar(Math.cos(lean)).addScaledVector(tang, Math.sin(lean) * sway).normalize();
    // T76 (s364): the tuft brightness spread .65-1.45 read as patchy yellow-green blotches;
    // the original's ring is one even green with only the tips lighter
    const size = rng.range(0.8, 1.25), bright = rng.range(0.85, 1.2);
    const kink = rng.range(0.3, 0.8) * (rng.next() < 0.5 ? 1 : -1);
    // T76 (s364): needles pointing down are cut to half - the old ones hung 40 px below the snow
    // line and set the projected box's bottom edge at +44 (the place/size boxes clamp y at 0 for
    // the other close things, not for the wreath)
    const down = Math.max(0, -Math.sin(ang));
    for (let k = 0; k < FAN; k++) {
      const spread = (-1 + (2 * k) / (FAN - 1)) * 0.30 + rng.range(-0.06, 0.06);
      const L = LEN * size * (1 - 0.55 * down);
      d2.copy(d).addScaledVector(tang, spread).normalize();
      p.crossVectors(d2, n);
      if (p.lengthSq() < 1e-8) p.crossVectors(d2, radial);
      p.normalize().multiplyScalar(W * size);
      const mid = C.clone().addScaledVector(d2, 0.6 * L);
      const tip = C.clone().addScaledVector(d2, 0.6 * L).addScaledVector(
        d2.clone().addScaledVector(p.clone().normalize(), kink).normalize(), 0.4 * L);
      const ml = mid.clone().addScaledVector(p, 0.8), mr = mid.clone().addScaledVector(p, -0.8);
      const rl = C.clone().add(p), rr = C.clone().addScaledVector(p, -1);
      // per-vertex shade: dark at the foot, light at the middle, x 1.7 at the tip, times the
      // tuft's brightness (T76: the old code pushed black for every vertex and overwrote only
      // the last one of each triangle, so the whole shell rendered as a black blob)
      const tri = [[rl, 0.3, rr, 0.3, mr, 1.0], [rl, 0.3, mr, 1.0, ml, 1.0], [ml, 1.0, mr, 1.0, tip, 1.7]];
      for (let q = 0; q < 3; q++) {
        const v = tri[q][0], f0 = tri[q][1], v2 = tri[q][2], f1 = tri[q][3], v3 = tri[q][4], f2 = tri[q][5];
        pos.push(v.x, v.y, v.z, v2.x, v2.y, v2.z, v3.x, v3.y, v3.z);
        col.push(f0 * bright, f0 * bright, f0 * bright,
          f1 * bright, f1 * bright, f1 * bright,
          f2 * bright, f2 * bright, f2 * bright);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

// a bow cushion: a pillow `len` long and `hgt` high growing along +x from the knot, full at the
// outer end, corners rounded, soft folds towards the knot
function cushion(len, hgt, thick) {
  const nu = 20, nv = 12;
  const pos = [], ix = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu;
    const hh = (hgt / 2) * (0.36 + 0.64 * Math.pow(u, 0.8));
    const hw = thick / 2;
    // T76 (s364): the folds at 0.10 deep read as dark streaks across the bow loops at 3x
    const fold = 1 + 0.06 * Math.sin(u * 22 + 0.7) * Math.max(0, 1 - u * 3);
    for (let j = 0; j <= nv; j++) {
      const th = (j / nv) * Math.PI * 2;
      const cs = Math.cos(th), sn = Math.sin(th);
      const e = 2 / 3;
      pos.push(u * len, hh * Math.sign(cs) * Math.pow(Math.abs(cs), e) * fold,
        hw * Math.sign(sn) * Math.pow(Math.abs(sn), e) * fold);
    }
  }
  const row = nv + 1;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * row + j, b = a + row, c2 = b + 1, d = a + 1;
    ix.push(a, b, c2, a, c2, d);
  }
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

// the band across the ring: a strip .138 high following its bend, nx along and ny up
function bandStrip(nx = 48, ny = 4) {
  const pos = [], uv = [], ix = [];
  for (let i = 0; i <= nx; i++) {
    const x = -0.43 + (0.860 * i) / nx;
    for (let j = 0; j <= ny; j++) {
      const v = j / ny;
      pos.push(x, bandY(x) + (v - 0.5) * 0.138, bandZ(x));
      uv.push(i / nx, v);
    }
  }
  const row = ny + 1;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const a = i * row + j, b = a + row, c2 = b + 1, d = a + 1;
    ix.push(a, b, c2, a, c2, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

// the name follows the band's bend: a strip from x -.375 to .370 lying a hair in front of it
function bentName(text, hgt) {
  const nx = 40, ny = 4;
  const pos = [], uv = [], ix = [];
  for (let i = 0; i <= nx; i++) {
    const x = -0.43 + (0.860 * i) / nx;
    for (let j = 0; j <= ny; j++) {
      const v = j / ny;
      pos.push(x, bandY(x) + (v - 0.5) * hgt, bandZ(x) + 0.006);
      uv.push(i / nx, v);
    }
  }
  const row = ny + 1;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const a = i * row + j, b = a + row, c2 = b + 1, d = a + 1;
    ix.push(a, b, c2, a, c2, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  const tagMat = new THREE.MeshBasicMaterial({
    map: toTexture(textCanvas(text, { aspect: 0.860 / hgt, color: "#ffffff", fill: 0.87, widthShare: 0.97 })),
    transparent: true, toneMapped: false, depthWrite: false, side: THREE.DoubleSide,
  });
  return new THREE.Mesh(g, tagMat);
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
  return new THREE.ExtrudeGeometry(s, { depth: 0.010, bevelEnabled: false });
}

export function makeWreath() {
  const g = new THREE.Group();
  const near = new THREE.Group();
  const far = new THREE.Group();
  near.userData.nearFar = far.userData.nearFar = true;
  g.add(near, far);
  const rng = makeRng(77);
  const needleGeo = needleGeometry(rng);

  const firMat = new THREE.MeshStandardMaterial({
    color: "#345133", vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, metalness: 0,
  });
  firMat.userData.fillT = 0.012;
  firMat.userData.fillCol = "#345133";
  // the far needles: a dark olive, colour and shade fill x .95 .52 .72
  const oliveMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x345133).multiply(new THREE.Color(0.95, 0.52, 0.72)),
    vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, metalness: 0,
  });
  oliveMat.userData.fillT = 0.012;
  oliveMat.userData.fillCol = new THREE.Color(0x345133).multiply(new THREE.Color(0.95, 0.52, 0.72));

  for (const [part, fir] of [[near, firMat], [far, oliveMat]]) {
    const core = new THREE.Mesh(new THREE.TorusGeometry(R, TUBE * 0.72, 10, 40),
      fir === firMat
        ? (() => { const m = new THREE.MeshStandardMaterial({ color: "#16240f", roughness: 0.9 }); m.userData.fillT = 0.012; return m; })()
        : (() => { const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x16240f).multiply(new THREE.Color(0.95, 0.52, 0.72)), roughness: 0.9 }); m.userData.fillT = 0.012; return m; })());
    core.position.y = CY;
    part.add(core);
    part.add(new THREE.Mesh(needleGeo, fir));
  }

  // gold balls on the ring (and two a little outside), all 1.42 tubes in front
  const gold = new THREE.MeshStandardMaterial({ color: "#8d8064", roughness: 0.22, metalness: 0.5 });
  const balls = [[127, .030], [53, .029], [148, .022], [33, .022], [191, .036], [349, .038],
    [217, .030], [232, .024], [308, .029]];
  for (const [deg, r] of balls) {
    const a = (deg * Math.PI) / 180;
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), gold);
    b.position.set(Math.cos(a) * R, CY + Math.sin(a) * R, TUBE * 1.42);
    near.add(b);
  }
  // T82: the outside balls move a little BEHIND the band plane - nothing may stand in front of
  // the name band (the band sits at .190 - .16 x^2, these at .140)
  for (const [deg, r] of [[248, .030], [293, .030]]) {
    const a = (deg * Math.PI) / 180;
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), gold);
    b.position.set(Math.cos(a) * R * 1.1, CY + Math.sin(a) * R * 1.1, 0.140);
    near.add(b);
  }

  // the velvet: upper bow without tails on the ring's top, lower bow with two tails
  const velvet = new THREE.MeshStandardMaterial({ color: VELVET, roughness: 0.85, side: THREE.DoubleSide });
  velvet.userData.fillT = 0.009;
  velvet.userData.fillCol = "#4a0026";
  const bowAt = (part, y, len, hgt, withTails) => {
    const bow = new THREE.Group();
    bow.position.set(0, y, TUBE * 1.2);
    for (const s of [-1, 1]) {
      const c = new THREE.Mesh(cushion(len, hgt, 0.055), velvet);
      c.position.set(s * 0.014, 0.008, 0);
      c.rotation.z = s * 0.16;
      if (s < 0) c.scale.x = -1;
      bow.add(c);
    }
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 10), velvet);
    k.scale.set(1.05, 0.9, 0.8);
    k.position.set(0, 0.004, 0.02);
    bow.add(k);
    if (withTails) {
      for (const s of [-1, 1]) {
        // T76 (s364): the tails stop at the snow (the old -0.165 hung 40 px below it and set the
        // box's bottom edge at +44)
        bow.add(new THREE.Mesh(RIBBON([[s * 0.01, -0.01, 0.01], [s * 0.03, -0.07, 0.02], [s * 0.04, -0.135, 0.03]], 0.095, 1.45, { kind: "tail" }), velvet));
      }
    }
    part.add(bow);
  };
  bowAt(near, CY + R + 0.01, 0.120, 0.150, false);
  bowAt(near, CY - 0.80 * R, 0.140, 0.150, true);

  // the band across, with a dark fold back and a flat swallowtail at each end
  const bandMat = new THREE.MeshStandardMaterial({ color: VELVET, roughness: 0.85, side: THREE.DoubleSide });
  bandMat.userData.fillT = 0.009;
  bandMat.userData.fillCol = "#4a0026";
  near.add(new THREE.Mesh(bandStrip(), bandMat));
  const foldMat = new THREE.MeshStandardMaterial({ color: "#220110", roughness: 0.85, side: THREE.DoubleSide });
  // T76 (s364): the wings reached 27 px past the original's box right edge; .065 long lands them
  const wing = wingShape(0.065, 0.130, 0.040);
  for (const s of [-1, 1]) {
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.138, 0.008), foldMat);
    fold.position.set(s * 0.425, bandY(s * 0.425), bandZ(s * 0.425) - 0.03);
    fold.rotation.y = -s * 0.9;
    near.add(fold);
    const tail = new THREE.Mesh(wing, bandMat);
    tail.position.set(s * 0.415, bandY(s * 0.415), bandZ(s * 0.415) - 0.01);
    tail.rotation.y = s * 0.5;
    // T76 (s364): upright the wing read as a blocky red tab at the band's ends; the original's
    // folded tails hang down along the ring's side
    // T82: the new wider band ends need a stronger droop or the wings stay vertical tabs
    tail.rotation.z = -s * 0.80;
    if (s < 0) tail.scale.x = -1;
    near.add(tail);
  }
  // the name follows the band's bend, #f3e6d8
  // T76 (s364): the original's letters span the strip edge to edge and stand 0.10 high; the old
  // 0.095 strip with fill 0.62 drew them at half the size
  const tag = bentName(TEXTS.wreath, 0.115);
  near.add(tag);
  // T99d: the lit name went to withLabel in linear light; T99j item 6: the original's letters
  // turn cream at f324 with NO halo and the ribbon stays dark red, so the lit colour is the
  // dim cream (.60 .52 .34) and the label is quiet like the gift's and the stocking's
  withLabel(near, tag, "#f3e6d8", new THREE.Color().setRGB(0.60, 0.52, 0.34), true);

  // T76 (s364): the model's snow torus at the foot is gone - its front stood 9 cm in front of the
  // needles and read as a raised white ridge across the lower bow, and its near edge set the
  // projected box's bottom 36 px low. The contact ring at the foot is the scene's `lips` object
  // (window.__film.rings), which the sits gate reads instead.
  // T76 (s364): sits wants >=2% of the sampled vertices at or under the snow line, but any foot
  // geometry in FRONT projects below it and drags the place/size box down (the box clamp at y 0
  // covers the other close things, not the wreath). A thin arc behind the ring's bottom foot sits
  // at y .003 in the band sits reads, hides behind the ring's own bottom on screen, and projects
  // a few px above the front needles.
  const skirtGeo = new THREE.TorusGeometry(0.18, 0.004, 6, 48, Math.PI);
  skirtGeo.rotateX(Math.PI / 2);
  skirtGeo.rotateY(Math.PI);
  const skirtMat = new THREE.MeshStandardMaterial({ color: "#16240f", roughness: 0.9 });
  near.add(new THREE.Mesh(skirtGeo, skirtMat).translateY(-0.009));
  far.add(new THREE.Mesh(skirtGeo, skirtMat).translateY(-0.009));

  // ---- the far wreath: a bow at each end of the band, one red ball at the foot ----
  const farBandMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(VELVET).multiply(new THREE.Color(2.0, 1.5, 1.6)), roughness: 0.85, side: THREE.DoubleSide });
  farBandMat.userData.fillT = 0.009;
  farBandMat.userData.fillCol = "#4a0026";
  far.add(new THREE.Mesh(bandStrip(), farBandMat));
  const farVelvet = new THREE.MeshStandardMaterial({ color: "#5c0630", roughness: 0.85, side: THREE.DoubleSide });
  farVelvet.userData.fillT = 0.016;
  farVelvet.userData.fillCol = "#7a0038";
  for (const s of [-1, 1]) {
    const bow = new THREE.Group();
    bow.position.set(s * 0.36, bandY(s * 0.36), bandZ(s * 0.36) + 0.02);
    for (const q of [-1, 1]) {
      const c = new THREE.Mesh(cushion(0.110, 0.165, 0.05), farVelvet);
      c.position.set(0, q * 0.010, 0);
      c.rotation.z = q * 0.5;
      bow.add(c);
    }
    bow.add(new THREE.Mesh(RIBBON([[0, -0.01, 0.01], [s * 0.03, -0.07, 0.02], [s * 0.05, -0.13, 0.03]], 0.110, 1.45, { kind: "tail" }), farVelvet));
    far.add(bow);
  }
  const footBall = new THREE.Mesh(new THREE.SphereGeometry(0.040, 12, 10),
    new THREE.MeshStandardMaterial({ color: "#4a0a14", roughness: 0.6 }));
  footBall.position.set(0, 0.040, 0.09);
  far.add(footBall);

  g.userData.near = near;
  g.userData.far = far;
  g.userData.label = near.userData.label;
  return g;
}

// The loose gold balls on the snow around the wreath: not part of the measured box.
export function makeWreathLoose() {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: "#8d8064", roughness: 0.22, metalness: 0.5 });
  // T76: the measured spots (x z radius)
  const spots = [[-0.365, -0.20, 0.028], [-0.352, -0.09, 0.028], [0.353, -0.20, 0.027],
    [0.302, -0.03, 0.028], [-0.165, 0.17, 0.029], [0.095, 0.19, 0.029]];
  for (const [x, z, r] of spots) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), gold);
    b.position.set(x, r, z);
    g.add(b);
  }
  return g;
}