/* Picking a real ARCHIC piece and installing it where that kind of piece goes, anywhere on the right surface:
   ceilings for recessed, track, linear and pendants; walls for wall lights; the floor for floor lamps; the foot of the
   facade, the garden and the outside walls outside. Each piece brings its driver, its feed and its cable back to the
   room's ARCHI WAY switch, shown inside the ceiling void and the wall when the wiring view is on. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { FL, CEIL, SLAB_B, ROOMS, WALLS, SWITCH, roomAt, inHouse } from './house.js';
import { colliders } from './build.js';
import { MAT } from './mats.js';

export const Tx = { ar: false }; export const PLACE = { plates: true }; const T = (en, ar) => Tx.ar ? ar : en;
let PD = null; try { PD = parent !== window ? parent.ARCHIC_DATA : null; } catch (e) {}

// ---------------------------------------------------------------- catalogue
export const CAT = [
  ['DL005B_01530', 'down'], ['DL006B_01554', 'down'], ['01889_white-gimbal-downlight-10w-3cct-archi-label', 'down'],
  ['01937_white-shallow-recessed-downlight-frosted-lens-notched-cup', 'down'], ['FR047_08453', 'down'],
  ['02128_black-magnetic-track-spot-medium-head-tbar-stem', 'track'], ['02121_black-magnetic-track-4-tube-spot-bar', 'track'], ['02148_black-magnetic-track-linear-bar-opal-strip', 'track'],
  ['01699_black-aluminium-profile-opal-cover', 'linear'],
  ['01449_gold-hammered-disc-small-ring-chandelier-8-discs-3-wires', 'pendant'], ['B4_CM127G_wavy-ring-crystal-fringe-pendant-d80-gold', 'pendant'], ['B4_CM135G_gold-16-head-curved-arm-pendant', 'pendant'],
  ['B4_WM008G_wall-lamp-blade-disc-gold', 'wall'], ['01501_fluted-grey-plaster-wall-light', 'wall'],
  ['B4_CM130G_round-crystal-fringe-floor-lamp-d40-gold', 'floor'],
  ['OM030_01629', 'facade'], ['OM031_01638', 'facade'], ['OM032_01642', 'facade'], ['OM033_01684', 'facade'],
  ['01946_oval-black-wall-light-side-junction-box-12w', 'wallOut'], ['02043_oval-black-wall-light-side-junction-box-7w', 'wallOut'],
  ['01655_black-garden-post-double-horn-arms', 'garden'], ['01666_black-garden-post-single-horn-arm', 'garden'],
  ['01648_black-garden-pole-one-conical-shade', 'garden'], ['01674_black-garden-pole-two-conical-shades', 'garden'],
];
export const TRACK = '02084_black-recessed-magnetic-track-profile';
const DRIVER = '02079_archi-plastic-led-driver-white-cables-bare-wires-plug-cap', PSU = '02067_archi-alu-led-driver-400w-white-cables-plug-cap', FEED = '02116_black-square-feeder-box-with-end-cap', BACKBOX = 'AW501';
export const KIND = () => ({
  down: T('Recessed downlights', 'سبوت وداونلايت غاطس'), track: T('Magnetic track', 'ماجنتيك تراك'), linear: T('Linear', 'إنارة خطية'),
  pendant: T('Chandeliers & pendants', 'ثريات ومعلّقات'), wall: T('Wall lights', 'أبليكات'), floor: T('Floor lamps', 'لامبديرات'),
  facade: T('Facade lights', 'إنارة واجهات'), wallOut: T('Outdoor wall lights', 'أبليكات خارجية'), garden: T('Light poles & bollards', 'أعمدة إنارة'),
});
export const HOWTO = () => ({
  down: T('Hole cut in the gypsum; the driver sits beside it in the ceiling void', 'تبخيش بالجبس، والدرايفر جنبه فوق السقف المستعار'),
  track: T('Track channel recessed in the gypsum; a 48 V power supply and a feeder box feed it; the light clicks on magnetically', 'تراك غاطس بالجبس، باور سبلاي 48 فولت وفيدر بوكس بيغذّوه، والقطعة بتلقط بالمغناطيس'),
  linear: T('Channel cut along the ceiling, profile laid in, driver in the void', 'مجرى بالسقف، البروفايل بينزل فيه، والدرايفر فوق بالفراغ'),
  pendant: T('Hung from its canopy on a ceiling point, 220 V', 'تعليق من القاعدة بنقطة السقف، 220 فولت'),
  wall: T('Fixed on a wall point; the cable comes down inside the wall', 'تثبيت على نقطة بالحيط، والكابل نازل جوّا الحيط'),
  floor: T('Stands on the floor, plugged into a socket', 'واقفة عالأرض وبتنشبك بالبريزة'),
  facade: T('On the facade at any height, at its foot washing it up, or on the ground aimed at it', 'عالواجهة بأي ارتفاع، أو عند أسفلها بتغسلها لفوق، أو عالأرض موجّهة عليها'),
  wallOut: T('On the outside wall, cable inside the wall', 'عالحيط الخارجي، والكابل جوّا الحيط'),
  garden: T('Anywhere on the ground: garden, driveway, pavement or street, on a concrete base; cable under the ground', 'بأي مطرح عالأرض: جنينة، ممرّ، رصيف أو شارع، على قاعدة باطون، والكابل تحت الأرض'),
});
export const INSIDE_KINDS = ['down', 'track', 'linear', 'pendant', 'wall', 'floor'], OUTSIDE_KINDS = ['facade', 'wallOut', 'garden', 'down'];
export const prodOf = s => { const L = (PD && PD.products) || []; return L.find(p => p.m3d === s && !p.hidden) || L.find(p => p.m3d === s) || null; };
export const nameOf = s => { const p = prodOf(s); if (p && p.n) return (Tx.ar ? p.n.ar : p.n.en) || p.n.en || s; return s.replace(/^[A-Z0-9]+_\d+_?|^\d+_|^B4_/, '').replace(/-/g, ' '); };
export const watts = s => { const p = prodOf(s), v = p && p.sp && p.sp.power; if (!v) return null; const m = String(v).replace(/\s/g, '').match(/^(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)W/i);
  if (m) return +m[1] * +m[2]; const n = String(v).match(/(\d+(?:\.\d+)?)\s*W/i); return n ? +n[1] : null; };

// ---------------------------------------------------------------- models
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const cache = {};
export const loadModel = s => cache[s] || (cache[s] = new Promise((res, rej) => loader.load(`models/${s}.glb`, g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); res(g.scene); }, undefined, rej)));

// ---------------------------------------------------------------- surfaces the cursor can land on (analytic, no mesh raycasts)
const FACES = [];
export function buildFaces() {
  for (const w of WALLS) {
    const horiz = w.a[1] === w.b[1], c = horiz ? w.a[1] : w.a[0], A = horiz ? Math.min(w.a[0], w.b[0]) : Math.min(w.a[1], w.b[1]), B = horiz ? Math.max(w.a[0], w.b[0]) : Math.max(w.a[1], w.b[1]);
    for (const sg of [1, -1]) FACES.push({ horiz, c: c + sg * w.t / 2, sg, A, B, y0: w.ext ? 0 : FL, y1: w.ext ? 3.5 : CEIL, ops: w.ops, ext: !!w.ext, wt: w.t, wc: c });
  }
}
const _o = new THREE.Vector3(), _d = new THREE.Vector3();
export function pick(ray) {
  const o = ray.origin, d = ray.direction; let best = null;
  const take = (t, h) => { if (t > 0.05 && (!best || t < best.t)) best = Object.assign({ t }, h); };
  // horizontal: ceilings (plain and the salon tray), house floors, the ground, the canopy soffit
  if (Math.abs(d.y) > 1e-5) {
    for (const r of ROOMS) {
      for (const [y, kind] of [[CEIL, 'ceiling'], [FL, 'floor']]) { const t = (y - o.y) / d.y; if (t <= 0) continue; const x = o.x + d.x * t, z = o.z + d.z * t;
        if (x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1) continue;
        if (kind === 'ceiling' && r.tray) { const [a0, a1, b0, b1] = r.tray; if (x > a0 && x < a1 && z > b0 && z < b1) { const t2 = (CEIL + 0.22 - o.y) / d.y; take(t2, { kind, room: r.id, p: new THREE.Vector3(o.x + d.x * t2, CEIL + 0.22, o.z + d.z * t2), n: new THREE.Vector3(0, -1, 0) }); continue; } }
        take(t, { kind, room: r.id, p: new THREE.Vector3(x, y, z), n: new THREE.Vector3(0, kind === 'ceiling' ? -1 : 1, 0) }); }
    }
    { const t = (0.03 - o.y) / d.y, x = o.x + d.x * t, z = o.z + d.z * t; if (t > 0 && !(inHouse(x, z)) && Math.abs(x) < 16 && z < 14 && z > -21) take(t, { kind: 'ground', room: 'outdoor', p: new THREE.Vector3(x, 0.03, z), n: new THREE.Vector3(0, 1, 0) }); }
    { const t = (3.15 - o.y) / d.y, x = o.x + d.x * t, z = o.z + d.z * t; if (t > 0 && x > -3.2 && x < 3.2 && z > 0.25 && z < 2.6 && o.y < 3.15) take(t, { kind: 'ceiling', room: 'outdoor', p: new THREE.Vector3(x, 3.15, z), n: new THREE.Vector3(0, -1, 0) }); }
    { const t = (FL - o.y) / d.y, x = o.x + d.x * t, z = o.z + d.z * t; if (t > 0 && x > -3 && x < 3 && z > 0.25 && z < 2.4) take(t, { kind: 'ground', room: 'outdoor', p: new THREE.Vector3(x, FL, z), n: new THREE.Vector3(0, 1, 0), porch: true }); }
  }
  // vertical: every wall face
  for (const f of FACES) {
    const dn = f.horiz ? d.z : d.x; if (Math.abs(dn) < 1e-6) continue; if (Math.sign(-dn) !== f.sg) continue;      // only faces turned to the viewer
    const t = ((f.c) - (f.horiz ? o.z : o.x)) / dn; if (t <= 0 || (best && t >= best.t)) continue;
    const a = f.horiz ? o.x + d.x * t : o.z + d.z * t, y = o.y + d.y * t; if (a < f.A || a > f.B || y < f.y0 || y > f.y1) continue;
    let hole = false; for (const [o0, o1, sill, head] of f.ops) if (a > o0 && a < o1 && y > FL + sill && y < FL + head) { hole = true; break; } if (hole) continue;
    const p = f.horiz ? new THREE.Vector3(a, y, f.c) : new THREE.Vector3(f.c, y, a), n = f.horiz ? new THREE.Vector3(0, 0, f.sg) : new THREE.Vector3(f.sg, 0, 0);
    const room = roomAt(p.x + n.x * 0.1, p.z + n.z * 0.1); take(t, { kind: 'wall', room: room ? room.id : 'outdoor', p, n, face: f });
  }
  return best;
}
const near = (p, lim) => colliders.some(c => !c.wall && p.x > c.x0 - lim && p.x < c.x1 + lim && p.z > c.z0 - lim && p.z < c.z1 + lim);
// the slot a hit gives for a kind of piece, or null where that kind does not go
export function slotFor(kind, h) {
  if (!h) return null; const snap = v => Math.round(v / 0.05) * 0.05;
  const r = ROOMS.find(q => q.id === h.room);
  if (['down', 'pendant', 'track', 'linear'].includes(kind)) {
    if (h.kind !== 'ceiling') return null; if (h.room === 'outdoor' && kind !== 'down') return null;
    const p = h.p.clone(); p.x = snap(p.x); p.z = snap(p.z);
    const bx = r ? [r.x0 + 0.3, r.x1 - 0.3, r.z0 + 0.3, r.z1 - 0.3] : [-3.0, 3.0, 0.45, 2.4];
    p.x = Math.min(bx[1], Math.max(bx[0], p.x)); p.z = Math.min(bx[3], Math.max(bx[2], p.z));
    const s = { type: kind, p, n: new THREE.Vector3(0, -1, 0), room: h.room };
    if (kind === 'track' || kind === 'linear') { const along = r && (r.x1 - r.x0) >= (r.z1 - r.z0) ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
      const span = along.x ? r.x1 - r.x0 : r.z1 - r.z0, L = Math.min(kind === 'track' ? 2.4 : 2.0, span - 0.8); s.len = L; s.along = along;
      if (along.x) p.x = Math.min(r.x1 - 0.4 - L / 2, Math.max(r.x0 + 0.4 + L / 2, p.x)); else p.z = Math.min(r.z1 - 0.4 - L / 2, Math.max(r.z0 + 0.4 + L / 2, p.z)); }
    if (kind === 'pendant') { const low = TABLES.some(t => p.x > t[0] && p.x < t[1] && p.z > t[2] && p.z < t[3]); s.bottom = FL + (low ? 1.55 : 2.2); }
    return s;
  }
  if (kind === 'wall' || kind === 'wallOut') {
    if (h.kind !== 'wall') return null; const out = h.room === 'outdoor'; if (out !== (kind === 'wallOut')) return null;
    if (out && !h.face.ext) return null;
    const p = h.p.clone(); p.y = out ? 2.3 : FL + 1.85; if (h.face.horiz) p.x = snap(p.x); else p.z = snap(p.z);
    return { type: kind, p, n: h.n.clone(), room: h.room };
  }
  if (kind === 'floor') { if (h.kind !== 'floor') return null; const p = h.p.clone(); if (near(p, 0.1)) return null; return { type: kind, p, n: new THREE.Vector3(0, 1, 0), room: h.room }; }
  if (kind === 'facade') {   // on the facade itself at any height; at its foot (a ground hit close to it); or anywhere on the ground, aimed at the nearest facade
    if (h.kind === 'wall' && h.room === 'outdoor' && h.face && h.face.ext && h.p.y > 0.45) {
      const p = h.p.clone(); p.y = Math.min(3.3, Math.max(0.5, Math.round(p.y / 0.05) * 0.05)); if (h.face.horiz) p.x = snap(p.x); else p.z = snap(p.z);
      return { type: kind, p, n: h.n.clone(), wallN: h.n.clone(), room: 'outdoor', mount: 'wall' };
    }
    if (h.kind !== 'ground' && !(h.kind === 'wall' && h.room === 'outdoor')) return null;
    let best = null; for (const f of FACES) { if (!f.ext) continue; const a = f.horiz ? h.p.x : h.p.z, dist = (f.horiz ? h.p.z : h.p.x) - f.c; if (a < f.A || a > f.B || dist * f.sg < -0.05 || Math.abs(dist) > 1.0) continue;
      if (!best || Math.abs(dist) < best.d) best = { d: Math.abs(dist), f, a }; }
    if (!best) { if (h.kind !== 'ground') return null;
      const p = h.p.clone(); p.x = snap(p.x); p.z = snap(p.z); if (near(p, 0.15)) return null; p.y = groundY(p.x, p.z);
      let aim = null, dmin = 30; for (const f of FACES) { if (!f.ext) continue; const a = Math.min(f.B, Math.max(f.A, f.horiz ? p.x : p.z)), q = f.horiz ? new THREE.Vector3(a, 0, f.c) : new THREE.Vector3(f.c, 0, a);
        const d = Math.hypot(q.x - p.x, q.z - p.z), side = (f.horiz ? p.z - f.c : p.x - f.c) * f.sg; if (side > 0 && d < dmin) { dmin = d; aim = q; } }
      const wallN = aim ? new THREE.Vector3(p.x - aim.x, 0, p.z - aim.z).normalize() : new THREE.Vector3(0, 0, 1);
      return { type: kind, p, n: new THREE.Vector3(0, 1, 0), wallN, room: 'outdoor', far: true };
    }
    const f = best.f, n = f.horiz ? new THREE.Vector3(0, 0, f.sg) : new THREE.Vector3(f.sg, 0, 0), y = groundY(f.horiz ? snap(best.a) : f.c + f.sg * 0.18, f.horiz ? f.c + f.sg * 0.18 : snap(best.a));
    const p = f.horiz ? new THREE.Vector3(snap(best.a), y, f.c + f.sg * 0.18) : new THREE.Vector3(f.c + f.sg * 0.18, y, snap(best.a));
    for (const [o0, o1, sill] of f.ops) if (best.a > o0 - 0.1 && best.a < o1 + 0.1 && sill === 0 && f.horiz && f.sg > 0 && Math.abs(best.a) < 1) return null;   // not in front of the door
    return { type: kind, p, n: new THREE.Vector3(0, 1, 0), wallN: n, room: 'outdoor' };
  }
  if (kind === 'garden') { if (h.kind !== 'ground') return null; const p = h.p.clone(); p.x = snap(p.x); p.z = snap(p.z); if (near(p, 0.15)) return null; return { type: kind, p, n: new THREE.Vector3(0, 1, 0), room: 'outdoor' }; }
  return null;
}
const groundY = (x, z) => (x > -3 && x < 3 && z > 0.25 && z < 2.4) ? FL : 0.03;
export const TABLES = [[-4.25, -3.25, -10.8, -8.8], [-0.95, 1.65, -10.05, -8.75], [-6.6, -5.2, -3.15, -2.35]];

// ---------------------------------------------------------------- installing
const tmpBox = new THREE.Box3();
function orient(model, type) {
  const g = new THREE.Group(); g.add(model);
  if (type === 'down' || type === 'track' || type === 'linear') model.rotation.x = Math.PI;
  g.updateMatrixWorld(true); tmpBox.setFromObject(model); return { g, b: tmpBox.clone() };
}
let INNER = null, EDGE = null;
function emitsOf(o) { const a = []; o.traverse(x => { let n = x; while (n && !(n.name && /^[a-z]/i.test(n.name))) n = n.parent;
  if (!x.isMesh) return;
  if (n && /^(emit|cover)/.test(n.name)) { x.material = x.material.clone(); x.material.emissive = new THREE.Color(0xffe6c0); x.material.emissiveIntensity = 0; a.push(x); }
  else if (/refl|inner|bore|cone|lens|tube_in/i.test(x.material.name || '')) { x.material = x.material.clone(); x.material.emissive = new THREE.Color(0xffe6c0); x.material.emissiveIntensity = 0; x.userData.inner = true; a.push(x); } }); return a; }
// the soft halo a lit lamp shows at its opening, seen from any side
let HALO = null;
function haloTex() { if (HALO) return HALO; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, 'rgba(255,255,255,.9)'); r.addColorStop(0.3, 'rgba(255,255,255,.28)'); r.addColorStop(0.6, 'rgba(255,255,255,.06)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); HALO = new THREE.CanvasTexture(c); HALO.colorSpace = THREE.SRGBColorSpace; return HALO; }
function addHalo(item) {
  const src = item.emit.filter(e => !e.userData.inner); if (!src.length) return; const bb = new THREE.Box3(); src.forEach(e => bb.expandByObject(e));
  const c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3()), r = Math.max(0.01, Math.max(sz.x, sz.y, sz.z) / 2);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: 0xffd3a1, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  if (item.light && item.light.dir) c.addScaledVector(item.light.dir, Math.min(0.03, r * 0.5)); sp.position.copy(c); sp.scale.setScalar(Math.min(0.9, Math.max(0.14, r * 5))); sp.renderOrder = 12; item.root.add(sp); item.halo = sp;
}
export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const anims = [];
export const tween = (d, f, done) => new Promise(res => anims.push({ t0: performance.now(), d: d * 1000, f, done: () => { done && done(); res(); } }));
const dark = new THREE.MeshBasicMaterial({ color: 0x0c0c10 });
export const placed = [];
let S = null, onChange = () => {};
export function initPlace(scene, cb) { S = scene; onChange = cb; S.add(WIRES); }

export async function install(entry, slot, { quick = false } = {}) {
  const [s, type] = entry;
  const item = { s, type, slot, room: slot.room, root: new THREE.Group(), emit: [], light: null, wires: new THREE.Group(), gear: new THREE.Group(), quick };
  placed.push(item); S.add(item.root); onChange('start', item);
  const tw = (d, f) => quick ? (f(1), Promise.resolve()) : tween(d, f);
  const base = await loadModel(s); if (!placed.includes(item)) return;
  const pieces = [];
  if (type === 'linear' || type === 'track') {
    const L = slot.len, along = slot.along;
    const groove = new THREE.Mesh(new THREE.PlaneGeometry(1, type === 'track' ? 0.07 : 0.05), dark);
    groove.position.copy(slot.p).addScaledVector(slot.n, 0.003); groove.lookAt(groove.position.clone().add(slot.n)); if (along.z) groove.rotateZ(Math.PI / 2);
    item.root.add(groove); await tw(0.7, k => groove.scale.x = Math.max(0.001, ease(k) * L));
    const profSlug = type === 'track' ? TRACK : s, prof = await loadModel(profSlug); const { b } = orient(prof.clone(), 'linear'); const seg = Math.max(0.2, b.max.x - b.min.x), n = Math.max(1, Math.floor(L / seg));
    for (let i = 0; i < n; i++) { const { g } = orient(prof.clone(true), 'linear'), off = -((n - 1) * seg) / 2 + i * seg; g.position.copy(slot.p).addScaledVector(along, off); if (along.z) g.rotation.y = Math.PI / 2; g.position.y -= 0.12; item.root.add(g); pieces.push(g); if (profSlug === s) item.emit.push(...emitsOf(g)); }
    await tw(0.6, k => pieces.forEach(g => g.position.y = slot.p.y - 0.12 * (1 - ease(k))));
    if (type === 'track') {
      const { g, b: bb } = orient(base.clone(true), 'track'); item.emit.push(...emitsOf(g)); const top = bb.max.y; g.position.copy(slot.p); g.position.y = slot.p.y - top - 0.004; if (along.z) g.rotation.y = Math.PI / 2;
      item.root.add(g); const from = slot.p.clone().addScaledVector(along, L / 2 - 0.2), to = slot.p.clone();
      await tw(0.9, k => { const v = from.clone().lerp(to, ease(k)); g.position.x = v.x; g.position.z = v.z; });
      item.light = { kind: 'spot', at: new THREE.Vector3(slot.p.x, slot.p.y - (top - bb.min.y) * 0.9, slot.p.z), dir: new THREE.Vector3(0, -1, 0), angle: 0.36 };
    } else item.light = { kind: 'line', at: slot.p.clone().add(new THREE.Vector3(0, -0.1, 0)), len: L, along };
  } else {
    const { g, b } = orient(base.clone(true), type); item.emit.push(...emitsOf(g)); item.root.add(g);
    const r = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2;
    if (type === 'down') {
      const hole = new THREE.Mesh(new THREE.CircleGeometry(1, 40), dark); hole.position.copy(slot.p).addScaledVector(slot.n, 0.002); hole.lookAt(hole.position.clone().add(slot.n)); item.root.add(hole);
      const edge = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.0125, 48, 1, true), EDGE || (EDGE = new THREE.MeshStandardMaterial({ color: 0xeeece6, roughness: 0.95, side: THREE.DoubleSide })));   // the cut edge of the 12.5 mm board
      edge.position.copy(slot.p); edge.position.y += 0.00625; edge.scale.set(0.001, 1, 0.001); item.root.add(edge);
      const dust = quick ? null : dustAt(slot.p, item.root);
      g.visible = false; await tw(0.7, k => { const q = Math.max(0.001, ease(k) * r * 0.86); hole.scale.setScalar(q); edge.scale.set(q, 1, q); dust && dust(k); });
      g.visible = true; g.position.copy(slot.p); g.position.y -= 0.35; await tw(0.8, k => g.position.y = slot.p.y - 0.35 * (1 - ease(k)));
      item.light = { kind: 'spot', at: slot.p.clone().add(new THREE.Vector3(0, -0.02, 0)), dir: new THREE.Vector3(0, -1, 0), angle: 0.5 };
    } else if (type === 'pendant') {
      const top = b.max.y, h = b.max.y - b.min.y, y1 = Math.max(slot.bottom - b.min.y, slot.p.y - top - 1.2), drop = slot.p.y - top - y1;
      g.position.set(slot.p.x, y1 + 0.6, slot.p.z); await tw(1.1, k => g.position.y = y1 + 0.6 * (1 - ease(k)));
      if (drop > 0.02) { const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, drop, 6), MAT.blackMetal); wire.position.set(slot.p.x, slot.p.y - drop / 2, slot.p.z); item.root.add(wire);
        const can = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.025, 24), MAT.brass); can.position.set(slot.p.x, slot.p.y - 0.0125, slot.p.z); item.root.add(can); }
      item.light = { kind: 'point', at: new THREE.Vector3(slot.p.x, y1 + (b.min.y + b.max.y) / 2, slot.p.z), range: 5 };
    } else if (type === 'wall' || type === 'wallOut' || slot.mount === 'wall') {
      g.rotation.y = Math.atan2(slot.n.x, slot.n.z); g.updateMatrixWorld(true); tmpBox.setFromObject(g); const cy = (tmpBox.max.y + tmpBox.min.y) / 2;
      const back = slot.n.z ? (slot.n.z > 0 ? tmpBox.min.z : -tmpBox.max.z) : (slot.n.x > 0 ? tmpBox.min.x : -tmpBox.max.x);
      g.position.copy(slot.p).addScaledVector(slot.n, -back + 0.002); g.position.y = slot.p.y - cy;
      const end = g.position.clone(); g.position.addScaledVector(slot.n, 0.3); const st = g.position.clone(); await tw(0.8, k => g.position.lerpVectors(st, end, ease(k)));
      item.light = type === 'facade' ? { kind: 'spot', at: slot.p.clone().addScaledVector(slot.n, 0.3), dir: new THREE.Vector3(slot.n.x * 0.18, 1, slot.n.z * 0.18).normalize(), angle: 0.5, range: 9 }
        : { kind: 'point', at: slot.p.clone().addScaledVector(slot.n, 0.35), range: type === 'wallOut' ? 6 : 4 };
    } else {
      const lift = -b.min.y; g.position.copy(slot.p); g.position.y = slot.p.y + lift; const H = b.max.y - b.min.y;
      if (type !== 'floor') { const pit = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x2b2116 })); pit.rotation.x = -Math.PI / 2; pit.position.copy(slot.p); pit.position.y += 0.012; item.root.add(pit);
        await tw(0.5, k => pit.scale.setScalar(Math.max(0.001, ease(k) * Math.max(0.12, r * 0.9)))); }
      if (type === 'facade' && slot.wallN) g.rotation.y = Math.atan2(slot.wallN.x, slot.wallN.z) + Math.PI;
      const y1 = g.position.y; g.position.y = y1 - H - 0.02; await tw(0.9, k => g.position.y = (y1 - H - 0.02) * (1 - ease(k)) + y1 * ease(k));
      if (type === 'facade') item.light = slot.far ? { kind: 'spot', at: new THREE.Vector3(slot.p.x, slot.p.y + H, slot.p.z), dir: new THREE.Vector3(-slot.wallN.x * 0.8, 0.6, -slot.wallN.z * 0.8).normalize(), angle: 0.4, range: 16 }
        : { kind: 'spot', at: new THREE.Vector3(slot.p.x, slot.p.y + H, slot.p.z), dir: new THREE.Vector3(-slot.wallN.x * 0.2, 1, -slot.wallN.z * 0.2).normalize(), angle: 0.45, range: 9 };
      else item.light = { kind: 'point', at: new THREE.Vector3(slot.p.x, slot.p.y + H * (type === 'floor' ? 0.75 : 0.85), slot.p.z), range: type === 'garden' ? 5 : 4 };
    }
  }
  if (item.type !== 'linear') addHalo(item);
  item.light.w = watts(s) || 10; if (item.dim == null) item.dim = (type === 'wall' || type === 'wallOut') ? 0.6 : 1;   // decorative wall pieces start softer, so their design shows
  await gearFor(item);
  onChange('done', item);
  return item;
}
function dustAt(p, parent) {
  const n = 60, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) { pos.set([p.x, p.y - 0.01, p.z], i * 3); vel.push(new THREE.Vector3((Math.random() - .5) * 0.5, -Math.random() * 0.4 - 0.1, (Math.random() - .5) * 0.5)); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.012, transparent: true, opacity: 0.9 })); parent.add(pts);
  return k => { for (let i = 0; i < n; i++) { pos[i * 3] = p.x + vel[i].x * k; pos[i * 3 + 1] = p.y - 0.01 + vel[i].y * k * 1.6 - 0.9 * k * k; pos[i * 3 + 2] = p.z + vel[i].z * k; }
    geo.attributes.position.needsUpdate = true; pts.material.opacity = 0.9 * (1 - k); if (k >= 1) parent.remove(pts); };
}
export function remove(item) { S.remove(item.root); WIRES.remove(item.wires); WIRES.remove(item.gear); const i = placed.indexOf(item); if (i >= 0) placed.splice(i, 1); relink(item.room); onChange('remove', item); }

// ---------------------------------------------------------------- gear: driver / power supply / feeder in the void, cables to the switch, inside the wall
export const WIRES = new THREE.Group(); WIRES.visible = false;
const mains = new THREE.MeshBasicMaterial({ color: 0xff7a1a, depthTest: false, transparent: true, opacity: 0.95 }), lowv = new THREE.MeshBasicMaterial({ color: 0x40c4ff, depthTest: false, transparent: true, opacity: 0.95 });
const VOID = (CEIL + SLAB_B) / 2;
function tube(pts, mat, r = 0.009) { const path = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  const m = new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(8, pts.length * 6), r, 6, false), mat); m.renderOrder = 20; return m; }
async function gearFor(item) {
  const sl = item.slot, ceilingKind = ['down', 'track', 'linear'].includes(item.type);
  item.gear.clear();
  if (ceilingKind) {
    const slug = item.type === 'track' ? PSU : DRIVER, m = (await loadModel(slug)).clone(true); const bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3());
    if (sz.y > sz.x && sz.y > sz.z) m.rotation.z = Math.PI / 2; const off = (item.along && item.along.x) ? new THREE.Vector3(0, 0, 0.35) : new THREE.Vector3(0.35, 0, 0);
    const at = sl.p.clone().add(off); at.y = CEIL + 0.03; const g = new THREE.Group(); g.add(m); g.updateMatrixWorld(true); const b2 = new THREE.Box3().setFromObject(g); m.position.sub(new THREE.Vector3((b2.min.x + b2.max.x) / 2, b2.min.y, (b2.min.z + b2.max.z) / 2));
    g.position.copy(at); item.gear.add(g); item.driverAt = at.clone().add(new THREE.Vector3(0, 0.03, 0));
    if (item.type === 'track') { const f = (await loadModel(FEED)).clone(true), fg = new THREE.Group(); fg.add(f); fg.updateMatrixWorld(true); const b3 = new THREE.Box3().setFromObject(fg); f.position.sub(new THREE.Vector3((b3.min.x + b3.max.x) / 2, b3.max.y, (b3.min.z + b3.max.z) / 2));
      const end = sl.p.clone().addScaledVector(sl.along, -sl.len / 2 + 0.05); fg.position.set(end.x, CEIL + 0.005, end.z); item.gear.add(fg); item.feedAt = end; }
    // low-voltage lead: light -> driver (or feeder -> PSU)
    const from = item.type === 'track' ? item.feedAt.clone() : sl.p.clone(); from.y = CEIL + 0.02;
    item.wires.add(tube([from, new THREE.Vector3(from.x, VOID, from.z), new THREE.Vector3(item.driverAt.x, VOID, item.driverAt.z), item.driverAt], lowv, 0.006));
  } else item.driverAt = null;
  WIRES.add(item.gear); WIRES.add(item.wires); relink(item.room);
}
// mains: each room's lights are chained on one circuit per kind, back to the switch by the door, down inside the wall
const SW = {};       // room -> {plate group, gang, on}
export function relink(room) {
  const list = placed.filter(p => p.room === room && p.light); const sw = SWITCH[room]; if (!sw) return;
  list.forEach(p => { if (p.mains) { p.wires.remove(p.mains); p.mains = null; } });
  const swTop = new THREE.Vector3(sw.p[0] - sw.n[0] * 0.06, FL + 1.25, sw.p[1] - sw.n[1] * 0.06), out = room === 'outdoor';
  const kinds = [...new Set(list.map(p => p.type))];
  kinds.forEach((k, ki) => {
    let prev = null;
    list.filter(p => p.type === k).forEach(p => {
      const onWall = p.type === 'wall' || p.type === 'wallOut' || p.slot.mount === 'wall';
      const a = p.driverAt ? p.driverAt.clone() : (onWall ? p.slot.p.clone().addScaledVector(p.slot.n, -0.06) : p.slot.p.clone());
      let pts;
      if (prev) { // chain from the previous light of the same circuit
        const b = prev; pts = out && p.slot.p.y < 1 ? [a, new THREE.Vector3(a.x, -0.35, a.z), new THREE.Vector3(b.x, -0.35, b.z), b] : [a, new THREE.Vector3(a.x, VOID + ki * 0.03, a.z), new THREE.Vector3(b.x, VOID + ki * 0.03, b.z), b];
      } else if (out && p.slot.p.y < 1) {      // underground, then up inside the facade to the switch by the door
        pts = [a, new THREE.Vector3(a.x, -0.35, a.z), new THREE.Vector3(swTop.x, -0.35, a.z), new THREE.Vector3(swTop.x, -0.35, swTop.z + 0.4), new THREE.Vector3(swTop.x, -0.35, swTop.z), swTop];
      } else {
        const y = onWall ? a.y : VOID + ki * 0.03;
        pts = [a, new THREE.Vector3(a.x, VOID + ki * 0.03, a.z), new THREE.Vector3(swTop.x, VOID + ki * 0.03, a.z), new THREE.Vector3(swTop.x, VOID + ki * 0.03, swTop.z), swTop];
        if (onWall) pts.splice(1, 0, new THREE.Vector3(a.x, y, a.z));
      }
      p.mains = tube(pts, mains, 0.008); p.wires.add(p.mains); prev = a;
    });
  });
  updateSwitch(room, kinds.length);
}
// ---------------------------------------------------------------- ARCHI WAY switches: the plate grows a gang per circuit; clicking it switches the room's lights
const SWG = new THREE.Group();
export async function buildSwitches(scene) {
  scene.add(SWG);
  const jobs = []; for (const room in SWITCH) { const g = new THREE.Group(); g.userData.room = room; SWG.add(g); SW[room] = { g, gang: -1, on: true }; jobs.push(updateSwitch(room, 0)); } await Promise.all(jobs);
}
async function updateSwitch(room, n) {
  const sw = SW[room]; if (!sw) return; const gang = Math.max(1, Math.min(4, n)); if (sw.gang === gang) return; sw.gang = gang; if (!PLACE.plates) return;
  const fin = ['bath', 'kitchen', 'hall', 'salon', 'corridor'].includes(room) ? 'WH' : room === 'outdoor' ? 'BK' : 'GD';
  const id = 'AW10' + gang + fin; let m; try { m = (await loadModel(id)).clone(true); } catch (e) { return; }
  const s = SWITCH[room], g = sw.g; g.clear(); g.add(m); m.rotation.y = Math.atan2(s.n[0], s.n[1]);
  g.position.set(s.p[0], FL + 1.2, s.p[1]); if (room === 'outdoor') g.position.y = FL + 1.2;
  const bb = (await loadModel(BACKBOX)).clone(true); bb.rotation.y = m.rotation.y; bb.position.set(-s.n[0] * 0.03, 0, -s.n[1] * 0.03); bb.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.depthTest = false; o.material.transparent = true; o.renderOrder = 21; } });
  bb.visible = WIRES.visible; bb.userData.xray = true; g.add(bb);
}
export function switches() { return SWG; }
export function switchState(room) { return SW[room] ? SW[room].on : true; }
export function toggleRoom(room) { const sw = SW[room]; if (!sw) return; sw.on = !sw.on; const plate = sw.g.children[0]; if (plate) { const k = sw.on ? 1 : 0; plate.position.z = 0; } onChange('switch', room); return sw.on; }
export function setXray(on) { WIRES.visible = on; SWG.traverse(o => { if (o.userData.xray) o.visible = on; }); }
