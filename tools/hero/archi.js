/* ARCHIC — ARCHI banner. A building edge in section: a soffit with the recessed downlight and the linear profile,
   a stone facade washed by the linear wall washer, and the garden post on the terrace.
   Every product is its own 3D model, at its real size; only the building around them is drawn. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const Q = new URLSearchParams(location.search);
const AR = Q.get('lang') === 'ar';
const STILL = Q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHOT = Q.get('t');
const M = s => `../models/${s}.glb`;

const cv = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: !!SHOT });
R.setPixelRatio(Math.min(devicePixelRatio, 1.5));
R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const S = new THREE.Scene();
const ENV = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
S.environment = ENV;
const cam = new THREE.PerspectiveCamera(28, 1, 0.01, 30);

S.add(new THREE.HemisphereLight(0x8d95e0, 0x10102a, 0.11));
const key = new THREE.DirectionalLight(0xdfe4ff, 0.22); key.position.set(1.2, 0.6, 1.6); S.add(key);
const rim = new THREE.DirectionalLight(0x8fa0ff, 0.4); rim.position.set(-1.2, 0.4, -0.4); S.add(rim);

// ---------- building (plain, white-model style) ----------
const BT = 0.0125, HOLE = 0.046, Y0 = 0.0015, BACK = -0.34, GROUND = -1.02;
const LIN_X = 0.34, LIN_W = 0.042, LIN_L = 0.236;
const sh = new THREE.Shape();
sh.moveTo(-0.34, 0); sh.lineTo(-HOLE, 0); sh.absarc(0, 0, HOLE, Math.PI, 0, true);
sh.lineTo(LIN_X - LIN_W / 2, 0); sh.lineTo(LIN_X - LIN_W / 2, LIN_L); sh.lineTo(LIN_X + LIN_W / 2, LIN_L); sh.lineTo(LIN_X + LIN_W / 2, 0);
sh.lineTo(1.6, 0); sh.lineTo(1.6, -BACK); sh.lineTo(-0.34, -BACK); sh.lineTo(-0.34, 0);
const bg = new THREE.ExtrudeGeometry(sh, { depth: BT, bevelEnabled: false, curveSegments: 64 });
bg.rotateX(-Math.PI / 2); bg.translate(0, Y0, 0);
const plaster = new THREE.MeshStandardMaterial({ color: 0xe6e1d9, roughness: 0.93, envMapIntensity: 0.18 });
const cut = new THREE.MeshStandardMaterial({ color: 0xb9ae9e, roughness: 1, envMapIntensity: 0.15 });
const board = new THREE.Mesh(bg, [plaster, cut]); board.castShadow = board.receiveShadow = true; S.add(board);
// slab above the board (the structure the soffit hangs from), drawn as a thin dark band in section
const slab = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.05, -BACK), new THREE.MeshStandardMaterial({ color: 0x232250, roughness: 1, envMapIntensity: 0 }));
slab.position.set(0.63, 0.135, BACK / 2);

// stone facade: a bump map of courses and grain, so grazing light shows it
function stoneTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
  const img = g.getImageData(0, 0, 512, 512), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = 128 + (Math.random() - .5) * 60; d[i] = d[i + 1] = d[i + 2] = n; }
  g.putImageData(img, 0, 0);
  g.fillStyle = 'rgba(20,20,20,.9)'; for (let y = 0; y < 512; y += 64) g.fillRect(0, y, 512, 3);
  for (let r = 0; r < 8; r++) for (let x = (r % 2) * 90; x < 512; x += 180) g.fillRect(x, r * 64, 3, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1.35); return t;
}
const stone = new THREE.MeshStandardMaterial({ color: 0xb4a999, roughness: 0.96, bumpMap: stoneTex(), bumpScale: 0.006, envMapIntensity: 0.06 });
const wall = new THREE.Mesh(new THREE.BoxGeometry(1.94, Y0 - GROUND, 0.06), stone);
wall.position.set(0.63, (Y0 + GROUND) / 2, BACK - 0.03); wall.receiveShadow = true; S.add(wall);
const ground = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.04, 1.2), new THREE.MeshStandardMaterial({ color: 0x3e3c3a, roughness: 0.9, envMapIntensity: 0.05 }));
ground.position.set(0.63, GROUND - 0.02, BACK + 0.6); ground.receiveShadow = true; S.add(ground);

// ---------- light effects ----------
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,240,215,1)'); r.addColorStop(.25, 'rgba(255,214,160,.5)'); r.addColorStop(1, 'rgba(255,200,140,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
const glow = (s) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); m.scale.set(s, s, 1); S.add(m); return m; };
function beamMesh(h, r0, r1) {
  const g = new THREE.CylinderGeometry(r0, r1, h, 48, 1, true); g.translate(0, -h / 2, 0);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { k: { value: 0 }, col: { value: new THREE.Color(0xffd9a0) } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = -position.y/${h.toFixed(3)}; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float k; uniform vec3 col; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float e = pow(abs(dot(vN,vV)),1.6); float f = pow(1.-clamp(vY,0.,1.),2.2); vec3 c = col*e*f*k*.25; gl_FragColor = vec4(c, clamp(max(c.r,max(c.g,c.b)),0.,1.)); }` });
  const b = new THREE.Mesh(g, m); S.add(b); return b;
}
function spotL(color, angle, pen, dist) { const l = new THREE.SpotLight(color, 0, dist, angle, pen, 1.3); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0006; S.add(l, l.target); return l; }

// downlight
const dBeam = beamMesh(1.0, 0.03, 0.36); dBeam.position.set(0, -0.03, 0);
const dGlow = glow(0.07); const dSpot = spotL(0xffd7a0, 0.5, 0.6, 3); dSpot.position.set(0, -0.03, 0); dSpot.target.position.set(0, -1, 0.05);
// linear
const lSpot = spotL(0xfff1dc, 1.1, 1, 2.2); lSpot.position.set(LIN_X, -0.01, -LIN_L / 2); lSpot.target.position.set(LIN_X, -1, -LIN_L / 2 + 0.05);
// wall washer (grazing up the stone)
const WX = 0.86, WZ = BACK + 0.075;
const wSpots = [-0.16, 0, 0.16].map(dx => { const l = new THREE.SpotLight(0xffe3bd, 0, 1.7, 0.62, 0.95, 1.2); l.position.set(WX + dx, GROUND + 0.03, WZ); l.target.position.set(WX + dx * 1.6, 0.25, BACK - 0.02); S.add(l, l.target); return l; });
// garden post
const PX = 1.17, PZ = BACK + 0.36;
const pSpots = [spotL(0xffd9a8, 0.9, 1, 1.4), spotL(0xffd9a8, 0.9, 1, 1.4)];
const pGlows = [glow(0.06), glow(0.06)];

// ---------- products ----------
const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
const load = s => new Promise((res, rej) => L.load(M(s), g => res(g.scene), undefined, rej));
const P = {};
const emitOf = (root, re) => { const a = []; root.traverse(o => { let n = o; while (n && !(n.name && /^[a-z]/i.test(n.name))) n = n.parent;
  if (o.isMesh && n && re.test(n.name)) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xffe2b0); o.material.emissiveIntensity = 0; a.push(o); } }); return a; };
const shadows = r => r.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
const ANG_REST = -52.7 * Math.PI / 180, ANG_FOLD = -168 * Math.PI / 180;
Promise.all([load('FR047_08453'), load('01699_black-aluminium-profile-opal-cover'), load('OM032_01642'), load('01655_black-garden-post-double-horn-arms')]).then(([d, l, w, p]) => {
  // downlight: face down, body up into the soffit
  d.rotation.x = Math.PI; shadows(d); const dg = new THREE.Group(); dg.add(d); S.add(dg);
  const clips = []; d.traverse(o => { if (/^clip[01]/.test(o.name)) { const h = o.children[0] && o.children[0].children[0]; if (h) clips.push(h); } });
  P.d = { g: dg, clips, emit: emitOf(d, /^emit/) };
  // linear profile: opal cover down, running back from the cut
  l.rotation.set(Math.PI, Math.PI / 2, 0); shadows(l); const lg = new THREE.Group(); lg.add(l); lg.position.set(LIN_X, 0, -LIN_L / 2); S.add(lg);
  P.l = { g: lg, emit: emitOf(l, /^cover/) };
  // wall washer: on the terrace at the foot of the facade, optics up
  shadows(w); const wg = new THREE.Group(); wg.add(w); w.position.y = 0.141; wg.position.set(WX, GROUND, WZ); S.add(wg);
  P.w = { g: wg, emit: emitOf(w, /^emit/) };
  // garden post
  shadows(p); const pg = new THREE.Group(); pg.add(p); p.position.y = 0.8; pg.position.set(PX, GROUND, PZ); S.add(pg);
  const em = emitOf(p, /^emit/); P.p = { g: pg, emit: em };
  start();
});

// ---------- HUD ----------
const STEPS = AR ? ['سبوت مدفون', 'إنارة خطية', 'واجهات', 'حدائق'] : ['Recessed spot', 'Linear', 'Facade', 'Outdoor'];
const hud = document.getElementById('hud');
hud.innerHTML = `<div class="t">${AR ? 'ARCHI · كل ضو بمكانه' : 'ARCHI · every light in its place'}</div><ol>${STEPS.map((s, i) => `<li><b>0${i + 1}</b>${s}</li>`).join('')}</ol>`;
const li = [...hud.querySelectorAll('li')];
if (AR) document.documentElement.dir = 'rtl';

const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const snapE = t => 1 - Math.pow(1 - t, 4);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => cl((t - a) / (b - a));
const LOOP = 22, SPEED = 1.6; // the story runs at 1.6x: one full pass in under 14 s
const CLOSE = { p: new THREE.Vector3(0.36, -0.12, 0.62), t: new THREE.Vector3(0.02, -0.06, -0.05), fov: 26 };
const WIDE = { p: new THREE.Vector3(0.98, -0.56, 2.15), t: new THREE.Vector3(0.7, -0.53, -0.14), fov: 30 };
const tmpP = new THREE.Vector3(), tmpT = new THREE.Vector3();

function setLight(o, on) { o.emit.forEach(x => x.material.emissiveIntensity = 5 * on); }
function pose(t) {
  const out = 1 - seg(t, LOOP - 1.2, LOOP - 0.1);
  cv.style.opacity = seg(t, 0, 0.9) * out;
  // 1 · spot
  const up = ease(seg(t, 0.9, 3.0)); P.d.g.position.y = -0.24 * (1 - up);
  const sn = seg(t, 3.1, 3.6); const ang = sn <= 0 ? ANG_FOLD : ANG_FOLD + (ANG_REST - ANG_FOLD) * snapE(sn); P.d.clips.forEach(c => c.rotation.z = ang);
  const dOn = seg(t, 4.0, 4.8) * out; setLight(P.d, dOn); dBeam.material.uniforms.k.value = dOn; dSpot.intensity = 4.5 * dOn; dGlow.material.opacity = .75 * dOn; dGlow.position.set(0, -0.036 + P.d.g.position.y, 0);
  // 2 · linear rises into its slot
  const lu = ease(seg(t, 6.2, 7.8)); P.l.g.position.y = -0.3 * (1 - lu); P.l.g.visible = t > 6.0;
  const lOn = seg(t, 8.0, 8.8) * out; setLight(P.l, lOn); lSpot.intensity = 3 * lOn;
  // 3 · wall washer set at the foot of the facade
  const wu = ease(seg(t, 9.4, 10.8)); P.w.g.position.z = WZ + 0.45 * (1 - wu); P.w.g.visible = t > 9.2;
  const wOn = seg(t, 11.0, 12.0) * out; setLight(P.w, wOn); wSpots.forEach(l => l.intensity = 5 * wOn);
  // 4 · garden post lowered onto the terrace
  const pu = ease(seg(t, 12.6, 14.0)); P.p.g.position.y = GROUND + 0.5 * (1 - pu); P.p.g.visible = t > 12.4;
  const pOn = seg(t, 14.2, 15.0) * out; setLight(P.p, pOn);
  S.updateMatrixWorld(true); const heads = P.p.emit.map(x => { const b = new THREE.Box3().setFromObject(x); return b.getCenter(new THREE.Vector3()); });
  pSpots.forEach((s, i) => { const h = heads[i] || heads[0]; s.position.copy(h); s.target.position.set(h.x, GROUND, h.z + 0.02); s.intensity = 3.2 * pOn; });
  pGlows.forEach((g, i) => { const h = heads[i] || heads[0]; g.position.copy(h).y -= 0.01; g.material.opacity = .6 * pOn; });
  // camera: close on the spot, then back to the whole edge of the building
  const k = ease(seg(t, 5.0, 7.2)) * (1 - ease(seg(t, LOOP - 1.2, LOOP)));
  tmpP.lerpVectors(CLOSE.p, WIDE.p, k); tmpT.lerpVectors(CLOSE.t, WIDE.t, k);
  const dr = 0.03 * Math.sin(t / LOOP * Math.PI * 2); tmpP.x += dr;
  cam.position.copy(tmpP); cam.lookAt(tmpT); cam.fov = CLOSE.fov + (WIDE.fov - CLOSE.fov) * k; size(true);
  const step = t < 5.6 ? 0 : t < 9.0 ? 1 : t < 12.3 ? 2 : 3;
  li.forEach((e, i) => e.classList.toggle('on', i === step)); hud.style.opacity = cv.style.opacity;
}

let W0 = 0, H0 = 0;
function size(keep) {
  const w = innerWidth, h = innerHeight; if (!keep || w !== W0 || h !== H0) { R.setSize(w, h, false); W0 = w; H0 = h; }
  cam.aspect = w / h; const wide = w / h > 1.25;
  if (wide) cam.setViewOffset(w, h, (AR ? 1 : -1) * w * 0.2, 0, w, h); else cam.clearViewOffset();
  cam.updateProjectionMatrix();
}
addEventListener('resize', () => size());
let t0 = null, vis = true;
document.addEventListener('visibilitychange', () => { vis = !document.hidden; });
new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(cv);
function start() {
  size();
  if (SHOT != null || STILL) { pose(SHOT != null ? +SHOT : 17); R.render(S, cam); document.body.dataset.ready = 1; return; }
  const loop = now => { requestAnimationFrame(loop); if (!vis) return; if (t0 == null) t0 = now; pose(((now - t0) / 1000 * SPEED) % LOOP); R.render(S, cam); };
  requestAnimationFrame(loop);
}
