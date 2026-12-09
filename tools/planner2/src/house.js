/* The house: one storey, 18 x 12 m, flat roof. Plan in metres, x to the right, z towards the street (front facade at
   z = 0, the house behind it at z < 0). Floor at +0.15, gypsum ceiling at 3.15 with a 45 cm void to the slab. */
import * as THREE from 'three';
import { MAT } from './mats.js';
import { boxMM, add, colliders, Piece } from './build.js';

export const FL = 0.15, CEIL = 3.15, SLAB_B = 3.6, SLAB_T = 3.95, PARAPET = 4.5;
const T = (en, ar) => [en, ar];

// ---------------------------------------------------------------- rooms
export const ROOMS = [
  { id: 'hall', name: T('Entrance hall', 'المدخل'), x0: -2, x1: 2, z0: -7, z1: 0, floor: 'marbleFloor', wall: 'paintWarm' },
  { id: 'salon', name: T('Reception salon', 'الصالون'), x0: -9, x1: -2, z0: -5.5, z1: 0, floor: 'marbleFloor', wall: 'paintWarm', tray: [-8.1, -2.9, -4.6, -0.9] },
  { id: 'family', name: T('Family room & dining', 'غرفة القعدة والسفرة'), x0: -9, x1: -2, z0: -12, z1: -5.5, floor: 'wood', wall: 'paintGrey' },
  { id: 'kitchen', name: T('Kitchen', 'المطبخ'), x0: -2, x1: 3, z0: -12, z1: -7, floor: 'porcelain', wall: 'paintWhite' },
  { id: 'corridor', name: T('Corridor', 'الممرّ'), x0: 2, x1: 9, z0: -7, z1: -5.5, floor: 'marbleFloor', wall: 'paintWarm' },
  { id: 'master', name: T('Master bedroom', 'غرفة النوم الرئيسية'), x0: 2, x1: 9, z0: -5.5, z1: 0, floor: 'wood', wall: 'paintTaupe' },
  { id: 'bath', name: T('Bathroom', 'الحمّام'), x0: 3, x1: 5.5, z0: -12, z1: -7, floor: 'darkStone', wall: 'marbleWall' },
  { id: 'bed2', name: T('Second bedroom', 'غرفة النوم التانية'), x0: 5.5, x1: 9, z0: -12, z1: -7, floor: 'wood', wall: 'paintSage' },
];
export const roomAt = (x, z) => ROOMS.find(r => x >= r.x0 - 1e-3 && x <= r.x1 + 1e-3 && z >= r.z0 - 1e-3 && z <= r.z1 + 1e-3) || null;
export const inHouse = (x, z) => x > -9.25 && x < 9.25 && z > -12.25 && z < 0.25;

// ---------------------------------------------------------------- walls: centre line, thickness, openings [from, to, sill, head, kind]
const E = 0.25, I = 0.12;
export const WALLS = [
  // exterior
  { a: [-9.25, 0.125], b: [9.25, 0.125], t: E, ext: 'front', ops: [[-8.3, -3.2, 0, 2.75, 'glass'], [-0.65, 0.65, 0, 2.8, 'entry'], [0.85, 1.55, 0, 2.8, 'glass'], [3.6, 7.6, 0.45, 2.6, 'window']] },
  { a: [-9.25, -12.125], b: [9.25, -12.125], t: E, ext: 'back', ops: [[-8.3, -3.3, 0, 2.75, 'slide'], [-1.2, 1.6, 1.05, 2.3, 'window'], [3.7, 4.8, 1.7, 2.4, 'window'], [6.2, 8.4, 0.5, 2.5, 'window']] },
  { a: [-9.125, -12.25], b: [-9.125, 0.25], t: E, ext: 'side', ops: [[-10.5, -7.5, 0.45, 2.6, 'window'], [-4.4, -1.4, 0.45, 2.6, 'window']] },
  { a: [9.125, -12.25], b: [9.125, 0.25], t: E, ext: 'side', ops: [[-10.8, -8.8, 0.6, 2.5, 'window'], [-4.2, -1.8, 0.6, 2.5, 'window']] },
  // interior
  { a: [-2, -12], b: [-2, 0], t: I, ops: [[-11.2, -7.8, 0, 2.7, 'open'], [-6.9, -5.95, 0, 2.2, 'door'], [-4.3, -1.5, 0, 2.6, 'open']] },
  { a: [-9, -5.5], b: [-2, -5.5], t: I, ops: [[-4.6, -3.0, 0, 2.4, 'open']] },
  { a: [-2, -7], b: [9, -7], t: I, ops: [[-0.6, 0.6, 0, 2.4, 'open'], [3.9, 4.8, 0, 2.2, 'door'], [6.8, 7.7, 0, 2.2, 'door']] },
  { a: [2, -5.5], b: [2, 0], t: I, ops: [] },
  { a: [2, -5.5], b: [9, -5.5], t: I, ops: [[7.9, 8.8, 0, 2.2, 'door']] },
  { a: [3, -12], b: [3, -7], t: I, ops: [] },
  { a: [5.5, -12], b: [5.5, -7], t: I, ops: [] },
];

// ---------------------------------------------------------------- where the switches go (by the way into each room), and the runs for tracks and linear lights
export const SWITCH = {
  hall: { p: [-0.95, -0.005], n: [0, -1] }, salon: { p: [-2.065, -1.15], n: [-1, 0] }, family: { p: [-2.065, -7.25], n: [-1, 0] }, kitchen: { p: [0.9, -7.065], n: [0, -1] },
  corridor: { p: [2.35, -6.935], n: [0, 1] }, master: { p: [7.6, -5.435], n: [0, 1] }, bath: { p: [3.6, -7.065], n: [0, -1] }, bed2: { p: [6.5, -7.065], n: [0, -1] },
  outdoor: { p: [-0.95, 0.255], n: [0, 1] },
};

const exteriorMat = w => w.ext === 'front' ? MAT.travertine : MAT.render;
const roomMat = (x, z) => { const r = roomAt(x, z); return r ? [MAT[r.wall], 'wall:' + r.id] : null; };

function wallPiece(w, s0, s1, y0, y1, jambs) {
  const horiz = w.a[1] === w.b[1], c = horiz ? w.a[1] : w.a[0], h = w.t / 2, mid = (s0 + s1) / 2;
  const sidePos = horiz ? roomMat(mid, c + h + 0.05) : roomMat(c + h + 0.05, mid), sideNeg = horiz ? roomMat(mid, c - h - 0.05) : roomMat(c - h - 0.05, mid);
  const ext = exteriorMat(w), pos = sidePos || (w.ext ? ext : MAT.paintWhite), neg = sideNeg || (w.ext ? ext : MAT.paintWhite);
  const reveal = w.ext ? MAT.paintWhite : ((sidePos && sidePos[0]) || MAT.paintWhite), top = y1 >= SLAB_B - 1e-3 && !w.ext ? null : (w.ext && y1 >= PARAPET - 1e-3 ? MAT.render : reveal);
  if (horiz) boxMM(s0, y0, c - h, s1, y1, c + h, [jambs ? reveal : reveal, jambs ? reveal : reveal, top, reveal, pos, neg]);
  else boxMM(c - h, y0, s0, c + h, y1, s1, [pos, neg, top, reveal, jambs ? reveal : reveal, reveal]);
  // skirting on the room faces of full-height pieces that reach the floor
  if (y0 <= FL + 1e-3) for (const [m, sgn] of [[sidePos, 1], [sideNeg, -1]]) if (m && m[0] !== MAT.marbleWall) {
    const f = c + sgn * (h + 0.006); if (horiz) boxMM(s0, FL, Math.min(f, f + sgn * 0.012), s1, FL + 0.09, Math.max(f, f + sgn * 0.012), MAT.lacquerWhite); else boxMM(Math.min(f, f + sgn * 0.012), FL, s0, Math.max(f, f + sgn * 0.012), FL + 0.09, s1, MAT.lacquerWhite);
  }
}
const splits = (w) => { const horiz = w.a[1] === w.b[1], s = new Set(); ROOMS.forEach(r => { (horiz ? [r.x0, r.x1] : [r.z0, r.z1]).forEach(v => s.add(v)); }); return [...s]; };

function buildWall(w) {
  const horiz = w.a[1] === w.b[1], A = horiz ? Math.min(w.a[0], w.b[0]) : Math.min(w.a[1], w.b[1]), B = horiz ? Math.max(w.a[0], w.b[0]) : Math.max(w.a[1], w.b[1]);
  const y0 = w.ext ? 0 : FL, yTop = w.ext ? PARAPET : SLAB_B, ops = [...w.ops].sort((p, q) => p[0] - q[0]), cuts = splits(w).filter(v => v > A && v < B);
  const solid = (s0, s1, ya, yb) => { const pts = [s0, ...cuts.filter(v => v > s0 && v < s1), s1]; for (let i = 0; i < pts.length - 1; i++) wallPiece(w, pts[i], pts[i + 1], ya, yb); };
  let s = A;
  for (const [o0, o1, sill, head, kind] of ops) {
    solid(s, o0, y0, yTop);
    solid(o0, o1, FL + head, yTop);                               // over the opening
    if (sill > 0) solid(o0, o1, y0, FL + sill);                   // under a window
    opening(w, o0, o1, sill, head, kind);
    s = o1;
  }
  solid(s, B, y0, yTop);
  // collision: solid parts, plus openings that are not walk-through
  const c = horiz ? w.a[1] : w.a[0], h = w.t / 2 + 0.02, seg = (s0, s1) => colliders.push(horiz ? { x0: s0, x1: s1, z0: c - h, z1: c + h, wall: true } : { x0: c - h, x1: c + h, z0: s0, z1: s1, wall: true });
  let p = A; for (const [o0, o1, sill, , kind] of ops) { seg(p, o0); if (!(sill === 0 && ['open', 'door', 'entry'].includes(kind)) && kind !== 'slide') seg(o0, o1); if (kind === 'slide') seg(o0, o1 - (o1 - o0) / Math.max(1, Math.round((o1 - o0) / 1.35))); p = o1; } seg(p, B);
}

// ---------------------------------------------------------------- openings
function frameAt(horiz, c, along0, along1, y0, y1, depth, mat, prof = 0.05) {
  const d0 = c - depth / 2, d1 = c + depth / 2;
  const B = (a0, ya, a1, yb) => horiz ? boxMM(a0, ya, d0, a1, yb, d1, mat) : boxMM(d0, ya, a0, d1, yb, a1, mat);
  B(along0, y0, along0 + prof, y1); B(along1 - prof, y0, along1, y1); B(along0, y0, along1, y0 + prof); B(along0, y1 - prof, along1, y1);
}
function pane(horiz, c, a0, a1, y0, y1) { const g = new THREE.PlaneGeometry(a1 - a0, y1 - y0); if (!horiz) g.rotateY(Math.PI / 2); g.translate(horiz ? (a0 + a1) / 2 : c, (y0 + y1) / 2, horiz ? c : (a0 + a1) / 2); add(g, MAT.window, { uv: false }); }
export const DOORS = [];
function opening(w, o0, o1, sill, head, kind) {
  const horiz = w.a[1] === w.b[1], c = horiz ? w.a[1] : w.a[0], y0 = FL + sill, y1 = FL + head, outer = w.ext ? (w.ext === 'back' || (w.ext === 'side' && w.a[0] < 0) ? -1 : 1) : 0;
  if (kind === 'window' || kind === 'glass' || kind === 'slide') {
    const fc = c + (w.ext ? outer * 0.03 : 0), n = Math.max(1, Math.round((o1 - o0) / 1.35));
    frameAt(horiz, fc, o0, o1, y0, y1, 0.07, MAT.frame, 0.055);
    for (let i = 1; i < n; i++) { const a = o0 + (o1 - o0) * i / n; frameAt(horiz, fc, a - 0.025, a + 0.025, y0, y1, 0.07, MAT.frame, 0.025); }
    if (kind === 'slide') {   // last panel slid behind the one next to it: the way out to the back garden
      for (let i = 0; i < n; i++) { const a0 = o0 + (o1 - o0) * i / n, a1 = o0 + (o1 - o0) * (i + 1) / n; if (i === n - 1) continue; pane(horiz, fc, a0 + 0.03, a1 - 0.03, y0 + 0.05, y1 - 0.05); }
    } else for (let i = 0; i < n; i++) { const a0 = o0 + (o1 - o0) * i / n, a1 = o0 + (o1 - o0) * (i + 1) / n; pane(horiz, fc, a0 + 0.03, a1 - 0.03, y0 + 0.05, y1 - 0.05); }
    if (sill > 0.3) { const inner = -outer, sc = c + inner * (w.t / 2 + 0.01); horiz ? boxMM(o0 - 0.04, y0 - 0.03, Math.min(c, sc + inner * 0.03), o1 + 0.04, y0, Math.max(c, sc + inner * 0.03), MAT.counter) : boxMM(Math.min(c, sc + inner * 0.03), y0 - 0.03, o0 - 0.04, Math.max(c, sc + inner * 0.03), y0, o1 + 0.04, MAT.counter); }
    return;
  }
  if (kind === 'open') return;
  // doors: architrave both faces, leaf open on its hinge
  const entry = kind === 'entry', leafMat = entry ? MAT.walnut : MAT.lacquerWhite, t = entry ? 0.06 : 0.04, L = o1 - o0 - 0.02;
  for (const sgn of [-1, 1]) { const f = c + sgn * (w.t / 2 + 0.008); frameAt(horiz, f, o0 - 0.07, o1 + 0.07, FL, y1 + 0.07, 0.016, entry ? MAT.walnut : MAT.lacquerWhite, 0.07); }
  const hingeA = o0 + 0.01, side = entry ? 1 : (w.a[1] === -7 ? 1 : -1), ang = entry ? 1.25 : 1.5;
  const leaf = new THREE.BoxGeometry(L, y1 - FL - 0.01, t); leaf.translate(L / 2, (y1 - FL) / 2 + 0.005, 0); leaf.rotateY(side * ang);
  const handle = new THREE.BoxGeometry(entry ? 0.03 : 0.14, entry ? 1.2 : 0.02, 0.02); handle.translate(L - 0.08, entry ? 1.05 : 1.0, side * (t / 2 + 0.03) * -1); handle.rotateY(side * ang);
  const pos = horiz ? [hingeA, FL, c] : [c, FL, hingeA];
  if (!horiz) { leaf.rotateY(-Math.PI / 2); handle.rotateY(-Math.PI / 2); }
  leaf.translate(...pos); handle.translate(...pos); add(leaf, leafMat); add(handle, entry ? MAT.brass : MAT.steel);
  DOORS.push({ horiz, c, o0, o1 });
}

// ---------------------------------------------------------------- floors, ceilings, roof, porch
export const CEILINGS = []; let DROP = null;
function ceiling(r, group) {
  const mk = (x0, x1, z0, z1, y) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    const m = new THREE.Mesh(g, MAT.ceiling); m.receiveShadow = true; m.userData = { surface: 'ceiling', room: r.id, y }; group.add(m); CEILINGS.push(m); return m; };
  if (!r.tray) { mk(r.x0, r.x1, r.z0, r.z1, CEIL); return; }
  const [a0, a1, b0, b1] = r.tray, Y2 = CEIL + 0.22;
  mk(r.x0, r.x1, r.z0, b0, CEIL); mk(r.x0, r.x1, b1, r.z1, CEIL); mk(r.x0, a0, b0, b1, CEIL); mk(a1, r.x1, b0, b1, CEIL); mk(a0, a1, b0, b1, Y2);
  // the drop faces of the tray, and the hidden cove ledge where a linear strip sits
  const drop = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0), g = new THREE.PlaneGeometry(len, Y2 - CEIL); const horiz = z0 === z1;
    if (!horiz) g.rotateY(Math.PI / 2); g.translate((x0 + x1) / 2, (CEIL + Y2) / 2, (z0 + z1) / 2); const m = new THREE.Mesh(g, DROP || (DROP = Object.assign(MAT.ceiling.clone(), { side: THREE.DoubleSide }))); m.receiveShadow = true; group.add(m); };
  drop(a0, b0, a1, b0); drop(a0, b1, a1, b1); drop(a0, b0, a0, b1); drop(a1, b0, a1, b1);
}
export function buildHouse(group) {
  WALLS.forEach(buildWall);
  ROOMS.forEach(r => { boxMM(r.x0, 0, r.z0, r.x1, FL, r.z1, [null, null, [MAT[r.floor], 'floor:' + r.id], null, null, null]); ceiling(r, group); });
  // slab and roof
  boxMM(-9.25, SLAB_B, -12.25, 9.25, SLAB_T, 0.25, [null, null, MAT.gravel, MAT.slab, null, null]);
  boxMM(-9.25, PARAPET, -12.25, 9.25, PARAPET + 0.06, -12.0, MAT.counter); boxMM(-9.25, PARAPET, 0, 9.25, PARAPET + 0.06, 0.25, MAT.counter);
  boxMM(-9.25, PARAPET, -12.25, -9.0, PARAPET + 0.06, 0.25, MAT.counter); boxMM(9.0, PARAPET, -12.25, 9.25, PARAPET + 0.06, 0.25, MAT.counter);
  // entrance: porch, steps and a cantilevered canopy with a soffit you can light
  boxMM(-3, 0, 0.25, 3, FL, 2.4, [MAT.darkStone, MAT.darkStone, MAT.pavers, null, MAT.darkStone, null]);
  boxMM(-3.4, 0, 0.25, 3.4, 0.15, 0.27, null);
  boxMM(-3.2, 3.15, 0.25, 3.2, 3.5, 2.6, [MAT.render, MAT.render, MAT.render, null, MAT.render, null]);
  const soff = new THREE.PlaneGeometry(6.4, 2.35); soff.rotateX(Math.PI / 2); soff.translate(0, 3.15, 1.425);
  const sm = new THREE.Mesh(soff, MAT.ceiling); sm.receiveShadow = true; sm.userData = { surface: 'ceiling', room: 'outdoor', y: 3.15 }; group.add(sm); CEILINGS.push(sm);
  // wood slats beside the entrance
  for (let i = 0; i < 14; i++) { const x = 1.75 + i * 0.09; boxMM(x, FL, 0.25, x + 0.045, 3.1, 0.3, MAT.walnut); }
  // plinth band of dark stone along the base of the facades
  boxMM(-9.3, 0, 0.25, -3, 0.2, 0.3, MAT.darkStone); boxMM(3, 0, 0.25, 9.3, 0.2, 0.3, MAT.darkStone);
}
