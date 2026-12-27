// T46: the stocking - a knitted boot with a fleece cuff. The boot is ONE lofted surface: the
// task's two outline lines (inner = left/top silhouette, outer = right edge + heel + sole) are
// smoothed; at every step an ellipse spans the chord between them, 0.14 deep to each side in z,
// so the foot is a round toe, not a box. Wool #2e001a with V-stitch bumps and three real cable
// ropes (two down the leg, one along the foot). The cuff is a soft fleece slab 0.76 x 0.219 x
// 0.30 at y 0.632 with two dashed seams and the name 0.742 wide, #5e0036 unlit / warm white lit.
import * as THREE from "three";
import { textMesh, textTexture } from "../text.js";
import { TEXTS } from "../labels.js";
import { withLabel } from "./props.js";
import { makeCanvas, toTexture, drawSnowflake, knitCanvas } from "./canvas.js";
import { makeRng } from "../rng.js";

const WOOL = "#26001a"; // T76: the wool a little darker
const CUFF = "#b0999a"; // T76 s364: the cuff's grey-tan read beige-yellow at 3x; the original's
// fleece is a pinker white (render target 203,181,177)

// the task's boot outline, boot coordinates (toe to -x), to be shifted +0.057 in x
const INNER = [
  [-0.231, 0.60], [-0.229, 0.45], [-0.237, 0.385], [-0.272, 0.350], [-0.33, 0.340],
  [-0.40, 0.324], [-0.462, 0.288], [-0.503, 0.230], [-0.518, 0.158],
];
const OUTER = [
  [0.213, 0.60], [0.216, 0.40], [0.222, 0.24], [0.221, 0.15], [0.207, 0.085],
  [0.170, 0.033], [0.10, 0.006], [-0.10, 0], [-0.25, 0], [-0.38, 0.008],
  [-0.455, 0.036], [-0.503, 0.090], [-0.518, 0.158],
];
const DEPTH = 0.14;

function smoothLine(pts, n) {
  const v = pts.map((p) => new THREE.Vector3(p[0], p[1], 0));
  const curve = new THREE.CatmullRomCurve3(v, false, "catmullrom", 0.5);
  return curve.getSpacedPoints(n);
}

// the rings of the loft: at step i an ellipse spanning inner[i]..outer[i], DEPTH deep in z
export function bootRings(steps = 64) {
  const inner = smoothLine(INNER, steps);
  const outer = smoothLine(OUTER, steps);
  const rings = [];
  for (let i = 0; i < steps; i++) {
    const P = inner[i], Q = outer[i];
    const M = new THREE.Vector3().addVectors(P, Q).multiplyScalar(0.5);
    const d = new THREE.Vector3().subVectors(Q, P);
    const a = d.length() / 2;
    const u = d.clone().normalize();
    rings.push({ M, u, a });
  }
  return rings;
}

function ringPoint(r, th, out = new THREE.Vector3()) {
  return out
    .copy(r.M)
    .addScaledVector(r.u, Math.cos(th) * r.a)
    .add(new THREE.Vector3(0, 0, Math.sin(th) * DEPTH));
}

// the outward normal of the ellipse at th, so a cable can ride proud of the surface
function ringNormal(r, th, out = new THREE.Vector3()) {
  return out
    .copy(r.u).multiplyScalar(Math.cos(th) / Math.max(r.a, 1e-4))
    .add(new THREE.Vector3(0, 0, Math.sin(th) / DEPTH))
    .normalize();
}

function bootGeometry(rings, seg = 20) {
  const n = rings.length;
  const pos = [], uv = [], idx = [];
  for (let i = 0; i < n; i++) {
    const r = rings[i];
    for (let s = 0; s < seg; s++) {
      const th = (s / seg) * Math.PI * 2;
      const p = ringPoint(r, th);
      pos.push(p.x, p.y, p.z);
      // T76 s364: 3x6 tiles put the knit columns ~3 px wide and mip-mapping averaged them into
      // smooth vinyl; 1x2 tiles give the original's ~2.4 cm stitch pitch
      uv.push((s / seg) * 1, (i / (n - 1)) * 2);
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let s = 0; s < seg; s++) {
      const s2 = (s + 1) % seg;
      const a = i * seg + s, b = i * seg + s2, c = (i + 1) * seg + s2, d = (i + 1) * seg + s;
      idx.push(a, b, c, a, c, d);
    }
  }
  // top cap (hidden by the cuff) and the toe pole
  const topC = pos.length / 3;
  pos.push(rings[0].M.x, rings[0].M.y, rings[0].M.z);
  uv.push(0, 0);
  for (let s = 0; s < seg; s++) idx.push(topC, (s + 1) % seg, s);
  const toe = rings[n - 1];
  const tip = new THREE.Vector3(-0.518, 0.158, 0);
  const poleC = pos.length / 3;
  pos.push(tip.x, tip.y, tip.z);
  uv.push(1, 0);
  for (let s = 0; s < seg; s++) idx.push(poleC, (n - 1) * seg + s, (n - 1) * seg + ((s + 1) % seg));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the pole vertex has no side triangles of its own: give it the toe direction
  const nrm = g.attributes.normal;
  nrm.setXYZ(poleC, -0.96, -0.1, 0);
  nrm.needsUpdate = true;
  return g;
}

// a knitted rope along a curve sampled on the boot surface: two helical strands
function cableTube(curvePts, radius = 0.0048, strand = 0.0042) {
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const geos = [];
  for (const ph of [0, Math.PI]) {
    const pts = [];
    const frames = curve.computeFrenetFrames(48, false);
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const p = curve.getPoint(t);
      const e1 = frames.normals[Math.min(i, 48)];
      const e2 = frames.binormals[Math.min(i, 48)];
      const phi = t * 60 + ph;
      pts.push(new THREE.Vector3(
        p.x + (Math.cos(phi) * strand) * e1.x + (Math.sin(phi) * strand) * e2.x,
        p.y + (Math.cos(phi) * strand) * e1.y + (Math.sin(phi) * strand) * e2.y,
        p.z + (Math.cos(phi) * strand) * e1.z + (Math.sin(phi) * strand) * e2.z,
      ));
    }
    geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, radius, 6, false));
  }
  return geos;
}

// V-stitch bump map: rows of little Vs, dark crease with a light top edge
function vStitchCanvas() {
  const c = makeCanvas(256, 256);
  const g = c.getContext("2d");
  g.fillStyle = "#808080";
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 12) {
      const j = ((x * 7 + y * 13) % 5) - 2;
      g.strokeStyle = "rgba(40,40,40,0.55)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x + j, y);
      g.lineTo(x + 6 + j, y + 11);
      g.lineTo(x + 12 + j, y);
      g.stroke();
      g.strokeStyle = "rgba(220,220,220,0.45)";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x + 1 + j, y + 1);
      g.lineTo(x + 6 + j, y + 10);
      g.lineTo(x + 11 + j, y + 1);
      g.stroke();
    }
  }
  return c;
}

// weak curls for the fleece cuff
function curlCanvas() {
  const c = makeCanvas(256, 256);
  const g = c.getContext("2d");
  g.fillStyle = "#808080";
  g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 260; k++) {
    const x = (k * 97) % 256, y = (k * 61) % 256;
    g.strokeStyle = k % 2 ? "rgba(60,60,60,0.35)" : "rgba(210,210,210,0.35)";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x, y, 4 + (k % 3), 0.4 + (k % 4), 3.6 + (k % 5));
    g.stroke();
  }
  return c;
}

function flakeTexture(seed) {
  const c = makeCanvas(128, 128);
  const g = c.getContext("2d");
  // T76 s364: the original's flakes are soft pale pink, not crisp white decals
  g.filter = "blur(1.5px)";
  drawSnowflake(g, 64, 64, 56, "rgba(236,212,220,0.62)", seed, 3.2);
  return toTexture(c);
}

function flakeDecal(r, seed) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(r * 2.1, r * 2.1),
    new THREE.MeshBasicMaterial({ map: flakeTexture(seed), transparent: true, toneMapped: false, depthWrite: false }),
  );
  return m;
}

// T30: a soft slab (the cuff): a rounded rectangle extruded with a small bevel
function softSlab(w, h, d, r, bev) {
  const s = new THREE.Shape();
  const x = -w / 2 + r, y = -h / 2 + r, W = w - 2 * r, H = h - 2 * r;
  s.moveTo(x, -h / 2);
  s.lineTo(x + W, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, y);
  s.lineTo(w / 2, y + H);
  s.quadraticCurveTo(w / 2, h / 2, x + W, h / 2);
  s.lineTo(x, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y + H);
  s.lineTo(-w / 2, y);
  s.quadraticCurveTo(-w / 2, -h / 2, x, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(d - 2 * bev) / 2);
  return g;
}

export function makeStocking() {
  const g = new THREE.Group();
  const inner = new THREE.Group();
  g.add(inner);

  const rings = bootRings(64);
  // T76 s364: ribs 0.5 left the wool reading as smooth vinyl; the original's leg and foot show
  // clear knit columns and rows at 3x
  const knit = toTexture(knitCanvas(31, { base: WOOL, cables: [], ribs: 1.6, hi: "140,10,45" }));
  knit.wrapS = knit.wrapT = THREE.RepeatWrapping;
  const vTex = toTexture(vStitchCanvas());
  vTex.wrapS = vTex.wrapT = THREE.RepeatWrapping;
  const woolMat = () => {
    const m = new THREE.MeshStandardMaterial({ map: knit, bumpMap: vTex, bumpScale: 1.6, roughness: 0.9 });
    m.userData.noCut = true;
    m.userData.fillT = 0.014;
    m.userData.fillCol = "#4c0022";
    return m;
  };
  const wool = woolMat();
  inner.add(new THREE.Mesh(bootGeometry(rings), wool));

  // the cables: two down the leg at x -0.165 and 0.135, one along the foot
  const cableMat = woolMat();
  const legPts = (xc) => {
    const pts = [];
    for (let i = 6; i <= 34; i += 3) {
      const r = rings[i];
      const cx = THREE.MathUtils.clamp((xc - r.M.x) / Math.max(r.a, 1e-4), -0.95, 0.95);
      const th = Math.acos(cx);
      const p = ringPoint(r, th).addScaledVector(ringNormal(r, th), 0.004);
      pts.push(p);
    }
    return pts;
  };
  const footPts = [];
  for (let i = 32; i <= 58; i += 3) {
    const r = rings[i];
    const th = Math.PI - 1.0;
    const p = ringPoint(r, th).addScaledVector(ringNormal(r, th), 0.004);
    footPts.push(p);
  }
  for (const pts of [legPts(-0.165), legPts(0.135), footPts]) {
    for (const geo of cableTube(pts)) inner.add(new THREE.Mesh(geo, cableMat));
  }

  // three whole flakes, radius 0.0735, pale pink at 80%
  for (const [x, y, z] of [[-0.017, 0.412, 0.147], [-0.020, 0.212, 0.146], [-0.220, 0.150, 0.145]]) {
    const d = flakeDecal(0.0735, x * 7 + y);
    d.position.set(x, y, z);
    inner.add(d);
  }

  // T82: the cuff is level, falling 1 to 2 degrees to the right (a turn of -.02 radians)
  // T76: the cuff is a box 0.76 x 0.219 x 0.30 with edges rounded 0.040
  // the fleece: base #b3a3a2 with ~1500 round soft mottles of 6 to 30 px across on a 512 px
  // picture at strength .045 lightening and darkening alike, and a height relief from 2600 round
  // spots of 3 to 13 px across at strength .42, relief scale 1.0
  const fleeceMat = () => {
    const rng = makeRng(63);
    const c = makeCanvas(512, 512);
    const g = c.getContext("2d");
    g.fillStyle = "#b3a3a2";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1500; i++) {
      const x = rng.range(0, 512), y = rng.range(0, 512), r = rng.range(3, 15);
      const up = rng.next() > 0.5;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const a = "rgba(" + (up ? "255,255,255" : "40,30,30") + ",0.045)";
      gr.addColorStop(0, a);
      gr.addColorStop(0.6, a);
      gr.addColorStop(1, "rgba(128,128,128,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    }
    const rc = makeCanvas(512, 512);
    const rg = rc.getContext("2d");
    rg.fillStyle = "#808080";
    rg.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const x = rng.range(0, 512), y = rng.range(0, 512), r = rng.range(1.5, 6.5);
      const up = rng.next() > 0.5;
      const gr = rg.createRadialGradient(x, y, 0, x, y, r);
      const a = "rgba(" + (up ? "255,255,255" : "0,0,0") + ",0.42)";
      gr.addColorStop(0, a);
      gr.addColorStop(0.6, a);
      gr.addColorStop(1, "rgba(128,128,128,0)");
      rg.fillStyle = gr;
      rg.beginPath();
      rg.arc(x, y, r, 0, 7);
      rg.fill();
    }
    const map = toTexture(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    const bump = new THREE.CanvasTexture(rc); // linear, not sRGB
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
    const m = new THREE.MeshStandardMaterial({ color: "#ffffff", map, bumpMap: bump, bumpScale: 1.0, roughness: 0.92 });
    m.userData.noCut = true;
    m.userData.fillT = 0.06;
    m.userData.fillCol = "#d9c9cd";
    return m;
  };
  const cuffMat = fleeceMat();
  const cuffGroup = new THREE.Group();
  cuffGroup.position.set(0, 0.632, 0);
  cuffGroup.rotation.z = -0.02;
  inner.add(cuffGroup);
  const cuff = new THREE.Mesh(softSlab(0.76, 0.219, 0.30, 0.040, 0.02), cuffMat);
  cuffGroup.add(cuff);

  // T76: two seams of 30 short stitches 0.081 above and below the middle
  const dashMat = new THREE.MeshStandardMaterial({ color: "#8f7f7c", roughness: 0.9 });
  for (const dy of [0.081, -0.081]) {
    for (let i = 0; i < 30; i++) {
      const x = -0.34 + (i / 29) * 0.68;
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.0055, 0.005), dashMat);
      dash.position.set(x, dy, 0.148);
      cuffGroup.add(dash);
    }
  }

  // T46: shift the whole boot 0.057 to the right; it stands on y 0
  inner.position.x = 0.057;

  // the name 0.742 wide, centred on the cuff; #5e0036 unlit, warm white lit
  const { aspect } = textTexture(TEXTS.stocking, { color: "#ffffff" });
  const tag = textMesh(TEXTS.stocking, { color: "#ffffff", size: 0.742 / aspect });
  tag.position.set(0, 0, 0.156);
  cuffGroup.add(tag);
  // T46: the original's lit name reads (255,254,237) in the picture; the post-pass ACES needs the
  // linear colour above 1 to get there
  // T76 s364: withLabel re-parents the tag into the group it is given, so the group must be the
  // tilted cuff's group or the name would leave it
  // T99d: the lit letters are (.92 .74 .31) in linear light handed to withLabel, before
  // applyGlow's factor 1 + 1.4 g; quiet = no halo sprite and no label point light, they only
  // lightened the cuff
  withLabel(cuffGroup, tag, "#5e0036", new THREE.Color().setRGB(0.92, 0.74, 0.31), true);
  g.userData.label = cuffGroup.userData.label;
  return g;
}