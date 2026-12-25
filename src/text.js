// Texts are drawn on canvas textures with the two fonts of assets/fonts.
import * as THREE from "three";

export const FONT_SCRIPT = '"Kaushan Script", cursive';
export const FONT_SANS = "Montserrat, sans-serif";

export async function loadFonts() {
  const jobs = [
    `400 96px ${FONT_SCRIPT}`,
    `600 96px ${FONT_SANS}`,
    `700 96px ${FONT_SANS}`,
    `800 96px ${FONT_SANS}`,
    `300 96px ${FONT_SANS}`,
  ].map(f => document.fonts.load(f).catch(() => {}));
  await Promise.all(jobs);
  await document.fonts.ready;
}

export function textTexture(text, { font = `800 96px ${FONT_SANS}`, color = "#8a1030", pad = 28 } = {}) {
  const c = document.createElement("canvas");
  let g = c.getContext("2d");
  g.font = font;
  const w = Math.ceil(g.measureText(text).width);
  c.width = w + pad * 2;
  c.height = 152;
  g = c.getContext("2d");
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = color;
  g.fillText(text, c.width / 2, c.height / 2 + 6);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { texture, aspect: c.width / c.height };
}

// A flat plane with a text on it; `size` is the height of the text in world units.
export function textMesh(text, { size = 0.2, ...opts } = {}) {
  const { texture, aspect } = textTexture(text, opts);
  const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size * aspect, size), mat);
  mesh.userData.textHeight = size;
  return mesh;
}