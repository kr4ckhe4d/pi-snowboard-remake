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
  // T76 s363: the task's stops rendered a pale butter-yellow (body median 214,193,136 vs the
  // original's 126,96,63 and the gold target 160,120,90) - every stop darkened ~x0.8 and pulled
  // towards the original's warm neutral (less yellow, a touch more blue), stops re-read from
  // reference/frames/273.jpg row medians down the bell column
  // s363 second pass: the render runs ~1.8x the original's medians and too yellow, and the
  // original's BRIGHTEST zone is the rim flare (v near 0, the canvas bottom) while ours had the
  // darkest stop there - stops rescaled x(0.68,0.72,1.0) with the light end moved to the bottom
  const gr = g.createLinearGradient(0, 0, 0, 256);
  for (const [v, col] of [[0, "#82706a"], [.25, "#8c7a76"], [.40, "#9a867c"], [.49, "#887266"],
    [.56, "#5c4a3e"], [.68, "#7a6456"], [.82, "#6c5648"], [1, "#40342c"]]) gr.addColorStop(v, col);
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
  // the engraved row of little bells round the rim (the original shows it above the flare at
  // 273/282/291): rim y .02-.09 is v .09-.19, and with flipY that is canvas y 207-233
  for (let i = 0; i < 16; i++) {
    const x = 16 + i * 31;
    g.fillStyle = "#4a3826";
    g.beginPath();
    g.moveTo(x - 7, 231); g.quadraticCurveTo(x - 6, 214, x, 210);
    g.quadraticCurveTo(x + 6, 214, x + 7, 231); g.closePath(); g.fill();
    g.fillStyle = "#8a7448";
    g.fillRect(x - 8, 229, 16, 3);
    g.beginPath(); g.arc(x, 208, 2.4, 0, 7); g.fill();
  }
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
  // s363: shallow notches - the deep ones read as a spiky crown at 3x, the original's leaves
  // are broad holly leaves with soft scallops
  const prof = [[0, 0], [.72, .12], [1, .22], [.68, .32], [.95, .45], [.68, .58],
    [1, .70], [.62, .82], [.78, .92], [0, 1]];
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
  // s365: the task's stops, kept. A deeper/warmer strip was tried and made the far bell's SHADE
  // side collapse (the `alike` cells at f354 read 88,57,46 against the original's 163,133,108):
  // the original's shade-side bronze is bright because a metal reflects the sky, and this rig has
  // no env map, so any lift of the shade side also lifts the sunlit side past the original.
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
  // s363: the render read 92,4,26 against the original's bow 70,5,14 - one step darker
  const velvet = new THREE.MeshStandardMaterial({ color: "#260112", roughness: 0.85, side: THREE.DoubleSide });
  velvet.userData.fillT = 0.009;
  velvet.userData.fillCol = "#33001a";
  // T76 s363: the task's cushions (.238 x .182 at .722) and the tall holly made the box top read
  // 44-49 px above the original's at 273-291 and the loops read as flat rectangles; the original's
  // bow is a compact pair of cushions with the holly a small fan BEHIND it, so both come down
  // s363: the original's loops are TALL plump cushions and the bow sits down on the head
  // (ours floated 25-30 px high with flat angular wings); the tails drape at the SIDES of the
  // head, not across the plain gold front
  const bow = new THREE.Group();
  bow.position.set(0, 0.655, 0.19);
  near.add(bow);
  for (const s of [-1, 1]) {
    const cush = new THREE.Mesh(cushion(0.185, 0.195, 0.060), velvet);
    cush.position.set(s * 0.016, 0.006, 0);
    cush.rotation.z = s * 0.05;
    if (s < 0) cush.scale.x = -1;
    bow.add(cush);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.038, 18, 12), velvet);
  knot.scale.set(1.05, 0.9, 0.8);
  knot.position.set(0, 0.006, 0.026);
  bow.add(knot);
  // s363: the original shows a PLAIN gold front between bow and band at 273/282/291 - the tails
  // hang BEHIND the body (the task's +z path put two dark straps across the front)
  const tailPath = [[.050, .660, -.020], [.120, .600, -.060], [.180, .520, -.100], [.230, .440, -.120]];
  for (const s of [-1, 1]) {
    const t = new THREE.Mesh(RIBBON(tailPath.map(([x, y, z]) => [x * s, y, z]), 0.190, 1.5, { kind: "tail" }), velvet);
    near.add(t);
  }

  // two holly leaves leaning .86 to the sides, tips towards the camera, folded along a lighter
  // middle line; one dull berry between them
  // T76: the original's leaves are dark and glossy, not flat mid-green
  const leafMat = new THREE.MeshStandardMaterial({ color: "#27441f", roughness: 0.45, side: THREE.DoubleSide });
  leafMat.userData.fillT = 0.03;
  const veinMat = new THREE.MeshStandardMaterial({ color: "#3a5c30", roughness: 0.7 });
  for (const s of [-1, 1]) {
    const grp = new THREE.Group();
    // s363: the leaves must lie as a near-horizontal fan BEHIND the bow; at -0.30 about x the
    // z-tilt lost half its angle and the leaves stood up through the loops like a crown
    // s363: the leaf is ~2.5:1 long to wide - at 0.20 x 0.125 half width it was a stubby panel
    // whose zigzag WIDTH edges read as a spiky crown; the original's are long narrow leaves
    grp.position.set(s * 0.012, 0.740, 0.100);
    grp.rotation.set(-0.12, 0, -s * 1.50);
    const leaf = new THREE.Mesh(hollyLeaf(0.260, 0.085), leafMat);
    grp.add(leaf);
    const vein = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.22, 0.005), veinMat);
    vein.position.set(0, 0.085, 0.012);
    grp.add(vein);
    near.add(grp);
  }
  // three small red berries at the knot (the original's; one pale olive ball read as a bead)
  const berryMat = new THREE.MeshStandardMaterial({ color: "#8a0f22", roughness: 0.5 });
  for (const [bx, by] of [[0, 0.700], [-0.030, 0.686], [0.030, 0.686]]) {
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), berryMat);
    berry.position.set(bx, by, 0.215);
    near.add(berry);
  }

  // the word band: radius .336, .165 high, 2.66 wide, middle y .325, hanging .030 lower in front
  // s363: rendered 140,35,55 against the original's band 97,10,22 - one step darker
  const bandMat = new THREE.MeshStandardMaterial({ color: "#33021a", roughness: 0.8, side: THREE.DoubleSide });
  bandMat.userData.fillT = 0.012;
  bandMat.userData.fillCol = "#460026";
  const band = new THREE.Group();
  band.position.y = 0.325;
  band.rotation.x = 0.0893; // .030 lower in front at radius .336
  near.add(band);
  band.add(new THREE.Mesh(new THREE.CylinderGeometry(0.336, 0.336, 0.165, 48, 1, true, -1.33, 2.66), bandMat));
  const edgeMat = new THREE.MeshStandardMaterial({ color: "#4d1426", roughness: 0.8, side: THREE.DoubleSide });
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
  // T76 s363: .352 not .372 - at .372 the ring's outer .402 was wider than the body and set the
  // box width 25 px past the original's (the task fixes only the ring's .010 height)
  // s363: the original's foot is a DARK wet-snow contact ring (76,53,55 at f273 row 780); a lit
  // white ring read as the bell standing on snow instead of in it
  const snow = new THREE.Mesh(new THREE.TorusGeometry(0.352, 0.030, 10, 48),
    new THREE.MeshStandardMaterial({ color: "#6f6068", roughness: 0.95 }));
  snow.rotation.x = Math.PI / 2;
  snow.scale.set(1, 1, 0.33);
  snow.position.y = 0.002;
  near.add(snow);

  // ---- the far (bronze) bell: rounder, a knob, no dress ----
  const strip = bronzeStrip();
  // s365: metalness .60 at roughness .30 aliased the little knob into orange dot-beads (sub-pixel
  // facet glints); roughness .40 softens them without moving the brightness the alike gate reads
  const bronze = new THREE.MeshStandardMaterial({
    map: strip, emissive: "#ffffff", emissiveMap: strip, emissiveIntensity: 0.45,
    metalness: 0.60, roughness: 0.40,
  });
  bronze.userData.fillT = 0.10;
  bronze.userData.fillCol = "#7a5a40";
  far.add(new THREE.Mesh(uvByHeight(TURNED([
    [0, -.040], [.330, -.020], [.388, .010], [.396, .045], [.372, .085], [.318, .130],
    [.290, .185], [.282, .260], [.280, .360], [.272, .450], [.246, .540], [.196, .610],
    [.120, .655], [0, .672],
  ], { sides: 80, rows: 100 }), -.020, .812), bronze));
  far.add(new THREE.Mesh(uvByHeight(TURNED([
    [0, .640], [.085, .650], [.066, .690], [.060, .730], [.066, .765], [.050, .800], [0, .812],
  ], { sides: 32, rows: 24 }), -.020, .812), bronze));

  g.userData.near = near;
  g.userData.far = far;
  g.userData.label = near.userData.label;
  return g;
}