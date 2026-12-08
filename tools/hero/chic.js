/* ARCHIC — CHIC banner. Three real CHIC pieces, one after another: each turns slowly, then lights up.
   Every piece is its own 3D model; nothing is drawn around it but the dark room. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const Q = new URLSearchParams(location.search);
const AR = Q.get('lang') === 'ar';
const STILL = Q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHOT = Q.get('t');
const PIECES = [
  { s: 'B4_CM127G_wavy-ring-crystal-fringe-pendant-d80-gold', en: 'Wavy crystal-fringe pendant Ø80, gold', ar: 'ثريا حلقة متموجة بشراشيب كريستال قطر 80، ذهبي' },
  { s: '01449_gold-hammered-disc-small-ring-chandelier-8-discs-3-wires', en: 'Hammered gold disc ring chandelier', ar: 'ثريا حلقة أقراص ذهبية مطروقة' },
  { s: 'B4_CM135G_gold-16-head-curved-arm-pendant', en: '16-head curved-arm pendant, sandy gold', ar: 'ثريا ١٦ رأس بأذرع منحنية، ذهبي رملي' },
];

const cv = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: !!SHOT });
R.setPixelRatio(Math.min(devicePixelRatio, 1.5));
R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1;
const S = new THREE.Scene();
S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 30);
S.add(new THREE.HemisphereLight(0x9aa2ee, 0x15143a, 0.35));
const key = new THREE.DirectionalLight(0xfff1dd, 0.9); key.position.set(1.5, 1.2, 2); S.add(key);
const rim = new THREE.DirectionalLight(0x8f9cff, 0.8); rim.position.set(-2, 0.5, -1.5); S.add(rim);
const warm = new THREE.PointLight(0xffc98a, 0, 3.5, 1.6); S.add(warm);

const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,242,220,1)'); r.addColorStop(.3, 'rgba(255,214,160,.45)'); r.addColorStop(1, 'rgba(255,200,140,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();

const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
const load = s => new Promise((res, rej) => L.load(`../models/${s}.glb`, g => res(g.scene), undefined, rej));
const items = [];
Promise.all(PIECES.map(p => load(p.s))).then(scenes => {
  scenes.forEach((m, i) => {
    const g = new THREE.Group(); g.add(m);
    const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
    m.position.sub(c);                                  // centre the piece
    const emit = [], sprites = new THREE.Group();
    m.traverse(o => { let n = o; while (n && !(n.name && /^[a-z]/i.test(n.name))) n = n.parent;
      if (o.isMesh && n && /^emit/.test(n.name)) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xffdfb0); o.material.emissiveIntensity = 0; emit.push(o); } });
    // a few soft glows spread over the lit parts
    g.updateMatrixWorld(true);
    const addGlow = v => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
      const r = Math.max(sz.x, sz.z) * 0.08; sp.scale.set(r, r, 1); sp.position.copy(v); sprites.add(sp); };
    if (emit.length >= 6) emit.forEach(o => addGlow(new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3())));
    else emit.forEach(o => { const pos = o.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 14)), v = new THREE.Vector3();
      for (let k = 0; k < pos.count; k += step) addGlow(v.clone().fromBufferAttribute(pos, k).applyMatrix4(o.matrixWorld)); });
    g.add(sprites); g.visible = false; S.add(g);
    items.push({ g, emit, sprites, size: sz, h: sz.y, w: Math.max(sz.x, sz.z) });
  });
  start();
});

const hud = document.getElementById('hud');
if (AR) document.documentElement.dir = 'rtl';
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => cl((t - a) / (b - a));
const T = 8, LOOP = T * PIECES.length, SPEED = 1.4; // about 5.7 s per piece
let shown = -1;

function pose(t) {
  const i = Math.floor(t / T) % items.length, u = t - i * T, it = items[i];
  items.forEach((x, k) => x.g.visible = k === i);
  const a = seg(u, 0, 1.0) * (1 - seg(u, T - 0.9, T - 0.05));
  cv.style.opacity = a; hud.style.opacity = a;
  if (shown !== i) { shown = i; const p = PIECES[i];
    hud.innerHTML = `<div class="t">CHIC · ${AR ? 'قطع بتنحفظ بالذاكرة' : 'the pieces a room is remembered by'}</div><div class="n"><b>0${i + 1}</b>${AR ? p.ar : p.en}</div>`; }
  it.g.rotation.y = -0.5 + u * 0.12;
  const on = seg(u, 1.4, 2.6);
  it.emit.forEach(x => x.material.emissiveIntensity = 6 * on);
  it.sprites.children.forEach((s, k) => s.material.opacity = on * (0.55 + 0.35 * Math.sin(t * 2.2 + k)));
  warm.intensity = 3.2 * on; warm.position.set(0, -it.h / 2 + it.w * 0.2, 0);
  // the whole body in the middle of the frame, the wires running up towards the canopy
  const ty = -it.h / 2 + it.w * 0.3, d = Math.max(it.w * 3.3, it.h * 1.25, 1.3);
  const th = 0.32 + 0.1 * Math.sin(u / T * Math.PI);
  cam.position.set(Math.sin(th) * d, ty - it.w * 0.12 + 0.04 * ease(seg(u, 0, T)), Math.cos(th) * d);
  cam.lookAt(0, ty + it.w * 0.32, 0);
}

function size() {
  const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h;
  if (w / h > 1.25) cam.setViewOffset(w, h, (AR ? 1 : -1) * w * 0.2, 0, w, h); else cam.clearViewOffset();
  cam.updateProjectionMatrix();
}
addEventListener('resize', size);
let t0 = null, vis = true;
document.addEventListener('visibilitychange', () => { vis = !document.hidden; });
new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(cv);
function start() {
  size();
  if (SHOT != null || STILL) { pose(SHOT != null ? +SHOT : 5); R.render(S, cam); document.body.dataset.ready = 1; return; }
  const loop = now => { requestAnimationFrame(loop); if (!vis) return; if (t0 == null) t0 = now; pose(((now - t0) / 1000 * SPEED) % LOOP); R.render(S, cam); };
  requestAnimationFrame(loop);
}
