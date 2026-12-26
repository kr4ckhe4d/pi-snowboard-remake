(() => {
  const dbg = window.__dbg, THREE = dbg.THREE, scene = dbg.scene;
  const furns = [];
  scene.traverse((o) => {
    if (o.isGroup && o.parent && Math.abs(o.parent.position.y - 0.225) < 1e-6
        && Math.abs(o.position.y + 0.225) < 1e-6 && Math.abs(o.position.x) < 1e-6) {
      const kids = [];
      o.children.forEach((c) => {
        if (c.isMesh) {
          kids.push({
            geo: c.geometry.type,
            verts: c.geometry.attributes && c.geometry.attributes.position ? c.geometry.attributes.position.count : 0,
            mat: c.material.color ? "#" + c.material.color.getHexString() : "?",
            side: c.material.side, vis: c.visible,
            pos: c.position.toArray().map(v => +v.toFixed(3)),
          });
        } else {
          kids.push({ group: true, n: c.children.length, pos: c.position.toArray().map(v => +v.toFixed(3)) });
        }
      });
      furns.push({ nChildren: o.children.length, kids });
    }
  });
  const ribbons = [];
  scene.traverse((o) => {
    if (o.isMesh && o.geometry.attributes && o.geometry.attributes.position
        && o.geometry.attributes.position.count === 20) {
      ribbons.push({
        mat: o.material.color ? "#" + o.material.color.getHexString() : "?",
        vis: o.visible,
        parentPos: o.parent ? o.parent.position.toArray().map(v => +v.toFixed(3)) : null,
      });
    }
  });
  return JSON.stringify({ furns, ribbons });
})()