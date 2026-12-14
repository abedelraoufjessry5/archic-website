/* ARCHIC — 3D Planner, house edition. Walk through a real house (garden, entrance, salon, family room, kitchen,
   two bedrooms, bathroom, back garden and pool), pick a real ARCHIC piece and install it where it goes; see its
   driver, its feed and its cables, and switch each room from its ARCHI WAY switch. */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { N8AOPass } from 'n8ao';
import { buildMaterials, MAT, BAKE, BAKED } from './mats.js';
import { finalize, TAGGED } from './build.js';
import { buildHouse, ROOMS, roomAt, inHouse, CEILINGS, FL, CEIL, SWITCH } from './house.js';
import { furnish } from './furniture.js';
import { buildGarden } from './garden.js';
import { me, bindInput, stepWalk, routeTo, teleport, stop, stick } from './walk.js';
import { Tx, CAT, KIND, HOWTO, INSIDE_KINDS, OUTSIDE_KINDS, prodOf, nameOf, watts, loadModel, buildFaces, pick, slotFor, install, remove, placed, anims, initPlace, buildSwitches, switches, toggleRoom, switchState, setXray, WIRES, TABLES, tween, ease, PLACE } from './place.js';
import { startHero } from './hero.js';

const Q = new URLSearchParams(location.search);
const AR = Q.get('lang') === 'ar' || (() => { try { return parent !== window && parent.document.documentElement.lang === 'ar'; } catch (e) { return false; } })();
Tx.ar = AR; if (AR) { document.documentElement.dir = 'rtl'; document.documentElement.lang = 'ar'; }
const T = (en, ar) => AR ? ar : en;
const $ = q => document.querySelector(q);
const MOBILE = matchMedia('(pointer:coarse)').matches || innerWidth < 700;
const HERO_ON = Q.has('hero');   // the ARCHI banner: the house at night, pieces installing themselves, no planner tools
let HERO = null;

// ---------------------------------------------------------------- renderer and post
const cv = $('#c');
const TEST = Q.has('test');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: TEST });
R.setPixelRatio(Math.min(devicePixelRatio, MOBILE ? 1.25 : 1.5));
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const S = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(66, 1, 0.03, 400);
const composer = new EffectComposer(R);
const ao = new N8AOPass(S, cam, 1, 1); ao.configuration.gammaCorrection = false; ao.configuration.aoRadius = 0.7; ao.configuration.distanceFalloff = 0.8; ao.configuration.intensity = 2.6; ao.configuration.halfRes = true; ao.setQualityMode(MOBILE ? 'Performance' : 'Medium');
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.2, 0.4, 0.96); bloom.enabled = false;
const smaa = new SMAAPass(1, 1);
composer.addPass(ao); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.addPass(smaa);

// ---------------------------------------------------------------- the house
buildMaterials('assets/tex/');
const HOUSE = new THREE.Group(); S.add(HOUSE);
buildHouse(HOUSE); furnish(); buildGarden();
const STATIC = finalize(S);
buildFaces();

// ---------------------------------------------------------------- sky, sun, night
const sky = new Sky(); sky.scale.setScalar(900); S.add(sky);
const su = sky.material.uniforms; su.turbidity.value = 6; su.rayleigh.value = 1.4; su.mieCoefficient.value = 0.004; su.mieDirectionalG.value = 0.82;
const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 40), THREE.MathUtils.degToRad(32)); su.sunPosition.value.copy(sunDir);
const sun = new THREE.DirectionalLight(0xfff1dc, 4.6); sun.position.copy(sunDir).multiplyScalar(40); sun.target.position.set(0, 0, -3); S.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(MOBILE ? 2048 : 4096, MOBILE ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 5, far: 90 }); sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3;
const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x6b5a45, 0.25); S.add(hemi);
const pmrem = new THREE.PMREMGenerator(R);
const ENV = { day: null, night: null, nightBg: null };
{ const sc = new THREE.Scene(); const sk = new Sky(); sk.scale.setScalar(900); Object.assign(sk.material.uniforms, {}); for (const k in su) sk.material.uniforms[k].value = su[k].value; sc.add(sk); ENV.day = pmrem.fromScene(sc, 0, 0.1, 1000).texture; }
// night: a clean dark sky with stars behind the house (the night photo only lights the scene, it is not shown)
{ const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, '#05081a'); gr.addColorStop(0.42, '#0c1430'); gr.addColorStop(0.5, '#1b2446'); gr.addColorStop(0.53, '#0d1124'); gr.addColorStop(1, '#07080f'); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  let k = 7; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) { const y = Math.pow(rnd(), 1.6) * 480, x = rnd() * 2048, a = 0.25 + rnd() * 0.75, r = rnd() < 0.06 ? 1.6 : 0.8; g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; ENV.nightBg = t; }
new RGBELoader().load('assets/hdr/moonless_golf_1k.hdr', t => { t.mapping = THREE.EquirectangularReflectionMapping; ENV.night = pmrem.fromEquirectangular(t).texture; applyTime(); });

// ---------------------------------------------------------------- light pool: a fixed set of lights given to the installed pieces nearest to you
const NSPOT = MOBILE ? 4 : HERO_ON ? 8 : 6, NPOINT = MOBILE ? 4 : 6, SPOTS = [], POINTS = [];
for (let i = 0; i < NSPOT; i++) { const l = new THREE.SpotLight(0xffd3a1, 0, 12, 0.5, 0.6, 2); l.castShadow = i < (MOBILE ? 1 : 2); if (l.castShadow) { l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.0008; l.shadow.normalBias = 0.02; l.shadow.camera.near = 0.05; }
  S.add(l, l.target); SPOTS.push(l); }
for (let i = 0; i < NPOINT; i++) { const l = new THREE.PointLight(0xffd3a1, 0, 8, 2); S.add(l); POINTS.push(l); }
let CCT = 3000, NIGHT = Q.get('t') === 'night';
const kelvin = k => k <= 2800 ? 0xffc58a : k <= 3200 ? 0xffd3a1 : k <= 4200 ? 0xfff1df : 0xf2f6ff;
const dimOf = p => p.dim == null ? 1 : p.dim;
const OPEN = { hall: ['salon', 'corridor', 'kitchen'], salon: ['hall'], family: ['kitchen'], kitchen: ['family', 'hall'], corridor: ['hall'] };
function assignLights() {
  const here = roomAt(me.x, me.z), hereId = close ? close.item.room : (here ? here.id : 'outdoor'), col = kelvin(CCT);
  // only the lights of the space you are in (and the spaces open to it) get real light: lights do not pass through walls
  const near = [hereId, ...(OPEN[hereId] || [])];
  const live = placed.filter(p => p.light && switchState(p.room) && near.includes(p.room));
  const score = p => Math.hypot(p.light.at.x - me.x, p.light.at.z - me.z) + (p.room === hereId ? 0 : 7);
  live.sort((a, b) => score(a) - score(b));
  let si = 0, pi = 0;
  for (const p of live) {
    const L = p.light;
    if (L.kind === 'spot' && si < SPOTS.length) { const l = SPOTS[si++]; l.position.copy(L.at); l.target.position.copy(L.at).addScaledVector(L.dir, 3); l.angle = L.angle; l.distance = L.range || 9; l.color.setHex(col);
      l.intensity = L.w * (p.type === 'facade' ? 7 : 5.5) * dimOf(p); }
    else if ((L.kind === 'point' || L.kind === 'line') && pi < POINTS.length) { const l = POINTS[pi++]; l.position.copy(L.at); l.distance = L.range || 5; l.color.setHex(col); l.intensity = L.w * (L.kind === 'line' ? 0.9 : (p.type === 'wall' || p.type === 'wallOut') ? 0.9 : 1.6) * dimOf(p); }
  }
  for (; si < SPOTS.length; si++) SPOTS[si].intensity = 0; for (; pi < POINTS.length; pi++) POINTS[pi].intensity = 0;
  for (const p of placed) { const on = switchState(p.room); const d = dimOf(p); p.emit.forEach(e => { e.material.emissive.setHex(col); e.material.emissiveIntensity = on ? (e.userData.inner ? (NIGHT ? 0.5 : 0.25) * d : (NIGHT ? 3.0 : 1.6) * Math.pow(d, 1.2)) : 0; });
    if (p.halo) { p.halo.material.color.setHex(col); p.halo.material.opacity = on ? (NIGHT ? 0.95 : 0.5) * Math.pow(d, 1.3) * (close ? 0.15 : 1) : 0; } }
}

// ---------------------------------------------------------------- day / night, inside / outside
let insideK = 0;
function applyTime() {
  sky.visible = !NIGHT; sun.visible = true; sun.intensity = NIGHT ? 0.12 : 4.6; sun.color.setHex(NIGHT ? 0x9fb4ff : 0xfff1dc); sun.castShadow = !NIGHT;
  S.background = NIGHT ? (ENV.nightBg || new THREE.Color(0x0b1024)) : null; S.backgroundIntensity = 1;
  S.environment = NIGHT ? (ENV.night || null) : ENV.day; bloom.enabled = NIGHT; hemi.intensity = NIGHT ? 0.03 : 0.25;
  R.toneMappingExposure = NIGHT ? 1.15 : 0.62; $('#night').classList.toggle('on', NIGHT); $('#night').textContent = NIGHT ? T('Night', 'ليل') : T('Day', 'نهار'); assignLights();
}
function updateAmbient(dt) {
  const inside = inHouse(me.x, me.z) ? 1 : 0; insideK += (inside - insideK) * Math.min(1, dt * 3);
  S.environmentIntensity = NIGHT ? THREE.MathUtils.lerp(0.35, 0.05, insideK) : THREE.MathUtils.lerp(1.0, 0.3, insideK);
}

// ---------------------------------------------------------------- views: walk (default) and the bird's-eye view
const ORBIT = new OrbitControls(cam, cv); ORBIT.enabled = false; ORBIT.enableDamping = true; ORBIT.maxPolarAngle = 1.2; ORBIT.minDistance = 8; ORBIT.maxDistance = 60; ORBIT.target.set(0, 0, -6);
let birds = false;
const roofMeshes = STATIC.filter(m => m.material === MAT.gravel || m.material === MAT.slab);
function setBirds(on) {
  if (on && close) exitClose(); birds = on; ORBIT.enabled = on; Object.assign(ORBIT, { minDistance: 8, maxDistance: 60, maxPolarAngle: 1.2, minPolarAngle: 0 }); roofMeshes.forEach(m => m.visible = !on); CEILINGS.forEach(c => c.visible = !on); HOUSE.children.forEach(c => { if (!c.userData.surface) c.visible = !on; });
  if (on) { stop(); cam.position.set(me.x + 14, 26, me.z + 18); ORBIT.target.set(me.x * 0.3, 0, -6); ORBIT.update(); }
  $('#birds').classList.toggle('on', on); hint(); }
// close-up: orbit a piece, as near as you like, the ceiling see-through so the fitting, clips, driver and cables show
let close = null;
function closeUp(item) {
  if (birds) setBirds(false); stop(); if (picking) choose(null); MK.clear(); ring.visible = ghostDot.visible = ghostLine.visible = false; info(item);
  const bb = new THREE.Box3().setFromObject(item.root), c = bb.getCenter(new THREE.Vector3()), r = Math.max(0.12, bb.getSize(new THREE.Vector3()).length() / 2);
  if (!close) close = { xr: XR }; close.item = item;
  Object.assign(ORBIT, { minDistance: 0.06, maxDistance: 5, maxPolarAngle: Math.PI, minPolarAngle: 0, enablePan: true, zoomSpeed: 1.3 }); ORBIT.enabled = true; ORBIT.target.copy(c);
  const dir = new THREE.Vector3(me.x - c.x, 0, me.z - c.z); if (dir.lengthSq() < 1e-4) dir.set(1, 0, 1); dir.normalize();
  const n = item.slot.n, d = r * 2.4 + 0.2;
  if (n.y < -0.5) cam.position.set(c.x + dir.x * d * 0.8, c.y - d * 0.6, c.z + dir.z * d * 0.8);          // ceiling pieces: from below, at an angle
  else if (Math.abs(n.y) < 0.5) cam.position.set(c.x + n.x * d + dir.x * 0.2, c.y + 0.1, c.z + n.z * d + dir.z * 0.2);   // wall pieces: from the front
  else cam.position.set(c.x + dir.x * d, c.y + d * 0.5, c.z + dir.z * d);                                    // floor and garden: from the side, a little above
  cam.near = 0.005; cam.updateProjectionMatrix(); ORBIT.update();
  assignLights(); xray(true); $('#back').hidden = false; document.body.classList.add('close'); hint(); $('#hint').style.opacity = 0.9;
}
function exitClose() { if (!close) return; setTimeout(assignLights, 0); ORBIT.enabled = false; cam.near = 0.03; cam.updateProjectionMatrix(); xray(close.xr); close = null; $('#back').hidden = true; document.body.classList.remove('close'); hint(); }
const VIEWS = [
  ['gate', T('Front garden', 'الحديقة الأمامية'), [0, 12.8], [0, 2.2, -2]],
  ['porch', T('Facade & entrance', 'الواجهة والمدخل'), [0.6, 6.2], [0, 2.0, 0]],
  ['hall', T('Entrance hall', 'المدخل'), [0.3, -1.0], [0, 1.5, -6]],
  ['salon', T('Salon', 'الصالون'), [-2.8, -0.8], [-6.5, 1.3, -3.2]],
  ['family', T('Family room', 'غرفة القعدة'), [-4.4, -11.4], [-7.2, 1.2, -6.0]],
  ['kitchen', T('Kitchen', 'المطبخ'), [-0.9, -7.6], [1.2, 1.2, -11]],
  ['master', T('Master bedroom', 'غرفة النوم'), [7.6, -4.2], [2.4, 1.2, -1.6]],
  ['bed2', T('Bedroom 2', 'غرفة النوم 2'), [7.6, -7.8], [5.8, 1.1, -11]],
  ['bath', T('Bathroom', 'الحمّام'), [4.6, -7.7], [3.5, 1.4, -11]],
  ['back', T('Back garden & pool', 'الحديقة الخلفية والمسبح'), [-0.4, -13.6], [-5, 0.4, -18]],
];
function goView(k) { const v = VIEWS.find(q => q[0] === k); if (!v) return; if (birds) setBirds(false); if (close) exitClose(); routeTo(v[2][0], v[2][1], v[3], true); document.querySelectorAll('#rooms button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); }

// ---------------------------------------------------------------- picking, ghost, markers
let picking = null; const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
const ring = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.13, 48), new THREE.MeshBasicMaterial({ color: 0xf7941d, transparent: true, opacity: 0.95, depthTest: false, side: THREE.DoubleSide })); ring.renderOrder = 30; ring.visible = false; S.add(ring);
const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.22, 'rgba(255,190,110,1)'); r.addColorStop(0.42, 'rgba(247,141,19,.9)'); r.addColorStop(0.62, 'rgba(247,141,19,.25)'); r.addColorStop(1, 'rgba(247,141,19,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 40, 0, Math.PI * 2); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const ghostDot = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, depthTest: false, transparent: true })); ghostDot.renderOrder = 31; ghostDot.scale.setScalar(0.3); ghostDot.visible = false; S.add(ghostDot);
const ghostLine = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.06), new THREE.MeshBasicMaterial({ color: 0xf7941d, transparent: true, opacity: 0.85, depthTest: false, side: THREE.DoubleSide })); ghostLine.renderOrder = 30; ghostLine.visible = false; S.add(ghostLine);
const MK = new THREE.Group(); S.add(MK);
function suggestions(kind) {
  const out = [], here = roomAt(me.x, me.z), id = here ? here.id : 'outdoor';
  const ceil = (r, nx, nz) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) out.push(slotFor(kind, { kind: 'ceiling', room: r.id, p: new THREE.Vector3(r.x0 + (r.x1 - r.x0) * (i + 0.5) / nx, r.tray && false ? CEIL + 0.22 : CEIL, r.z0 + (r.z1 - r.z0) * (j + 0.5) / nz) })); };
  if (here) {
    if (kind === 'down') ceil(here, Math.max(1, Math.round((here.x1 - here.x0) / 1.6)), Math.max(1, Math.round((here.z1 - here.z0) / 1.6)));
    if (kind === 'track' || kind === 'linear') ceil(here, 1, 1);
    if (kind === 'pendant') { ceil(here, 1, 1); TABLES.forEach(t => { const x = (t[0] + t[1]) / 2, z = (t[2] + t[3]) / 2, r = roomAt(x, z); if (r && r.id === id) out.push(slotFor(kind, { kind: 'ceiling', room: id, p: new THREE.Vector3(x, CEIL, z) })); }); }
    if (kind === 'wall') { const tmp = new THREE.Ray(); const c = new THREE.Vector3((here.x0 + here.x1) / 2, FL + 1.85, (here.z0 + here.z1) / 2);
      for (let a = 0; a < 24; a++) { const ang = a / 24 * Math.PI * 2; tmp.set(c, new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang))); const h = pick(tmp); if (h && h.kind === 'wall' && h.room === id) out.push(slotFor(kind, h)); } }
    if (kind === 'floor') for (const [fx, fz] of [[0.12, 0.12], [0.88, 0.12], [0.12, 0.88], [0.88, 0.88]]) out.push(slotFor(kind, { kind: 'floor', room: id, p: new THREE.Vector3(here.x0 + (here.x1 - here.x0) * fx, FL, here.z0 + (here.z1 - here.z0) * fz) }));
  } else {
    if (kind === 'facade') { for (const x of [-8.8, -7.2, -5.6, -4.0, -2.6, 2.6, 4.2, 5.8, 7.4, 8.9]) out.push(slotFor(kind, { kind: 'ground', room: 'outdoor', p: new THREE.Vector3(x, 0.03, 0.6) }));
      for (const x of [-8.8, -2.6, -1.4, 2.4, 5.3, 8.9]) out.push(slotFor(kind, { kind: 'ground', room: 'outdoor', p: new THREE.Vector3(x, 0.03, -12.7) }));
      for (const z of [-11.5, -6.5, -0.6]) { out.push(slotFor(kind, { kind: 'ground', room: 'outdoor', p: new THREE.Vector3(-9.7, 0.03, z) })); out.push(slotFor(kind, { kind: 'ground', room: 'outdoor', p: new THREE.Vector3(9.7, 0.03, z) })); } }
    if (kind === 'garden') { for (let z = 3.5; z < 13.5; z += 2.5) for (const x of [-1.85, 1.85]) out.push(slotFor(kind, { kind: 'ground', room: 'outdoor', p: new THREE.Vector3(x, 0.03, z) }));
      for (const [x, z] of [[-9.6, 6.5], [-11.4, 6.5], [5.4, 4.6], [-2.2, -14.0], [-8.8, -15.0], [0.6, -15.0]]) out.push(slotFor(kind, { kind: 'ground', room: 'outdoor', p: new THREE.Vector3(x, 0.03, z) })); }
    if (kind === 'wallOut') for (const [x, z, nx, nz] of [[-1.15, 0.25, 0, 1], [2.9, 0.3, 0, 1], [-9.25, -1.0, -1, 0], [-9.25, -6.0, -1, 0], [9.25, -0.8, 1, 0], [9.25, -6.0, 1, 0], [-2.6, -12.25, 0, -1], [-8.9, -12.25, 0, -1], [2.4, -12.25, 0, -1], [5.3, -12.25, 0, -1], [8.9, -12.25, 0, -1]]) { const p = new THREE.Vector3(x, 2.3, z); out.push({ type: kind, p, n: new THREE.Vector3(nx, 0, nz), room: 'outdoor' }); }
    if (kind === 'down') for (const x of [-2.2, -0.9, 0.9, 2.2]) out.push(slotFor(kind, { kind: 'ceiling', room: 'outdoor', p: new THREE.Vector3(x, 3.15, 1.35) }));
  }
  return out.filter(Boolean).filter(s => !placed.some(p => p.slot.p.distanceTo(s.p) < 0.25));
}
function showMarkers() {
  MK.clear(); if (!picking) return;
  suggestions(picking[1]).filter(s => Math.hypot(s.p.x - me.x, s.p.z - me.z) < 18).forEach(s => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthTest: true, depthWrite: false })); sp.renderOrder = 29; const big = s.room === 'outdoor';
    sp.scale.setScalar(big ? 0.42 : 0.26); sp.position.copy(s.p).addScaledVector(s.n, big ? 0.22 : 0.05); if ((s.type === 'facade' && !s.mount) || s.type === 'garden') sp.position.y += 0.25; sp.userData.slot = s; MK.add(sp); });
}
function setRay(e) { const r = cv.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, cam); }
let hoverSlot = null;
function onHover(e) {
  if (birds) return; if (close) { setRay(e); cv.style.cursor = hitPlaced() ? 'pointer' : 'grab'; return; } setRay(e); const h = pick(ray.ray);
  ring.visible = false; ghostDot.visible = false; ghostLine.visible = false; hoverSlot = null; cv.style.cursor = '';
  if (picking) {
    const s = slotFor(picking[1], h); hoverSlot = s; if (!s) { cv.style.cursor = 'not-allowed'; return; }
    cv.style.cursor = 'copy'; ghostDot.visible = true; ghostDot.position.copy(s.p).addScaledVector(s.n, 0.04); if ((s.type === 'facade' && !s.mount) || s.type === 'garden' || s.type === 'floor') ghostDot.position.y += 0.2;
    if (s.len) { ghostLine.visible = true; ghostLine.scale.x = s.len; ghostLine.position.copy(s.p).add(new THREE.Vector3(0, -0.01, 0)); ghostLine.rotation.set(Math.PI / 2, 0, s.along.z ? Math.PI / 2 : 0); }
    return;
  }
  const sw = hitSwitch(); if (sw) { cv.style.cursor = 'pointer'; return; }
  if (hitPlaced()) { cv.style.cursor = 'pointer'; return; }
  if (h && (h.kind === 'floor' || h.kind === 'ground') && h.t < 25) { ring.visible = true; ring.position.copy(h.p).add(new THREE.Vector3(0, 0.012, 0)); ring.rotation.x = -Math.PI / 2; }
}
function hitPlaced() { const hs = ray.intersectObjects(placed.map(p => p.root), true)[0]; if (!hs) return null; return placed.find(p => { let o = hs.object; while (o) { if (o === p.root) return true; o = o.parent; } return false; }); }
function hitSwitch() { const hs = ray.intersectObjects(switches().children, true)[0]; if (!hs || hs.distance > 6) return null; let o = hs.object; while (o && !o.userData.room) o = o.parent; return o ? o.userData.room : null; }
async function onClick(e) {
  if (birds) { setRay(e); const t = (0.0 - ray.ray.origin.y) / ray.ray.direction.y; const x = ray.ray.origin.x + ray.ray.direction.x * t, z = ray.ray.origin.z + ray.ray.direction.z * t, r = roomAt(x, z);
    setBirds(false); if (r) { teleport(Math.min(r.x1 - 0.5, Math.max(r.x0 + 0.5, x)), Math.min(r.z1 - 0.5, Math.max(r.z0 + 0.5, z)), me.yaw); } else teleport(x, z, me.yaw); return; }
  setRay(e);
  if (close) { const it = hitPlaced(); if (it) closeUp(it); return; }
  if (picking) {
    let mk = ray.intersectObjects(MK.children, false)[0]; if (mk) { const h0 = pick(ray.ray); if (h0 && h0.t < mk.distance - 0.4) mk = null; }
    const s = mk ? mk.object.userData.slot : (onHover(e), hoverSlot);
    if (!s) return; const c = picking; setStatus(T('Installing…', 'عم يتركّب…')); await install(c, s); if (picking === c && !close) { setStatus(T('Click another point to add one more, or pick another piece', 'اكبس نقطة تانية لتزيد وحدة، أو اختار قطعة تانية')); showMarkers(); } else setStatus(''); return;
  }
  const sw = hitSwitch(); if (sw) { const on = toggleRoom(sw); setStatus(on ? T('Lights on', 'الضو شغّال') : T('Lights off', 'الضو مطفي')); setTimeout(() => setStatus(''), 1400); return; }
  const it = hitPlaced(); if (it) { info(it); return; }
  const h = pick(ray.ray); if (h && (h.kind === 'floor' || h.kind === 'ground')) routeTo(h.p.x, h.p.z);
}

// ---------------------------------------------------------------- UI
function setStatus(t) { $('#status').textContent = t; $('#status').style.opacity = t ? 1 : 0; }
let zoneOut = null, zonePick = null, zoneHere = null;   // indoor / outdoor list: follows where you stand, unless you pick one
function palette(force) {
  const here = !inHouse(me.x, me.z); if (here !== zoneHere) { zoneHere = here; zonePick = null; }
  const out = zonePick == null ? here : zonePick; if (!force && out === zoneOut) return; zoneOut = out;
  const kinds = out ? OUTSIDE_KINDS : INSIDE_KINDS, el = $('#pal'); el.innerHTML = '';
  const io = document.createElement('div'); io.className = 'io';
  io.innerHTML = `<button type="button" data-io="0"${out ? '' : ' class="on"'}>${T('Indoor', 'داخلي')}</button><button type="button" data-io="1"${out ? ' class="on"' : ''}>${T('Outdoor', 'خارجي')}</button>`;
  io.onclick = e => { const b = e.target.closest('[data-io]'); if (!b) return; zonePick = b.dataset.io === '1'; palette(true); };
  el.appendChild(io);
  const K = KIND(), H = HOWTO();
  kinds.forEach(k => { const items = CAT.filter(c => c[1] === k); if (!items.length) return;
    const h = document.createElement('div'); h.className = 'kh'; h.innerHTML = `<b>${K[k]}</b><span>${k === 'down' && out ? T('Under the entrance canopy', 'تحت مظلّة المدخل') : H[k]}</span>`; el.appendChild(h);
    const row = document.createElement('div'); row.className = 'row'; el.appendChild(row);
    items.forEach(c => { const b = document.createElement('button'); b.className = 'pc'; b.dataset.s = c[0]; const w = watts(c[0]), p = prodOf(c[0]);
      b.innerHTML = `<img src="../_t/${c[0]}.webp" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span>${nameOf(c[0])}</span>${w && p ? `<i>${p.sp.power}</i>` : ''}`; b.onclick = () => choose(c); row.appendChild(b); }); });
  if (picking && !kinds.includes(picking[1])) choose(null);
}
function choose(c) {
  picking = c && !(picking && picking[0] === c[0]) ? c : null;
  document.querySelectorAll('.pc').forEach(b => b.classList.toggle('on', !!picking && b.dataset.s === picking[0]));
  showMarkers(); ring.visible = false;
  setStatus(picking ? T('Point at the ceiling, wall or ground where it goes, or a glowing point, and click', 'وجّه عالسقف أو الحيط أو الأرض مطرح ما بتركب، أو على نقطة مضوّية، واكبس') : '');
  if (picking) { loadModel(picking[0]); if (MOBILE) $('#side').classList.remove('open'); }
}
function info(item) {
  const el = $('#info'); if (!item) { el.classList.remove('on'); el.innerHTML = ''; return; }
  const p = prodOf(item.s), sp = (p && p.sp) || {}, K = KIND(), H = HOWTO();
  const rows = [['power', T('Power', 'القوّة')], ['cct', T('Colour temperature', 'لون الضو')], ['led', 'LED'], ['dimensions', T('Size', 'القياس')], ['finish', T('Finish', 'اللون')]].filter(([k]) => sp[k]).map(([k, l]) => `<tr><th>${l}</th><td>${sp[k]}</td></tr>`).join('');
  const gear = { down: T('LED driver in the ceiling void · 220 V cable to the switch', 'درايفر LED بالفراغ فوق الجبس · كابل 220 للسويتش'), track: T('48 V power supply + feeder box · 220 V to the switch', 'باور سبلاي 48 فولت + فيدر بوكس · 220 للسويتش'),
    linear: T('LED driver in the void · 220 V to the switch', 'درايفر بالفراغ · 220 للسويتش'), pendant: T('220 V from the ceiling point to the switch', '220 من نقطة السقف للسويتش'), wall: T('220 V inside the wall to the switch', '220 جوّا الحيط للسويتش'),
    floor: T('Plug and socket', 'فيش وبريزة'), facade: item.slot && item.slot.mount === 'wall' ? T('220 V inside the facade wall to the switch', '220 جوّا حيط الواجهة للسويتش') : T('Underground cable in conduit, up inside the facade to the switch', 'كابل تحت الأرض بقسطل، وطالع جوّا الواجهة للسويتش'), wallOut: T('220 V inside the wall', '220 جوّا الحيط'), garden: T('Underground cable in conduit to the facade switch', 'كابل تحت الأرض بقسطل لسويتش الواجهة') }[item.type];
  el.innerHTML = `<button class="x" title="close">×</button><div class="k">${K[item.type]}</div><h3>${nameOf(item.s)}</h3>${p && p.code ? `<div class="code">${p.code}</div>` : ''}
    <p class="how">${H[item.type]}</p>${rows ? `<table>${rows}</table>` : `<p class="na">${T('Full data sheet on request', 'الداتا شيت الكاملة عند الطلب')}</p>`}<div class="dim"><label>${T('Brightness', 'قوّة الضو')} <b>${Math.round(dimOf(item) * 100)}%</b></label><input type="range" min="0" max="100" step="5" value="${Math.round(dimOf(item) * 100)}"></div><p class="gear"><b>${T('Installation', 'التمديد')}:</b> ${gear}</p>
    <div class="act">${p ? `<a href="#" data-open="${p.id}">${T('Open the product', 'افتح المنتج')}</a>` : ''}<button data-zoom>${T('Close-up', 'زوم عالتفصيلة')}</button><button data-wire>${T('Wiring', 'التمديد')}</button><button data-rm>${T('Remove', 'شيل')}</button></div>`;
  el.classList.add('on'); el.querySelector('.x').onclick = () => info(null); el.querySelector('[data-rm]').onclick = () => { remove(item); info(null); };
  el.querySelector('[data-wire]').onclick = () => xray(true); el.querySelector('[data-zoom]').onclick = () => closeUp(item);
  { const r = el.querySelector('.dim input'), b = el.querySelector('.dim b'); r.oninput = () => { item.dim = r.value / 100; b.textContent = r.value + '%'; assignLights(); }; }
  const o = el.querySelector('[data-open]'); if (o) o.onclick = ev => { ev.preventDefault(); try { parent.location.hash = '#/p/' + encodeURIComponent(o.dataset.open); } catch (x) {} };
}
function totals() {
  const n = placed.length, ws = placed.map(p => watts(p.s)), sum = ws.reduce((a, b) => a + (b || 0), 0), un = ws.filter(w => w == null).length;
  $('#tot').innerHTML = n ? `<b>${n}</b> ${T(n === 1 ? 'piece' : 'pieces', n === 1 ? 'قطعة' : 'قطع')} · <b>${sum ? (sum >= 1000 ? (sum / 1000).toFixed(2) + ' kW' : sum + ' W') : '—'}</b>${un ? ` <span>(+${un} ${T('without a listed wattage', 'بلا واط')})</span>` : ''}` : T('Pick a piece, then point where it goes', 'اختار قطعة، ووجّه مطرح ما بتركب');
}
let XR = false; const ceilT = MAT.ceiling;
function xray(on) { XR = on; setXray(on); [MAT.ceiling, ...CEILINGS.map(c => c.material)].forEach(m => { m.transparent = on; m.opacity = on ? 0.18 : 1; m.depthWrite = !on; m.needsUpdate = true; });
  $('#xray').classList.toggle('on', on); document.body.classList.toggle('xr', on); }
// finishes: floor and walls of the room you are in
const FIN = { floor: [['marbleFloor', T('Marble', 'رخام')], ['wood', T('Wood', 'خشب')], ['porcelain', T('Porcelain', 'بورسلان')], ['darkStone', T('Dark stone', 'حجر غامق')]],
  wall: [['paintWarm', T('Warm white', 'أبيض دافي')], ['paintWhite', T('White', 'أبيض')], ['paintGrey', T('Grey', 'رمادي')], ['paintSage', T('Sage', 'أخضر هادي')], ['paintTaupe', T('Taupe', 'بيج غامق')], ['paintNavy', T('Navy', 'كحلي')], ['marbleWall', T('Marble', 'رخام')]] };
function finishes() {
  const r = roomAt(me.x, me.z), el = $('#fin'); if (!r) { el.innerHTML = `<p>${T('Walk into a room to change its finishes', 'فوت على غرفة لتغيّر تشطيباتها')}</p>`; return; }
  const sw = (k, list) => list.map(([m, l]) => `<button data-k="${k}" data-m="${m}" class="${(TAGGED[k + ':' + r.id] || [])[0] && TAGGED[k + ':' + r.id][0].material === MAT[m] ? 'on' : ''}"><i style="background:${swatch(m)}"></i>${l}</button>`).join('');
  el.innerHTML = `<h4>${AR ? r.name[1] : r.name[0]}</h4><div class="fl">${T('Floor', 'الأرض')}</div><div class="sw">${sw('floor', FIN.floor)}</div><div class="fl">${T('Walls', 'الحيطان')}</div><div class="sw">${sw('wall', FIN.wall)}</div>`;
  el.querySelectorAll('button').forEach(b => b.onclick = () => { (TAGGED[b.dataset.k + ':' + r.id] || []).forEach(m => m.material = MAT[b.dataset.m]); finishes(); });
}
const swatch = m => ({ marbleFloor: '#efebe4', wood: '#a7774b', porcelain: '#cfc8bd', darkStone: '#3b3a3a', paintWarm: '#ebe4d8', paintWhite: '#f3f1ec', paintGrey: '#c9c6bf', paintSage: '#bcc2b2', paintTaupe: '#b8a999', paintNavy: '#2f3550', marbleWall: 'linear-gradient(135deg,#f4f1ec,#c9c1b4,#f4f1ec)' })[m];

// buttons
$('#rooms').innerHTML = VIEWS.map(v => `<button data-k="${v[0]}">${v[1]}</button>`).join('');
$('#rooms').onclick = e => { const b = e.target.closest('button'); if (b) goView(b.dataset.k); };
$('#night').onclick = () => { NIGHT = !NIGHT; applyTime(); };
$('#cct').innerHTML = [2700, 3000, 4000, 6000].map(k => `<button data-k="${k}" class="${k === CCT ? 'on' : ''}">${k}K</button>`).join('');
$('#cct').onclick = e => { const b = e.target.closest('button'); if (!b) return; CCT = +b.dataset.k; document.querySelectorAll('#cct button').forEach(x => x.classList.toggle('on', x === b)); assignLights(); };
$('#xray').textContent = T('Wiring', 'التمديدات'); $('#xray').onclick = () => xray(!XR);
$('#birds').textContent = T('Top view', 'منظر من فوق'); $('#birds').onclick = () => setBirds(!birds);
$('#clear').textContent = T('Clear', 'فضّي'); $('#clear').onclick = () => { [...placed].forEach(remove); info(null); };
$('#tabP').textContent = T('Pieces', 'القطع'); $('#tabF').textContent = T('Finishes', 'التشطيبات');
$('#tabP').onclick = () => { $('#tabP').classList.add('on'); $('#tabF').classList.remove('on'); $('#pal').hidden = false; $('#fin').hidden = true; };
$('#tabF').onclick = () => { $('#tabF').classList.add('on'); $('#tabP').classList.remove('on'); $('#pal').hidden = true; $('#fin').hidden = false; finishes(); };
$('#toggle').onclick = () => $('#side').classList.toggle('open');
$('#note').textContent = T('Real ARCHIC pieces, each from its own 3D model. The light is illustrative.', 'قطع ARCHIC حقيقية، كل وحدة من موديل الـ 3D تبعها. الضو توضيحي.');
function hint() { $('#hint').innerHTML = close ? (MOBILE ? T('Drag to turn around it · pinch to zoom · two fingers to move', 'اسحب لتلفّ حواليها · قرّب بإصبعين · إصبعين لتحرّك') : T('Drag to turn around it · scroll to zoom in · right-drag to move · Esc to go back', 'اسحب لتلفّ حواليها · مرّر لتقرّب · كليك يمين واسحب لتحرّك · Esc للرجوع')) : birds ? T('Drag to turn · scroll to zoom · click a room to walk in', 'اسحب لتلفّ · مرّر لتقرّب · اكبس على غرفة لتفوت')
  : MOBILE ? T('Left stick to walk · drag to look · tap the floor to go there', 'الجويستيك للمشي · اسحب لتطلّع · اكبس عالأرض لتروح') : T('W A S D or arrows to walk · drag to look · click the floor to go there · Shift to run', 'W A S D أو الأسهم للمشي · اسحب لتطلّع · اكبس عالأرض لتروح · Shift للركض'); }
hint(); setTimeout(() => { $('#hint').style.transition = 'opacity .8s'; $('#hint').style.opacity = 0; }, 12000);
// touch stick
{ const st = $('#stick'), knob = st.querySelector('i'); let id = null, c = null;
  st.addEventListener('pointerdown', e => { id = e.pointerId; st.setPointerCapture(id); const r = st.getBoundingClientRect(); c = [r.left + r.width / 2, r.top + r.height / 2]; mv(e); e.stopPropagation(); });
  const mv = e => { if (e.pointerId !== id) return; let dx = (e.clientX - c[0]) / 45, dy = (e.clientY - c[1]) / 45; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } stick.x = dx; stick.y = -dy; knob.style.transform = `translate(${dx * 30}px,${dy * 30}px)`; };
  st.addEventListener('pointermove', mv); const up = e => { if (e.pointerId !== id) return; id = null; stick.x = stick.y = 0; knob.style.transform = ''; }; st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  if (!MOBILE) st.hidden = true; }

// ---------------------------------------------------------------- start
initPlace(S, (ev, item) => { totals(); assignLights(); if (ev === 'done' && !item.quick && !HERO_ON) info(item); if (ev === 'switch') assignLights(); });
if (!HERO_ON) { bindInput(cv, { onClick, onHover });
cv.addEventListener('dblclick', e => { setRay(e); const it = hitPlaced(); if (it) closeUp(it); }); }
addEventListener('keydown', e => { if (e.code === 'Escape') { if (close) exitClose(); else if (picking) choose(null); } });
$('#back').textContent = T('← Back to walking', '→ رجوع للمشي'); $('#back').onclick = exitClose;
if (HERO_ON) PLACE.plates = false; buildSwitches(S);
function size() { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); composer.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 78 : 66; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size();
const start = VIEWS.find(v => v[0] === (Q.get('at') || 'gate')) || VIEWS[0]; teleport(start[2][0], start[2][1], Math.atan2(-(start[3][0] - start[2][0]), -(start[3][2] - start[2][1])), -0.04);
applyTime(); if (!HERO_ON) palette(true); totals();
if (BAKE) window.__baked = () => Object.entries(BAKED).map(([n, { c, kind }]) => [n, kind, c.toDataURL(kind === 'c' ? 'image/jpeg' : 'image/png', 0.9)]);
$('#load').textContent = T('Preparing the house…', 'عم نجهّز البيت…');
try { if (!TEST && R.compileAsync) await Promise.race([R.compileAsync(S, cam), new Promise(r => setTimeout(r, 15000))]); } catch (e) {}
let last = performance.now(), acc = 0, frames = 0, fpsT = 0, lowQ = false;
function loop(now) {
  if (!TEST) requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now;
  for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i], k = Math.min(1, (now - a.t0) / a.d); a.f(k); if (k >= 1) { anims.splice(i, 1); a.done(); } }
  let show = true; if (HERO) show = HERO.step(dt, now); else if (birds || close) ORBIT.update(); else stepWalk(TEST ? 0.05 : dt, cam);
  hemi.intensity += ((close ? (NIGHT ? 0.45 : 0.6) : (NIGHT ? 0.03 : 0.25)) - hemi.intensity) * Math.min(1, dt * 4);
  updateAmbient(dt); acc += dt; if (acc > 0.25) { acc = 0; assignLights(); if (!HERO_ON) palette(); if (picking) showMarkers(); }
  if (picking) { const k = 0.75 + 0.25 * Math.sin(now / 160); MK.children.forEach(m => m.material.opacity = k); }
  // keep the frame rate: if it stays low, drop the AO quality and pixel ratio once
  frames++; fpsT += dt; if (!TEST && fpsT > 3) { const fps = frames / fpsT; frames = 0; fpsT = 0; if (fps < 28 && !lowQ) { lowQ = true; ao.setQualityMode('Performance'); R.setPixelRatio(1); size(); } }
  if (show) composer.render(dt);
}
if (HERO_ON) HERO = startHero({ AR, T, cam, S, CAT, slotFor, install, remove, placed, tween, ease, me, assign: () => assignLights(), setCCT: k => { CCT = k; assignLights(); }, toggleRoom, switchState, prodOf, nameOf, loadModel, FL, CEIL, MOBILE });
if (!TEST) requestAnimationFrame(loop); setTimeout(() => { $('#load').style.opacity = 0; setTimeout(() => $('#load').remove(), 600); }, 200);
window.__demo = async () => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (room, x, z, y = CEIL) => ({ kind: 'ceiling', room, p: V(x, y, z) });
  const go = async (slug, kind, h) => { const s = slotFor(kind, h); if (s) await install(CAT.find(c => c[0] === slug), s, { quick: true }); };
  for (const [x, z] of [[-8.3, -0.6], [-8.3, -4.9], [-2.7, -0.6], [-2.7, -4.9]]) await go('01889_white-gimbal-downlight-10w-3cct-archi-label', 'down', C('salon', x, z));
  await go('B4_CM127G_wavy-ring-crystal-fringe-pendant-d80-gold', 'pendant', C('salon', -5.5, -2.75, CEIL + 0.22));
  await go('01699_black-aluminium-profile-opal-cover', 'linear', C('salon', -5.5, -0.95));
  for (const [x, z] of [[-7.6, -7.0], [-5.2, -7.0], [-7.6, -10.6], [-5.6, -10.6]]) await go('DL005B_01530', 'down', C('family', x, z));
  await go('B4_CM135G_gold-16-head-curved-arm-pendant', 'pendant', C('family', -3.75, -9.8));
  await go('02128_black-magnetic-track-spot-medium-head-tbar-stem', 'track', C('kitchen', 0.4, -9.4));
  for (const x of [-1.2, 0.4, 2.0]) await go('01937_white-shallow-recessed-downlight-frosted-lens-notched-cup', 'down', C('kitchen', x, -11.2));
  for (const z of [-1.5, -3.5, -5.6]) await go('FR047_08453', 'down', C('hall', 0, z));
  for (const x of [-8.6, -6.2, -3.9, 2.6, 5.0, 8.6]) await go('OM031_01638', 'facade', { kind: 'ground', room: 'outdoor', p: V(x, 0.03, 0.6) });
  for (const z of [4.0, 7.5, 11.0]) for (const x of [-1.85, 1.85]) await go('01666_black-garden-post-single-horn-arm', 'garden', { kind: 'ground', room: 'outdoor', p: V(x, 0.03, z) });
  for (const x of [-2.2, 2.2]) await go('DL006B_01554', 'down', { kind: 'ceiling', room: 'outdoor', p: V(x, 3.15, 1.35) });
  await go('01946_oval-black-wall-light-side-junction-box-12w', 'wallOut', { kind: 'wall', room: 'outdoor', p: V(-1.15, 2.3, 0.25), n: V(0, 0, 1), face: { ext: true, horiz: true } });
  for (const [x, z] of [[3.6, -1.6], [3.6, -3.9], [6.4, -1.6], [6.4, -3.9]]) await go('01889_white-gimbal-downlight-10w-3cct-archi-label', 'down', C('master', x, z));
  for (const [x, z] of [[3.6, -8.2], [4.8, -10.0]]) await go('01937_white-shallow-recessed-downlight-frosted-lens-notched-cup', 'down', C('bath', x, z));
  assignLights(); return placed.length;
};
window.__sim = (n = 1) => { for (let i = 0; i < n; i++) stepWalk(0.05, cam); return [me.x, me.z, !!me.route]; };
window.__frame = (n = 1) => { assignLights(); palette(); for (let i = 0; i < n; i++) loop(performance.now()); return true; };
window.__planner = { MK, cam, ORBIT, closeUp, exitClose, install: async (s, kind, h) => install(CAT.find(c => c[0] === s), slotFor(kind, h)), placed: () => placed, me, teleport, goView, setNight: v => { NIGHT = v; applyTime(); }, xray, setBirds, pick, slotFor, routeTo, R };
