// solve.js: the camera-and-places method of project.md, as pure functions.
// Picture is 720x1280; a box is [x1, y1, x2, y2] in pixels, horizon is a fraction of the height.
// Nothing here reads reference/: the measured numbers are typed into the shot files, and these
// functions only turn numbers into numbers (scripts/*.mjs run them offline on keys.json).
//
// Conventions, matching three.js: the camera looks along -z with yaw 0, so picture-right is +x
// and up is +y; pitch phi is positive when looking DOWN; the snow plane is y = 0 and a board
// rests on it. Yaw turns the camera about world +y.

export const W = 720, H = 1280;

// Focal length in pixels of a vertical field of view `fov` degrees.
export const focal = fov => (H / 2) / Math.tan((fov * Math.PI) / 360);

// The pitch (radians, down positive) that puts the horizon at row `horizon * H`.
export const phiFromHorizon = (horizon, f) => Math.atan((H / 2 - horizon * H) / f);

// The direction of the ray through pixel (px, py), for a camera at pitch phi, yaw yaw.
export function rayDir(px, py, f, phi, yaw = 0) {
  const dx = (px - W / 2) / f, dy = (H / 2 - py) / f;
  const y1 = dy * Math.cos(phi) - Math.sin(phi);
  const z1 = -(dy * Math.sin(phi) + Math.cos(phi));
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [dx * c + z1 * s, y1, -dx * s + z1 * c];
}

// Where the ray through pixel (px, py) from a camera at (cx, cy, cz) meets the snow plane y = 0.
// Returns null when the ray points above the horizon.
export function rayGround(px, py, cam, f, phi, yaw = 0) {
  const [dx, dy, dz] = rayDir(px, py, f, phi, yaw);
  if (dy >= -1e-6) return null;
  const s = -cam[1] / dy;
  return [cam[0] + s * dx, 0, cam[2] + s * dz];
}

// The camera height and the depth of an upright thing whose box bottom sits y0 above the snow
// and whose real height is Hw: two equations (top and bottom row of the box) for two unknowns
// (height, depth), solved by Newton from a rough start.
export function solveStand(box, horizon, fov, Hw, y0 = 0) {
  const f = focal(fov);
  const phi = phiFromHorizon(horizon, f);
  const res = (h, D) => {
    const c = Math.cos(phi), s = Math.sin(phi);
    const ycb = (y0 - h) * c + D * s, zcb = (h - y0) * s + D * c;
    const yct = (y0 + Hw - h) * c + D * s, zct = (h - y0 - Hw) * s + D * c;
    return [H / 2 - (f * ycb) / zcb - box[3], H / 2 - (f * yct) / zct - box[1]];
  };
  let h = 0.8, D = 5, e = 1e-5;
  for (let it = 0; it < 300; it++) {
    const r0 = res(h, D);
    const rh = res(h + e, D), rd = res(h, D + e);
    const det = ((rh[0] - r0[0]) * (rd[1] - r0[1]) - (rd[0] - r0[0]) * (rh[1] - r0[1])) / (e * e);
    if (Math.abs(det) < 1e-14) break;
    const dh = (-r0[0] * (rd[1] - r0[1]) / e + r0[1] * (rd[0] - r0[0]) / e) / det;
    const dd = (-r0[1] * (rh[0] - r0[0]) / e + r0[0] * (rh[1] - r0[1]) / e) / det;
    h += dh; D += dd;
    if (Math.abs(dh) + Math.abs(dd) < 1e-10) break;
  }
  return { h, D, phi, f, err: Math.max(...res(h, D).map(Math.abs)) };
}

// A box that touches a picture edge is clipped: its true extent is bigger, so do not measure it.
export const clipped = (box, m = 2) => box[0] <= m || box[1] <= m || box[2] >= W - m || box[3] >= H - m;

// The ground point of a thing seen by its box: the ray through the bottom centre of the box.
export function groundOf(box, cam, fov, horizon, yaw = 0) {
  const f = focal(fov);
  return rayGround((box[0] + box[2]) / 2, box[3], cam, f, phiFromHorizon(horizon, f), yaw);
}