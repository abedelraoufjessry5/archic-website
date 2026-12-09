/* ARCHIC — 3D Planner. A living room, a bathroom and a garden facade. The visitor picks a real ARCHIC piece and puts it
   where that kind of piece goes (every place is a ready mounting point: ceiling cut-outs, a magnetic track run, a linear
   channel, a pendant point, wall points, the foot of the facade, the garden path). Each piece is its own 3D model; the
   cut, the fitting and the light are shown; specs and power come from the site's own product data. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const Q = new URLSearchParams(location.search);
let PD = null; try { PD = parent !== window ? parent.ARCHIC_DATA : null; } catch (e) {}
const AR = Q.get('lang') === 'ar' || (() => { try { return parent !== window && parent.document.documentElement.lang === 'ar'; } catch (e) { return false; } })();
if (AR) document.documentElement.dir = 'rtl', document.documentElement.lang = 'ar';
const T = (en, ar) => AR ? ar : en;

// ---------------------------------------------------------------- the pieces (real models) and the kind of place each one goes
const CAT = [
  ['DL005B_01530', 'down'], ['DL006B_01554', 'down'], ['01889_white-gimbal-downlight-10w-3cct-archi-label', 'down'],
  ['01937_white-shallow-recessed-downlight-frosted-lens-notched-cup', 'down'], ['FR047_08453', 'down'],
  ['02128_black-magnetic-track-spot-medium-head-tbar-stem', 'track'], ['02121_black-magnetic-track-4-tube-spot-bar', 'track'], ['02148_black-magnetic-track-linear-bar-opal-strip', 'track'],
  ['01699_black-aluminium-profile-opal-cover', 'linear'],
  ['01449_gold-hammered-disc-small-ring-chandelier-8-discs-3-wires', 'pendant'], ['B4_CM127G_wavy-ring-crystal-fringe-pendant-d80-gold', 'pendant'], ['B4_CM135G_gold-16-head-curved-arm-pendant', 'pendant'],
  ['B4_WM008G_wall-lamp-blade-disc-gold', 'wall'], ['01501_fluted-grey-plaster-wall-light', 'wall'],
  ['B4_CM130G_round-crystal-fringe-floor-lamp-d40-gold', 'floor'],
  ['OM030_01629', 'facade'], ['OM031_01638', 'facade'], ['OM032_01642', 'facade'], ['OM033_01684', 'facade'],
  ['01655_black-garden-post-double-horn-arms', 'garden'], ['01666_black-garden-post-single-horn-arm', 'garden'],
  ['01648_black-garden-pole-one-conical-shade', 'garden'], ['01674_black-garden-pole-two-conical-shades', 'garden'],
];
const TRACK = '02084_black-recessed-magnetic-track-profile';
const KIND = {
  down: T('Recessed downlights', 'سبوت وداونلايت غاطس'), track: T('Magnetic track', 'ماجنتيك تراك'), linear: T('Linear', 'إنارة خطية'),
  pendant: T('Chandeliers & pendants', 'ثريات ومعلّقات'), wall: T('Wall lights', 'أبليكات'), floor: T('Floor lamps', 'لامبديرات'),
  facade: T('Facade washers', 'إنارة واجهات'), garden: T('Garden posts', 'أعمدة حدائق'),
};
const HOWTO = {
  down: T('Cut in the gypsum, fitted with its spring clips', 'تبخيش بالجبس وتركيب بالكلبسات'),
  track: T('Recessed track channel, the light clicks on magnetically', 'تراك غاطس بالسقف والقطعة بتلقط بالمغناطيس'),
  linear: T('Channel cut along the ceiling, profile laid in', 'قصّ مجرى بالسقف وتنزيل البروفايل'),
  pendant: T('Hung from its canopy on the ceiling point', 'تعليق من القاعدة بنقطة السقف'),
  wall: T('Fixed on the wall point', 'تثبيت على نقطة الحيط'), floor: T('Stands on the floor, plugged in', 'واقفة عالأرض وبتنشبك بالبريزة'),
  facade: T('At the foot of the facade, washing the wall up', 'عند أسفل الواجهة، بتغسل الحيط لفوق'),
  garden: T('Set in the ground along the path', 'مثبّت بالأرض على طرف الممرّ'),
};
const prodOf = s => { const L = (PD && PD.products) || []; return L.find(p => p.m3d === s && !p.hidden) || L.find(p => p.m3d === s) || null; };
const nameOf = s => { const p = prodOf(s); if (p && p.n) return (AR ? p.n.ar : p.n.en) || p.n.en || s; return s.replace(/^[A-Z0-9]+_\d+_?|^\d+_|^B4_/, '').replace(/-/g, ' '); };
const watts = s => { const p = prodOf(s), v = p && p.sp && p.sp.power; if (!v) return null; const m = String(v).replace(/\s/g, '').match(/^(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)W/i);
  if (m) return +m[1] * +m[2]; const n = String(v).match(/(\d+(?:\.\d+)?)\s*W/i); return n ? +n[1] : null; };

// ---------------------------------------------------------------- renderer
const cv = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio, 1.5));
R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
const S = new THREE.Scene();
const ENV = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
const cam = new THREE.PerspectiveCamera(50, 1, 0.05, 80);
const OC = new OrbitControls(cam, cv); OC.enableDamping = true; OC.dampingFactor = 0.08; OC.screenSpacePanning = true;
const hemi = new THREE.HemisphereLight(0xfff6ea, 0x3a3428, 0.9); S.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 0.6); sun.position.set(4, 8, 5); S.add(sun);

const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const cache = {};
const loadModel = s => cache[s] || (cache[s] = new Promise((res, rej) => loader.load(`models/${s}.glb`, g => res(g.scene), undefined, rej)));
const M = (c, r = 0.85, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const box = (w, h, d, mat, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); return o; };

// ---------------------------------------------------------------- the three places
let ROOM = null, SLOTS = [], placed = [];
const NIGHT = { on: true };
function clearRoom() { if (ROOM) S.remove(ROOM); placed.forEach(p => p.lights.forEach(l => S.remove(l))); placed = []; SLOTS = []; }

function salon() {
  const g = new THREE.Group(), W = 7, D = 6, H = 2.9;
  const wall = M(0xefe9df, 0.92), ceil = M(0xf7f5f0, 0.95);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M(0x9c7a58, 0.6)); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), M(0xd8cfc0, 1)); rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.005, 0.4); g.add(rug);
  const c = new THREE.Mesh(new THREE.PlaneGeometry(W, D), ceil); c.rotation.x = Math.PI / 2; c.position.y = H; c.userData.surface = 'ceiling'; g.add(c);
  [[0, H / 2, -D / 2, 0], [-W / 2, H / 2, 0, Math.PI / 2], [W / 2, H / 2, 0, -Math.PI / 2]].forEach(([x, y, z, ry]) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(ry ? D : W, H), wall); w.position.set(x, y, z); w.rotation.y = ry; g.add(w); });
  g.add(box(2.4, 0.9, 0.06, M(0x2b2a30, 0.5), 0.2, 1.35, -D / 2 + 0.04));                  // TV panel on the feature wall
  g.add(box(2.6, 0.45, 0.32, M(0x6d6157, 0.7), 0.2, 0.22, -D / 2 + 0.2));                  // low cabinet
  const sofa = M(0xb9b2a6, 0.95); g.add(box(2.6, 0.42, 0.95, sofa, 0.2, 0.21, 1.6), box(2.6, 0.45, 0.2, sofa, 0.2, 0.62, 2.0));  // sofa
  g.add(box(1.1, 0.38, 0.6, M(0x5b4636, 0.5), 0.2, 0.19, 0.3));                            // coffee table
  g.add(box(1.8, 0.75, 0.9, M(0x4a3a2d, 0.55), -2.3, 0.375, 1.5));                         // dining table
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ color: 0x24305a })); win.position.set(W / 2 - 0.01, 1.4, 0.6); win.rotation.y = -Math.PI / 2; g.add(win);
  // mounting points
  for (const x of [-1.6, 0.2, 2.0]) for (const z of [-1.2, 0.9]) SLOTS.push({ type: 'down', p: new THREE.Vector3(x, H, z), n: new THREE.Vector3(0, -1, 0) });
  SLOTS.push({ type: 'track', p: new THREE.Vector3(0.2, H, -2.15), n: new THREE.Vector3(0, -1, 0), len: 3.2, along: new THREE.Vector3(1, 0, 0) });
  SLOTS.push({ type: 'linear', p: new THREE.Vector3(W / 2 - 0.45, H, 0.6), n: new THREE.Vector3(0, -1, 0), len: 3.0, along: new THREE.Vector3(0, 0, 1) });
  SLOTS.push({ type: 'pendant', p: new THREE.Vector3(-2.3, H, 1.5), n: new THREE.Vector3(0, -1, 0), drop: 2.05 });
  SLOTS.push({ type: 'pendant', p: new THREE.Vector3(0.2, H, 0.3), n: new THREE.Vector3(0, -1, 0), drop: 2.15 });
  SLOTS.push({ type: 'wall', p: new THREE.Vector3(-1.45, 1.75, -D / 2), n: new THREE.Vector3(0, 0, 1) }, { type: 'wall', p: new THREE.Vector3(1.85, 1.75, -D / 2), n: new THREE.Vector3(0, 0, 1) });
  SLOTS.push({ type: 'floor', p: new THREE.Vector3(-1.45, 0, 1.75), n: new THREE.Vector3(0, 1, 0) });
  return { g, cam: [3.0, 1.75, 2.7], tgt: [-1.1, 1.75, -1.0], H };
}

function bathroom() {
  const g = new THREE.Group(), W = 3.4, D = 2.8, H = 2.6;
  const tile = M(0xe9e6e1, 0.35), stone = M(0x8d877e, 0.4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M(0x6f6a63, 0.35)); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const c = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M(0xf7f5f0, 0.95)); c.rotation.x = Math.PI / 2; c.position.y = H; g.add(c);
  [[0, H / 2, -D / 2, 0], [-W / 2, H / 2, 0, Math.PI / 2], [W / 2, H / 2, 0, -Math.PI / 2]].forEach(([x, y, z, ry]) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(ry ? D : W, H), tile); w.position.set(x, y, z); w.rotation.y = ry; g.add(w); });
  g.add(box(1.5, 0.12, 0.5, stone, -0.55, 0.85, -D / 2 + 0.25), box(1.5, 0.45, 0.48, M(0x5b4636, 0.6), -0.55, 0.56, -D / 2 + 0.25));   // vanity
  g.add(box(0.5, 0.06, 0.36, M(0xffffff, 0.2), -0.55, 0.93, -D / 2 + 0.25));                 // basin
  const mir = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.95), new THREE.MeshStandardMaterial({ color: 0x9aa6ad, roughness: 0.18, metalness: 0.35 })); mir.position.set(-0.55, 1.55, -D / 2 + 0.01); g.add(mir);
  g.add(box(1.0, 2.0, 0.02, new THREE.MeshStandardMaterial({ color: 0xcfe3ea, roughness: 0.05, transparent: true, opacity: 0.25 }), 1.2, 1.0, -0.3));   // shower glass
  SLOTS.push({ type: 'down', p: new THREE.Vector3(-0.55, H, -0.75), n: new THREE.Vector3(0, -1, 0) }, { type: 'down', p: new THREE.Vector3(1.2, H, -0.85), n: new THREE.Vector3(0, -1, 0) },
    { type: 'down', p: new THREE.Vector3(0.3, H, 0.6), n: new THREE.Vector3(0, -1, 0) });
  SLOTS.push({ type: 'wall', p: new THREE.Vector3(-1.2, 1.6, -D / 2), n: new THREE.Vector3(0, 0, 1) }, { type: 'wall', p: new THREE.Vector3(0.1, 1.6, -D / 2), n: new THREE.Vector3(0, 0, 1) });
  SLOTS.push({ type: 'linear', p: new THREE.Vector3(-0.55, H, -D / 2 + 0.35), n: new THREE.Vector3(0, -1, 0), len: 1.4, along: new THREE.Vector3(1, 0, 0) });
  return { g, cam: [1.4, 1.5, 1.3], tgt: [-0.4, 1.45, -1.0], H };
}

function outdoor() {
  const g = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 13.6), M(0x3f5a33, 1)); ground.rotation.x = -Math.PI / 2; ground.position.z = 4.2; g.add(ground);
  const terr = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.4), M(0xb6aa98, 0.9)); terr.rotation.x = -Math.PI / 2; terr.position.set(0, 0.01, -1.4); g.add(terr);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 9), M(0xc2b8a8, 0.9)); path.rotation.x = -Math.PI / 2; path.position.set(1.6, 0.012, 3.6); g.add(path);
  const stoneW = M(0xd9cfbf, 0.95); g.add(box(12, 5.6, 0.3, stoneW, 0, 2.8, -2.75));       // the facade
  g.add(box(3.2, 2.4, 0.05, M(0x141a33, 0.15, 0.4), -2.6, 1.3, -2.58));   // glazing
  g.add(box(1.2, 2.3, 0.05, M(0x3a2c22, 0.6), 1.6, 1.15, -2.58));                         // door
  g.add(box(4.2, 0.22, 1.6, M(0xe9e4da, 0.9), 1.0, 3.05, -1.85));                         // canopy over the entrance
  const soff = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.6), M(0xf1ede6, 0.95)); soff.rotation.x = Math.PI / 2; soff.position.set(1.0, 2.938, -1.85); g.add(soff);
  for (const x of [-4.6, -3.0, -1.4, 3.6, 5.1]) SLOTS.push({ type: 'facade', p: new THREE.Vector3(x, 0, -2.42), n: new THREE.Vector3(0, 1, 0), wall: true });
  for (const z of [1.2, 3.4, 5.6]) SLOTS.push({ type: 'garden', p: new THREE.Vector3(0.65, 0, z), n: new THREE.Vector3(0, 1, 0) }, { type: 'garden', p: new THREE.Vector3(2.55, 0, z + 1.1), n: new THREE.Vector3(0, 1, 0) });
  for (const x of [0.2, 1.8]) SLOTS.push({ type: 'down', p: new THREE.Vector3(x, 2.938, -1.7), n: new THREE.Vector3(0, -1, 0) });
  return { g, cam: [6.4, 2.6, 8.2], tgt: [0.4, 1.6, -0.6], H: 2.938, out: true };
}

// one house: the garden and facade in front, the living room and the bathroom behind the facade
const ZONES = { outdoor: [outdoor, [0, 0, 0]], salon: [salon, [-2.2, 0, -6.4]], bathroom: [bathroom, [3.6, 0, -4.95]] };
const VIEW = {};
function buildHouse() {
  clearRoom(); ROOM = new THREE.Group(); S.add(ROOM);
  for (const k in ZONES) {
    const [fn, off] = ZONES[k], o = new THREE.Vector3(...off), n0 = SLOTS.length, r = fn();
    r.g.position.copy(o); ROOM.add(r.g);
    for (let i = n0; i < SLOTS.length; i++) { SLOTS[i].p.add(o); SLOTS[i].zone = k; }
    VIEW[k] = { p: new THREE.Vector3(...r.cam).add(o), t: new THREE.Vector3(...r.tgt).add(o), out: !!r.out };
  }
  // a roof over the rooms, so the house reads as one block from the garden
  ROOM.add(box(12, 0.3, 7.2, M(0xe9e4da, 0.9), 0, 3.2, -6.2));
  markers();
}
let scn = 'outdoor', cur = { out: true };
function setScene(k, fly = true) {
  scn = k; cur = { out: VIEW[k].out }; picking = null;
  const p0 = cam.position.clone(), t0 = OC.target.clone(), p1 = VIEW[k].p, t1 = VIEW[k].t;
  const door = new THREE.Vector3(1.6, 1.55, -2.0);                       // the way in and out is the front door
  const via = fly && (VIEW[k].out !== (p0.z > -2.8 ? true : false)) ? door : null;
  if (!fly) { cam.position.copy(p1); OC.target.copy(t1); }
  else tween(via ? 1.9 : 1.2, k2 => { const e = ease(k2);
    if (via) { if (e < .5) cam.position.lerpVectors(p0, via, e * 2); else cam.position.lerpVectors(via, p1, (e - .5) * 2); } else cam.position.lerpVectors(p0, p1, e);
    OC.target.lerpVectors(t0, t1, e); });
  showMarkers(null); palette(); info(null); totals(); applyNight();
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
}

// ---------------------------------------------------------------- mounting-point markers
const mk = new THREE.Group(); S.add(mk);
const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.22, 'rgba(255,190,110,1)'); r.addColorStop(0.42, 'rgba(247,141,19,.9)'); r.addColorStop(0.62, 'rgba(247,141,19,.25)'); r.addColorStop(1, 'rgba(247,141,19,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 40, 0, Math.PI * 2); g.stroke();
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
function markers() {
  mk.clear();
  SLOTS.forEach((s, i) => {
    // a glowing dot that always faces the camera; runs (track, linear) also get a glowing line along the ceiling
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
    const big = s.zone === 'outdoor' && s.type !== 'down'; sp.scale.setScalar(big ? 0.45 : 0.26);
    sp.position.copy(s.p).addScaledVector(s.n, big ? 0.25 : 0.06); sp.renderOrder = 11; sp.userData.slot = i; s.marker = sp; mk.add(sp);
    if (s.len) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(s.len, 0.05), new THREE.MeshBasicMaterial({ color: 0xf7941d, transparent: true, opacity: 0, side: THREE.DoubleSide, depthTest: false }));
      ln.position.copy(s.p).addScaledVector(s.n, 0.01); ln.rotation.x = Math.PI / 2; if (s.along.z) ln.rotation.z = Math.PI / 2; ln.renderOrder = 10; ln.userData.slot = i; s.line = ln; mk.add(ln); }
  });
}
let picking = null;   // catalogue entry being placed
function showMarkers(type) { SLOTS.forEach(s => { const on = !!type && s.type === type && s.zone === scn; [s.marker, s.line].forEach(m => { if (m) { m.visible = on; m.material.opacity = on ? 0.9 : 0; } }); }); }

// ---------------------------------------------------------------- placing a piece
const tmpBox = new THREE.Box3();
function orient(model, type) {
  const g = new THREE.Group(); g.add(model);
  if (type === 'down' || type === 'track') model.rotation.x = Math.PI;      // light face down, body up into the ceiling void
  if (type === 'linear') model.rotation.x = Math.PI;
  g.updateMatrixWorld(true); tmpBox.setFromObject(model);
  return { g, b: tmpBox.clone() };
}
function emitsOf(o) { const a = []; o.traverse(x => { let n = x; while (n && !(n.name && /^[a-z]/i.test(n.name))) n = n.parent;
  if (x.isMesh && n && /^(emit|cover)/.test(n.name)) { x.material = x.material.clone(); x.material.emissive = new THREE.Color(0xffe6c0); x.material.emissiveIntensity = 0; a.push(x); } }); return a; }
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const anims = [];
const tween = (d, f, done) => new Promise(res => anims.push({ t0: performance.now(), d: d * 1000, f, done: () => { done && done(); res(); } }));
const dark = new THREE.MeshBasicMaterial({ color: 0x0c0c10 });

async function install(entry, slotIdx) {
  const [s, type] = entry, slot = SLOTS[slotIdx];
  const old = placed.find(p => p.slot === slotIdx); if (old) remove(old);
  const item = { s, type, slot: slotIdx, root: new THREE.Group(), lights: [], emit: [] };
  placed.push(item); S.add(item.root); totals(); setStatus(T('Installing…', 'عم يتركّب…'));
  const base = await loadModel(s);
  if (!placed.includes(item)) return;
  const pieces = [];
  if (type === 'linear' || type === 'track') {
    // the channel is cut first, along the run
    const L = slot.len, along = slot.along;
    const groove = new THREE.Mesh(new THREE.PlaneGeometry(1, type === 'track' ? 0.07 : 0.05), dark);
    groove.position.copy(slot.p).addScaledVector(slot.n, 0.004); groove.lookAt(groove.position.clone().add(slot.n)); if (along.z) groove.rotateZ(Math.PI / 2);
    item.root.add(groove); await tween(0.7, k => groove.scale.x = Math.max(0.001, ease(k) * L));
    const profSlug = type === 'track' ? TRACK : s;
    const prof = await loadModel(profSlug); const { b } = orient(prof.clone(), 'linear'); const seg = b.max.x - b.min.x;
    const n = Math.max(1, Math.floor(L / seg));
    for (let i = 0; i < n; i++) {
      const { g } = orient(prof.clone(true), 'linear');
      const off = -((n - 1) * seg) / 2 + i * seg;
      g.position.copy(slot.p).addScaledVector(along, off); if (along.z) g.rotation.y = Math.PI / 2;
      g.position.y -= 0.12; item.root.add(g); pieces.push(g);
      if (profSlug === s) item.emit.push(...emitsOf(g));
    }
    await tween(0.6, k => pieces.forEach(g => g.position.y = slot.p.y - 0.12 * (1 - ease(k))));
    if (type === 'track') {
      // the light clicks onto the track, slid along from the end of the run
      const { g, b } = orient(base.clone(true), 'track'); item.emit.push(...emitsOf(g));
      const top = b.max.y; g.position.copy(slot.p); g.position.y = slot.p.y - top - 0.004; if (along.z) g.rotation.y = Math.PI / 2;
      item.root.add(g); const from = slot.p.clone().addScaledVector(along, L / 2 - 0.2), to = slot.p.clone();
      await tween(0.9, k => { const v = from.clone().lerp(to, ease(k)); g.position.x = v.x; g.position.z = v.z; });
      item.lightAt = g; item.lightDir = new THREE.Vector3(0, -1, 0); item.lightY = slot.p.y - (top - b.min.y) * 0.1;
    }
  } else {
    const { g, b } = orient(base.clone(true), type); item.emit.push(...emitsOf(g)); item.root.add(g);
    const r = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2;
    if (type === 'down') {
      const hole = new THREE.Mesh(new THREE.CircleGeometry(1, 40), dark); hole.position.copy(slot.p).addScaledVector(slot.n, 0.003); hole.lookAt(hole.position.clone().add(slot.n)); item.root.add(hole);
      const dust = dustAt(slot.p, item.root);
      g.visible = false; await tween(0.7, k => { hole.scale.setScalar(Math.max(0.001, ease(k) * r * 0.86)); dust(k); });
      g.visible = true; g.position.copy(slot.p); g.position.y -= 0.35;
      await tween(0.8, k => g.position.y = slot.p.y - 0.35 * (1 - ease(k)));
      item.lightDir = new THREE.Vector3(0, -1, 0);
    } else if (type === 'pendant') {
      const top = b.max.y; g.position.copy(slot.p); g.position.y = slot.p.y - top;
      const y1 = g.position.y; g.position.y = y1 + 0.6; await tween(1.1, k => g.position.y = y1 + 0.6 * (1 - ease(k)));
      item.point = true;
    } else if (type === 'wall') {
      // back of the fitting against the wall, its front to the room
      g.rotation.y = Math.atan2(slot.n.x, slot.n.z); g.updateMatrixWorld(true); tmpBox.setFromObject(g); const cy = (tmpBox.max.y + tmpBox.min.y) / 2;
      const back = slot.n.z ? (slot.n.z > 0 ? tmpBox.min.z : -tmpBox.max.z) : (slot.n.x > 0 ? tmpBox.min.x : -tmpBox.max.x);
      g.position.copy(slot.p).addScaledVector(slot.n, -back + 0.002); g.position.y = slot.p.y - cy;
      const end = g.position.clone(); g.position.addScaledVector(slot.n, 0.3); const st = g.position.clone();
      await tween(0.8, k => g.position.lerpVectors(st, end, ease(k))); item.point = true;
    } else {
      // floor, facade, garden: stands on the ground; outside the ground is dug first and the piece rises into place
      const lift = -b.min.y; g.position.copy(slot.p); g.position.y = slot.p.y + lift;
      if (type !== 'floor') { const pit = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x2b2116 })); pit.rotation.x = -Math.PI / 2; pit.position.copy(slot.p); pit.position.y += 0.02; item.root.add(pit);
        await tween(0.5, k => pit.scale.setScalar(Math.max(0.001, ease(k) * Math.max(0.12, r * 0.9)))); }
      if (type === 'facade') { g.rotation.y = 0; }
      const y1 = g.position.y; g.position.y = y1 - (b.max.y - b.min.y) - 0.02;
      await tween(0.9, k => g.position.y = (y1 - (b.max.y - b.min.y) - 0.02) * (1 - ease(k)) + y1 * ease(k));
      item.lightDir = type === 'facade' ? new THREE.Vector3(0, 1, 0) : null; item.point = type !== 'facade';
    }
    item.lightAt = g;
  }
  addLights(item); setStatus(''); select(item); totals();
}

function dustAt(p, parent) {
  const n = 60, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) { pos.set([p.x, p.y - 0.01, p.z], i * 3); vel.push(new THREE.Vector3((Math.random() - .5) * 0.5, -Math.random() * 0.4 - 0.1, (Math.random() - .5) * 0.5)); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.012, transparent: true, opacity: 0.9 })); parent.add(pts);
  return k => { for (let i = 0; i < n; i++) { pos[i * 3] = p.x + vel[i].x * k; pos[i * 3 + 1] = p.y - 0.01 + vel[i].y * k * 1.6 - 0.9 * k * k; pos[i * 3 + 2] = p.z + vel[i].z * k; }
    geo.attributes.position.needsUpdate = true; pts.material.opacity = 0.9 * (1 - k); if (k >= 1) parent.remove(pts); };
}

// ---------------------------------------------------------------- light (illustrative: shows where the light falls; not a photometric study)
let CCT = 3000;
const kelvin = k => k <= 2800 ? 0xffc58a : k <= 3200 ? 0xffd3a1 : k <= 4200 ? 0xfff1df : 0xf2f6ff;
function addLights(item) {
  const w = watts(item.s) || 10, col = kelvin(CCT);
  const c = new THREE.Box3().setFromObject(item.emit.length ? item.emit[0] : item.lightAt).getCenter(new THREE.Vector3());
  if (item.emit.length > 1) { const bb = new THREE.Box3(); item.emit.forEach(e => bb.expandByObject(e)); bb.getCenter(c); }
  if (item.type === 'linear' || (item.type === 'track' && !item.lightAt)) {
    const sl = SLOTS[item.slot]; const pl = new THREE.PointLight(col, 0, 3.2, 1.6); pl.position.copy(sl.p).addScaledVector(sl.n, 0.15); item.lights.push(pl);
  } else if (item.lightDir) {
    const sp = new THREE.SpotLight(col, 0, item.type === 'facade' ? 7 : 6, item.type === 'facade' ? 0.5 : 0.42, 0.65, 1.3);
    sp.position.copy(c).addScaledVector(item.lightDir, 0.01); sp.target.position.copy(c).addScaledVector(item.lightDir, 3);
    if (item.type === 'facade') { sp.position.z += 0.05; sp.target.position.set(c.x, c.y + 3, c.z - 0.35); }
    S.add(sp.target); item.lights.push(sp);
  } else { const pl = new THREE.PointLight(col, 0, item.type === 'garden' ? 4 : 3.5, 1.6); pl.position.copy(c); item.lights.push(pl); }
  item.lights.forEach(l => { l.userData.full = Math.min(3.2, 0.7 + w / 18) * (l.isSpotLight ? 2.2 : 1); S.add(l); });
  applyNight();
}
function applyNight() {
  const out = cur && cur.out, n = NIGHT.on;
  hemi.intensity = n ? (out ? 0.3 : 0.22) : 0.9; sun.intensity = n ? 0.0 : (out ? 1.2 : 0.55);
  S.environment = n ? null : ENV; S.background = new THREE.Color(n ? 0x1F1E51 : 0xa9c4dd);
  placed.forEach(p => { p.lights.forEach(l => l.intensity = n ? l.userData.full : l.userData.full * 0.25); p.emit.forEach(e => e.material.emissiveIntensity = n ? 3.2 : 1.2); });
  document.querySelector('#night').classList.toggle('on', n);
}
function setCCT(k) { CCT = k; placed.forEach(p => p.lights.forEach(l => l.color.setHex(kelvin(k)))); document.querySelectorAll('#cct button').forEach(b => b.classList.toggle('on', +b.dataset.k === k)); }

function remove(item) { S.remove(item.root); item.lights.forEach(l => { S.remove(l); if (l.target) S.remove(l.target); }); placed = placed.filter(p => p !== item); totals(); if (sel === item) info(null); }

// ---------------------------------------------------------------- UI
const $ = q => document.querySelector(q);
function setStatus(t) { $('#status').textContent = t; $('#status').style.opacity = t ? 1 : 0; }
const KINDS = { salon: ['down', 'track', 'linear', 'pendant', 'wall', 'floor'], bathroom: ['down', 'wall', 'linear'], outdoor: ['facade', 'garden', 'down'] };
function palette() {
  const el = $('#pal'); el.innerHTML = '';
  KINDS[scn].forEach(k => {
    const items = CAT.filter(c => c[1] === k); if (!items.length) return;
    const h = document.createElement('div'); h.className = 'kh'; h.innerHTML = `<b>${KIND[k]}</b><span>${HOWTO[k]}</span>`; el.appendChild(h);
    const row = document.createElement('div'); row.className = 'row'; el.appendChild(row);
    items.forEach(c => { const b = document.createElement('button'); b.className = 'pc'; b.dataset.s = c[0];
      const w = watts(c[0]); b.innerHTML = `<img src="../_t/${c[0]}.webp" alt="" loading="eager"><span>${nameOf(c[0])}</span>${w ? `<i>${prodOf(c[0]).sp.power}</i>` : ''}`;
      b.onclick = () => pick(c); row.appendChild(b); });
  });
}
function pick(c) {
  picking = picking && picking[0] === c[0] ? null : c;
  document.querySelectorAll('.pc').forEach(b => b.classList.toggle('on', !!picking && b.dataset.s === picking[0]));
  showMarkers(picking ? picking[1] : null);
  setStatus(picking ? T('Click a glowing point to install it there', 'اكبس على نقطة مضوّية لتركّبها هونيك') : '');
}
let sel = null;
function select(item) { sel = item; info(item); }
function info(item) {
  const el = $('#info'); if (!item) { el.classList.remove('on'); el.innerHTML = ''; return; }
  const p = prodOf(item.s), sp = (p && p.sp) || {};
  const rows = [['power', T('Power', 'القوّة')], ['cct', T('Colour temperature', 'لون الضو')], ['led', 'LED'], ['dimensions', T('Size', 'القياس')], ['finish', T('Finish', 'اللون')]]
    .filter(([k]) => sp[k]).map(([k, l]) => `<tr><th>${l}</th><td>${sp[k]}</td></tr>`).join('');
  el.innerHTML = `<button class="x" title="close">×</button><div class="k">${KIND[item.type]}</div><h3>${nameOf(item.s)}</h3>${p && p.code ? `<div class="code">${p.code}</div>` : ''}
    <p class="how">${HOWTO[item.type]}</p>${rows ? `<table>${rows}</table>` : `<p class="na">${T('Full data sheet on request', 'الداتا شيت الكاملة عند الطلب')}</p>`}
    <div class="act">${p ? `<a href="#" data-open="${p.id}">${T('Open the product', 'افتح المنتج')}</a>` : ''}<button data-rm>${T('Remove', 'شيل')}</button></div>`;
  el.classList.add('on');
  el.querySelector('.x').onclick = () => info(null);
  el.querySelector('[data-rm]').onclick = () => remove(item);
  const o = el.querySelector('[data-open]'); if (o) o.onclick = e => { e.preventDefault(); try { parent.location.hash = '#/p/' + encodeURIComponent(o.dataset.open); } catch (x) {} };
}
function totals() {
  const n = placed.length, ws = placed.map(p => watts(p.s)), sum = ws.reduce((a, b) => a + (b || 0), 0), un = ws.filter(w => w == null).length;
  $('#tot').innerHTML = n ? `<b>${n}</b> ${T(n === 1 ? 'piece' : 'pieces', n === 1 ? 'قطعة' : 'قطع')} · <b>${sum ? (sum >= 1000 ? (sum / 1000).toFixed(2) + ' kW' : sum + ' W') : '—'}</b> ${T('total power', 'مجموع القوّة')}${un ? ` <span>(${un} ${T('without a listed wattage', 'بلا واط مسجّل')})</span>` : ''}`
    : T('Pick a piece, then a glowing point', 'اختار قطعة، وبعدين نقطة مضوّية');
}

// tabs, buttons
$('#tabs').innerHTML = [['outdoor', T('Garden & facade', 'الحديقة والواجهة')], ['salon', T('Living room', 'الصالون')], ['bathroom', T('Bathroom', 'الحمّام')]].map(([k, l]) => `<button data-k="${k}">${l}</button>`).join('');
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.k !== scn) setScene(b.dataset.k); };
$('#night').textContent = T('Night', 'ليل'); $('#night').onclick = () => { NIGHT.on = !NIGHT.on; applyNight(); };
$('#cct').innerHTML = [2700, 3000, 4000, 6000].map(k => `<button data-k="${k}">${k}K</button>`).join('');
$('#cct').onclick = e => { const b = e.target.closest('button'); if (b) setCCT(+b.dataset.k); };
$('#clear').textContent = T('Clear', 'فضّي'); $('#clear').onclick = () => [...placed].forEach(remove);
$('#note').textContent = T('Real ARCHIC pieces, each from its own 3D model. The light is illustrative.', 'قطع ARCHIC حقيقية، كل وحدة من موديل الـ 3D تبعها. الضو توضيحي.');

// pointer: click a marker to install, click a piece to see it
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  const r = cv.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, cam);
  if (picking) { const hit = ray.intersectObjects(mk.children.filter(m => m.visible && m.material.opacity > 0), false)[0];
    if (hit) { const c = picking; install(c, hit.object.userData.slot); return; } }
  const hits = ray.intersectObjects(placed.map(p => p.root), true)[0];
  if (hits) { const it = placed.find(p => { let o = hits.object; while (o) { if (o === p.root) return true; o = o.parent; } return false; }); if (it) select(it); }
});

function size() { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size);
let tm = 0;
function loop(now) {
  requestAnimationFrame(loop);
  for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i], k = Math.min(1, (now - a.t0) / a.d); a.f(k); if (k >= 1) { anims.splice(i, 1); a.done(); } }
  tm = now / 1000; if (picking) SLOTS.forEach(s => { if (s.marker.visible) { const k = 0.7 + 0.3 * Math.sin(tm * 4); s.marker.material.opacity = k; if (s.line) s.line.material.opacity = 0.35 + 0.4 * k; } });
  OC.update(); R.render(S, cam);
}
size(); buildHouse(); setScene(Q.get('scene') || 'outdoor', false); requestAnimationFrame(loop);
window.__planner = { install: (s, i) => install(CAT.find(c => c[0] === s), i), setScene, SLOTS: () => SLOTS, placed: () => placed };
