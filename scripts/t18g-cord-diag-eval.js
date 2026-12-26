(() => {
  const dbg = window.__dbg, THREE = dbg.THREE, scene = dbg.scene, camera = dbg.camera;
  const out = { cords: [], pulls: [], ref: {} };
  const W = 720, H = 1280;
  const proj = (v) => {
    const p = v.clone().project(camera);
    return [Math.round((p.x * 0.5 + 0.5) * W), Math.round((0.5 - p.y * 0.5) * H), +p.z.toFixed(3)];
  };
  const chain = (o) => {
    const arr = [];
    let c = o;
    while (c) {
      arr.push({
        type: c.type, name: c.name || "",
        pos: [+c.position.x.toFixed(4), +c.position.y.toFixed(4), +c.position.z.toFixed(4)],
        scale: [+c.scale.x.toFixed(4), +c.scale.y.toFixed(4), +c.scale.z.toFixed(4)],
        vis: c.visible,
      });
      c = c.parent;
    }
    return arr;
  };
  const info = (m) => {
    const bb = new THREE.Box3().setFromObject(m);
    const ctr = bb.getCenter(new THREE.Vector3());
    return {
      geo: m.geometry.type,
      mat: m.material.color ? "#" + m.material.color.getHexString() : "?",
      side: m.material.side,
      vis: m.visible, layers: m.layers.mask,
      frustumCulled: m.frustumCulled,
      drawRange: m.geometry.drawRange ? [m.geometry.drawRange.start, m.geometry.drawRange.count] : null,
      worldBox: [bb.min.toArray().map(v => +v.toFixed(3)), bb.max.toArray().map(v => +v.toFixed(3))],
      centreScreen: proj(ctr),
      chain: chain(m),
    };
  };
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry;
    if (g.type === "BufferGeometry" && o.material && o.material.color) {
      const hex = o.material.color.getHexString();
      // cord ribbons: pale grey, 20 vertices (10 pts x 2), BufferGeometry ribbon
      if ((hex === "b5bbc0" || hex === "b6bcc2") && g.attributes.position && g.attributes.position.count === 20) {
        out.cords.push(info(o));
      }
    }
    // zip puller tab: known-good furn child, BoxGeometry 0.0125 x 0.026
    if (g.type === "BoxGeometry" && g.parameters && Math.abs(g.parameters.width - 0.0125) < 1e-6
        && Math.abs(g.parameters.height - 0.026) < 1e-6 && g.parameters.depth === 0.005) {
      out.pulls.push(info(o));
    }
  });
  // reference points: neck mark, hem mark
  const body = window.__film && window.__film.objects && window.__film.objects.body;
  if (body) {
    const nm = new THREE.Vector3(); body.userData.neck.getWorldPosition(nm);
    const hm = new THREE.Vector3(); body.userData.hem.getWorldPosition(hm);
    out.ref.neckScreen = proj(nm); out.ref.hemScreen = proj(hm);
  }
  // raycast through the first cord's projected centre
  if (out.cords.length) {
    let m = null;
    scene.traverse((o) => {
      if (m || !o.isMesh || !o.geometry.attributes || !o.geometry.attributes.position) return;
      if (o.geometry.attributes.position.count === 20 && o.material.color
          && ["b5bbc0", "b6bcc2"].includes(o.material.color.getHexString())) m = o;
    });
    const bb = new THREE.Box3().setFromObject(m);
    const ctr = bb.getCenter(new THREE.Vector3());
    const rc = new THREE.Raycaster();
    rc.camera = camera;
    rc.params.Points.threshold = 1e-6;
    // ray from camera through the cord centre
    const dir = ctr.clone().sub(camera.position).normalize();
    rc.set(camera.position.clone(), dir);
    const hits = rc.intersectObject(scene, true).filter(h => h.object.isMesh).slice(0, 8)
      .map(h => ({ d: +h.distance.toFixed(3), geo: h.object.geometry.type,
        mat: h.object.material.color ? "#" + h.object.material.color.getHexString() : "?",
        name: h.object.name || "" }));
    out.ref.rayHits = hits;
    out.ref.cordDist = +camera.position.distanceTo(ctr).toFixed(3);
  }
  return JSON.stringify(out);
})()