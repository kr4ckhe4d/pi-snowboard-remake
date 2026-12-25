#!/usr/bin/env node
// Film tool: draws moments of index.html in headless Chrome, lays them beside the original clip and measures the difference.
// No dependencies (Node >= 22, Chrome, ffmpeg). Moments are seconds (2.0), frames (f60) or a shot (S03 = its key frames).
//
//   node tools/film.mjs still 2.0 f66             full-size pictures               -> shots/still/0060.jpg
//   node tools/film.mjs compare S03               original left, remake right      -> shots/compare/S03-1.jpg, -2.jpg ...
//   node tools/film.mjs compare f60 f66 --boxes   --boxes draws the measured places (yellow head, cyan body, pink board)
//   node tools/film.mjs compare S03 --zoom rider  the same cut-out of both, enlarged: rider, head, board, gift, house ...
//   node tools/film.mjs strip S10 [--n 9]         motion: original above, remake below (also: strip f300 f345)
//   node tools/film.mjs object gift [--yaw 0,45]  one model alone from four sides, beside close-ups from the clip
//   node tools/film.mjs eval "<js>" [--t 2.0]     a value from inside the page, after seek(t)
//   node tools/film.mjs check [--final]           every number of the acceptance checks; exit 1 if one fails; -> out/check.json
//   node tools/film.mjs render [--draft] [--side] the whole film -> out/remake.mp4 (sound from audio/music.wav);
//                                                 --draft = every 3rd frame, 1 sample -> out/draft.mp4; --side = also out/side-by-side.mp4
//   options: --samples N (sub-frames averaged per picture), --query "a=1&b=2" (extra URL parameters)
//
// What the page must offer is described in .ai/project.md under "Test contract" (window.__film).
import { spawn, execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir, mkdtemp, rm, readdir } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { join, extname, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2), cmd = argv[0];
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : d; };
const has = k => argv.includes(`--${k}`);
const VALUED = ["--zoom", "--samples", "--query", "--n", "--yaw", "--pitch", "--t"];
const words = argv.slice(1).filter((a, i, l) => !a.startsWith("--") && !VALUED.includes(l[i - 1]));
const usage = () => { console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1).filter((l, i, a) => a.slice(0, i + 1).every(x => x.startsWith("//"))).map(l => l.replace(/^\/\/ ?/, "")).join("\n")); process.exit(2); };
if (!["still", "compare", "strip", "object", "eval", "check", "render"].includes(cmd)) usage();

const W = 720, H = 1280, FPS = 30, FRAMES = 675;
const REF = join(ROOT, "reference");
if (!existsSync(join(REF, "keys.json"))) { console.error("reference/ is missing: this tool compares with the original clip, which is kept only on the machine the project was made on."); process.exit(2); }
const KEYS = JSON.parse(readFileSync(join(REF, "keys.json"), "utf8"));
const TEXTS = { gift: "Qwen3.5", snowman: "Qwen3.6", bauble: "Qwen3.7", stocking: "Qwen3.8-Max", bell: "Qwen3.8-27B", wreath: "Qwen3.8-Flash", beanie: "Qwen4-Max", house: "Qwen4-35B-A3B",
  banner2026: "2026", banner2027: "2027", greeting: "Happy Holidays!", subtitle: "New year. New peaks." };
const OBJECTS = ["head", "body", "board", "gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house", "banner2026", "banner2027"];
const LIMIT = { goggles: 0.12, gogglesWide: 1.2, gogglesHigh: 1.3, gogglesMiss: 3, face: 0.2, faceTilt: 20, faceShare: 0.85, skin: 12, things: 13, thingsMiss: 12, treesMiss: 2, stance: 90, stanceShare: 0.95, legs: 0.6, legsBeside: 0.35, legsDown: 70, legsMiss: 5, black: 4, blackShare: 0.92, trees: 0.5, grain: 0.4, sunk: 2, letters: 0.5, lettersDark: 2, turn: 20, spin: 45, turnShare: 0.97, length: 0.15, endOn: 35, tilt: 7, slope: 20, slopeShare: 0.9, slopeMiss: 2, groundHigh: 0.02, groundLow: -0.1, boots: 0.03, contactShare: 0.97, horizon: 0.06, placeMedian: 2.5, placeP90: 6, placeFar: 10, placeFarMax: 3, between: 9, betweenShare: 0.97, posture: 0.4, postureShare: 0.85, shape: 1.45, shapeMiss: 2, sizeLow: 0.75, sizeHigh: 1.33, sizeShare: 0.9, colourMean: 10, colourWorst: 17, same: 0.8, fps: 50 };
const SAMPLES = { still: 16, compare: 8, strip: 4, object: 8, eval: 1, check: 4, render: has("draft") ? 1 : 48 };
const samples = +opt("samples", SAMPLES[cmd]);
const pad = n => String(n).padStart(4, "0");
const shotOf = f => KEYS.shots.find(s => f >= s.from && f <= s.to)?.id;
const frameOf = w => { const f = /^f\d+$/i.test(w) ? +w.slice(1) : Math.round(parseFloat(w) * FPS); if (!Number.isFinite(f) || f < 0 || f >= FRAMES) { console.error(`not a moment of the film: ${w} (0 to 22.46 seconds, f0 to f674, or S01 to S17)`); process.exit(2); } return f; };
const expand = ws => ws.flatMap(w => { if (/^s\d+$/i.test(w)) { const s = KEYS.shots.find(s => s.id === w.toUpperCase()); if (!s) usage(); return s.keys; } return [frameOf(w)]; });

// ---- web server: the project, plus pictures taken in this run under /__shot/
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".hdr": "application/octet-stream", ".glb": "model/gltf-binary", ".wasm": "application/wasm", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf" };
const pictures = new Map(), stolen = new Set();
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path === "/__bench") { res.writeHead(200, { "content-type": "text/html" }).end("<!doctype html><title>bench</title>"); return; }
  if (path.startsWith("/__shot/")) { const b = pictures.get(path.slice(8)); res.writeHead(b ? 200 : 404, { "content-type": "image/jpeg" }).end(b); return; }
  if (path.startsWith("/reference/") && !String(req.headers.referer).endsWith("/__bench")) { stolen.add(path); res.writeHead(403).end("the film must not use files of the original"); return; }
  const p = join(ROOT, path); if (!p.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  let body = null; try { body = await readFile(p); } catch { /* not there */ }
  if (body) res.writeHead(200, { "content-type": MIME[extname(p)] || "application/octet-stream", "cache-control": "no-store" }).end(body); else res.writeHead(404).end("not found");
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

// ---- Chrome, on the graphics card with room (the other one is full while the language model is loaded).
// nodcc: with the driver's colour compression about 1 picture in 100 came back with damaged blocks; without it 0 of 5,400
const gpuEnv = () => {
  if (process.env.FILM_GPU) return { MESA_VK_DEVICE_SELECT: process.env.FILM_GPU };
  try { for (const c of ["card0", "card1", "card2"]) { const d = `/sys/class/drm/${c}/device`; if (existsSync(`${d}/device`) && readFileSync(`${d}/device`, "utf8").trim() === "0x7551") return { MESA_VK_DEVICE_SELECT: "1002:7551!" }; } } catch { /* one card */ }
  return {};
};
// browsers left behind by runs of this tool that were killed would keep memory on the graphics card: stop them (only those with this tool's own profile folder)
for (const d of await readdir(tmpdir())) {
  const m = d.match(/^film-chrome-(\d+)-/); if (!m || existsSync(`/proc/${m[1]}`)) continue; const dir = join(tmpdir(), d);
  for (const p of await readdir("/proc")) if (/^\d+$/.test(p)) { try { if (readFileSync(`/proc/${p}/cmdline`, "utf8").includes(`--user-data-dir=${dir}`)) process.kill(+p, "SIGKILL"); } catch { /* gone, or not ours */ } }
  await rm(dir, { recursive: true, force: true }).catch(() => {});
}
const profile = await mkdtemp(join(tmpdir(), `film-chrome-${process.pid}-`));
const chrome = spawn(process.env.CHROME || "google-chrome-stable", ["--headless=new", "--no-sandbox", "--no-first-run", "--hide-scrollbars", "--mute-audio", "--autoplay-policy=no-user-gesture-required", "--enable-gpu",
  "--ignore-gpu-blocklist", "--use-angle=vulkan", "--enable-unsafe-swiftshader", `--user-data-dir=${profile}`, `--window-size=${W},${H}`, "--remote-debugging-port=0", "about:blank"], { stdio: ["ignore", "ignore", "pipe"], env: { ...process.env, ...gpuEnv(), RADV_DEBUG: [process.env.RADV_DEBUG, "nodcc"].filter(Boolean).join(",") } });
let over = false;
const finish = async code => { if (over) return; over = true; setTimeout(() => process.exit(code), 5000).unref(); try { ws?.close(); } catch { /* closed */ } chrome.kill(); server.close(); await new Promise(r => setTimeout(r, 150)); await rm(profile, { recursive: true, force: true }).catch(() => {}); process.exit(code); };
const fail = async msg => { console.error(msg); await finish(1); };
for (const [s, c] of [["SIGINT", 130], ["SIGTERM", 143], ["SIGHUP", 129]]) process.on(s, () => finish(c));
// "| head" closes the pipe early: that is no error, stop quietly (printing about it would fail again, endlessly)
for (const o of [process.stdout, process.stderr]) o.on("error", () => finish(0));
for (const e of ["uncaughtException", "unhandledRejection"]) process.on(e, x => { if (over) return; if (x?.code !== "EPIPE") console.error(`film.mjs: ${x?.stack || x}`); finish(x?.code === "EPIPE" ? 0 : 1); });
process.on("exit", () => { try { chrome.kill("SIGKILL"); } catch { /* already closed */ } });
let ws;
const wsUrl = await new Promise((ok, bad) => { let buf = ""; const t = setTimeout(() => bad(new Error("chrome did not start")), 30000); chrome.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); ok(m[1]); } }); }).catch(e => fail(e.message));
ws = new WebSocket(wsUrl); await new Promise(r => ws.addEventListener("open", r));
let id = 0; const pending = new Map(), listeners = [];
ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const { ok, bad } = pending.get(m.id); pending.delete(m.id); m.error ? bad(new Error(m.error.message)) : ok(m.result); } else listeners.forEach(f => f(m)); });
const send = (method, params = {}, sessionId) => new Promise((ok, bad) => { const i = ++id; pending.set(i, { ok, bad }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });

async function open(url, w = W, h = H) {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const errors = [];
  listeners.push(m => {
    if (m.sessionId !== sessionId) return;
    if (m.method === "Runtime.consoleAPICalled" && ["error", "assert"].includes(m.params.type)) errors.push("console.error: " + m.params.args.map(a => a.value ?? a.description ?? "").join(" ").slice(0, 900));
    else if (m.method === "Runtime.exceptionThrown") { const d = m.params.exceptionDetails; errors.push(`exception: ${(d.exception?.description || d.text).slice(0, 900)}`); }
    else if (m.method === "Network.responseReceived" && m.params.response.status >= 400 && !m.params.response.url.endsWith("/favicon.ico")) errors.push(`HTTP ${m.params.response.status}: ${m.params.response.url.replace(BASE, "")}`);
    else if (m.method === "Network.loadingFailed" && !m.params.canceled) errors.push(`request failed: ${m.params.errorText}`);
  });
  for (const d of ["Runtime", "Network", "Page"]) await send(`${d}.enable`, {}, sessionId);
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false }, sessionId);
  await send("Page.navigate", { url: BASE + url }, sessionId);
  const run = async (expression, ms = 180000) => {
    const r = await Promise.race([send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId), new Promise((_, bad) => setTimeout(() => bad(new Error(`no answer from the page within ${ms / 1000} s`)), ms).unref?.())]);
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text).slice(0, 1200)); return r.result.value;
  };
  return { sessionId, targetId, errors, run };
}

// ---- the film page
async function openFilm() {
  const q = opt("query", ""); const pg = await open(`/index.html?film=1${q ? "&" + q : ""}`); const t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    const s = await pg.run("window.__film ? (window.__film.ready ? 'ready' : 'loading') : 'missing'").catch(() => "missing"); if (s === "ready") return pg;
    if (pg.errors.length && Date.now() - t0 > 4000) await fail(`The page has errors and never set window.__film.ready:\n- ${[...new Set(pg.errors)].slice(0, 6).join("\n- ")}`);
    await new Promise(r => setTimeout(r, 100));
  }
  await fail("window.__film.ready was not true after 90 s (see .ai/project.md, Test contract)" + (pg.errors.length ? `\n- ${pg.errors.slice(0, 6).join("\n- ")}` : ""));
}
const settle = "new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))";
async function shoot(pg, f, n = samples, quality = 95) {
  await pg.run(`(async () => { await window.__film.seek(${f / FPS}, { samples: ${n} }); await ${settle}; })()`);
  const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality }, pg.sessionId); return Buffer.from(data, "base64");
}
// The places are measured here, from the vertices of the objects and the camera of the last seek, not reported by the page.
const MEASURE = `(() => { const F = window.__film, cam = F.camera; if (!cam || !cam.isPerspectiveCamera) return { error: "__film.camera is not a PerspectiveCamera" };
  cam.updateMatrixWorld(true); const inv = cam.matrixWorld.clone().invert(), out = {}, missing = [], root0 = cam.position.clone();
  for (const name of ${JSON.stringify(OBJECTS)}) { const root = F.objects?.[name]; if (!root || !root.isObject3D) { missing.push(name); continue; }
    let seen = true, top = root; for (let p = root; p; p = p.parent) { if (!p.visible) seen = false; top = p; } if (!seen || !top.isScene) { out[name] = null; continue; }
    root.updateWorldMatrix(true, true); let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9; const v = root.position.clone(), im = root.matrixWorld.clone();
    const drawn = o => [].concat(o.material).some(m => m && m.visible && m.colorWrite && !(m.transparent && m.opacity < .1)); const boots = [F.objects.bootL, F.objects.bootR].filter(o => o?.isObject3D), walk = o => { if (!o.visible || (name === "board" && boots.includes(o))) return; if (o.isMesh && drawn(o) && o.geometry?.attributes.position) { const n = o.geometry.attributes.position.count, inst = o.isInstancedMesh ? o.count : 1, step = Math.max(1, Math.floor(n * inst / 4000)), is = Math.max(1, Math.floor(inst / 400));
        for (let k = 0; k < inst; k += is) { if (o.isInstancedMesh) o.getMatrixAt(k, im); for (let i = 0; i < n; i += Math.min(step, Math.max(1, Math.floor(n / 24)))) { if (o.getVertexPosition) o.getVertexPosition(i, v); else v.fromBufferAttribute(o.geometry.attributes.position, i);
            if (o.isInstancedMesh) v.applyMatrix4(im); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (v.z > -cam.near) continue; v.applyMatrix4(cam.projectionMatrix); const x = (v.x + 1) / 2 * ${W}, y = (1 - v.y) / 2 * ${H}; if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; } } }
      for (const c of o.children) walk(c); }; walk(root); if (name === "body") for (const o of boots) { o.updateWorldMatrix(true, true); walk(o); }
    x1 = Math.max(0, x1); y1 = Math.max(0, y1); x2 = Math.min(${W}, x2); y2 = Math.min(${H}, y2); out[name] = x2 - x1 > 1 && y2 - y1 > 1 ? [x1, y1, x2, y2].map(Math.round) : null; }
  // where the flat snow plane would end: the direction straight ahead, level with the ground
  const d = root0.set(0, 0, -1).transformDirection(cam.matrixWorld); d.y = 0; let horizon = null; if (d.length() > 1e-3) { const at = d.clone().setFromMatrixPosition(cam.matrixWorld); d.normalize().multiplyScalar(1e5).add(at).applyMatrix4(inv).applyMatrix4(cam.projectionMatrix); horizon = +((1 - d.y) / 2).toFixed(3); }
  return { boxes: out, missing, horizon }; })()`;

// ---- a second page that compares pictures and lays out sheets
const BENCH = `window.load = async u => createImageBitmap(await (await fetch(u)).blob());
window.small = (im, w, h) => { const c = new OffscreenCanvas(w, h), g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
window.lab = (r, g, b) => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; const R = f(r), G = f(g), B = f(b); const h = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const x = h((.4124 * R + .3576 * G + .1805 * B) / .95047), y = h(.2126 * R + .7152 * G + .0722 * B), z = h((.0193 * R + .1192 * G + .9505 * B) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
window.cmp = async (ua, ub) => { const [A, B] = await Promise.all([load(ua), load(ub)]), w = 90, h = 160, a = small(A, w, h), b = small(B, w, h), zone = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; let sum = 0, worst = 0, at = "";
  for (let cy = 0; cy < 16; cy++) for (let cx = 0; cx < 9; cx++) { const m = [0, 0, 0, 0, 0, 0]; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { const i = ((cy * 10 + y) * w + cx * 10 + x) * 4; for (let k = 0; k < 3; k++) { m[k] += a[i + k]; m[k + 3] += b[i + k]; } }
    const p = lab(m[0] / 100, m[1] / 100, m[2] / 100), q = lab(m[3] / 100, m[4] / 100, m[5] / 100), d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], e = Math.hypot(...d); sum += e; if (e > worst) { worst = e; at = "x" + (cx * 80 + 40) + " y" + (cy * 80 + 40); } const z = zone[cy < 5 ? 0 : cy < 10 ? 1 : 2]; for (let k = 0; k < 3; k++) z[k] += d[k]; z[3]++; }
  const L = d => { const o = new Float32Array(w * h); for (let i = 0; i < w * h; i++) o[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]; return o; }, x = L(a), y = L(b); let ss = 0, n = 0;
  for (let oy = 0; oy + 8 <= h; oy += 4) for (let ox = 0; ox + 8 <= w; ox += 4) { let mx = 0, my = 0, xx = 0, yy = 0, xy = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = (oy + j) * w + ox + i; mx += x[k]; my += y[k]; xx += x[k] * x[k]; yy += y[k] * y[k]; xy += x[k] * y[k]; }
    mx /= 64; my /= 64; const vx = xx / 64 - mx * mx, vy = yy / 64 - my * my, c = xy / 64 - mx * my; ss += (2 * mx * my + 6.5) * (2 * c + 58.5) / ((mx * mx + my * my + 6.5) * (vx + vy + 58.5)); n++; }
  const t = z => z.slice(0, 3).map((v, i) => "Lab"[i] + (v / z[3] >= 0 ? "+" : "") + (v / z[3]).toFixed(0)).join(" "); return { colour: +(sum / 144).toFixed(1), worst: +worst.toFixed(1), at, top: t(zone[0]), mid: t(zone[1]), low: t(zone[2]), structure: +(ss / n).toFixed(2) }; };
window.letters = async (u, box) => { const im = await load(u), c = new OffscreenCanvas(720, 1280), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, 720, 1280);
  const x = Math.max(0, Math.round(box[0])), y = Math.max(0, Math.round(box[1])), w = Math.min(720, Math.round(box[2])) - x, h = Math.min(1280, Math.round(box[3])) - y; if (!(w >= 24 && h >= 8)) return null;
  const d = g.getImageData(x, y, w, h).data, L = new Float64Array(w * h), lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; for (let i = 0; i < w * h; i++) { const Y = .2126 * lin(d[4 * i]) + .7152 * lin(d[4 * i + 1]) + .0722 * lin(d[4 * i + 2]); L[i] = Y > .008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y; }
  const R = Math.max(3, Math.floor(h * .45)), n = 2 * R + 1, cl = (v, m) => Math.max(0, Math.min(m - 1, v)), a = new Float64Array(w * h), b = new Float64Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let t = 0; for (let k = -R; k <= R; k++) t += L[j * w + cl(i + k, w)]; a[j * w + i] = t / n; } for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let t = 0; for (let k = -R; k <= R; k++) t += a[cl(j + k, h) * w + i]; b[j * w + i] = L[j * w + i] - t / n; }
  const q = (i0, i1, f) => { const l = []; for (let j = 0; j < h; j++) for (let i = i0; i < i1; i++) l.push(b[j * w + i]); l.sort((x, y) => x - y); return l[Math.floor(f * (l.length - 1))]; }, m = w >> 1; return { bright: Math.min(q(0, m, .92), q(m, w, .92)), dark: -Math.max(q(0, m, .08), q(m, w, .08)) }; };
window.scan = async (u, horizon, skip, spots, areas) => { const im = await load(u), w = 360, h = 640, d = small(im, w, h), k = 2, inside = (x, y) => skip.some(b => x * k >= b[0] - 6 && x * k <= b[2] + 6 && y * k >= b[1] - 6 && y * k <= b[3] + 6), hy = Math.round((horizon || 0) * h); let black = 0, dark = 0, n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, L = lab(d[i], d[i + 1], d[i + 2])[0]; if (L < 12) black++; if (y < hy && !inside(x, y)) { n++; if (L < 42) dark++; } }
  const grey = (cw, ch) => { const c = new OffscreenCanvas(cw, ch), g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; const s = im.width / 720; g.drawImage(im, 20 * s, 1000 * s, 680 * s, 240 * s, 0, 0, cw, ch); return [c, g.getImageData(0, 0, cw, ch).data]; };
  const [, fine] = grey(680, 240), [soft] = grey(85, 30), c = new OffscreenCanvas(680, 240), g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(soft, 0, 0, 680, 240); const e = g.getImageData(0, 0, 680, 240).data; let a = 0, b = 0; const Y = (q, i) => .299 * q[i] + .587 * q[i + 1] + .114 * q[i + 2]; for (let i = 0; i < e.length; i += 4) { const v = Y(fine, i) - Y(e, i); a += v; b += v * v; } const N = e.length / 4;
  const at = spots.map(([x, y, r]) => { const c = new OffscreenCanvas(8, 8), g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; const s = im.width / 720; g.drawImage(im, (x - r) * s, (y - r) * s, 2 * r * s, 2 * r * s, 0, 0, 8, 8); const q = g.getImageData(0, 0, 8, 8).data, m = [0, 0, 0]; for (let i = 0; i < 256; i += 4) for (let k = 0; k < 3; k++) m[k] += q[i + k] / 64; return m; });
  return { black: +(100 * black / (w * h)).toFixed(2), dark: n > 2000 ? +(100 * dark / n).toFixed(1) : null, grain: +Math.sqrt(Math.max(0, b / N - (a / N) ** 2)).toFixed(2), spots: at, areas: areas.map(([x1, y1, x2, y2]) => { const c = new OffscreenCanvas(16, 16), g = c.getContext("2d", { willReadFrequently: true }), s = im.width / 720, w = x2 - x1, h = y2 - y1; g.imageSmoothingQuality = "high"; g.drawImage(im, (x1 + w / 6) * s, (y1 + h / 6) * s, w * s * 2 / 3, h * s * 2 / 3, 0, 0, 16, 16); const q = g.getImageData(0, 0, 16, 16).data, m = [0, 0, 0]; for (let i = 0; i < 1024; i += 4) for (let k = 0; k < 3; k++) m[k] += q[i + k] / 256; return m; }) }; };
window.toLab = c => lab(...c);
window.MIX = {}; window.mixAdd = async (n, ua, a, ub, b) => { const cut = b => [Math.max(0, b[0]), Math.max(0, b[1]), Math.min(720, b[2]), Math.min(1280, b[3])], px = async (u, q) => { const im = await load(u), k = im.width / 720, w = q[2] - q[0], h = q[3] - q[1], c = new OffscreenCanvas(20, 20), g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(im, (q[0] + .1 * w) * k, (q[1] + .1 * h) * k, .8 * w * k, .8 * h * k, 0, 0, 20, 20); const d = g.getImageData(0, 0, 20, 20).data, o = []; for (let i = 0; i < 1600; i += 4) { const l = lab(d[i], d[i + 1], d[i + 2]); o.push([l[0] / 2, l[1], l[2], d[i], d[i + 1], d[i + 2]]); } return o; };
  [a, b] = [cut(a), cut(b)]; if (Math.min(a[2] - a[0], b[2] - b[0]) < 40 || Math.min(a[3] - a[1], b[3] - b[1]) < 30) return; const m = MIX[n] ??= [[], []]; m[0].push(...await px(ua, a)); m[1].push(...await px(ub, b)); };
window.mixSay = tol => { const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), med = (l, k) => { const v = l.map(p => p[k]).sort((x, y) => x - y); return v[v.length >> 1]; }, hex = l => "#" + [3, 4, 5].map(k => med(l, k).toString(16).padStart(2, "0")).join(""), share = (l, c) => Math.round(100 * l.filter(p => dist(p, c) < tol).length / l.length);
  const groups = A => { const m = [0, 1, 2].map(k => med(A, k)); let c = [A.reduce((x, y) => dist(y, m) < dist(x, m) ? y : x)], l = []; while (c.length < 5) { const d = A.map((p, i) => [Math.min(...c.map(q => dist(p, q))), i]).sort((x, y) => x[0] - y[0]); c.push(A[d[Math.floor(.97 * d.length)][1]]); } for (let t = 0; t < 15; t++) { l = c.map(() => []); for (const p of A) { let j = 0; for (let i = 1; i < 5; i++) if (dist(p, c[i]) < dist(p, c[j])) j = i; l[j].push(p); } c = c.map((q, i) => l[i].length ? [0, 1, 2].map(k => l[i].reduce((s, p) => s + p[k], 0) / l[i].length) : q); } return c.map((q, i) => ({ c: q, l: l[i] })).filter(q => q.l.length >= .12 * A.length).sort((x, y) => y.l.length - x.l.length); };
  return Object.entries(MIX).map(([n, [o, r]]) => ({ n, lack: groups(o).map(q => ({ hex: hex(q.l), o: share(o, q.c), r: share(r, q.c) })).filter(q => q.r < .5 * q.o), extra: groups(r).map(q => ({ hex: hex(q.l), o: share(o, q.c), r: share(r, q.c) })).filter(q => q.o < .4 * q.r) })); };
window.diff = async (ua, ub) => { const [A, B] = await Promise.all([load(ua), load(ub)]), a = small(A, 360, 640), b = small(B, 360, 640); let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length / 4 * 3); };
window.COL = { head: "#ff0", body: "#0ff", board: "#f0f" };
window.sheet = async ({ w, h, bg, items }) => { const c = new OffscreenCanvas(w, h), g = c.getContext("2d"); g.fillStyle = bg || "#1c1c1c"; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = "high";
  for (const o of items) { if (o.src) { const im = await load(o.src), s = o.crop || [0, 0, im.width, im.height]; let dw = o.w, dh = o.h; if (o.fit) { const k = Math.min(o.w / s[2], o.h / s[3]); dw = s[2] * k; dh = s[3] * k; } g.drawImage(im, ...s, o.x, o.y, dw, dh); }
    for (const [n, b] of Object.entries(o.boxes || {})) if (b) { const kx = o.w / ${W}, ky = o.h / ${H}; g.strokeStyle = COL[n] || "#f80"; g.lineWidth = 2; g.strokeRect(o.x + b[0] * kx, o.y + b[1] * ky, (b[2] - b[0]) * kx, (b[3] - b[1]) * ky); }
    if (o.text) { g.font = (o.size || 17) + "px sans-serif"; g.textBaseline = "top"; if (o.tag) { g.fillStyle = "#000"; g.fillRect(o.x, o.y, g.measureText(o.text).width + 10, (o.size || 17) + 8); } g.fillStyle = o.color || "#fff"; g.fillText(o.text, o.x + 5, o.y + 4); } }
  const b = await c.convertToBlob({ type: "image/jpeg", quality: .92 }), u = new Uint8Array(await b.arrayBuffer()); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };`;
const bench = await open("/__bench", 400, 300); await new Promise(r => setTimeout(r, 200)); await bench.run(BENCH + "; 1");
const keep = (name, buf) => { pictures.set(name, buf); return `/__shot/${name}`; };
const layout = async (spec, file) => { await mkdir(dirname(join(ROOT, file)), { recursive: true }); await writeFile(join(ROOT, file), Buffer.from(await bench.run(`sheet(${JSON.stringify(spec)})`), "base64")); return file; };
const ref = f => `/reference/frames/${String(f).padStart(3, "0")}.jpg`;

// ---- numbers for one key frame
// horizon in keys.json is a height, or "above": the camera looks down so steeply that snow and trees reach the top edge.
const pitchOff = (f, is) => { const w = KEYS.keys[f]?.horizon; return w === undefined ? null : w === "above" ? is === null ? 0 : Math.max(0, is + LIMIT.horizon - .02) : is === null ? 9 : Math.abs(is - w); };
const centre = b => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
// Where the face is: the crossbar of the T (head.userData.face: +z out of the face, +y to the top of the head), how the head is tilted in the picture (+ = its top leans right), and whether it faces us.
const FACE = `(() => { const F = window.__film, h = F.objects?.head, q = h?.userData.face; if (!h?.isObject3D) return null; for (let p = h; p; p = p.parent) if (!p.visible) return null; if (!q?.isObject3D) return "missing"; q.updateWorldMatrix(true, false); const v = F.camera.position.clone(), e = q.matrixWorld.elements, c = v.clone().set(e[12], e[13], e[14]), up = v.clone().set(e[4], e[5], e[6]).normalize(), out = v.clone().set(e[8], e[9], e[10]).normalize(), px = p => { const s = p.project(F.camera); return [(s.x + 1) * ${W / 2}, (1 - s.y) * ${H / 2}]; }, front = out.dot(v.clone().sub(c).normalize()), b = px(c.clone().addScaledVector(up, .1)), a = px(c.clone()); return { at: a.map(Math.round), tilt: Math.round(Math.atan2(b[0] - a[0], a[1] - b[1]) * 57.29578), front: +front.toFixed(2) }; })()`;
const faceSays = (f, r) => { const w = KEYS.keys[f]?.face, b = r.boxes.head, q = r.face; if (!w || !b || !q || q === "missing") return null; if (w === "away") return q.front > 0 ? "shows the face, the original shows the back of the head" : ""; const x = (q.at[0] - b[0]) / (b[2] - b[0]), y = (q.at[1] - b[1]) / (b[3] - b[1]), say = [], side = w[0] < .03 || w[0] > .97, d = w[2] === null ? 0 : ((q.tilt - w[2] + 540) % 360) - 180;
  if (q.front < (side ? -.8 : -.25)) say.push("is turned away"); else if (Math.abs(x - w[0]) > LIMIT.face || (!side && Math.abs(y - w[1]) > LIMIT.face)) say.push(`has the T at x${x.toFixed(2)} y${y.toFixed(2)} of the head box instead of x${w[0]} y${w[1]}`); if (Math.abs(d) > LIMIT.faceTilt) say.push(`is tilted ${deg(q.tilt)} instead of ${deg(w[2])}`); return say.join(" and "); };
// Colours of the rider: spots beside the T, as parts of the head box, where the original looks straight at us.
const SPOTS = { hood: [.04, -.53], "face behind the lens": [.04, -.27], cheek: [-.2, 0], muzzle: [-.09, .1], "the T of the nose": [0, .13] };
// Does the board touch the snow, do the boots stand on the board? Heights are in the units of the scene (the rider is about 1 tall), the snow is y = 0.
const CONTACT = `(() => { const F = window.__film, O = F.objects || {}, b = O.board; if (!b?.isObject3D) return null; for (let p = b; p; p = p.parent) if (!p.visible) return null; b.updateWorldMatrix(true, true);
  const v = b.position.clone(), inv = b.matrixWorld.clone().invert(), each = (o, inBoard, fn) => { const walk = m => { if (m !== o && (m === O.bootL || m === O.bootR)) return; const p = m.isMesh && m.visible && m.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (inBoard) v.applyMatrix4(inv); fn(v); } for (const c of m.children) walk(c); }; walk(o); };
  let low = 1e9; each(b, false, q => { if (q.y < low) low = q.y; }); const out = { low: +low.toFixed(3) };
  let X = 0, Z = 0; each(b, true, q => { X = Math.max(X, Math.abs(q.x)); Z = Math.max(Z, Math.abs(q.z)); }); const hl = Math.max(X, Z), e = [-.6, .6].map(k => { v.set(X > Z ? k * hl : 0, 0, X > Z ? 0 : k * hl).applyMatrix4(b.matrixWorld); const h = v.y, g = [v.x, v.z]; v.applyMatrix4(F.camera.matrixWorld.clone().invert()).applyMatrix4(F.camera.projectionMatrix); return { h, g, x: v.x * ${W}, y: -v.y * ${H} }; });
  out.tilt = Math.round(Math.abs(Math.atan2(e[1].h - e[0].h, Math.hypot(e[1].g[0] - e[0].g[0], e[1].g[1] - e[0].g[1]))) * 57.29578); let a = Math.atan2(e[1].y - e[0].y, e[1].x - e[0].x) * 57.29578; if (a > 90) a -= 180; if (a <= -90) a += 180; out.slope = Math.round(a);
  { const m = b.matrixWorld.elements, c = F.camera.position; const dx = c.x - m[12], dz = c.z - m[14], ux = e[1].g[0] - e[0].g[0], uz = e[1].g[1] - e[0].g[1]; out.end = Math.round(Math.acos(Math.min(1, Math.abs(ux * dx + uz * dz) / (Math.hypot(ux, uz) * Math.hypot(dx, dz) || 1))) * 57.29578); out.side = m[4] * (c.x - m[12]) + m[5] * (c.y - m[13]) + m[6] * (c.z - m[14]) > 0 ? "top" : "underside"; }
  if (!O.bootL?.isObject3D || !O.bootR?.isObject3D) return { ...out, boots: "missing" };
  // in the board's own space: x and z along and across it, y up; the deck is its top near the middle
  const L = X > Z ? "x" : "z", C = X > Z ? "z" : "x", hw = Math.min(X, Z); let deck = -1e9; each(b, true, q => { if (Math.abs(q[L]) < .3 * hl) deck = Math.max(deck, q.y); });
  const k = v.setFromMatrixScale(b.matrixWorld).y, ft = ["bootL", "bootR"].map(n => { O[n].updateWorldMatrix(true, true); let a = [1e9, 1e9, 1e9], z = [-1e9, -1e9]; each(O[n], true, q => { a = [Math.min(a[0], q.y), Math.min(a[1], q[L]), Math.min(a[2], q[C])]; z = [Math.max(z[0], q[L]), Math.max(z[1], q[C])]; }); return { gap: (a[0] - deck) * k, along: (a[1] + z[0]) / 2 / hl, across: (a[2] + z[1]) / 2 / hw }; });
  const say = []; ft.forEach((q, i) => { const n = i ? "right" : "left"; if (Math.abs(q.gap) > ${LIMIT.boots}) say.push(n + " sole " + Math.abs(q.gap).toFixed(2) + (q.gap > 0 ? " above" : " below") + " the deck"); if (Math.abs(q.across) > .8) say.push(n + " boot beside the board"); if (Math.abs(q.along) > .75) say.push(n + " boot on the tip"); }); if (ft[0].along * ft[1].along > 0) say.push("both boots on the same side of the middle");
  return { ...out, boots: say.join(", ") }; })()`;
// The original (see shots.md): the board is on the snow except in 167-184, 346-360 and 503-516; two frames at both ends of a jump are free, and the rider is gone after 516.
const JUMPS = [[167, 184], [346, 360], [503, 516]], onSnow = f => f < 501 && !JUMPS.some(([a, b]) => f >= a - 2 && f <= b + 2), inAir = f => JUMPS.some(([a, b]) => f >= a + 4 && f <= b - 3);
const snowSays = (f, c) => !c ? "" : onSnow(f) && c.low > LIMIT.groundHigh ? "floats" : onSnow(f) && c.low < LIMIT.groundLow ? "is sunk" : onSnow(f) && c.tilt > LIMIT.tilt ? `stands on one end (${c.tilt} degrees steep, the rest hangs in the air)` : inAir(f) && c.low < .05 ? "should be in the air" : "";
// The direction of the board in the picture, along its length: + runs down to the right, - down to the left (the lower end is the nearer one).
const slopeOff = (f, c) => { const w = KEYS.keys[f]?.slope; if (typeof w !== "number" || !c) return null; const d = Math.abs(c.slope - w) % 180; return d > 90 ? 180 - d : d; };
// Where the original's board points at the camera there is no direction in the picture; its length must then run along the line of sight.
const endOff = (f, c) => typeof KEYS.keys[f]?.slope === "string" && c && c.end > LIMIT.endOn;
// The goggles: the box of the rim (head.userData.goggles) in the picture; compared by its middle from the T of the face, its width and its height, all in widths of the head box.
const GOGGLES = `(() => { const F = window.__film, G = F.objects?.head?.userData.goggles; if (!G?.isObject3D) return "missing"; const v = F.camera.position.clone(), b = [1e9, 1e9, -1e9, -1e9]; G.traverse(o => { const p = o.isMesh && o.geometry?.attributes.position; if (!p) return; o.updateWorldMatrix(true, false); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(F.camera); const x = (v.x + 1) * ${W / 2}, y = (1 - v.y) * ${H / 2}; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } }); return b[2] > b[0] ? b.map(Math.round) : "missing"; })()`;
const gogglesSay = (f, r) => { const k = KEYS.keys[f], g = r.goggles, h = r.boxes.head; if (!k?.goggles || !h || !Array.isArray(g) || !Array.isArray(r.face?.at)) return null; const part = (g, h, t) => { const w = h[2] - h[0], c = centre(g); return [(c[0] - t[0]) / w, (c[1] - t[1]) / w, (g[2] - g[0]) / w, (g[3] - g[1]) / w]; }, b = k.boxes.head, o = part(k.goggles, b, [b[0] + k.face[0] * (b[2] - b[0]), b[1] + k.face[1] * (b[3] - b[1])]), m = part(g, h, r.face.at), say = [], off = (q, n, l, a, z) => { if (q > l) say.push(`x${q.toFixed(2)} as ${n} as the original's`); if (q < 1 / l) say.push(`x${q.toFixed(2)} as ${n} as the original's`); };
  off(m[2] / o[2], "wide", LIMIT.gogglesWide); off(m[3] / o[3], "high", LIMIT.gogglesHigh); if (Math.hypot(m[0] - o[0], m[1] - o[1]) > LIMIT.goggles) say.push(`${Math.hypot(m[0] - o[0], m[1] - o[1]).toFixed(2)} head widths out of place (${m[1] > o[1] ? "too low" : "too high"} by ${Math.abs(m[1] - o[1]).toFixed(2)})`); return say.join(", "); };
// Is the rider one piece? From the middle of the hem's opening (body.userData.hem, +y up into the jacket) to the middle of the boots, in parts of the way from the hem to the middle of the head: how far away, how far beside the jacket's axis; and how many degrees the hem is off the upright of the board (more than 90: below the deck).
const REACH = "const V = F.camera.position.constructor, mids = window.__mids ??= new WeakMap(), middle = o => { o.updateWorldMatrix(true, true); if (!mids.has(o)) { const inv = o.matrixWorld.clone().invert(), a = new V(1e9, 1e9, 1e9), z = new V(-1e9, -1e9, -1e9), v = new V(); o.traverse(m => { const p = m.isMesh && m.visible && m.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); a.min(v); z.max(v); } }); mids.set(o, a.add(z).multiplyScalar(.5)); } return mids.get(o).clone().applyMatrix4(o.matrixWorld); }, reach = () => { const O = F.objects, h = O.body.userData.hem; if (!h?.isObject3D || !O.bootL?.isObject3D || !O.bootR?.isObject3D) return null; h.updateWorldMatrix(true, false); O.board.updateWorldMatrix(true, false); const H = new V().setFromMatrixPosition(h.matrixWorld), d = H.clone().sub(middle(O.bootL).add(middle(O.bootR)).multiplyScalar(.5)), k = middle(O.head).distanceTo(H) || 1, n = d.length() || 1e-6, cos = m => Math.max(-1, Math.min(1, d.dot(new V().setFromMatrixColumn(m, 1).normalize()) / n)); return [n / k, n / k * Math.sqrt(1 - cos(h.matrixWorld) ** 2), Math.acos(cos(O.board.matrixWorld)) * 57.29578].map(v => +v.toFixed(2)); }; ";
const LEGS = "(() => { const F = window.__film, g = F.objects?.body; for (let p = g; p; p = p.parent) if (!p.visible) return null; if (!g) return null; " + REACH + "return reach() ?? 'missing'; })()";
const legsSay = q => q[0] > LIMIT.legs ? `the hem is ${q[0].toFixed(2)} away from the boots` : q[1] > LIMIT.legsBeside ? `the boots are ${q[1].toFixed(2)} beside the jacket's axis` : q[2] > LIMIT.legsDown ? `the hem is ${q[2] > 90 ? "below" : "beside"} the board` : "";
// How far the board turns from one frame to the next, in degrees. Both ends look alike, so a half turn about its own upright axis is no turn.
const TURNS = "(async () => { const F = window.__film, b = F.objects.board, g = F.objects.body, out = []; " + REACH + "for (let f = 0; f <= 516; f++) { await F.seek(f / " + FPS + ", { samples: 1 }); b.updateWorldMatrix(true, false); g.updateWorldMatrix(true, false); const legs = () => { const L = F.objects.bootL, R = F.objects.bootR; if (!L || !R) return 0; L.updateWorldMatrix(true, false); R.updateWorldMatrix(true, false); const a = L.matrixWorld.elements, z = R.matrixWorld.elements, m = g.matrixWorld.elements, d = [12, 13, 14].map(i => z[i] - a[i]); return Math.acos(Math.max(-1, Math.min(1, (d[0] * m[0] + d[1] * m[1] + d[2] * m[2]) / (Math.hypot(...d) * Math.hypot(m[0], m[1], m[2]) || 1)))) * 57.29578; }, e = b.matrixWorld.elements, l = i => Math.hypot(e[i], e[i + 1], e[i + 2]) || 1, q = g.matrixWorld.elements; out.push([0, 4, 8].flatMap(i => [e[i] / l(i), e[i + 1] / l(i), e[i + 2] / l(i)]).concat(l(0) / (Math.hypot(q[0], q[1], q[2]) || 1), legs(), [reach()])); } return out; })()";
const turned = (a, b) => { const d = i => a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2], x = d(0), y = d(3), z = d(6); return Math.acos(Math.max(-1, Math.min(1, (Math.max(x + y + z, y - x - z) - 1) / 2))) * 57.29578; };
// The most a board needs to turn within a shot, in degrees: more than twice the calmest way through all measured directions; S07 has a half turn, S10 a full spin in its jump.
const TURN = { S01: 90, S02: 90, S03: 90, S04: 300, S05: 90, S06: 220, S07: 350, S08: 180, S09: 100, S10: 700, S11: 90, S12: 270, S13: 90, S14: 100, S15: 330 };
const deg = a => `${a > 0 ? "+" : ""}${a}`;
function places(f, boxes) {
  const key = KEYS.keys[f]; if (!key) return [];
  return Object.entries(key.boxes).map(([n, r]) => { const m = boxes[n]; if (!m) return { f, n, missing: true, place: 100, size: 0 }; const [a, b] = [centre(r), centre(m)];
    return { f, n, place: +(Math.hypot(a[0] - b[0], a[1] - b[1]) / H * 100).toFixed(1), dx: Math.round(b[0] - a[0]), dy: Math.round(b[1] - a[1]), size: +Math.sqrt((m[2] - m[0]) * (m[3] - m[1]) / ((r[2] - r[0]) * (r[3] - r[1]))).toFixed(2) }; });
}
// Posture: the way from the middle of the board to the middle of the head, in head sizes (right, up), where both are whole in the picture.
const uncut = b => b && b[0] > 1 && b[1] > 1 && b[2] < W - 1 && b[3] < H - 1, headOver = b => { const h = b?.head, o = b?.board; if (!uncut(h) || !uncut(o)) return null; const s = Math.sqrt((h[2] - h[0]) * (h[3] - h[1])), [a, c] = [centre(h), centre(o)]; return [(a[0] - c[0]) / s, (c[1] - a[1]) / s]; };
const say = p => p.missing ? `${p.n}: not in the picture` : `${p.n}: ${p.place}% off (x${p.dx >= 0 ? "+" : ""}${p.dx} y${p.dy >= 0 ? "+" : ""}${p.dy} px), size x${p.size}`;
// Where the lettering of a label is in the picture: the box of the mesh in userData.label (or userData.label.mesh) of the object.
const LABELBOX = n => `(() => { const F = window.__film, Q = F.objects.${n}?.userData.label, L = Q?.isObject3D ? Q : Q?.mesh; if (!L) return null; const v = F.camera.position.clone(), b = [1e9, 1e9, -1e9, -1e9]; L.traverse(o => { const p = o.isMesh && o.geometry?.attributes.position; if (!p) return; o.updateWorldMatrix(true, false); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(F.camera); const x = (v.x + 1) * ${W / 2}, y = (1 - v.y) * ${H / 2}; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } }); return b[2] > b[0] ? b.map(Math.round) : null; })()`;
// A lit label: how clear the lettering is beside the original's (1 = as clear), and whether it is dark instead of glowing.
async function lettering(pg, f, src) { const [n, box] = KEYS.keys[f]?.label ?? []; if (!n) return null; const at = await pg.run(LABELBOX(n)), o = await bench.run(`letters(${JSON.stringify(ref(f))}, ${JSON.stringify(box)})`), r = at && await bench.run(`letters(${JSON.stringify(src)}, ${JSON.stringify(at)})`);
  if (!r) return { n, bad: at ? "is not in the picture" : `has no lettering (userData.label.mesh of ${n})` }; const clear = Math.max(0, r.bright / o.bright), dark = r.dark > Math.max(15, LIMIT.lettersDark * o.dark); return { n, clear: +clear.toFixed(2), bad: dark ? "has dark lettering, it does not glow" : clear < LIMIT.letters ? `is hard to read, x${clear.toFixed(2)} as clear as the original's` : "" }; }
async function look(pg, f, n = samples) {
  const buf = await shoot(pg, f, n), m = await pg.run(MEASURE); if (m.error) await fail(m.error);
  const src = keep(`${pad(f)}-${n}`, buf), c = await bench.run(`cmp(${JSON.stringify(ref(f))}, ${JSON.stringify(src)})`);
  return { f, buf, src, boxes: m.boxes, missingObjects: m.missing, horizon: m.horizon, contact: await pg.run(CONTACT), label: await lettering(pg, f, src), face: await pg.run(FACE), legs: await pg.run(LEGS), goggles: await pg.run(GOGGLES), ...c, places: places(f, m.boxes) };
}
async function scans(r) { const k = KEYS.keys[r.f], big = b => b && b[2] - b[0] >= 40 && b[3] - b[1] >= 30, named = Object.keys(k.boxes).filter(n => !["head", "body", "board"].includes(n) && big(k.boxes[n]) && big(r.boxes[n])), near = Array.isArray(k.face) && Math.abs(k.face[0] - .5) < .15 && Math.abs(k.face[2] ?? 99) < 10, one = (u, boxes, at) => { const b = boxes.head, w = b && b[2] - b[0], h = b && b[3] - b[1]; return bench.run(`scan(${JSON.stringify(u)}, ${k.horizon === "above" ? .25 : k.horizon || 0}, ${JSON.stringify(Object.values(boxes).filter(Boolean))}, ${JSON.stringify(near && b && Array.isArray(at) ? Object.values(SPOTS).map(([x, y]) => [at[0] + x * w, at[1] + y * h, Math.max(3, .03 * w)]) : [])}, ${JSON.stringify(named.map(n => boxes[n]))})`); };
  const ob = { ...k.boxes, ...k.covered }, o = await one(ref(r.f), ob, near && ob.head && [ob.head[0] + k.face[0] * (ob.head[2] - ob.head[0]), ob.head[1] + k.face[1] * (ob.head[3] - ob.head[1])]), m = await one(r.src, r.boxes, r.face?.at);
  if (!["S16", "S17"].includes(shotOf(r.f))) for (const n of Object.keys(k.boxes)) if (n !== "head" && k.boxes[n] && r.boxes[n]) await bench.run(`mixAdd(${JSON.stringify(n)}, ${JSON.stringify(ref(r.f))}, ${JSON.stringify(k.boxes[n])}, ${JSON.stringify(r.src)}, ${JSON.stringify(r.boxes[n])})`);
  return { o, m, named, open: ![...Object.values(ob), ...Object.values(r.boxes)].some(b => b && b[3] > 1000) }; }
const errorsOut = pg => { if (pg.errors.length) { console.log(`\nERRORS in the page (${pg.errors.length}):\n- ${[...new Set(pg.errors)].slice(0, 8).join("\n- ")}`); return true; } return false; };
const sorted = a => [...a].sort((x, y) => x - y), pct = (a, p) => { const s = sorted(a); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };

try {
  if (cmd === "still") {
    if (!words.length) usage(); const pg = await openFilm(); await mkdir(join(ROOT, "shots/still"), { recursive: true });
    for (const f of expand(words)) { const buf = await shoot(pg, f); await writeFile(join(ROOT, `shots/still/${pad(f)}.jpg`), buf); console.log(`shots/still/${pad(f)}.jpg  frame ${f}, ${(f / FPS).toFixed(2)} s, ${shotOf(f)}`); }
    await finish(errorsOut(pg) ? 1 : 0);
  }

  if (cmd === "compare") {
    if (!words.length) usage(); const pg = await openFilm(), all = expand(words[0] === "all" ? KEYS.shots.map(s => s.id) : words), byShot = words.every(w => w === "all" || /^s\d+$/i.test(w)), zoom = opt("zoom", null), groups = {};
    if (zoom && zoom !== "rider" && !OBJECTS.includes(zoom)) await fail(`--zoom takes rider or one of: ${OBJECTS.join(", ")}`);
    // the part of the picture to enlarge: the measured box of the original (nearest key frame of the shot that has one), a square with some air
    const cut = f => { const ks = KEYS.shots.find(s => f >= s.from && f <= s.to).keys, near = [...ks].sort((a, b) => Math.abs(a - f) - Math.abs(b - f));
      for (const k of near) { const e = KEYS.keys[k], bs = parts.map(n => e.boxes[n] || e.covered?.[n]).filter(Boolean); if (!bs.length) continue; const x1 = Math.min(...bs.map(b => b[0])), y1 = Math.min(...bs.map(b => b[1])), x2 = Math.max(...bs.map(b => b[2])), y2 = Math.max(...bs.map(b => b[3]));
        const q = Math.min(W, Math.max(120, 1.25 * Math.max(x2 - x1, y2 - y1))), x = Math.max(0, Math.min(W - q, (x1 + x2) / 2 - q / 2)), y = Math.max(0, Math.min(H - q, (y1 + y2) / 2 - q / 2)); return [x, y, q, q].map(Math.round); } return null; };
    // a key frame counts only if the thing is in it; other frames take the box of the nearest key frame
    const parts = zoom === "rider" ? ["body", "board"] : [zoom], shows = f => { const e = KEYS.keys[f]; return !zoom || (e ? parts.some(n => e.boxes[n] || e.covered?.[n]) : cut(f)); };
    for (const f of all) if (shows(f)) (groups[byShot ? shotOf(f) : "moments"] ??= []).push(f); else console.log(`frame ${f}: the original has no ${zoom} there`);
    for (const [g, fs] of Object.entries(groups)) for (let i = 0; i < fs.length; i += 4) {
      const part = fs.slice(i, i + 4), items = [], cols = part.length > 1 ? 2 : 1, rows = Math.ceil(part.length / 2);
      for (const [k, f] of part.entries()) {
        const r = await look(pg, f), b = has("boxes"), c = zoom ? cut(f) : null;
        const x = (k % 2) * (zoom ? 972 : 732), y = Math.floor(k / 2) * (zoom ? 512 : 672);
        if (zoom) items.push({ src: ref(f), crop: c, x, y: y + 28, w: 480, h: 480 }, { src: r.src, crop: c, x: x + 484, y: y + 28, w: 480, h: 480 }, { text: `frame ${f}   original | remake   (${zoom}, enlarged x${(480 / c[2]).toFixed(1)})`, x, y, w: 1, h: 1 }); else
        items.push({ src: ref(f), x, y: y + 28, w: 360, h: 640, boxes: b ? KEYS.keys[f]?.boxes : null }, { src: r.src, x: x + 364, y: y + 28, w: 360, h: 640, boxes: b ? Object.fromEntries(Object.entries(r.boxes).filter(([n]) => !KEYS.keys[f] || KEYS.keys[f].boxes[n])) : null },
          { text: `frame ${f}  ${(f / FPS).toFixed(2)} s   original | remake   colour ${r.colour}`, x, y, w: 1, h: 1 });
        console.log(`frame ${f} (${(f / FPS).toFixed(2)} s, ${shotOf(f)})  colour ${r.colour} (worst cell ${r.worst} at ${r.at})  remake minus original: top ${r.top} | middle ${r.mid} | bottom ${r.low}  structure ${r.structure}`);
        if (KEYS.keys[f]?.horizon !== undefined) console.log(`    horizon: at ${r.horizon} of the picture height, original ${KEYS.keys[f].horizon}${pitchOff(f, r.horizon) > LIMIT.horizon ? "  <<< the camera is pitched wrong" : ""}`);
        { const t = faceSays(f, r); if (t !== null || r.face === "missing") console.log(`    face: ${r.face === "missing" ? "not measured, head.userData.face is missing" : t ? `<<< the head ${t}` : "looks the same way as in the original"}`); }
        if (KEYS.keys[f]?.goggles) { const t = gogglesSay(f, r); console.log(`    goggles: ${r.goggles === "missing" ? "not measured, head.userData.goggles is missing" : t ? `<<< ${t}` : "as large and in the same place as the original's"}`); }
        if (r.legs && f <= 516) console.log(`    legs: ${r.legs === "missing" ? "not measured, body.userData.hem is missing" : legsSay(r.legs) ? `<<< ${legsSay(r.legs)}, body and boots are not one piece` : "body, legs and boots are one piece"}`);
        if (r.label) console.log(`    lit label of ${r.label.n}: ${r.label.bad ? `<<< it ${r.label.bad}` : `readable, x${r.label.clear} as clear as the original's`}`);
        if (r.contact && f <= 516) console.log(`    board: lowest point ${Math.abs(r.contact.low)} ${r.contact.low < 0 ? "below" : "above"} the snow${snowSays(f, r.contact) ? `  <<< it ${snowSays(f, r.contact)}` : ""}; runs ${deg(r.contact.slope)} degrees across the picture${KEYS.keys[f]?.slope === undefined ? "" : typeof KEYS.keys[f].slope === "string" ? `, original: ${KEYS.keys[f].slope}${endOff(f, r.contact) ? `  <<< turn it, its length is ${r.contact.end} degrees off the line of sight` : ""}` : `, original ${deg(KEYS.keys[f].slope)}${slopeOff(f, r.contact) > LIMIT.slope ? "  <<< turn it" : ""}`}; we see its ${r.contact.side}${KEYS.keys[f]?.side && KEYS.keys[f].side !== r.contact.side ? `  <<< the original shows the ${KEYS.keys[f].side}, roll it the other way` : ""}; boots: ${r.contact.boots === "missing" ? "not measured, __film.objects has no bootL and bootR" : r.contact.boots ? `${r.contact.boots}  <<<` : "on the board"}`);
        { const o = headOver(KEYS.keys[f]?.boxes), m = o && headOver(r.boxes); if (m) console.log(`    posture: the head is ${m[1].toFixed(2)} head sizes above the board and ${Math.abs(m[0]).toFixed(2)} to the ${m[0] < 0 ? "left" : "right"}, original ${o[1].toFixed(2)} and ${Math.abs(o[0]).toFixed(2)} to the ${o[0] < 0 ? "left" : "right"}${Math.hypot(o[0] - m[0], o[1] - m[1]) > LIMIT.posture ? "  <<<" : ""}`); }
        for (const p of r.places) console.log(`    ${say(p)}`);
      }
      console.log("->", await layout({ w: cols * (zoom ? 972 : 732) - 8, h: rows * (zoom ? 512 : 672), items }, `shots/compare/${g}${zoom ? "-" + zoom : ""}-${i / 4 + 1}.jpg`));
    }
    await finish(errorsOut(pg) ? 1 : 0);
  }

  if (cmd === "strip") {
    if (!words.length) usage(); let a, b; if (/^s\d+$/i.test(words[0])) { const s = KEYS.shots.find(s => s.id === words[0].toUpperCase()); [a, b] = [s.from, s.to]; } else { if (words.length < 2) usage(); [a, b] = [frameOf(words[0]), frameOf(words[1])]; }
    const pg = await openFilm(), n = Math.min(12, Math.max(2, Math.min(+opt("n", 9), b - a + 1))), w = Math.floor(1900 / n) - 4, h = Math.round(w * 16 / 9), items = [];
    for (let i = 0; i < n; i++) { const f = Math.round(a + (b - a) * i / (n - 1)), src = keep(`s${f}`, await shoot(pg, f)), x = i * (w + 4); items.push({ src: ref(f), x, y: 0, w, h, text: String(f), tag: true }, { src, x, y: h + 4, w, h }); }
    console.log("->", await layout({ w: n * (w + 4) - 4, h: 2 * h + 4, items }, `shots/strip/${words.join("-")}.jpg`), "(original above, remake below)"); await finish(errorsOut(pg) ? 1 : 0);
  }

  if (cmd === "object") {
    const name = words[0]; if (!name) usage(); const pg = await openFilm(); if (!await pg.run("typeof window.__film.stage === 'function'")) await fail("window.__film.stage(name, yaw, pitch) is missing (see .ai/project.md, Test contract)");
    const file = ["capybara", "board", "gift", "snowman", "bauble", "stocking", "bell", "wreath", "beanie", "house"].includes(name) ? name : /^banner/.test(name) ? "banner" : /tree/.test(name) ? "trees" : null, yaws = opt("yaw", "0,45,90,180").split(",").map(Number).slice(0, 6), pitch = +opt("pitch", 8), items = [], left = file ? 960 : 0;
    if (file) items.push({ src: `/reference/objects/${file}.jpg`, x: 0, y: 0, w: 950, h: 1270, fit: true });
    for (const [i, y] of yaws.entries()) { await pg.run(`(async () => { await window.__film.stage(${JSON.stringify(name)}, ${y}, ${pitch}); await ${settle}; })()`); const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 95 }, pg.sessionId);
      const src = keep(`o${i}`, Buffer.from(data, "base64")); items.push({ src, crop: [0, 280, 720, 720], x: left + (i % 2) * 484, y: Math.floor(i / 2) * 484, w: 480, h: 480 }, { text: `remake, turned ${y}°`, tag: true, x: left + (i % 2) * 484, y: Math.floor(i / 2) * 484, w: 1, h: 1 }); }
    console.log("->", await layout({ w: left + 964, h: Math.max(file ? 1270 : 0, Math.ceil(yaws.length / 2) * 484), items }, `shots/object/${name}.jpg`), file ? "(original left, remake right)" : ""); await finish(errorsOut(pg) ? 1 : 0);
  }

  if (cmd === "eval") {
    if (!words.length) usage(); const pg = await openFilm(); if (opt("t", null) !== null) await pg.run(`window.__film.seek(${frameOf(opt("t")) / FPS}, { samples: ${samples} })`);
    let v, bad = false; try { v = await pg.run(`(async () => (${words[0]}))()`); } catch (e) { bad = true; v = `ERROR ${e.message.split("\n")[0]}`; } console.log(typeof v === "string" ? v : JSON.stringify(v, null, 1)); await finish(errorsOut(pg) || bad ? 1 : 0);
  }

  if (cmd === "render") {
    const draft = has("draft"), step = draft ? 3 : 1, pg = await openFilm(), wav = join(ROOT, "audio/music.wav"), sound = existsSync(wav), out = join(ROOT, draft ? "out/draft.mp4" : "out/remake.mp4"); await mkdir(join(ROOT, "out"), { recursive: true });
    const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS / step), "-i", "-", ...(sound ? ["-i", wav] : []), "-map", "0:v", ...(sound ? ["-map", "1:a", "-c:a", "aac", "-b:a", "192k"] : []),
      "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709", "-c:v", "libx264", "-preset", draft ? "veryfast" : "slow", "-crf", draft ? "23" : "16", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-t", "22.5", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
    const t0 = Date.now(); let n = 0; for (let f = 0; f < FRAMES; f += step) { const buf = await shoot(pg, f, samples, 98); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r)); if (++n % 100 === 0) console.log(`${n} of ${Math.ceil(FRAMES / step)} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
    ff.stdin.end(); const code = await new Promise(r => ff.on("close", r)); console.log(`-> ${out.replace(ROOT + "/", "")}  ${n} frames, ${samples} samples, ${((Date.now() - t0) / 1000).toFixed(0)} s, ${sound ? "with sound" : "NO SOUND (audio/music.wav does not exist)"}`);
    if (has("side") && !draft && !code) { execFileSync("ffmpeg", ["-v", "error", "-y", "-i", join(REF, "clip.mp4"), "-i", out, "-filter_complex", "[0:v]setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[a][b]hstack=inputs=2[v]", "-map", "[v]", ...(sound ? ["-map", "1:a", "-c:a", "copy"] : []), "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", join(ROOT, "out/side-by-side.mp4")]); console.log("-> out/side-by-side.mp4 (original left, remake right)"); }
    await finish(errorsOut(pg) || code ? 1 : 0);
  }

  if (cmd === "check") {
    const pg = await openFilm(), res = [], lines = [], rule = (name, ok, text) => { lines.push({ name, ok, text }); console.log(`${ok ? "PASS" : "FAIL"}  ${name.padEnd(8)} ${text}`); };
    const frames = KEYS.shots.flatMap(s => s.keys), glow = [], texts = {}; let miss = [];
    for (const f of frames) { const r = await look(pg, f); r.info = await pg.run("(() => { try { return JSON.parse(JSON.stringify(window.__film.info())); } catch (e) { return { error: String(e) }; } })()"); r.scan = await scans(r); delete r.buf; res.push(r); miss = r.missingObjects; }
    const info = res[0].info || {};
    rule("contract", !miss.length && !info.error && info.shot && info.glow && info.texts, miss.length ? `__film.objects has no ${miss.join(", ")}` : info.error ? `info(): ${info.error}` : !(info.shot && info.glow && info.texts) ? "info() must return { shot, glow, texts }" : "all objects are there, info() answers");
    // the shots change on the same frames
    const wrong = []; for (const s of KEYS.shots) for (const f of [s.from, s.to]) { await pg.run(`window.__film.seek(${f / FPS}, { samples: 1 })`); const id = await pg.run("window.__film.info()?.shot").catch(() => null); if (id !== s.id) wrong.push(`frame ${f} is ${id}, should be ${s.id}`); }
    rule("cuts", !wrong.length, wrong.length ? wrong.slice(0, 5).join("; ") + (wrong.length > 5 ? ` and ${wrong.length - 5} more` : "") : "all 17 shots start and end on the right frame");
    // the same moment gives the same picture, whatever came before
    const probe = [60, 351, 510, 600]; const first = {}; for (const f of probe) first[f] = keep(`a${f}`, await shoot(pg, f, 2)); let same = 0; for (const f of [...probe].reverse()) { const u = keep(`b${f}`, await shoot(pg, f, 2)); same = Math.max(same, await bench.run(`diff("${first[f]}", "${u}")`)); }
    rule("repeat", same < LIMIT.same, `the same moment twice differs by ${same.toFixed(2)} of 255 (limit ${LIMIT.same})`);
    const P = res.flatMap(r => r.places), hit = P.filter(p => !p.missing), pm = pct(P.map(p => p.place), .5), p90 = pct(P.map(p => p.place), .9), okSize = P.filter(p => !p.missing && p.size >= LIMIT.sizeLow && p.size <= LIMIT.sizeHigh).length / P.length;
    const lost = P.filter(p => p.place > LIMIT.placeFar).sort((a, b) => b.place - a.place); rule("place", pm <= LIMIT.placeMedian && p90 <= LIMIT.placeP90 && lost.length <= LIMIT.placeFarMax, `half of the ${P.length} places within ${pm}% of the picture height (limit ${LIMIT.placeMedian}), nine of ten within ${p90}% (limit ${LIMIT.placeP90}); ${lost.length} further off than ${LIMIT.placeFar}% (at most ${LIMIT.placeFarMax})${lost.length ? `: ${lost.slice(0, 12).map(p => `${p.n} at ${p.f} ${shotOf(p.f)} ${p.missing ? "not in the picture" : `${p.place}%`}`).join(", ")}` : ""}`);
    // halfway between two key frames everything is near the straight line between its two places (in the original at most 4% away from it)
    const pairs = KEYS.shots.flatMap(s => s.keys.slice(1).map((b, i) => [s.keys[i], b])).filter(([a, b]) => b - a > 1 && Object.keys(KEYS.keys[a].boxes).some(n => KEYS.keys[b].boxes[n])), midway = await pg.run(`(async () => { const out = []; for (const f of ${JSON.stringify(pairs.map(([a, b]) => Math.round((a + b) / 2)))}) { await window.__film.seek(f / ${FPS}, { samples: 1 }); out.push(${MEASURE}); } return out; })()`), B = [];
    pairs.forEach(([a, b], i) => { const f = Math.round((a + b) / 2), w = (f - a) / (b - a); for (const n of Object.keys(KEYS.keys[a].boxes)) { if (!KEYS.keys[b].boxes[n]) continue; const p = centre(KEYS.keys[a].boxes[n]), q = centre(KEYS.keys[b].boxes[n]), m = midway[i].boxes[n], c = m && centre(m); B.push({ f, n, off: c ? Math.hypot(c[0] - p[0] * (1 - w) - q[0] * w, c[1] - p[1] * (1 - w) - q[1] * w) / H * 100 : 100 }); } });
    const bw = B.filter(q => q.off > LIMIT.between).sort((a, b) => b.off - a.off); rule("between", bw.length <= (1 - LIMIT.betweenShare) * B.length, bw.length ? `halfway between two key frames ${bw.length} of ${B.length} places are further than ${LIMIT.between}% of the picture height from the line between them (at most ${Math.floor((1 - LIMIT.betweenShare) * B.length)}): ${bw.slice(0, 14).map(q => `${q.n} at ${q.f} ${shotOf(q.f)} ${q.off > 99 ? "not in the picture" : `${q.off.toFixed(0)}%`}`).join(", ")}` : `between the key frames everything moves straight from place to place (${B.length} places measured halfway)`);
    // a thing whose box is much flatter or slimmer than the original's is seen from another side
    const sh = res.flatMap(r => Object.entries(KEYS.keys[r.f].boxes).filter(([n, b]) => !["head", "body", "board"].includes(n) && uncut(b) && uncut(r.boxes[n])).map(([n, b]) => { const m = r.boxes[n]; return { f: r.f, n, k: (m[2] - m[0]) / (m[3] - m[1]) / ((b[2] - b[0]) / (b[3] - b[1])) }; })), shb = sh.filter(q => q.k > LIMIT.shape || q.k < 1 / LIMIT.shape).sort((a, b) => Math.abs(Math.log(b.k)) - Math.abs(Math.log(a.k)));
    rule("shape", shb.length <= LIMIT.shapeMiss, shb.length ? `${shb.length} of ${sh.length} boxes of things are much flatter or slimmer than the original's, so we see the thing from another side (width to height beside the original, wanted x${(1 / LIMIT.shape).toFixed(2)} to x${LIMIT.shape}, ${LIMIT.shapeMiss} may miss it): ${shb.slice(0, 14).map(q => `${q.n} at ${q.f} ${shotOf(q.f)} x${q.k.toFixed(2)}`).join(", ")}` : `all ${sh.length} things are seen from the same side as in the original`);
    rule("size", okSize >= LIMIT.sizeShare, `${Math.round(okSize * 100)}% of the sizes between x${LIMIT.sizeLow} and x${LIMIT.sizeHigh} (limit ${LIMIT.sizeShare * 100}%)`);
    const hz = res.filter(r => KEYS.keys[r.f].horizon !== undefined).map(r => ({ f: r.f, want: KEYS.keys[r.f].horizon, is: r.horizon, off: pitchOff(r.f, r.horizon) })), hb = hz.filter(h => h.off > LIMIT.horizon).sort((a, b) => b.off - a.off);
    rule("horizon", !hb.length, hb.length ? `the camera is pitched wrong in ${hb.length} of ${hz.length} key frames: ${hb.slice(0, 14).map(h => `${h.f} ${shotOf(h.f)} ${h.is} instead of ${h.want === "above" ? "above the picture" : h.want}`).join("; ")}` : `the snow field ends at the right height in all ${hz.length} key frames measured (within ${LIMIT.horizon})`);
    const touch = await pg.run(`(async () => { const out = []; for (let f = 0; f <= 516; f += 2) { await window.__film.seek(f / ${FPS}, { samples: 1 }); out.push([f, ${CONTACT}]); } return out; })()`), seen = touch.filter(([, c]) => c), worst = l => Object.entries(l.reduce((o, [f, c]) => { const s = shotOf(f), bad = c => Math.max(Math.abs(c.low) / .1, c.tilt / 15); if (!o[s] || bad(c) > bad(o[s][1])) o[s] = [f, c]; return o; }, {}));
    const sunk = (await pg.run(`(async () => { const out = []; for (const f of ${JSON.stringify([...Array(517).keys()].filter(f => !onSnow(f)))}) { await window.__film.seek(f / ${FPS}, { samples: 1 }); const c = ${CONTACT}; if (c) out.push([f, c.low]); } return out; })()`)).filter(([, l]) => l < LIMIT.groundLow);
    const need = seen.filter(([f]) => onSnow(f) || inAir(f)), off = need.filter(([f, c]) => snowSays(f, c)), gl = LIMIT.contactShare;
    rule("ground", need.length > 200 && off.length <= (1 - gl) * need.length && sunk.length <= LIMIT.sunk, need.length <= 200 ? `the board is there in only ${need.length} of the frames measured` : sunk.length > LIMIT.sunk ? `the board sinks into the snow where it takes off or lands: ${sunk.map(([f, l]) => `${f} ${shotOf(f)} ${Math.abs(l).toFixed(2)} deep`).join(", ")} (never deeper than ${-LIMIT.groundLow}${off.length ? `; besides, it is not where the snow is in ${off.length} of ${need.length} frames` : ""})` : off.length ? `the board is not where the snow is in ${off.length} of ${need.length} frames (at least ${gl * 100}% must fit: lowest point from ${-LIMIT.groundLow} below to ${LIMIT.groundHigh} above the snow, at most ${LIMIT.tilt} degrees steep along its length, higher only in the jumps); worst of each shot: ${worst(off).map(([s, [f, c]]) => `${s} at ${f} it ${snowSays(f, c)}${c.low > LIMIT.groundHigh || c.low < LIMIT.groundLow ? ` (${deg(c.low)})` : ""}`).join(", ")}` : `the board lies on the snow in all ${need.length} frames measured, and is in the air in the three jumps`);
    const sl = res.map(q => ({ f: q.f, off: typeof KEYS.keys[q.f].slope === "string" && q.contact ? (endOff(q.f, q.contact) ? 90 : 0) : slopeOff(q.f, q.contact), is: q.contact?.slope, end: q.contact?.end })).filter(q => q.off !== null), sb = sl.filter(q => q.off > LIMIT.slope).sort((a, b) => b.off - a.off);
    const sd = res.filter(q => q.contact && KEYS.keys[q.f].side), sw = sd.filter(q => q.contact.side !== KEYS.keys[q.f].side);
    rule("side", sd.length > 40 && sw.length <= (1 - LIMIT.slopeShare) * sd.length, sw.length ? `the wrong side of the board faces us in ${sw.length} of ${sd.length} key frames (at least ${LIMIT.slopeShare * 100}% must fit): ${sw.slice(0, 14).map(q => `${q.f} ${shotOf(q.f)} should show the ${KEYS.keys[q.f].side}`).join("; ")}` : `the board shows its top or its underside as in the original in all ${sd.length} key frames`);
    rule("slope", sl.length > 50 && sb.length <= LIMIT.slopeMiss, sb.length ? `the board runs another way across the picture in ${sb.length} of ${sl.length} key frames (at most ${LIMIT.slopeMiss} may be more than ${LIMIT.slope} degrees off): ${sb.slice(0, 14).map(q => `${q.f} ${shotOf(q.f)} ${typeof KEYS.keys[q.f].slope === "string" ? `should point at the camera, is ${q.end} degrees off` : `${deg(q.is)} instead of ${deg(KEYS.keys[q.f].slope)}`}`).join("; ")}` : `the board runs the same way across the picture as in the original in all ${sl.length} key frames`);
    // calm: how the board turns between neighbouring frames, and that it keeps its length
    const T = await pg.run(TURNS), step = T.map((t, f) => f && shotOf(f) === shotOf(f - 1) ? turned(T[f - 1], t) : 0), fast = step.map((d, f) => ({ f, d })).filter(q => q.d > (q.f >= 346 && q.f <= 360 ? LIMIT.spin : LIMIT.turn)), sum = {}; step.forEach((d, f) => { sum[shotOf(f)] = (sum[shotOf(f)] || 0) + d; });
    const over = Object.entries(TURN).filter(([s, m]) => sum[s] > m), mid = pct(T.map(t => t[9]), .5), odd = T.map((t, f) => ({ f, k: t[9] / mid })).filter(q => Math.abs(Math.log(q.k)) > LIMIT.length), perShot = l => Object.entries(l.reduce((o, q) => { (o[shotOf(q.f)] ??= []).push(q); return o; }, {}));
    rule("steady", !over.length && fast.length <= (1 - LIMIT.turnShare) * T.length && odd.length <= (1 - LIMIT.turnShare) * T.length, [
      over.length ? `the board turns back and forth: ${over.map(([s, m]) => `${s} ${Math.round(sum[s])} degrees in total (at most ${m})`).join(", ")}` : "",
      fast.length > (1 - LIMIT.turnShare) * T.length ? `it turns more than ${LIMIT.turn} degrees from one frame to the next in ${fast.length} of ${T.length} frames: ${perShot(fast).map(([s, l]) => { const w = l.reduce((a, b) => b.d > a.d ? b : a); return `${s} up to ${Math.round(w.d)} at ${w.f}`; }).join(", ")}` : "",
      odd.length > (1 - LIMIT.turnShare) * T.length ? `its length beside the rider changes: ${perShot(odd).map(([s, l]) => { const w = l.reduce((a, b) => Math.abs(Math.log(b.k)) > Math.abs(Math.log(a.k)) ? b : a); return `${s} x${w.k.toFixed(2)} at ${w.f}`; }).join(", ")}` : ""].filter(Boolean).join("; ") || `the board turns calmly (at most ${Math.round(Math.max(...step))} degrees from one frame to the next) and keeps its length`);
    const cr = T.map((t, f) => ({ f, a: t[10] })).filter(q => q.a > LIMIT.stance); rule("stance", cr.length <= (1 - LIMIT.stanceShare) * T.length, cr.length ? `the legs are crossed in ${cr.length} of ${T.length} frames (hips and boots point opposite ways; at most ${Math.round((1 - LIMIT.stanceShare) * T.length)}): ${perShot(cr).map(([s, l]) => `${s} ${l.length} frames from ${l[0].f} to ${l[l.length - 1].f}`).join(", ")}` : "the legs are never crossed");
    const po = res.map(r => ({ f: r.f, o: headOver(KEYS.keys[r.f].boxes), m: headOver(r.boxes) })).filter(q => q.o && q.m).map(q => ({ ...q, d: Math.hypot(q.o[0] - q.m[0], q.o[1] - q.m[1]) })), pb = po.filter(q => q.d > LIMIT.posture).sort((a, b) => b.d - a.d), up = i => pct(po.map(q => q[i][1]), .5).toFixed(2);
    rule("posture", po.length > 40 && pb.length <= (1 - LIMIT.postureShare) * po.length, pb.length ? `the head is not where it belongs above the board in ${pb.length} of ${po.length} key frames (at least ${LIMIT.postureShare * 100}% must be within ${LIMIT.posture} head sizes; height of the head's middle above the board's, median: ${up("m")} head sizes, original ${up("o")}): ${pb.slice(0, 14).map(q => `${q.f} ${shotOf(q.f)} ${q.m[1].toFixed(1)} up ${Math.abs(q.m[0]).toFixed(1)} ${q.m[0] < 0 ? "left" : "right"} instead of ${q.o[1].toFixed(1)} up ${Math.abs(q.o[0]).toFixed(1)} ${q.o[0] < 0 ? "left" : "right"}`).join("; ")}` : `the head is where it belongs above the board in all ${po.length} key frames`);
    const lg = T.map((t, f) => ({ f, q: t[11] })), noHem = lg.some(q => !q.q), torn = noHem ? [] : lg.filter(q => legsSay(q.q)), tear = q => Math.max(q[0] / LIMIT.legs, q[1] / LIMIT.legsBeside, q[2] / LIMIT.legsDown);
    rule("legs", !noHem && torn.length <= LIMIT.legsMiss, noHem ? "body.userData.hem is missing: an Object3D in the body at the middle of the opening of the jacket's hem, +y up into the jacket" : torn.length ? `body, legs and boots are not one piece in ${torn.length} of ${T.length} frames (at most ${LIMIT.legsMiss}; from the middle of the hem to the middle of the boots, in parts of the way from the hem to the middle of the head: at most ${LIMIT.legs} away and ${LIMIT.legsBeside} beside the jacket's axis, and the hem above the deck): ${perShot(torn).map(([s, l]) => { const w = l.reduce((x, y) => tear(y.q) > tear(x.q) ? y : x); return `${s} ${l.length} frames from ${l[0].f} to ${l[l.length - 1].f}, at ${w.f} ${legsSay(w.q)}`; }).join("; ")}` : "body, legs and boots are one piece in every frame");
    const gk = res.filter(r => KEYS.keys[r.f]?.goggles), noG = gk.some(r => r.goggles === "missing"), gb = gk.map(r => [r, gogglesSay(r.f, r)]).filter(([, t]) => t !== "");
    rule("goggles", !noG && gb.length <= LIMIT.gogglesMiss, noG ? "head.userData.goggles is missing: the mesh of the rim, the closed line around the lens" : gb.length ? `the goggles are not the original's in ${gb.length} of ${gk.length} key frames (${LIMIT.gogglesMiss} may miss it): ${gb.map(([r, t]) => `${r.f} ${t ?? "cannot be measured"}`).join("; ")}` : `the goggles are as large and in the same place as the original's in all ${gk.length} key frames`);
    const bare = seen.some(([, c]) => c.boots === "missing"), loose = seen.filter(([, c]) => c.boots), by = {}; for (const [f, c] of loose) by[shotOf(f)] ??= `${shotOf(f)} ${c.boots} (${f})`;
    rule("boots", !bare && loose.length <= (1 - gl) * seen.length, bare ? "__film.objects has no bootL and bootR (the two boots with their soles)" : loose.length ? `the boots do not stand on the board in ${loose.length} of ${seen.length} frames (at least ${gl * 100}% must fit): ${Object.values(by).join("; ")}` : `both boots stand on the board in all ${seen.length} frames measured`);
    const fr = res.filter(r => KEYS.keys[r.f].face && r.boxes.head), fb = fr.map(r => [r, faceSays(r.f, r)]).filter(([, t]) => t), noFace = fr.some(r => r.face === "missing");
    rule("face", !noFace && fr.length > 60 && fb.length <= (1 - LIMIT.faceShare) * fr.length, noFace ? "head.userData.face is missing: an Object3D in the head at the crossbar of the T, +z out of the face, +y to the top of the head" : fb.length ? `the head looks another way than in the original in ${fb.length} of ${fr.length} key frames (at least ${LIMIT.faceShare * 100}% must fit: the T of the face within ${LIMIT.face} of the head box, the head tilted within ${LIMIT.faceTilt} degrees): ${fb.map(([r, t]) => `${r.f} ${shotOf(r.f)} ${t}`).join("; ")}` : `the head looks the same way as in the original in all ${fr.length} key frames`);
    const med = a => pct(a, .5), sk = res.filter(r => r.scan.o.spots.length && r.scan.m.spots.length), hex = c => "#" + c.map(v => Math.round(v).toString(16).padStart(2, "0")).join(""), sp = []; for (const [i, n] of Object.keys(SPOTS).entries()) { if (sk.length < 5) break; const [o, m] = ["o", "m"].map(q => [0, 1, 2].map(k => med(sk.map(r => r.scan[q].spots[i][k])))), [a, b] = await bench.run(`[toLab(${JSON.stringify(o)}), toLab(${JSON.stringify(m)})]`); sp.push({ n, d: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), o: hex(o), m: hex(m), l: b[0] - a[0] }); }
    rule("skin", sp.length > 0 && sp.every(q => q.d <= LIMIT.skin), sp.length ? `${sp.map(q => `${q.n} ${q.m}, original ${q.o}${q.d > LIMIT.skin ? ` (${q.d.toFixed(0)} apart, ${q.l > 0 ? "too light" : "too dark"})` : ""}`).join("; ")} (medians of ${sk.length} key frames, at most ${LIMIT.skin} apart)` : "no head to measure");
    const mx = await bench.run(`mixSay(${LIMIT.things})`), mw = mx.reduce((t, q) => t + q.lack.length + q.extra.length, 0); rule("things", mx.length > 9 && mw <= LIMIT.thingsMiss, `${mw} main colours are wrong (at most ${LIMIT.thingsMiss}); per thing over all its key frames, share of its box: ${mx.filter(q => q.lack.length + q.extra.length).map(q => `${q.n}: ${[q.lack.length ? `too little ${q.lack.map(c => `${c.hex} ${c.r}% instead of ${c.o}%`).join(", ")}` : "", q.extra.length ? `not in the original ${q.extra.map(c => `${c.hex} ${c.r}%`).join(", ")}` : ""].filter(Boolean).join("; ")}`).join(" | ") || "none"}`);
    const bl = res.filter(r => r.scan.m.black > r.scan.o.black + LIMIT.black).sort((a, b) => b.scan.m.black - a.scan.m.black); rule("black", bl.length <= (1 - LIMIT.blackShare) * res.length, bl.length ? `too much of the picture is nearly black in ${bl.length} of ${res.length} key frames (at most ${LIMIT.black} points more than in the original): ${bl.slice(0, 12).map(r => `${r.f} ${shotOf(r.f)} ${r.scan.m.black.toFixed(0)}% (original ${r.scan.o.black.toFixed(0)}%)`).join("; ")}` : "no picture has large black areas");
    const tr = KEYS.shots.filter(s => !["S16", "S17"].includes(s.id)).map(s => { const l = res.filter(r => shotOf(r.f) === s.id && r.scan.o.dark !== null && r.scan.m.dark !== null); return { s: s.id, o: med(l.map(r => r.scan.o.dark)), m: med(l.map(r => r.scan.m.dark)) }; }).filter(q => q.o >= 5), tb = tr.filter(q => q.m < LIMIT.trees * q.o);
    rule("trees", tr.length > 8 && tb.length <= LIMIT.treesMiss, `dark fir green in the background above the snow: ${tb.length ? `too little in ${tb.length} of ${tr.length} shots (at least half as much as in the original, ${LIMIT.treesMiss} shots may miss it): ${tb.map(q => `${q.s} ${q.m}% (original ${q.o}%)`).join(", ")}` : `enough in all ${tr.length} shots`}`);
    const gr = res.filter(r => r.scan.open && !["S16", "S17"].includes(shotOf(r.f))).map(r => r.scan.m.grain / Math.max(.2, r.scan.o.grain)), gm = med(gr); rule("snow", gr.length > 10 && gm >= LIMIT.grain && gm <= 2.5, `the fine texture of the snow in front is x${gm.toFixed(2)} as strong as in the original (median of ${gr.length} key frames, wanted x${LIMIT.grain} to x2.5)`);
    const cm = res.reduce((s, r) => s + r.colour, 0) / res.length, cw = res.reduce((a, r) => r.colour > a.colour ? r : a); rule("colour", cm <= LIMIT.colourMean && cw.colour <= LIMIT.colourWorst, `average difference ${cm.toFixed(1)} (limit ${LIMIT.colourMean}), worst frame ${cw.f} with ${cw.colour} (limit ${LIMIT.colourWorst})`);
    for (const r of res) for (const [n, [a, b]] of Object.entries(KEYS.lit)) { if (n !== "goggles" && !KEYS.keys[r.f].boxes[n]) continue; const g = r.info?.glow?.[n]; if (r.f >= a + 3 && r.f <= b - 2 && !(g >= .6)) glow.push(`${n} should glow at frame ${r.f} (is ${g})`); if ((r.f < a - 1 || (r.f > b + 3 && (n === "stocking" || n === "banner2027"))) && !(g <= .3)) glow.push(`${n} should not glow at frame ${r.f} (is ${g})`); }
    const lt = res.filter(r => r.label), lb = lt.filter(r => r.label.bad); rule("labels", lt.length > 10 && !lb.length, lb.length ? `${lb.map(r => `${r.label.n} at ${r.f} ${r.label.bad}`).join("; ")} (at least x${LIMIT.letters} in the weaker half of the word)` : `the lit names are readable in all ${lt.length} key frames measured (weakest x${Math.min(...lt.map(r => r.label.clear))} as clear as in the original)`);
    rule("glow", !glow.length, glow.length ? glow.slice(0, 4).join("; ") + (glow.length > 4 ? ` and ${glow.length - 4} more` : "") : "every label lights up and goes out on time");
    const tx = info.texts || {}, bad = Object.entries(TEXTS).filter(([k, v]) => tx[k] !== v).map(([k, v]) => `${k}: "${tx[k]}" should be "${v}"`); rule("texts", !bad.length, bad.length ? bad.slice(0, 5).join("; ") : "all 12 texts are right");
    // the player: runs by itself, in real time
    const live = await open("/index.html?autoplay=1"); await new Promise(r => setTimeout(r, 6000)); const t1 = await live.run("window.__film?.time?.() ?? null").catch(() => null);
    const fps = await live.run("new Promise(r => { let n = 0; const t0 = performance.now(); (function f() { n++; performance.now() - t0 < 4000 ? requestAnimationFrame(f) : r(n * 1000 / (performance.now() - t0)); })(); })").catch(() => 0), t2 = await live.run("window.__film?.time?.() ?? null").catch(() => null), runs = t1 !== null && t2 !== null && t1 !== t2;
    rule("player", fps >= LIMIT.fps && runs && !live.errors.length, `${fps.toFixed(0)} pictures a second (limit ${LIMIT.fps}), film time ${t1 === null ? "unknown: __film.time() is missing" : `went from ${(+t1).toFixed(1)} to ${(+t2).toFixed(1)} s in 4 s`}${live.errors.length ? `, errors: ${live.errors[0]}` : ""}`);
    rule("own work", !stolen.size, stolen.size ? `the page loads files of the original: ${[...stolen].slice(0, 3).join(", ")}` : "the page uses nothing from reference/");
    rule("errors", !pg.errors.length, pg.errors.length ? [...new Set(pg.errors)].slice(0, 3).join(" | ") : "none on the console");
    if (has("final")) {
      const f = join(ROOT, "out/remake.mp4"); if (!existsSync(f)) rule("video", false, "out/remake.mp4 does not exist: run render");
      else { const j = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-count_packets", "-show_entries", "stream=codec_type,codec_name,width,height,nb_read_packets,duration,r_frame_rate", "-of", "json", f], { encoding: "utf8" })), v = j.streams.find(s => s.codec_type === "video"), a = j.streams.find(s => s.codec_type === "audio");
        rule("video", v?.width === W && v?.height === H && +v?.nb_read_packets === FRAMES && v?.r_frame_rate === "30/1", `${v?.width}x${v?.height}, ${v?.nb_read_packets} frames, ${v?.r_frame_rate}`);
        const vol = spawnText("ffmpeg", ["-i", f, "-vn", "-af", "volumedetect", "-f", "null", "-"]), mean = +(vol.match(/mean_volume: (-?[\d.]+)/)?.[1] ?? NaN), max = +(vol.match(/max_volume: (-?[\d.]+)/)?.[1] ?? NaN);
        rule("sound", !!a && Math.abs(+a.duration - 22.5) < .1 && mean > -26 && mean < -10 && max <= -.5, a ? `${(+a.duration).toFixed(2)} s, average ${mean} dB, peak ${max} dB (wanted: 22.5 s, -26 to -10 dB, peak below -0.5 dB)` : "no sound track"); }
    }
    const byShot = KEYS.shots.map(s => { const r = res.filter(x => shotOf(x.f) === s.id), p = r.flatMap(x => x.places); return `${s.id}  colour ${(r.reduce((q, x) => q + x.colour, 0) / r.length).toFixed(1).padStart(5)}  structure ${(r.reduce((q, x) => q + x.structure, 0) / r.length).toFixed(2)}  place ${p.length ? (p.reduce((q, x) => q + x.place, 0) / p.length).toFixed(1).padStart(5) + "%" : "     -"}`; });
    console.log("\nBy shot (averages):\n" + byShot.join("\n"));
    const far = [...P].sort((a, b) => b.place - a.place).slice(0, 10).filter(p => p.place > LIMIT.placeP90); if (far.length) console.log("\nFurthest off:\n" + far.map(p => `frame ${p.f} ${shotOf(p.f)}  ${say(p)}`).join("\n"));
    await mkdir(join(ROOT, "out"), { recursive: true }); await writeFile(join(ROOT, "out/check.json"), JSON.stringify({ when: new Date().toISOString(), lines, frames: res.map(({ src, ...r }) => r) }, null, 1));
    const bads = lines.filter(l => !l.ok); console.log(`\n${bads.length ? `${bads.length} of ${lines.length} checks fail: ${bads.map(l => l.name).join(", ")}` : `all ${lines.length} checks pass`} (details in out/check.json)`); await finish(bads.length ? 1 : 0);
  }
} catch (e) { await fail(`film.mjs ${cmd}: ${e.message}`); }
function spawnText(c, a) { try { return execFileSync("sh", ["-c", `${c} ${a.map(x => `'${x.replaceAll("'", "'\\''")}'`).join(" ")} 2>&1`], { encoding: "utf8" }); } catch (e) { return String(e.stdout || ""); } }
