(async () => {
  const F = window.__film, dbg = window.__dbg, THREE = dbg.THREE, scene = dbg.scene, camera = dbg.camera;
  const W = 720, H = 1280;
  const frames = [39, 47, 126, 222, 345, 504];
  const out = {};
  for (const f of frames) {
    await F.seek(f / 30, { samples: 1 });
    const cords = [];
    scene.traverse((o) => {
      if (o.isMesh && o.geometry.attributes && o.geometry.attributes.position
          && o.geometry.attributes.position.count === 20 && o.material.color
          && o.material.color.getHexString() === "b5bbc0") {
        const bb = new THREE.Box3().setFromObject(o);
        const ctr = bb.getCenter(new THREE.Vector3());
        const p = ctr.clone().project(camera);
        cords.push([Math.round((p.x * 0.5 + 0.5) * W), Math.round((0.5 - p.y * 0.5) * H), +p.z.toFixed(2)]);
      }
    });
    const nm = new THREE.Vector3();
    const body = F.objects && F.objects.body;
    let neck = null;
    if (body && body.userData.neck) { body.userData.neck.getWorldPosition(nm); const p = nm.clone().project(camera); neck = [Math.round((p.x * 0.5 + 0.5) * W), Math.round((0.5 - p.y * 0.5) * H)]; }
    out["f" + f] = { cords, neck };
  }
  return JSON.stringify(out);
})()