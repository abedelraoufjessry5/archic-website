/* ARCHIC — ARCHI banner: the real deep-cone downlight (FR047) installed in a ceiling, shown in section.
   Cut · Insert · Clip · Light. Every part shown is the product's own 3D model; the ceiling is a plain gypsum board. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const Q = new URLSearchParams(location.search);
const AR = Q.get('lang') === 'ar';
const STILL = Q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHOT = Q.get('t');                       // render one moment (for checks)
const MODEL = '../../FR047_08453/model.glb';

const cv = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: !!SHOT });
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.outputEncoding = THREE.sRGBEncoding;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;

const S = new THREE.Scene();
const pm = new THREE.PMREMGenerator(R);
const ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture; S.environment = ENV;

const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
const TARGET = new THREE.Vector3(0, -0.055, -0.03);

// light
const hemi = new THREE.HemisphereLight(0xaab2f0, 0x1a1a40, 0.45); S.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(0.7, -0.35, 0.8); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 0.1; key.shadow.camera.far = 3;
Object.assign(key.shadow.camera, { left: -0.4, right: 0.4, top: 0.4, bottom: -0.4 }); key.shadow.bias = -0.0004; S.add(key);
const rim = new THREE.DirectionalLight(0x8fa0ff, 0.9); rim.position.set(-0.8, 0.3, -0.6); S.add(rim);

// gypsum board, cut through the hole so its section shows
const BT = 0.0125, HOLE = 0.046, Y0 = 0.0015, WALLZ = 0.42;
const sh = new THREE.Shape();
sh.moveTo(-0.24, 0); sh.lineTo(-HOLE, 0); sh.absarc(0, 0, HOLE, Math.PI, 0, true); sh.lineTo(0.5, 0); sh.lineTo(0.5, WALLZ); sh.lineTo(-0.24, WALLZ); sh.lineTo(-0.24, 0);
const bg = new THREE.ExtrudeGeometry(sh, { depth: BT, bevelEnabled: false, curveSegments: 64 });
bg.rotateX(-Math.PI / 2); bg.translate(0, Y0, 0);
// flip so the shape's +y runs to -z (behind the cut)
bg.scale(1, 1, 1);
const faceMat = new THREE.MeshStandardMaterial({ color: 0xece8e1, roughness: 0.93, envMapIntensity: 0.55 });
const cutMat = new THREE.MeshStandardMaterial({ color: 0xc9bfb0, roughness: 1, envMapIntensity: 0.5 });
const board = new THREE.Mesh(bg, [faceMat, cutMat]); board.receiveShadow = true; board.castShadow = true; S.add(board);
// paper skins on the cut face
const skin = new THREE.MeshStandardMaterial({ color: 0xfbfaf7, roughness: 0.8, transparent: true });

// beam
const beamH = 1.1, beamR = 0.42;
const beamG = new THREE.CylinderGeometry(0.03, beamR, beamH, 64, 1, true); beamG.translate(0, -beamH / 2, 0);
const beamM = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { k: { value: 0 }, col: { value: new THREE.Color(0xffd9a0) } },
  vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV;
    void main(){ vY = -position.y / ${beamH.toFixed(3)}; vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform float k; uniform vec3 col; varying float vY; varying vec3 vN; varying vec3 vV;
    void main(){ float edge = pow(abs(dot(vN, vV)), 1.6); float fall = pow(1.-clamp(vY,0.,1.), 2.2);
      vec3 c = col * edge * fall * k * .55; gl_FragColor = vec4(c * .45, clamp(max(c.r, max(c.g, c.b)), 0., 1.)); }`
});
const beam = new THREE.Mesh(beamG, beamM); beam.position.y = -0.03; S.add(beam);
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,240,215,1)'); r.addColorStop(.25, 'rgba(255,214,160,.55)'); r.addColorStop(1, 'rgba(255,200,140,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
glow.scale.set(0.075, 0.075, 1); S.add(glow);
const spot = new THREE.SpotLight(0xffd7a0, 0, 3, 0.5, 0.6, 1.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0005; spot.position.set(0, -0.03, 0); spot.target.position.set(0, -1, 0); S.add(spot, spot.target);

// fixture
const rig = new THREE.Group(); S.add(rig);
let clips = [], lens = [], mats = [];
const ANG_REST = -52.7 * Math.PI / 180, ANG_FOLD = -168 * Math.PI / 180;
new GLTFLoader().load(MODEL, g => {
  const m = g.scene; m.rotation.x = Math.PI;            // face down, body up into the ceiling
  m.traverse(o => {
    if (o.isMesh) { o.castShadow = o.receiveShadow = true; const mm = o.material; if (mm && mm.isMeshStandardMaterial) { mm.envMap = ENV; mm.envMapIntensity = 1.1; mm.needsUpdate = true; } }
    if (/^emit/.test(o.name)) o.traverse(x => x.isMesh && lens.push(x));
  });
  // the clip's hinge is the node carrying the tilt (child of the pin offset)
  m.traverse(o => { if (/^clip[01]/.test(o.name)) { const hinge = o.children[0] && o.children[0].children[0]; if (hinge) clips.push(hinge); } });
  lens.forEach(x => { x.material = x.material.clone(); x.material.emissive = new THREE.Color(0xffe2b0); x.material.emissiveIntensity = 0; });
  rig.add(m); start();
});

// HUD
const STEPS = AR ? ['قصّ الفتحة', 'إدخال', 'تثبيت الكلبسات', 'إضاءة'] : ['Cut', 'Insert', 'Clip', 'Light'];
const hud = document.getElementById('hud');
hud.innerHTML = `<div class="t">${AR ? 'سبوت مدفون · تركيب بالكلبسات' : 'Recessed downlight · spring-clip install'}</div>
  <ol>${STEPS.map((s, i) => `<li><b>0${i + 1}</b>${s}</li>`).join('')}</ol>`;
const li = [...hud.querySelectorAll('li')];
if (AR) document.documentElement.dir = 'rtl';

const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const snapE = t => 1 - Math.pow(1 - t, 4);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => cl((t - a) / (b - a));
const LOOP = 13;

function pose(t) {
  const fadeIn = seg(t, 0, 0.9), fadeOut = 1 - seg(t, LOOP - 1.0, LOOP - 0.1);
  const a = fadeIn * fadeOut;
  const up = ease(seg(t, 1.0, 3.4));
  rig.position.y = -0.24 * (1 - up);
  const snap = seg(t, 3.55, 4.15);
  const ang = snap <= 0 ? ANG_FOLD : ANG_FOLD + (ANG_REST - ANG_FOLD) * snapE(snap);
  clips.forEach(c => c.rotation.z = ang);
  const on = seg(t, 4.6, 5.5) * fadeOut;
  lens.forEach(x => x.material.emissiveIntensity = 6 * on);
  beamM.uniforms.k.value = on; spot.intensity = 2.4 * on; glow.material.opacity = on * 0.75;
  glow.position.set(0, -0.036 + rig.position.y, 0);
  cv.style.opacity = a;
  // the cut is shown first, then the board stays
  const step = t < 1.0 ? 0 : t < 3.5 ? 1 : t < 4.5 ? 2 : 3;
  li.forEach((e, i) => e.classList.toggle('on', i === step && a > 0.05));
  hud.style.opacity = a;
  // slow drift
  const th = 0.55 + 0.10 * Math.sin(t / LOOP * Math.PI * 2);
  cam.position.set(TARGET.x + Math.sin(th) * 0.74, TARGET.y - 0.09, TARGET.z + Math.cos(th) * 0.74);
  cam.lookAt(TARGET);
}

function size() {
  const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h;
  // the banner's words sit on the left: put the ceiling on the right on wide screens
  const wide = w / h > 1.25; cam.fov = wide ? 26 : 34;
  if (wide) cam.setViewOffset(w, h, (AR ? 1 : -1) * w * 0.2, 0, w, h); else cam.clearViewOffset();
  cam.updateProjectionMatrix();
}
addEventListener('resize', size);

let t0 = null, vis = true;
document.addEventListener('visibilitychange', () => { vis = !document.hidden; });
new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(cv);
function start() {
  size();
  if (SHOT != null || STILL) { pose(SHOT != null ? +SHOT : 8); R.render(S, cam); document.body.dataset.ready = 1; return; }
  const loop = now => { requestAnimationFrame(loop); if (!vis) return; if (t0 == null) t0 = now; pose(((now - t0) / 1000) % LOOP); R.render(S, cam); };
  requestAnimationFrame(loop);
}
