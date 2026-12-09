/* Walking through the house: keys or the on-screen stick to move, drag to look, click the floor to go there,
   and a route through the doors to any room. The visitor is a 25 cm circle that slides along walls and furniture. */
import * as THREE from 'three';
import { colliders } from './build.js';
import { FL, inHouse, roomAt } from './house.js';

const R = 0.26, EYE = 1.62;
export const me = { x: 0, z: 13.2, y: EYE, yaw: Math.PI, pitch: -0.05, vx: 0, vz: 0, route: null, look: null };
const keys = {};
let floorY = 0;

export function groundAt(x, z) {
  if (inHouse(x, z) && roomAt(x, z)) return FL;
  if (x > -3 && x < 3 && z > 0.2 && z < 2.45) return FL;       // porch
  return 0.03;
}
function blocked(x, z) { for (const c of colliders) if (x > c.x0 - R && x < c.x1 + R && z > c.z0 - R && z < c.z1 + R) return c; return null; }
function resolve(x, z) {
  for (let it = 0; it < 4; it++) {
    const c = blocked(x, z); if (!c) break;
    const dl = x - (c.x0 - R), dr = (c.x1 + R) - x, dn = z - (c.z0 - R), df = (c.z1 + R) - z, m = Math.min(dl, dr, dn, df);
    if (m === dl) x = c.x0 - R - 1e-4; else if (m === dr) x = c.x1 + R + 1e-4; else if (m === dn) z = c.z0 - R - 1e-4; else z = c.z1 + R + 1e-4;
  }
  return [x, z];
}

// ---------------------------------------------------------------- routes: points by each doorway, joined into a graph
const N = {
  gate: [0, 13.3], path: [0, 6.5], porch: [0, 1.4], door: [0, -0.4], hall: [0, -3.2], hallB: [0, -6.2],
  arch: [-2, -2.9], salon: [-3.4, -2.9], famDoor: [-2.6, -6.42], famHall: [-1.4, -6.42], family: [-4.3, -7.2],
  kitDoor: [0, -7.6], kitchen: [0.4, -7.9], famKit: [-2.6, -8.3],
  corr0: [2.4, -6.25], corr1: [4.35, -6.25], corr2: [7.25, -6.25], corr3: [8.35, -6.25],
  bathIn: [4.35, -7.9], bed2In: [7.25, -8.1], masterIn: [8.35, -4.5], master: [6.4, -2.4],
  famBack: [-4.2, -11.45], famWest: [-4.65, -9.8], famKitB: [-2.6, -11.45], terrace: [-3.9, -13.4], slideGap: [-3.9, -12.1], pool: [-4.7, -14.85], sideL: [-12.4, -13.4], sideLF: [-12.4, 4.5], lawnL: [-6.5, 6.0],
  park: [11.0, -2.0], drive: [11.0, 6.0], sideR: [11.5, -13.4],
};
const E = [['gate', 'path'], ['path', 'porch'], ['porch', 'door'], ['door', 'hall'], ['hall', 'hallB'], ['hall', 'arch'], ['arch', 'salon'], ['hallB', 'famHall'], ['famHall', 'famDoor'], ['famDoor', 'family'],
  ['hallB', 'kitDoor'], ['kitDoor', 'kitchen'], ['family', 'famKit'], ['famKit', 'kitchen'], ['hallB', 'corr0'], ['corr0', 'corr1'], ['corr1', 'corr2'], ['corr2', 'corr3'], ['corr1', 'bathIn'], ['corr2', 'bed2In'],
  ['corr3', 'masterIn'], ['masterIn', 'master'], ['family', 'famWest'], ['famWest', 'famBack'], ['famKit', 'famKitB'], ['famKitB', 'famBack'], ['famBack', 'slideGap'], ['slideGap', 'terrace'], ['terrace', 'pool'], ['terrace', 'sideL'], ['sideL', 'sideLF'], ['sideLF', 'lawnL'], ['lawnL', 'path'],
  ['path', 'drive'], ['drive', 'park'], ['park', 'sideR'], ['sideR', 'terrace']];
const adj = {}; for (const [a, b] of E) { (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); }
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function clearLine(a, b) { const n = Math.ceil(d2(a, b) / 0.2); for (let i = 1; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (blocked(x, z)) return false; } return true; }
function nearestNode(p) { let best = null, bd = 1e9; for (const k in N) { const d = d2(p, N[k]) + (clearLine(p, N[k]) ? 0 : 50); if (d < bd) { bd = d; best = k; } } return best; }
function shortest(a, b) {
  const dist = { [a]: 0 }, prev = {}, todo = new Set(Object.keys(N));
  while (todo.size) { let u = null; for (const k of todo) if (dist[k] != null && (u == null || dist[k] < dist[u])) u = k; if (u == null) break; todo.delete(u); if (u === b) break;
    for (const v of adj[u] || []) { const nd = dist[u] + d2(N[u], N[v]); if (dist[v] == null || nd < dist[v]) { dist[v] = nd; prev[v] = u; } } }
  const path = []; for (let u = b; u; u = prev[u]) { path.unshift(N[u]); if (u === a) break; } return path;
}
export function routeTo(x, z, look = null, fast = false) {
  const from = [me.x, me.z], to = [x, z];
  let pts;
  if (clearLine(from, to)) pts = [to];
  else { const a = nearestNode(from), b = nearestNode(to); pts = [...shortest(a, b), to];
    // drop leading points we can already cut straight to
    while (pts.length > 1 && clearLine(from, pts[1])) pts.shift(); }
  me.route = { pts, i: 0, speed: fast ? 5.5 : 3.2 }; me.look = look;
}
export function stop() { me.route = null; me.look = null; }

// ---------------------------------------------------------------- input
export function bindInput(dom, { onClick, onHover }) {
  addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,textarea')) return; keys[e.code] = true; if (/Arrow|Key[WASDQE]/.test(e.code)) { stop(); e.preventDefault(); } });
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  let drag = null;
  dom.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && e.target !== dom) return; drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: false, id: e.pointerId }; dom.setPointerCapture(e.pointerId); });
  dom.addEventListener('pointermove', e => {
    if (drag && drag.id === e.pointerId) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 5) drag.moved = true;
      if (drag.moved) { const s = e.pointerType === 'touch' ? 0.006 : 0.0042; me.yaw -= dx * s; me.pitch = Math.max(-1.25, Math.min(1.1, me.pitch - dy * s)); me.look = null; } }
    else onHover(e);
  });
  dom.addEventListener('pointerup', e => { if (drag && !drag.moved && performance.now() - drag.t < 600) onClick(e); drag = null; });
  dom.addEventListener('wheel', e => { e.preventDefault(); if (document.body.classList.contains('close')) return; stop(); const f = -Math.sign(e.deltaY) * 4.2; me.vx += -Math.sin(me.yaw) * f; me.vz += -Math.cos(me.yaw) * f; }, { passive: false });
}
export const stick = { x: 0, y: 0 };      // touch joystick, -1..1

// ---------------------------------------------------------------- per frame
const tmp = new THREE.Vector3();
export function stepWalk(dt, cam) {
  let ix = 0, iz = 0; const run = keys.ShiftLeft || keys.ShiftRight;
  if (keys.KeyW || keys.ArrowUp) iz += 1; if (keys.KeyS || keys.ArrowDown) iz -= 1;
  if (keys.KeyA) ix -= 1; if (keys.KeyD) ix += 1;
  if (keys.ArrowLeft || keys.KeyQ) me.yaw += dt * 1.9; if (keys.ArrowRight || keys.KeyE) me.yaw -= dt * 1.9;
  ix += stick.x; iz += stick.y;
  const sp = run ? 5.0 : 2.8;
  let tx = 0, tz = 0;
  if (ix || iz) { const l = Math.max(1, Math.hypot(ix, iz)); ix /= l; iz /= l;
    const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw), rx = Math.cos(me.yaw), rz = -Math.sin(me.yaw);
    tx = (fx * iz + rx * ix) * sp; tz = (fz * iz + rz * ix) * sp; }
  else if (me.route) {
    const r = me.route, p = r.pts[r.i], dx = p[0] - me.x, dz = p[1] - me.z, d = Math.hypot(dx, dz);
    if (d < (r.i === r.pts.length - 1 ? 0.12 : 0.45)) { r.i++; if (r.i >= r.pts.length) { me.route = null; } }
    else { const v = Math.min(r.speed, d * 3.2 + 0.4); tx = dx / d * v; tz = dz / d * v;
      if (!me.look) { const want = Math.atan2(-dx, -dz); let dy = want - me.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); me.yaw += dy * Math.min(1, dt * 4.5); me.pitch += (-0.06 - me.pitch) * Math.min(1, dt * 3); } }
  }
  const k = 1 - Math.exp(-dt * (tx || tz ? 9 : 6)); me.vx += (tx - me.vx) * k; me.vz += (tz - me.vz) * k;
  const nx = me.x + me.vx * dt, nz = me.z + me.vz * dt; const [x, z] = resolve(nx, nz);
  if (me.route && Math.hypot(x - nx, z - nz) > 0.02 && Math.hypot(me.vx, me.vz) > 0.5) { /* sliding along something: keep going */ }
  me.x = x; me.z = z;
  if (me.look) { const [lx, ly, lz] = me.look, want = Math.atan2(-(lx - me.x), -(lz - me.z)); let dy = want - me.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); me.yaw += dy * Math.min(1, dt * 3.5);
    const wantP = Math.atan2(ly - (floorY + EYE), Math.hypot(lx - me.x, lz - me.z)); me.pitch += (wantP - me.pitch) * Math.min(1, dt * 3); }
  floorY += (groundAt(me.x, me.z) - floorY) * Math.min(1, dt * 10);
  cam.position.set(me.x, floorY + EYE, me.z);
  cam.rotation.set(0, 0, 0, 'YXZ'); cam.rotation.order = 'YXZ'; cam.rotation.y = me.yaw; cam.rotation.x = me.pitch;
}
export function teleport(x, z, yaw, pitch = -0.05) { me.x = x; me.z = z; me.yaw = yaw; me.pitch = pitch; me.vx = me.vz = 0; floorY = groundAt(x, z); stop(); }
export { N as NODES };
