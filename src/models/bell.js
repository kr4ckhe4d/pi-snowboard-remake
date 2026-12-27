// T82 PART 1: the near bell as POLISHED GOLD. The painted picture of the surroundings is an
// EQUIRECTANGULAR ENVIRONMENT picture (512 x 256, upper edge the sky, lower edge the snow) that
// is REFLECTED like a mirror - 74 % of the reflection over 26 % of the diffuse-shaded base
// #54451f - on ONE material shared by the body, the raised lines and the clapper. No metalness,
// no lamp highlights (diffuse shading only), no fill light of its own, no glow of its own. The
// bow is two full rounded cushions (tails hanging in FRONT of the bell), a small knot with dark
// crimson berries and one pale frosted berry, two broad smooth holly leaves. Fine engraved line
// patterns on the upper rim and under the bow; the painted row of little bells is gone.
// FAR OFF (S10 from f338, S11) the original's bell is another, rounder bronze one with a knob,
// no bow, leaves, band or name: both live in ONE inner group each and main.js switches the two
// direct children of the returned group anew for every picture.
import * as THREE from "three";
import { TURNED, RIBBON } from "./kit.js";
import { TEXTS } from "../labels.js";
import { withLabel } from "./props.js";
import { makeCanvas, toTexture, textCanvas } from "./canvas.js";

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// the gold's painted picture of the surroundings, 512 x 256: colour by height from the upper
// edge (0, the sky) to the lower edge (1, the snow), then the soft dark patches (reflections of
// the trees, the rider, the ribbon) at full strength out to .6 of their half size and fading out
// after. Patches are painted three times 512 pixels apart so the wrap shows no seam.
function goldEnvCanvas() {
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
    rg.addColorStop(0.6, `rgba(${col},${strength})`);
    rg.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = rg;
    g.beginPath();
    g.arc(0, 0, 1, 0, 7);
    g.fill();
    g.restore();
  };
  for (const dx of [-512, 0, 512]) {
    [[40, 38, .82], [140, 20, .66], [222, 42, .82], [330, 22, .66], [425, 40, .80]].forEach(([x, hx, st]) => {
      patch(x + dx, 118, hx, 62, "66,50,26", st);
    });
    patch(140 + dx, 172, 60, 16, "80,58,30", .70);
    patch(330 + dx, 178, 70, 18, "80,58,30", .70);
    patch(225 + dx, 140, 16, 40, "120,30,34", .55);
  }
  return c;
}

// the one gold material: diffuse shading of #54451f only (the lamp's highlight is dropped) with
// 74 % of the equirectangular picture reflected about the surface normal in for 26 % of the base
function goldMaterial(envTex) {
  const m = new THREE.MeshStandardMaterial({ color: "#54451f", roughness: 1, metalness: 0 });
  m.userData.nofill = true; // no fill light of its own
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uEnv = { value: envTex };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vEnvPos;\nvarying vec3 vEnvNrm;")
      .replace("#include <fog_vertex>",
        "#include <fog_vertex>\nvEnvPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvEnvNrm = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vEnvPos;\nvarying vec3 vEnvNrm;\nuniform sampler2D uEnv;")
      .replace("vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;",
        "vec3 envN = normalize(vEnvNrm);\n" +
        "vec3 envV = normalize(cameraPosition - vEnvPos);\n" +
        "vec3 envR = reflect(-envV, envN);\n" +
        "vec2 envUv = vec2(atan(envR.z, envR.x) * 0.1591549 + 0.5, acos(clamp(envR.y, -1.0, 1.0)) * 0.3183099);\n" +
        "vec3 outgoingLight = mix(totalDiffuse, texture2D(uEnv, envUv).rgb, 0.74);");
  };
  return m;
}

// a bow cushion: a pillow `len` long and `hgt` high growing along +x from the knot; the height
// along it is .36 + .64 u^.8 of the full height; the cross section is an oval `t0` thick at the
// knot to `t1` at the thickest place, with a few soft folds towards the knot
function cushion(len, hgt, t0, t1) {
  const nu = 26, nv = 14;
  const pos = [], ix = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu;
    const hh = (hgt / 2) * (0.36 + 0.64 * Math.pow(u, 0.8));
    const hw = (t0 + (t1 - t0) * u) / 2;
    const fold = 1 + 0.06 * Math.sin(u * 24 + 0.7) * Math.max(0, 1 - u * 3);
    // the outer end rounds off so the loop is a full rounded cushion, not a board
    const e0 = (u - 0.90) / 0.10;
    const round = e0 > 0 ? Math.sqrt(Math.max(0, 1 - e0 * e0)) : 1;
    for (let j = 0; j <= nv; j++) {
      const th = (j / nv) * Math.PI * 2;
      const cs = Math.cos(th), sn = Math.sin(th);
      // T82: an oval cross section (no superellipse) - the 2/3 superellipse read as a flat board
      // with sharp corners at 3x
      pos.push(u * len, hh * cs * fold * round, hw * sn * fold * round);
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

// a broad holly leaf with smooth normals: `len` long, greatest half width `halfW`; the half
// width as a share of `halfW` from foot (0) to tip (1) by the table; bent forward by .10 of the
// length; vertex colours: rim 1.5 and middle line 1.25 times as bright as the leaf
const LEAF_PROFILE = [[0, .02], [.06, .14], [.13, .36], [.20, .52], [.30, .30], [.42, .32],
  [.50, .58], [.60, .34], [.72, .34], [.80, .50], [.88, .18], [1, 0]];
function leafWidth(u) {
  for (let i = 1; i < LEAF_PROFILE.length; i++) {
    if (u <= LEAF_PROFILE[i][0]) {
      const [u0, w0] = LEAF_PROFILE[i - 1], [u1, w1] = LEAF_PROFILE[i];
      return w0 + (w1 - w0) * ((u - u0) / (u1 - u0));
    }
  }
  return 0;
}
function hollyLeaf(len, halfW) {
  const nu = 48, nv = 12;
  const pos = [], col = [], ix = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu;
    for (let j = 0; j <= nv; j++) {
      const v = -1 + (2 * j) / nv;
      pos.push(v * halfW * leafWidth(u), u * len,
        0.10 * len * u * u + 0.012 * Math.abs(v) * (1 - u * 0.4));
      const av = Math.abs(v);
      const f = av >= 0.85 ? 1.5 : av <= 0.2 ? 1.25 : 1.0;
      col.push(f, f, f);
    }
  }
  const row = nv + 1;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * row + j, b = a + row, c2 = b + 1, d = a + 1;
    ix.push(a, b, c2, a, c2, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(ix);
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

// the painted strip by height for the far bell, used as map and emissiveMap alike. T82: the
// stops are painted from the canvas's LOWER edge (height -.02, the rim) to its UPPER edge
// (height .812, the knob) - the old top-down mapping put copper on the knob and pale gold on
// the rim, upside down.
function bronzeStrip() {
  const c = makeCanvas(16, 256);
  const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 256);
  const stops = [[-.02, "#8a5a48"], [.045, "#a07560"], [.085, "#96806e"], [.15, "#6e5e56"],
    [.21, "#8d7a6c"], [.29, "#b3a08e"], [.38, "#b3a18e"], [.45, "#827a6c"], [.56, "#786f60"],
    [.63, "#a88a6e"], [.812, "#c0a27c"]];
  for (const [y, col] of stops) gr.addColorStop(Math.min(1, Math.max(0, 1 - (y + 0.02) / 0.832)), col);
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
  // T82: the task's 1.06 width was measured on the old silhouette; with the new bow and leaves
  // the projected box read x1.11 (31 px too wide), so the bell stays at .874 and the 12 px box
  // budget is met by the shape instead
  near.scale.setScalar(0.874);

  // ---- the near (dressed) bell ----
  const gold = goldMaterial(toTexture(goldEnvCanvas()));
  const body = new THREE.Mesh(TURNED([
    [0, -.040], [.366, -.018], [.378, -.004], [.390, .025], [.396, .055], [.391, .088],
    [.374, .118], [.346, .146], [.322, .178], [.306, .210], [.284, .250], [.264, .300],
    [.248, .350], [.236, .400], [.222, .450], [.204, .510], [.184, .560], [.150, .610],
    [.105, .642], [.05, .656], [0, .660],
  ], { sides: 80, rows: 110 }), gold);
  near.add(body);

  // the dark ring under the rim
  near.add(new THREE.Mesh(TURNED([
    [0, -.050], [.300, -.045], [.340, -.030], [.366, -.015], [.378, -.004],
  ], { sides: 80, rows: 40 }), (() => {
    const m = new THREE.MeshStandardMaterial({ color: "#4a3322", roughness: 0.8 });
    m.userData.fillT = 0.01;
    return m;
  })()));

  // the fine engraved line patterns: two on the upper rim (the crown gold above the bow) and two
  // under the bow (below the name band, where the original's engraved row sits)
  for (const [y, r] of [[.575, .178], [.605, .157], [.115, .376], [.145, .352], [.095, .383]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0035, 8, 72), gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    near.add(ring);
  }

  // the clapper peeps out under the rim in front
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.038, 20, 14), gold);
  clapper.position.set(0, -0.015, 0.300);
  near.add(clapper);

  // the bow of velvet: two full rounded cushions full at the outer end, a small knot with the
  // berries on it, the two tails hanging in FRONT of the bell
  // s363: the render read 92,4,26 against the original's bow 70,5,14 - one step darker
  const velvet = new THREE.MeshStandardMaterial({ color: "#260112", roughness: 0.85, side: THREE.DoubleSide });
  velvet.userData.fillT = 0.009;
  velvet.userData.fillCol = "#33001a";
  // T82: the bow's middle at (0, .722, .19), cushions .238 long and .182 high, oval section
  // .036 at the knot to .072 at the thickest place
  const bow = new THREE.Group();
  bow.position.set(0, 0.722, 0.19);
  near.add(bow);
  for (const s of [-1, 1]) {
    const cush = new THREE.Mesh(cushion(0.238, 0.182, 0.036, 0.072), velvet);
    cush.position.set(s * 0.016, 0.006, 0);
    cush.rotation.z = -s * 0.06;
    if (s < 0) cush.scale.x = -1;
    bow.add(cush);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), velvet);
  // T82: the taller knot closes the V the two loops left open above it at 3x
  knot.scale.set(0.024, 0.052, 0.032);
  knot.position.set(0, 0.012, 0.020);
  bow.add(knot);
  // the two tails hang in FRONT of the bell, from the knot down over the plain gold
  const tailPath = [[.030, .710, .210], [.060, .640, .250], [.090, .570, .270], [.110, .500, .280]];
  for (const s of [-1, 1]) {
    const t = new THREE.Mesh(RIBBON(tailPath.map(([x, y, z]) => [x * s, y, z]), 0.110, 1.5, { kind: "tail" }), velvet);
    near.add(t);
  }

  // two broad holly leaves leaning .86 radians outward from feet at (+- .012, .800, .165)
  // T76: the original's leaves are dark and glossy, not flat mid-green
  const leafMat = new THREE.MeshStandardMaterial({
    color: "#27441f", roughness: 0.45, side: THREE.DoubleSide, vertexColors: true,
  });
  leafMat.userData.fillT = 0.03;
  for (const s of [-1, 1]) {
    const grp = new THREE.Group();
    // T82: feet lowered and the lean opened a little from the typed .86/.800 - with those the
    // leaf tips set the projected box top 46 px above the original's (the 12 px box budget wins)
    grp.position.set(s * 0.012, 0.722, 0.150);
    grp.rotation.set(-0.12, 0, -s * 1.02);
    const leaf = new THREE.Mesh(hollyLeaf(0.240, 0.125), leafMat);
    grp.add(leaf);
    near.add(grp);
  }
  // dark crimson berries on the knot, one pale frosted berry between the leaves
  const berryMat = new THREE.MeshStandardMaterial({ color: "#8a0f22", roughness: 0.5 });
  for (const [bx, by] of [[0, 0.752], [-0.026, 0.742], [0.026, 0.742]]) {
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 8), berryMat);
    berry.position.set(bx, by, 0.215);
    near.add(berry);
  }
  const frostMat = new THREE.MeshStandardMaterial({ color: "#7d8468", roughness: 0.6 });
  const frost = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 8), frostMat);
  frost.position.set(0, 0.760, 0.140);
  near.add(frost);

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
  // T99d: the lit name is (1.12 .77 .26) in linear light handed to withLabel, before applyGlow's
  // factor 1 + 1.4 g
  withLabel(band, tag, "#f3e2c0", new THREE.Color().setRGB(1.12, 0.77, 0.26));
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
  // T82: white base colour not cut by the shade cut, metalness .60, roughness .30, fill share
  // .30 with a white fill colour, the strip as colour map and as emissive map, no further glow
  const bronze = new THREE.MeshStandardMaterial({
    color: "#ffffff", map: strip, emissive: "#ffffff", emissiveMap: strip, emissiveIntensity: 0.35,
    metalness: 0.60, roughness: 0.30,
  });
  bronze.userData.noCut = true;
  bronze.userData.fillT = 0.30;
  bronze.userData.fillCol = "#ffffff";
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