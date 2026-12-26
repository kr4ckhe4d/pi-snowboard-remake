(async () => {
  const F = window.__film, cam = F.camera, W = 720, H = 1280;
  const FAR = {"258": {"banner2026": [322, 315, 433, 420], "snowman": [120, 395, 175, 485], "gift": [430, 395, 490, 450], "bauble": [653, 440, 720, 545]}, "264": {"bauble": [95, 420, 175, 525]}, "300": {"snowman": [165, 445, 190, 495], "banner2026": [340, 420, 405, 480]}, "309": {"stocking": [125, 450, 195, 520], "snowman": [385, 425, 410, 470], "banner2026": [470, 390, 535, 440], "gift": [540, 420, 570, 460]}, "321": {"stocking": [490, 495, 550, 555], "banner2026": [525, 450, 590, 500], "gift": [640, 480, 670, 515]}, "333": {"snowman": [345, 480, 375, 515], "banner2026": [340, 455, 395, 490], "gift": [445, 480, 472, 515], "stocking": [660, 485, 695, 530]}, "342": {"banner2026": [0, 350, 50, 400], "gift": [103, 385, 130, 415]}, "372": {"bell": [62, 490, 125, 550], "banner2026": [40, 445, 95, 475]}, "384": {"bell": [55, 475, 115, 540], "banner2026": [30, 435, 90, 460]}, "393": {"bell": [305, 402, 360, 470], "banner2026": [322, 325, 375, 350]}, "399": {"bell": [203, 278, 250, 350], "bauble": [172, 208, 210, 255], "banner2026": [155, 138, 212, 170]}, "405": {"bell": [160, 242, 200, 300], "bauble": [63, 118, 95, 162], "gift": [12, 60, 38, 88]}, "414": {"bell": [377, 268, 408, 310], "bauble": [262, 140, 288, 175], "gift": [195, 70, 212, 95], "snowman": [80, 103, 103, 130], "banner2026": [145, 3, 190, 75]}, "426": {"stocking": [530, 195, 560, 228], "snowman": [628, 107, 655, 140], "banner2026": [683, 0, 720, 90]}, "444": {"stocking": [683, 132, 720, 178]}, "450": {"stocking": [630, 155, 675, 205], "snowman": [680, 100, 715, 145]}, "455": {"stocking": [495, 305, 530, 350], "banner2026": [500, 245, 560, 265], "gift": [605, 285, 630, 305]}, "459": {"stocking": [452, 342, 485, 385], "banner2026": [450, 310, 505, 345], "gift": [550, 340, 573, 365]}, "463": {"stocking": [400, 380, 440, 420], "banner2026": [410, 345, 465, 385], "gift": [508, 380, 532, 400]}, "471": {"stocking": [525, 380, 553, 413], "snowman": [610, 370, 633, 398], "banner2026": [655, 335, 710, 365]}, "477": {"stocking": [420, 95, 450, 135], "snowman": [567, 65, 593, 100], "banner2026": [660, 35, 710, 80]}, "483": {"bauble": [375, 255, 450, 335], "banner2026": [270, 150, 330, 190]}, "487": {"bauble": [98, 440, 158, 500], "banner2026": [55, 385, 103, 430]}};
  const out = [];
  for (const fs of Object.keys(FAR)) {
    const f = +fs;
    await F.seek(f / 30, { samples: 1 });
    cam.updateMatrixWorld(true);
    const inv = cam.matrixWorld.clone().invert();
    for (const n of Object.keys(FAR[fs])) {
      const b = FAR[fs][n], root = F.objects[n];
      let seen = true; for (let p = root; p; p = p.parent) if (!p.visible) seen = false;
      if (!seen || !root || !root.isObject3D) { out.push([f, n, null, b]); continue; }
      root.updateWorldMatrix(true, true);
      let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
      const v = root.position.clone();
      const drawn = o => [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < .1));
      const walk = o => { if (!o.visible) return; if (o.isMesh && drawn(o) && o.geometry && o.geometry.attributes.position) { const pos = o.geometry.attributes.position, n2 = pos.count, inst = o.isInstancedMesh ? o.count : 1, step = Math.max(1, Math.floor(n2 * inst / 4000)); for (let i = 0; i < n2; i += Math.min(step, Math.max(1, Math.floor(n2 / 24)))) { v.fromBufferAttribute(pos, i); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (v.z > -cam.near) continue; v.applyMatrix4(cam.projectionMatrix); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; } } for (const c of o.children) walk(c); };
      walk(root);
      x1 = Math.max(0, x1); y1 = Math.max(0, y1); x2 = Math.min(W, x2); y2 = Math.min(H, y2);
      const m = (x2 - x1 > 1 && y2 - y1 > 1) ? [Math.round(x1), Math.round(y1), Math.round(x2), Math.round(y2)] : null;
      out.push([f, n, m, b]);
    }
  }
  return out;
})()