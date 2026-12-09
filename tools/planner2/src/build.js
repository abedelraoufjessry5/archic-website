/* Static geometry is built in world coordinates, given world-scaled UVs (metres / material tile) and merged per
   material, so the whole house draws in a few dozen calls. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const buckets = new Map();      // key -> {mat, geos, tag}
export const colliders = [];           // 2D boxes {x0,x1,z0,z1} the visitor cannot walk into
const _n = new THREE.Vector3();

// planar world UVs by dominant normal axis
export function worldUV(geo, tile = 1, rot = 0) {
  geo = geo.index ? geo.toNonIndexed() : geo;
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  const c = Math.cos(rot), s = Math.sin(rot);
  for (let i = 0; i < p.count; i++) {
    _n.set(n.getX(i), n.getY(i), n.getZ(i)); const ax = Math.abs(_n.x), ay = Math.abs(_n.y), az = Math.abs(_n.z);
    let u, v; const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (ay >= ax && ay >= az) { u = x; v = -z; } else if (ax >= az) { u = -z * Math.sign(_n.x); v = y; } else { u = x * Math.sign(_n.z); v = y; }
    uv[i * 2] = (u * c - v * s) / tile; uv[i * 2 + 1] = (u * s + v * c) / tile;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}
export function add(geo, mat, { uv = true, rot = 0, tag = null } = {}) {
  if (!mat) return; if (uv) geo = worldUV(geo, (mat.userData && mat.userData.tile) || 1, rot); else if (geo.index) geo = geo.toNonIndexed();
  for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
  if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  const key = tag ? mat.uuid + '|' + tag : mat.uuid; if (!buckets.has(key)) buckets.set(key, { mat, geos: [], tag }); buckets.get(key).geos.push(geo);
}
// a box given by its min/max corners; mats: one material or [px,nx,py,ny,pz,nz]
export function boxMM(x0, y0, z0, x1, y1, z1, mats, opt) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0; if (w <= 1e-4 || h <= 1e-4 || d <= 1e-4) return;
  const g = new THREE.BoxGeometry(w, h, d); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  if (!Array.isArray(mats)) { add(g, mats, opt); return; }
  const idx = g.index.array, P = g.attributes.position.array, N = g.attributes.normal.array;
  g.groups.forEach((gr, k) => { let m = mats[k], o = opt; if (!m) return; if (Array.isArray(m)) { o = Object.assign({}, opt, { tag: m[1] }); m = m[0]; } const pos = [], nor = [];
    for (let i = gr.start; i < gr.start + gr.count; i++) { const v = idx[i]; pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); nor.push(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]); }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); add(f, m, o); });
}
// transform helper for furniture: build in local space, then place
export class Piece {
  constructor(x, z, ry = 0, y = 0) { this.m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z); this.ry = ry; this.x = x; this.z = z; }
  geo(g, mat, opt) { g.applyMatrix4(this.m); add(g, mat, opt); return this; }
  box(w, h, d, x, y, z, mat, r = 0) { const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return this.geo(g, mat); }
  cyl(rt, rb, h, x, y, z, mat, seg = 24) { const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(x, y, z); return this.geo(g, mat); }
  collide(w, d, ox = 0, oz = 0) {   // footprint (local, centred at ox,oz) -> world AABB
    const c = Math.cos(this.ry), s = Math.sin(this.ry), pts = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => [this.x + (a + ox) * c + (b + oz) * s, this.z - (a + ox) * s + (b + oz) * c]);
    colliders.push({ x0: Math.min(...pts.map(p => p[0])), x1: Math.max(...pts.map(p => p[0])), z0: Math.min(...pts.map(p => p[1])), z1: Math.max(...pts.map(p => p[1])) }); return this;
  }
}
export const TAGGED = {};   // tag -> [mesh] (room floors and wall faces, so their finish can be changed)
export function finalize(scene) {
  const out = [];
  for (const [, { mat, geos, tag }] of buckets) {
    const g = mergeGeometries(geos, false); if (!g) continue; g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.castShadow = !mat.transparent; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); out.push(m);
    if (tag) (TAGGED[tag] = TAGGED[tag] || []).push(m);
  }
  buckets.clear(); return out;
}
