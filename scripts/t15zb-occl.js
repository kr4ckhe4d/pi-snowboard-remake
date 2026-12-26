// T15z-b2 sheet look (session 194): which `far` boxes are actually VISIBLE in the remake?
// The `behind` gate has no occlusion (its box is the projection of the geometry even when a
// decor tree stands in front), so a thing solved behind the decor row passes the gate but is
// invisible on the compare sheets. This walks, for every far box, a grid of screen points and
// raycasts: the first visible hit is classified SELF (the thing's own meshes), tree (instanced
// decor), thing:<name> (another thing), rider, flake (Points, ignored), ground/other.
// Usage: node tools/film.mjs eval "$(cat scripts/t15zb-occl.js)"
(async () => {
  const F = window.__film, cam = F.camera, D = window.__dbg, THREE = D.THREE, W = 720, H = 1280;
  const FAR = {"258": {"banner2026": [322, 315, 433, 420], "snowman": [120, 395, 175, 485], "gift": [430, 395, 490, 450], "bauble": [653, 440, 720, 545]}, "264": {"bauble": [95, 420, 175, 525]}, "300": {"snowman": [165, 445, 190, 495], "banner2026": [340, 420, 405, 480]}, "309": {"stocking": [125, 450, 195, 520], "snowman": [385, 425, 410, 470], "banner2026": [470, 390, 535, 440], "gift": [540, 420, 570, 460]}, "321": {"stocking": [490, 495, 550, 555], "banner2026": [525, 450, 590, 500], "gift": [640, 480, 670, 515]}, "333": {"snowman": [345, 480, 375, 515], "banner2026": [340, 455, 395, 490], "gift": [445, 480, 472, 515], "stocking": [660, 485, 695, 530]}, "342": {"banner2026": [0, 350, 50, 400], "gift": [103, 385, 130, 415]}, "372": {"bell": [62, 490, 125, 550], "banner2026": [40, 445, 95, 475]}, "384": {"bell": [55, 475, 115, 540], "banner2026": [30, 435, 90, 460]}, "393": {"bell": [305, 402, 360, 470], "banner2026": [322, 325, 375, 350]}, "399": {"bell": [203, 278, 250, 350], "bauble": [172, 208, 210, 255], "banner2026": [155, 138, 212, 170]}, "405": {"bell": [160, 242, 200, 300], "bauble": [63, 118, 95, 162], "gift": [12, 60, 38, 88]}, "414": {"bell": [377, 268, 408, 310], "bauble": [262, 140, 288, 175], "gift": [195, 70, 212, 95], "snowman": [80, 103, 103, 130], "banner2026": [145, 3, 190, 75]}, "426": {"stocking": [530, 195, 560, 228], "snowman": [628, 107, 655, 140], "banner2026": [683, 0, 720, 90]}, "444": {"stocking": [683, 132, 720, 178]}, "450": {"stocking": [630, 155, 675, 205], "snowman": [680, 100, 715, 145]}, "455": {"stocking": [495, 305, 530, 350], "banner2026": [500, 245, 560, 265], "gift": [605, 285, 630, 305]}, "459": {"stocking": [452, 342, 485, 385], "banner2026": [450, 310, 505, 345], "gift": [550, 340, 573, 365]}, "463": {"stocking": [400, 380, 440, 420], "banner2026": [410, 345, 465, 385], "gift": [508, 380, 532, 400]}, "471": {"stocking": [525, 380, 553, 413], "snowman": [610, 370, 633, 398], "banner2026": [655, 335, 710, 365]}, "477": {"stocking": [420, 95, 450, 135], "snowman": [567, 65, 593, 100], "banner2026": [660, 35, 710, 80]}, "483": {"bauble": [375, 255, 450, 335], "banner2026": [270, 150, 330, 190]}, "487": {"bauble": [98, 440, 158, 500], "banner2026": [55, 385, 103, 430]}};
  const riderRoot = F.objects.rider || F.objects.capybara;
  const visChain = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const under = (o, root) => { for (let p = o; p; p = p.parent) if (p === root) return true; return false; };
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const out = [];
  for (const fs of Object.keys(FAR)) {
    const f = +fs;
    await F.seek(f / 30, { samples: 1 });
    cam.updateMatrixWorld(true);
    for (const n of Object.keys(FAR[fs])) {
      const b = FAR[fs][n], root = F.objects[n];
      if (!root || !visChain(root)) { out.push([f, n, -1, "invisible"]); continue; }
      // T15z-b2 s194: sample the thing's OWN drawn box (the on-snow solve drifts the centre a few
      // % below the far box; sampling the far box measured the drift, not occlusion)
      const inv = cam.matrixWorld.clone().invert();
      let dx1 = 1e9, dy1 = 1e9, dx2 = -1e9, dy2 = -1e9;
      const dv = root.position.clone();
      const drawn = o => [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < .1));
      const dwalk = o => { if (!o.visible) return; if (o.isMesh && drawn(o) && o.geometry && o.geometry.attributes.position) { const pos = o.geometry.attributes.position, n2 = pos.count; for (let i = 0; i < n2; i += Math.max(1, Math.floor(n2 / 48))) { dv.fromBufferAttribute(pos, i); dv.applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (dv.z > -cam.near) continue; dv.applyMatrix4(cam.projectionMatrix); const X = (dv.x + 1) / 2 * W, Y = (1 - dv.y) / 2 * H; if (X < dx1) dx1 = X; if (X > dx2) dx2 = X; if (Y < dy1) dy1 = Y; if (Y > dy2) dy2 = Y; } } for (const c of o.children) dwalk(c); };
      dwalk(root);
      dx1 = Math.max(0, dx1); dy1 = Math.max(0, dy1); dx2 = Math.min(W, dx2); dy2 = Math.min(H, dy2);
      if (dx2 - dx1 < 2 || dy2 - dy1 < 2) { out.push([f, n, -1, "degenerate drawn box"]); continue; }
      const names = Object.keys(F.objects);
      let self = 0, tot = 0; const occ = {};
      for (const gx of [0.25, 0.5, 0.75]) for (const gy of [0.2, 0.45, 0.7]) {
        const x = dx1 + gx * (dx2 - dx1), y = dy1 + gy * (dy2 - dy1);
        ndc.set((x / W) * 2 - 1, 1 - (y / H) * 2);
        ray.setFromCamera(ndc, cam);
        const hits = ray.intersectObject(D.scene, true).filter(h => visChain(h.object) && h.object.type !== "Points");
        tot++;
        if (!hits.length) { occ.nohit = (occ.nohit || 0) + 1; continue; }
        const o = hits[0].object;
        let lab;
        if (under(o, root)) lab = "SELF";
        else if (riderRoot && under(o, riderRoot)) lab = "rider";
        else {
          lab = null;
          for (const m of names) if (m !== n && F.objects[m] && under(o, F.objects[m])) { lab = "thing:" + m; break; }
          if (!lab) lab = o.isInstancedMesh ? "tree" : (o.name || o.type);
        }
        if (lab === "SELF") self++; else { occ[lab] = (occ[lab] || 0) + 1; if ((occ["d_" + lab] = occ["d_" + lab] || []).length < 3) occ["d_" + lab].push(+hits[0].distance.toFixed(1)); }
      }
      out.push([f, n, +(self / tot).toFixed(2), JSON.stringify(occ), [dx1, dy1, dx2, dy2].map(Math.round), b]);
    }
  }
  return out;
})()