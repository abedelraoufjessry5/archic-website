/* Outside: the plot with its boundary wall and gates, the front path and driveway, lawn, date palms, round trees,
   hedges and bougainvillea, a back terrace and a pool; the street in front and neighbours' walls around. */
import * as THREE from 'three';
import { MAT } from './mats.js';
import { add, boxMM, colliders, Piece } from './build.js';

const r01 = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const PLOT = { x0: -16, x1: 16, z0: -21, z1: 14 };
export const POOL = { x0: -8, x1: -1.5, z0: -19.5, z1: -15.5 };
export const TREES = [];   // trunk positions (for collision, and so garden lights are not placed inside a trunk)

function plane(x0, z0, x1, z1, y, mat, opt) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); add(g, mat, opt); }
function hedgeMat() {
  if (MAT.hedge) return MAT.hedge;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#26401c'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) { const x = r01(i) * 256, y = r01(i + 9000) * 256, l = 5 + r01(i + 333) * 7; g.fillStyle = ['#2f4f22', '#3b6129', '#4b7433', '#22381a', '#5a8040'][i % 5];
    g.save(); g.translate(x, y); g.rotate(r01(i + 77) * 6.28); g.beginPath(); g.ellipse(0, 0, l, l * 0.45, 0, 0, 6.28); g.fill(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  MAT.hedge = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, bumpMap: t, bumpScale: 3 }); MAT.hedge.userData.tile = 0.9; return MAT.hedge;
}
function bougMat() {
  if (MAT.boug) return MAT.boug;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 160; i++) { const a = r01(i) * 6.28, r = Math.sqrt(r01(i + 5)) * 110, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; g.fillStyle = i % 3 ? '#c2186b' : '#e0448f';
    if (i % 4 === 0) g.fillStyle = '#3a5a26'; g.save(); g.translate(x, y); g.rotate(r01(i + 9) * 6.28); g.beginPath(); g.ellipse(0, 0, 9, 6, 0, 0, 6.28); g.fill(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  MAT.boug = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }); return MAT.boug;
}

// ---------------------------------------------------------------- plants
export function palm(x, z, h = 6, lean = 0.3, seedK = 1) {
  const ax = Math.cos(seedK * 2.1) * lean, az = Math.sin(seedK * 2.1) * lean;
  const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector3(x + ax * t * t, t * h, z + az * t * t)); }
  const curve = new THREE.CatmullRomCurve3(pts), trunk = new THREE.TubeGeometry(curve, 16, 0.2, 10, false);
  { const p = trunk.attributes.position, uv = trunk.attributes.uv; for (let i = 0; i < p.count; i++) { uv.setXY(i, uv.getY(i) * 0.5, uv.getX(i) * h * 1.6); } }
  add(trunk, MAT.palmTrunk, { uv: false });
  const top = curve.getPoint(1);
  // a knob of old frond bases, then the crown
  { const g = new THREE.SphereGeometry(0.42, 12, 8); g.scale(1, 0.8, 1); g.translate(top.x, top.y - 0.15, top.z); add(g, MAT.palmTrunk, { uv: false }); }
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + seedK, tier = i % 3, up = tier === 0 ? 0.9 : tier === 1 ? 0.25 : -0.35, len = 2.6 + r01(i + seedK) * 0.8;
    const g = new THREE.PlaneGeometry(0.9, len, 1, 8); const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const yy = p.getY(k) + len / 2, t = yy / len; const bend = up * t - 1.25 * t * t; p.setXYZ(k, p.getX(k) * (0.6 + 0.4 * Math.sin(Math.min(1, t * 1.4) * Math.PI)), bend * len * 0.45, yy * Math.cos(0.3)); }
    g.computeVertexNormals(); g.rotateX(-0.05); g.rotateY(a); g.translate(top.x, top.y, top.z); add(g, MAT.frond, { uv: false });
  }
  TREES.push({ x, z, r: 0.35 });
}
export function roundTree(x, z, h = 4.2, w = 3.2, leaf = MAT.leaf, seedK = 3) {
  const trunkH = h * 0.45;
  { const g = new THREE.CylinderGeometry(0.11, 0.17, trunkH, 10); g.translate(x, trunkH / 2, z); add(g, MAT.bark, { uv: false }); }
  for (let b = 0; b < 4; b++) { const a = b * 1.57 + seedK, g = new THREE.CylinderGeometry(0.04, 0.08, h * 0.38, 6); g.translate(0, h * 0.19, 0); g.rotateZ(0.6); g.rotateY(a); g.translate(x, trunkH * 0.9, z); add(g, MAT.bark, { uv: false }); }
  const n = 70;
  for (let i = 0; i < n; i++) {
    const u = r01(i * 3 + seedK), v = r01(i * 7 + seedK + 1), th = u * 6.283, ph = Math.acos(2 * v - 1), rr = 0.75 + 0.25 * r01(i + seedK + 9);
    const cx = x + Math.sin(ph) * Math.cos(th) * w / 2 * rr, cy = trunkH + h * 0.3 + Math.cos(ph) * (h - trunkH) * 0.5 * rr, cz = z + Math.sin(ph) * Math.sin(th) * w / 2 * rr;
    for (const rot of [0, Math.PI / 2]) { const q = new THREE.PlaneGeometry(1.1, 1.1); q.rotateY(th + rot); q.rotateX((r01(i + 40) - 0.5) * 0.9); q.translate(cx, cy, cz); add(q, i % 3 ? leaf : MAT.leafDark, { uv: false }); }
  }
  TREES.push({ x, z, r: 0.3 });
}
function shrub(x, z, s = 0.6, mat = MAT.leafDark) { for (let i = 0; i < 10; i++) { const a = i * 2.4, q = new THREE.PlaneGeometry(s, s); q.rotateY(a); q.rotateX((r01(i + x) - 0.5) * 0.6);
  q.translate(x + Math.cos(a) * s * 0.25, s * 0.45 + (i % 3) * s * 0.12, z + Math.sin(a) * s * 0.25); add(q, mat, { uv: false }); } }
function bougainvillea(x0, x1, z, y0, y1, face) {   // a flowering climber spread on a wall
  const m = bougMat(); const n = Math.round((x1 - x0) * 9);
  for (let i = 0; i < n; i++) { const x = x0 + r01(i + z) * (x1 - x0), t = r01(i * 3 + z), y = y0 + Math.sqrt(t) * (y1 - y0), q = new THREE.PlaneGeometry(0.75, 0.75); q.rotateZ(r01(i + 5) * 6.28); q.rotateY((r01(i + 8) - 0.5) * 0.6);
    q.translate(x, y, z + face * (0.03 + r01(i + 1) * 0.16)); add(q, i % 3 === 0 ? m : (i % 3 === 1 ? MAT.leafDark : MAT.leaf), { uv: false }); }
  for (let i = 0; i < 4; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / 4, g = new THREE.CylinderGeometry(0.02, 0.035, y1, 6); g.translate(x, y1 / 2, z + face * 0.05); add(g, MAT.bark, { uv: false }); }
}
function hedge(x0, z0, x1, z1, h) { boxMM(x0, 0, z0, x1, h, z1, hedgeMat()); colliders.push({ x0, x1, z0, z1 }); }
function lounger(x, z, ry) { const p = new Piece(x, z, ry, 0.03); p.box(0.7, 0.08, 1.9, 0, 0.3, 0, MAT.lacquerWhite, 0.02); p.box(0.66, 0.08, 1.2, 0, 0.38, 0.32, MAT.linen, 0.04);
  { const g = new THREE.BoxGeometry(0.66, 0.08, 0.7); g.translate(0, 0.08, 0.35); g.rotateX(-0.9); g.translate(0, 0.38, -0.6); p.geo(g, MAT.linen); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.box(0.04, 0.26, 0.04, sx * 0.3, 0.13, sz * 0.85, MAT.lacquerWhite); p.collide(0.7, 1.9); }
function wallRun(x0, z0, x1, z1, h = 2.2, t = 0.25, gaps = []) {
  const horiz = z0 === z1, c = horiz ? z0 : x0, A = horiz ? Math.min(x0, x1) : Math.min(z0, z1), B = horiz ? Math.max(x0, x1) : Math.max(z0, z1);
  let s = A; const seg = (a, b) => { if (b - a < 0.01) return; if (horiz) { boxMM(a, 0, c - t / 2, b, h, c + t / 2, MAT.render); boxMM(a - 0.02, h, c - t / 2 - 0.03, b + 0.02, h + 0.05, c + t / 2 + 0.03, MAT.counter); colliders.push({ x0: a, x1: b, z0: c - t / 2 - 0.02, z1: c + t / 2 + 0.02 }); }
    else { boxMM(c - t / 2, 0, a, c + t / 2, h, b, MAT.render); boxMM(c - t / 2 - 0.03, h, a - 0.02, c + t / 2 + 0.03, h + 0.05, b + 0.02, MAT.counter); colliders.push({ x0: c - t / 2 - 0.02, x1: c + t / 2 + 0.02, z0: a, z1: b }); } };
  for (const [g0, g1] of gaps) { seg(s, g0); s = g1; } seg(s, B);
}

export function buildGarden() {
  const { x0, x1, z0, z1 } = PLOT;
  // ground outside the plot, the street and the pavement in front
  plane(-90, -90, 90, z0, -0.02, MAT.soil); plane(-90, z1, 90, 90, -0.02, MAT.soil); plane(-90, z0, x0, z1, -0.02, MAT.soil); plane(x1, z0, 90, z1, -0.02, MAT.soil);   // around the plot, so the pool stays open
  plane(-90, 16.3, 90, 26, -0.01, ASPHALT());
  plane(-90, 14.15, 90, 16.3, 0.0, MAT.pavers);
  // lawn, with the pool cut out
  plane(x0, z0, x1, -20.5, 0, MAT.grass); plane(x0, -20.5, -9.5, -14.5, 0, MAT.grass); plane(0, -20.5, x1, -14.5, 0, MAT.grass); plane(x0, -14.5, x1, z1, 0, MAT.grass);
  // paving: back terrace, pool deck, front path, driveway and parking
  const pave = (a, b, c, d, m = MAT.pavers) => boxMM(a, 0, b, c, 0.03, d, [m, m, m, null, m, m]);
  pave(-9.5, -14.5, 9.25, -12.25);
  pave(-9.5, -20.5, 0, -19.5); pave(-9.5, -15.5, 0, -14.5); pave(-9.5, -19.5, -8, -15.5); pave(-1.5, -19.5, 0, -15.5);
  pave(-0.9, 2.4, 0.9, 14.0); pave(8.6, 0.6, 13, 14.0, MAT.porcelain); pave(9.25, -6.0, 13, 0.6, MAT.porcelain);
  // pool: coping, tiled basin, water
  const P = POOL; boxMM(P.x0 - 0.3, 0.03, P.z0 - 0.3, P.x1 + 0.3, 0.07, P.z0, MAT.counter); boxMM(P.x0 - 0.3, 0.03, P.z1, P.x1 + 0.3, 0.07, P.z1 + 0.3, MAT.counter);
  boxMM(P.x0 - 0.3, 0.03, P.z0, P.x0, 0.07, P.z1, MAT.counter); boxMM(P.x1, 0.03, P.z0, P.x1 + 0.3, 0.07, P.z1, MAT.counter);
  boxMM(P.x0, -1.5, P.z0, P.x1, -1.4, P.z1, MAT.poolTile);
  for (const [a, b, c, d, n] of [[P.x0, P.z0, P.x1, P.z0, 4], [P.x0, P.z1, P.x1, P.z1, 5], [P.x0, P.z0, P.x0, P.z1, 0], [P.x1, P.z0, P.x1, P.z1, 1]]) {
    const horiz = b === d, len = horiz ? c - a : d - b, g = new THREE.PlaneGeometry(len, 1.5); if (!horiz) g.rotateY(n === 0 ? Math.PI / 2 : -Math.PI / 2); else if (n === 4) g.rotateY(0); else g.rotateY(Math.PI);
    g.translate(horiz ? (a + c) / 2 : a, -0.75, horiz ? b : (b + d) / 2); add(g, MAT.poolTile); }
  { const g = new THREE.PlaneGeometry(P.x1 - P.x0, P.z1 - P.z0); g.rotateX(-Math.PI / 2); g.translate((P.x0 + P.x1) / 2, -0.1, (P.z0 + P.z1) / 2); add(g, MAT.water); }
  colliders.push({ x0: P.x0, x1: P.x1, z0: P.z0, z1: P.z1 });
  lounger(-0.8, -17.5, 0); lounger(0.3, -17.5, 0);
  // boundary wall, with the gate in front of the path and the car gate
  wallRun(x0, z1, x1, z1, 2.2, 0.25, [[-1.0, 1.0], [8.8, 12.8]]); wallRun(x0, z0, x1, z0); wallRun(x0, z0, x0, z1); wallRun(x1, z0, x1, z1);
  for (const x of [-1.15, 1.15, 8.65, 12.95]) boxMM(x - 0.2, 0, z1 - 0.2, x + 0.2, 2.5, z1 + 0.2, MAT.travertine);
  // gate leaves standing open
  { const g = new THREE.BoxGeometry(1.0, 1.9, 0.04); g.translate(0.5, 1.0, 0); g.rotateY(-1.4); g.translate(-1.0, 0.03, z1 - 0.1); add(g, MAT.blackMetal); }
  // hedges along the path, and planting beds
  hedge(-1.5, 3.2, -1.1, 13.4, 0.55); hedge(1.1, 3.2, 1.5, 13.4, 0.55);
  hedge(-15.75, -20.7, -15.2, 13.7, 1.6); hedge(15.2, -20.7, 15.75, 13.7, 1.6);
  for (let i = 0; i < 14; i++) shrub(-8.8 + i * 0.42, 0.75 + (i % 2) * 0.25, 0.55 + (i % 3) * 0.12);
  for (let i = 0; i < 9; i++) shrub(4.0 + i * 0.5, 0.8 + (i % 2) * 0.25, 0.6 + (i % 2) * 0.15);
  // date palms along the front wall and the sides, round trees on the lawn
  [[-13.5, 12.2, 7.2], [-9.5, 12.0, 6.4], [-5.5, 12.3, 7.6], [4.5, 12.2, 6.8], [14.0, 11.5, 7.0], [-14.2, 4.0, 6.0], [-14.0, -6.0, 7.4], [14.0, -12.0, 6.6], [-14.0, -18.5, 7.0], [5.0, -19.5, 6.2]]
    .forEach(([x, z, h], i) => palm(x, z, h, 0.25 + 0.2 * r01(i), i + 1));
  roundTree(-10.5, 6.5, 4.4, 3.6, MAT.leaf, 1); roundTree(5.5, 6.0, 4.0, 3.2, MAT.leafDark, 4); roundTree(11.5, -16.5, 4.6, 3.8, MAT.leaf, 7); roundTree(-12.5, -12.5, 4.2, 3.4, MAT.leafDark, 9);
  TREES.forEach(t => colliders.push({ x0: t.x - t.r, x1: t.x + t.r, z0: t.z - t.r, z1: t.z + t.r }));
  // bougainvillea on the inner face of the front wall and the side wall
  bougainvillea(-12, -6, z1 - 0.125, 0.4, 2.3, -1); bougainvillea(3, 7.5, z1 - 0.125, 0.4, 2.3, -1); bougainvillea(-12, -2, z0 + 0.125, 0.4, 2.3, 1); bougainvillea(4, 12, z0 + 0.125, 0.4, 2.3, 1);
  // neighbours: their boundary walls and house blocks beyond ours, a wall across the street
  boxMM(-90, 0, 26, 90, 2.6, 26.3, MAT.render);
  for (const [a, b, c, d, h] of [[-36, -20, -18, 12, 7.5], [18, -18, 34, 10, 4.2], [-30, 28, -10, 40, 7.8], [6, 28, 26, 40, 4.4]]) boxMM(a, 0, b, c, h, d, MAT.render);
}
function ASPHALT() { if (MAT.asphalt) return MAT.asphalt; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const im = g.createImageData(256, 256);
  for (let i = 0; i < im.data.length; i += 4) { const k = 70 + r01(i) * 30; im.data[i] = k; im.data[i + 1] = k; im.data[i + 2] = k + 3; im.data[i + 3] = 255; } g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; MAT.asphalt = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); MAT.asphalt.userData.tile = 1.2; return MAT.asphalt; }
