/* Materials for the planner house. Wood floor, brick and grass come from CC0 photo textures (three.js examples);
   the rest is drawn here (tileable noise), so nothing has to be downloaded beyond those few files. */
import * as THREE from 'three';

// ---------------------------------------------------------------- seeded, tileable noise
let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function lattice(n) { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; }
function noiseFn(n) {           // periodic value noise with period n (in lattice cells)
  const L = lattice(n), s = t => t * t * (3 - 2 * t);
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = s(x - xi), fy = s(y - yi);
    const i0 = ((xi % n) + n) % n, j0 = ((yi % n) + n) % n, i1 = (i0 + 1) % n, j1 = (j0 + 1) % n;
    const a = L[j0 * n + i0], b = L[j0 * n + i1], c = L[j1 * n + i0], d = L[j1 * n + i1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
}
function fbm(N, oct = 5) {        // tileable fbm over [0,1)^2
  const ns = []; for (let o = 0; o < oct; o++) ns.push(noiseFn(N << o));
  return (u, v) => { let s = 0, a = 0.5, t = 0; for (let o = 0; o < oct; o++) { const f = N << o; s += a * ns[o](u * f, v * f); t += a; a *= 0.5; } return s / t; };
}

// ---------------------------------------------------------------- canvas helpers
const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function pix(w, h, fn) {          // fn(u, v, x, y) -> [r,g,b] 0..255
  const c = cv(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = fn(x / w, y / h, x, y), i = (y * w + x) * 4; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] ?? 255; }
  g.putImageData(im, 0, 0); return c;
}
function heightToNormal(hc, strength = 2) {   // canvas (grey height) -> tangent-space normal map canvas
  const w = hc.width, h = hc.height, s = hc.getContext('2d').getImageData(0, 0, w, h).data, H = (x, y) => s[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  return pix(w, h, (u, v, x, y) => { const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1);
    return [(-dx / l * 0.5 + 0.5) * 255, (dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255]; });
}
const tex = (c, srgb = true, rep = [1, 1]) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; };
const mix = (a, b, t) => a + (b - a) * t;
const hex = c => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const lerpC = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

// ---------------------------------------------------------------- drawn surfaces
function marble({ base = 0xf2efe9, vein = 0x9a948c, size = 512, veins = 3.2, warp = 4.5, seedN = 7 } = {}) {
  seed = seedN; const f = fbm(4, 6), g = fbm(8, 4), B = hex(base), V = hex(vein);
  const col = pix(size, size, (u, v) => { const t = f(u, v), w = Math.sin((u + v * 0.35) * Math.PI * 2 * veins + t * warp * Math.PI);
    const vv = Math.pow(1 - Math.abs(w), 9) * 0.85 + Math.pow(1 - Math.abs(w), 3) * 0.12; const cloud = (g(u, v) - 0.5) * 0.08;
    return lerpC(B, V, Math.min(1, vv)).map(c => c * (1 + cloud)); });
  return col;
}
function tiles(base, { size = 1024, nx = 2, ny = 2, grout = 0x9c968e, gw = 3 } = {}) {   // draws grout lines over a surface canvas
  const c = cv(size), g = c.getContext('2d'); g.drawImage(base, 0, 0, size, size);
  const tw = size / nx, th = size / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { g.fillStyle = `rgba(${(i * 37 + j * 91) % 2 ? '255,255,255' : '0,0,0'},${0.015 + ((i * 13 + j * 7) % 5) * 0.006})`; g.fillRect(i * tw, j * th, tw, th); }
  g.strokeStyle = '#' + grout.toString(16).padStart(6, '0'); g.lineWidth = gw;
  for (let i = 0; i <= nx; i++) { g.beginPath(); g.moveTo(i * tw, 0); g.lineTo(i * tw, size); g.stroke(); }
  for (let j = 0; j <= ny; j++) { g.beginPath(); g.moveTo(0, j * th); g.lineTo(size, j * th); g.stroke(); }
  return c;
}
function groutHeight(size, nx, ny, gw) { const c = cv(size), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, size, size); g.strokeStyle = '#000'; g.lineWidth = gw * 1.6;
  const tw = size / nx, th = size / ny; for (let i = 0; i <= nx; i++) { g.beginPath(); g.moveTo(i * tw, 0); g.lineTo(i * tw, size); g.stroke(); }
  for (let j = 0; j <= ny; j++) { g.beginPath(); g.moveTo(0, j * th); g.lineTo(size, j * th); g.stroke(); } return c; }
function plaster(base, { size = 256, amp = 0.035, seedN = 3 } = {}) { seed = seedN; const f = fbm(4, 5), B = hex(base); return pix(size, size, (u, v) => B.map(c => c * (1 + (f(u, v) - 0.5) * amp * 2))); }
function noiseGrey(size, { lo = 0.5, hi = 0.9, seedN = 5, N = 4, oct = 5 } = {}) { seed = seedN; const f = fbm(N, oct); return pix(size, size, (u, v) => { const k = mix(lo, hi, f(u, v)) * 255; return [k, k, k]; }); }
function woodGrain(base, dark, { size = 512, rings = 22, seedN = 11 } = {}) {
  seed = seedN; const f = fbm(2, 5), g = fbm(16, 3), B = hex(base), D = hex(dark);
  return pix(size, size, (u, v) => { const t = (u * rings + f(u * 0.3, v) * 6 + g(u, v) * 0.6) % 1; const k = Math.pow(Math.abs(Math.sin(t * Math.PI)), 6) * 0.55 + (g(u, v) - 0.5) * 0.25;
    return lerpC(B, D, Math.max(0, Math.min(1, k))); });
}
function weave(size = 256, { seedN = 9 } = {}) {   // fabric height
  seed = seedN; const f = fbm(16, 3);
  return pix(size, size, (u, v, x, y) => { const a = Math.sin(x / size * Math.PI * 2 * 64), b = Math.sin(y / size * Math.PI * 2 * 64);
    const k = ((x >> 2) + (y >> 2)) % 2 ? a * 0.5 + 0.5 : b * 0.5 + 0.5; const h = (k * 0.7 + f(u, v) * 0.3) * 255; return [h, h, h]; });
}
function travertine(size = 1024) {   // stone cladding panels, horizontal grain
  seed = 21; const f = fbm(2, 6), g = fbm(32, 3), B = hex(0xd8cbb4), D = hex(0xb9a587);
  const c = pix(size, size, (u, v) => { const band = Math.sin((v * 22 + f(u * 0.2, v) * 3) * Math.PI) * 0.5 + 0.5; const pits = g(u, v) > 0.83 ? 0.35 : 0;
    return lerpC(B, D, band * 0.55 + pits).map(x => x * (0.94 + f(u, v) * 0.1)); });
  const g2 = c.getContext('2d'); g2.strokeStyle = 'rgba(60,50,40,.55)'; g2.lineWidth = 3;
  for (let j = 0; j <= 4; j++) { g2.beginPath(); g2.moveTo(0, j * size / 4); g2.lineTo(size, j * size / 4); g2.stroke(); }
  for (let j = 0; j < 4; j++) for (let i = 0; i <= 2; i++) { const x = (i + (j % 2) * 0.5) * size / 2; g2.beginPath(); g2.moveTo(x, j * size / 4); g2.lineTo(x, (j + 1) * size / 4); g2.stroke(); }
  return c;
}
function pavers(size = 1024) {
  seed = 33; const f = fbm(4, 5), B = hex(0xc9bfae), D = hex(0xa89c88);
  const c = pix(size, size, (u, v) => lerpC(B, D, f(u, v)));
  const g = c.getContext('2d'); g.strokeStyle = 'rgba(70,62,52,.8)'; g.lineWidth = 6;
  for (let j = 0; j <= 4; j++) { g.beginPath(); g.moveTo(0, j * size / 4); g.lineTo(size, j * size / 4); g.stroke(); }
  for (let j = 0; j < 4; j++) for (let i = 0; i <= 2; i++) { const x = (i + (j % 2) * 0.5) * size / 2; g.beginPath(); g.moveTo(x, j * size / 4); g.lineTo(x, (j + 1) * size / 4); g.stroke(); }
  return c;
}
function rug(size = 1024, { field = 0x7d2430, border = 0x1f2747, accent = 0xd8b26a, cream = 0xeadfc8, seedN = 41 } = {}) {   // a Persian-style carpet
  seed = seedN; const c = cv(size), g = c.getContext('2d'), F = '#' + field.toString(16).padStart(6, '0'), Bd = '#' + border.toString(16).padStart(6, '0'), A = '#' + accent.toString(16).padStart(6, '0'), C = '#' + cream.toString(16).padStart(6, '0');
  g.fillStyle = Bd; g.fillRect(0, 0, size, size); const b = size * 0.11; g.fillStyle = F; g.fillRect(b, b, size - 2 * b, size - 2 * b);
  g.strokeStyle = A; g.lineWidth = size * 0.008; [0.035, 0.1, 0.115].forEach(k => g.strokeRect(size * k, size * k, size * (1 - 2 * k), size * (1 - 2 * k)));
  g.fillStyle = A; for (let i = 0; i < 28; i++) { const t = (i + 0.5) / 28; for (const [x, y] of [[t, 0.068], [t, 0.932], [0.068, t], [0.932, t]]) { g.beginPath(); g.ellipse(x * size, y * size, size * 0.012, size * 0.012, Math.PI / 4, 0, Math.PI * 2); g.fill(); } }
  const cx = size / 2; for (let r = 5; r >= 1; r--) { g.fillStyle = r % 2 ? C : (r === 2 ? A : Bd); g.beginPath();
    for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2, rr = size * 0.05 * r * (k % 2 ? 0.78 : 1); g.lineTo(cx + Math.cos(a) * rr, cx + Math.sin(a) * rr * 0.72); } g.fill(); }
  g.fillStyle = C; for (const [x, y] of [[0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8]]) { g.beginPath(); g.moveTo(x * size, (y - 0.06) * size); g.lineTo((x + 0.05) * size, y * size); g.lineTo(x * size, (y + 0.06) * size); g.lineTo((x - 0.05) * size, y * size); g.fill(); }
  g.fillStyle = A; for (let i = 0; i < 260; i++) { const x = b + rnd() * (size - 2 * b), y = b + rnd() * (size - 2 * b); if (Math.hypot(x - cx, (y - cx) / 0.72) < size * 0.27) continue; g.fillRect(x, y, size * 0.006, size * 0.006); }
  const im = g.getImageData(0, 0, size, size), d = im.data; for (let i = 0; i < d.length; i += 4) { const k = 0.9 + rnd() * 0.16; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } g.putImageData(im, 0, 0);
  return c;
}
function painting(w = 512, h = 384, pal = ['#c9b79c', '#2f3b4c', '#b5653c', '#e8e1d4', '#7a8a7a'], seedN = 51) {   // an abstract canvas
  seed = seedN; const c = cv(w, h), g = c.getContext('2d'); g.fillStyle = pal[3]; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { g.globalAlpha = 0.55 + rnd() * 0.4; g.fillStyle = pal[(rnd() * pal.length) | 0]; const x = rnd() * w, y = rnd() * h, r = 40 + rnd() * 160;
    if (rnd() < 0.5) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } else g.fillRect(x - r, y - r * 0.3, r * 2, r * 0.6); }
  g.globalAlpha = 1; g.strokeStyle = pal[1]; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h * 0.62); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * 0.62 + Math.sin(x * 0.02) * 18); g.stroke(); return c;
}
function leafCluster(size = 256, { dark = '#2f4a22', light = '#6f9443', n = 120, seedN = 61 } = {}) {   // alpha card of leaves
  seed = seedN; const c = cv(size), g = c.getContext('2d');
  for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * size * 0.42, x = size / 2 + Math.cos(a) * r, y = size / 2 + Math.sin(a) * r, l = size * (0.05 + rnd() * 0.05);
    g.save(); g.translate(x, y); g.rotate(rnd() * Math.PI * 2); const gr = g.createLinearGradient(-l, 0, l, 0); gr.addColorStop(0, dark); gr.addColorStop(1, rnd() < 0.5 ? light : dark); g.fillStyle = gr;
    g.beginPath(); g.ellipse(0, 0, l, l * 0.42, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  return c;
}
function frond(w = 128, h = 512, seedN = 71) {   // palm frond card: midrib + leaflets
  seed = seedN; const c = cv(w, h), g = c.getContext('2d');
  g.strokeStyle = '#7a6a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 0); g.stroke();
  for (let y = 8; y < h - 10; y += 6) { const k = 1 - y / h, len = w * 0.48 * Math.sin(Math.min(1, (1 - k) * 1.2) * Math.PI) * (0.85 + rnd() * 0.15);
    for (const s of [-1, 1]) { g.strokeStyle = rnd() < 0.5 ? '#4f6b2a' : '#3e5a22'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + s * len * 0.6, y - 10, w / 2 + s * len, y + 12); g.stroke(); } }
  return c;
}

// ---------------------------------------------------------------- the library
// Every drawn texture has a name. The live page loads it as a ready image from assets/gen (baked once with ?bake=1),
// so nothing is drawn on the visitor's machine; with ?bake=1 it is drawn here and kept for export.
const L = {}; let loader = null, GEN = 'assets/gen/';
export const BAKE = /[?&]bake=1/.test(location.search); export const BAKED = {};
const img = (u, srgb, rep) => { const t = loader.load(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; };
const memo = {};
export function K(name, fn, kind = 'c') {          // kind: c colour (jpg), n data/normal (png), a colour with alpha (png)
  if (memo[name]) return memo[name];
  let t;
  if (BAKE) { const c = fn(); BAKED[name] = { c, kind }; t = new THREE.CanvasTexture(c); }
  else t = loader.load(GEN + name + (kind === 'c' ? '.jpg' : '.png'));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = kind === 'n' ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  return memo[name] = t;
}
export function buildMaterials(base = 'assets/tex/') {
  loader = new THREE.TextureLoader();
  const M = (o) => new THREE.MeshStandardMaterial(o), P = (o) => new THREE.MeshPhysicalMaterial(o);
  const rough = () => K('rough', () => noiseGrey(256, { lo: 0.78, hi: 0.95 }), 'n');
  // floors
  L.wood = M({ map: img(base + 'hardwood2_diffuse.jpg', true, [1, 1]), bumpMap: img(base + 'hardwood2_bump.jpg', false, [1, 1]), bumpScale: 0.6, roughnessMap: img(base + 'hardwood2_roughness.jpg', false, [1, 1]), roughness: 0.9 });
  L.wood.userData.tile = 2.0;   // metres per texture repeat
  L.marbleFloor = P({ map: K('marbleFloor', () => tiles(marble({ base: 0xf3f0ea, vein: 0xbcb5ab, veins: 2.4, warp: 3.2 }), { nx: 1, ny: 1, grout: 0xcfc9bf, gw: 2 })), normalMap: K('grout11', () => heightToNormal(groutHeight(1024, 1, 1, 2), 4), 'n'), roughness: 0.16, clearcoat: 0.35, clearcoatRoughness: 0.12 });
  L.marbleFloor.userData.tile = 1.2;
  L.marbleWall = P({ map: K('marbleWall', () => tiles(marble({ base: 0xf4f1ec, vein: 0xb0a89c, veins: 2.2, seedN: 13 }), { nx: 1, ny: 2, grout: 0xd8d2c8, gw: 2 })), normalMap: K('grout12', () => heightToNormal(groutHeight(1024, 1, 2, 2), 3), 'n'), roughness: 0.2, clearcoat: 0.3 });
  L.marbleWall.userData.tile = 1.2;
  L.darkStone = P({ map: K('darkStone', () => marble({ base: 0x3b3a3a, vein: 0x8c8a86, veins: 1.6, seedN: 17 })), roughness: 0.25, clearcoat: 0.5, clearcoatRoughness: 0.15 }); L.darkStone.userData.tile = 1.5;
  L.counter = P({ map: K('counter', () => marble({ base: 0xf6f4f0, vein: 0xb3aca2, veins: 1.6, warp: 3.0, seedN: 19 })), roughness: 0.14, clearcoat: 0.6, clearcoatRoughness: 0.08 }); L.counter.userData.tile = 2.2;
  L.porcelain = M({ map: K('porcelain', () => tiles(plaster(0xcfc8bd, { size: 512, amp: 0.06, seedN: 23 }), { nx: 2, ny: 2, grout: 0x8f877d, gw: 3 })), normalMap: K('grout22', () => heightToNormal(groutHeight(1024, 2, 2, 3), 4), 'n'), roughness: 0.35 });
  L.porcelain.userData.tile = 1.2;
  // walls and ceilings
  const paint = (name, c, s) => { const m = M({ color: 0xffffff, map: K(name, () => plaster(c, { seedN: s })), roughnessMap: rough(), roughness: 1 }); m.userData.tile = 1.6; return m; };
  L.paintWarm = paint('paintWarm', 0xebe4d8, 3); L.paintWhite = paint('paintWhite', 0xf3f1ec, 4); L.paintGrey = paint('paintGrey', 0xc9c6bf, 5); L.paintSage = paint('paintSage', 0xbcc2b2, 6); L.paintTaupe = paint('paintTaupe', 0xb8a999, 8); L.paintNavy = paint('paintNavy', 0x2f3550, 9);
  L.ceiling = M({ color: 0xf6f5f1, roughness: 0.95 });
  L.render = M({ map: K('render', () => plaster(0xe8e2d6, { size: 512, amp: 0.08, seedN: 29 })), roughnessMap: rough(), roughness: 1 }); L.render.userData.tile = 2.5;
  L.travertine = M({ map: K('travertine', () => travertine()), normalMap: K('grout24', () => heightToNormal(groutHeight(1024, 2, 4, 3), 3), 'n'), roughness: 0.82 }); L.travertine.userData.tile = 2.4;
  L.slab = M({ color: 0x8b8782, roughness: 0.95 });
  // outside
  L.grass = M({ map: img(base + 'grasslight-big.jpg', true, [1, 1]), roughness: 1, color: 0xc8d8b0 }); L.grass.userData.tile = 6;
  L.pavers = M({ map: K('pavers', () => pavers()), normalMap: K('grout24b', () => heightToNormal(groutHeight(1024, 2, 4, 6), 5), 'n'), roughness: 0.9 }); L.pavers.userData.tile = 2.4;
  L.soil = M({ map: K('soil', () => plaster(0x4a3b2c, { size: 256, amp: 0.25, seedN: 31 })), roughness: 1 }); L.soil.userData.tile = 1.0;
  L.gravel = M({ map: K('gravel', () => noiseGrey(256, { lo: 0.55, hi: 0.85, N: 32, oct: 2, seedN: 35 })), color: 0xd9d2c4, roughness: 1 }); L.gravel.userData.tile = 1.0;
  L.water = P({ color: 0x4fb8d2, emissive: 0x0d4f63, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.88, depthWrite: false, normalMap: img(base + 'waternormals.jpg', false, [1, 1]), normalScale: new THREE.Vector2(0.25, 0.25), envMapIntensity: 1.2 }); L.water.userData.tile = 4;
  L.poolTile = M({ map: K('poolTile', () => tiles(plaster(0x6fc0d4, { size: 256, amp: 0.05, seedN: 37 }), { size: 512, nx: 8, ny: 8, grout: 0xe6f2f4, gw: 2 })), roughness: 0.3 }); L.poolTile.userData.tile = 1.6;
  // joinery and furniture
  L.oak = M({ map: K('oak', () => woodGrain(0xb88a5c, 0x7a5432)), roughness: 0.55 }); L.oak.userData.tile = 1.2;
  L.walnut = M({ map: K('walnut', () => woodGrain(0x6b4a33, 0x3a2618, { seedN: 13 })), roughness: 0.45 }); L.walnut.userData.tile = 1.2;
  L.lacquerWhite = P({ color: 0xf1efea, roughness: 0.35, clearcoat: 0.4 }); L.lacquerGrey = P({ color: 0x8a8781, roughness: 0.4, clearcoat: 0.3 }); L.lacquerNavy = P({ color: 0x252a45, roughness: 0.4, clearcoat: 0.35 });
  const fab = K('weave', () => heightToNormal(weave(), 1.2), 'n');
  const fabric = (c, sheen = 0x9a9a9a) => { const m = P({ color: c, roughness: 0.92, normalMap: fab, normalScale: new THREE.Vector2(0.6, 0.6), sheen: 1, sheenColor: new THREE.Color(sheen), sheenRoughness: 0.6 }); m.userData.tile = 0.3; return m; };
  L.fabricBeige = fabric(0xcbbfae); L.fabricGrey = fabric(0x8f8d8a); L.fabricNavy = fabric(0x2c3557, 0x6070a0); L.fabricOlive = fabric(0x6f7354); L.fabricRust = fabric(0x9a5a3c, 0xc09070);
  L.velvetGreen = fabric(0x2e4a3e, 0x6f9a86); L.linen = fabric(0xf1ede5, 0xffffff); L.linenGrey = fabric(0xb8b4ad);
  L.leather = P({ color: 0x5a3a26, roughness: 0.55, clearcoat: 0.25 });
  L.brass = M({ color: 0xc9a25e, metalness: 1, roughness: 0.28 }); L.steel = M({ color: 0xd2d4d6, metalness: 1, roughness: 0.22 }); L.blackMetal = M({ color: 0x1b1b1d, metalness: 0.6, roughness: 0.45 });
  L.chrome = M({ color: 0xffffff, metalness: 1, roughness: 0.06 });
  L.ceramic = P({ color: 0xffffff, roughness: 0.12, clearcoat: 0.8 });
  L.glass = P({ color: 0xffffff, roughness: 0.02, metalness: 0, transmission: 1, thickness: 0.01, ior: 1.5, transparent: true, opacity: 0.22, depthWrite: false });
  L.window = P({ color: 0xbfd6dd, roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.18, depthWrite: false, envMapIntensity: 1.5 });
  L.mirror = M({ color: 0xffffff, metalness: 1, roughness: 0.02 });
  L.frame = M({ color: 0x2b2b2d, metalness: 0.7, roughness: 0.38 });   // window frames, dark aluminium
  L.tv = P({ color: 0x050506, roughness: 0.08, clearcoat: 1 });
  L.rug = M({ map: K('rug', () => rug()), roughness: 1 }); L.rugNavy = M({ map: K('rugNavy', () => rug(1024, { field: 0x2a3150, border: 0xb08a4a, accent: 0xe0c48a, cream: 0xe9dfcb, seedN: 43 })), roughness: 1 });
  L.rugPlain = M({ map: K('rugPlain', () => plaster(0xb9b0a2, { size: 256, amp: 0.12, seedN: 45 })), normalMap: fab, roughness: 1 }); L.rugPlain.userData.tile = 0.8;
  L.art1 = M({ map: K('art1', () => painting()), roughness: 0.8 }); L.art2 = M({ map: K('art2', () => painting(512, 384, ['#20283b', '#d9c7a7', '#9b4a2f', '#f1ebe0', '#5d7a8a'], 53)), roughness: 0.8 });
  L.art3 = M({ map: K('art3', () => painting(384, 512, ['#7b8b6a', '#e9e2d3', '#3a3a3a', '#c6a36a', '#b8c4c9'], 57)), roughness: 0.8 });
  L.leaf = M({ map: K('leaf', () => leafCluster(), 'a'), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 });
  L.leafDark = M({ map: K('leafDark', () => leafCluster(256, { dark: '#24391a', light: '#55773a', seedN: 63 }), 'a'), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 });
  L.frond = M({ map: K('frond', () => frond(), 'a'), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75 });
  L.bark = M({ map: K('bark', () => woodGrain(0x7b6a55, 0x4f4334, { size: 256, rings: 30, seedN: 73 })), roughness: 1 }); L.bark.userData.tile = 0.6;
  L.palmTrunk = M({ map: K('palmTrunk', () => pix(128, 256, (u, v) => { const k = Math.pow(Math.abs(Math.sin(v * Math.PI * 12)), 3); return lerpC(hex(0x8a7556), hex(0x5d4c36), k); })), roughness: 1 });
  L.pot = M({ color: 0x3d3b39, roughness: 0.7 }); L.potLight = M({ color: 0xcfc7ba, roughness: 0.85 });
  L.paper = M({ color: 0xf2efe8, roughness: 0.9 }); L.dark = M({ color: 0x111114, roughness: 0.6 });
  L.conduit = M({ color: 0xf28c28, roughness: 0.6 }); L.cable = M({ color: 0x222225, roughness: 0.5 }); L.backbox = M({ color: 0xe4572e, roughness: 0.7 });
  return L;
}
export { L as MAT };
