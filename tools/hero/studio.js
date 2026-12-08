/* ARCHIC — studio stills: one real product installed in a gypsum ceiling, cut in section, light on. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const Q = new URLSearchParams(location.search);
const SLUG = Q.get('m'), VIEW = Q.get('view') || 'section', FREE = Q.has('free');
const cv = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const S = new THREE.Scene(); S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
const cam = new THREE.PerspectiveCamera(28, 1, 0.005, 20);
S.add(new THREE.HemisphereLight(0xaab2f0, 0x1a1a40, 0.45));
const key = new THREE.DirectionalLight(0xffffff, 1.0); key.position.set(0.7, -0.35, 0.8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -0.3, right: 0.3, top: 0.3, bottom: -0.3, near: 0.05, far: 3 }); key.shadow.bias = -0.0004; S.add(key);
const rim = new THREE.DirectionalLight(0x8fa0ff, 0.8); rim.position.set(-0.8, 0.3, -0.6); S.add(rim);
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,240,215,1)'); r.addColorStop(.25, 'rgba(255,214,160,.5)'); r.addColorStop(1, 'rgba(255,200,140,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
function beam(x, z, r0, h, r1) {
  const g = new THREE.CylinderGeometry(r0, r1, h, 48, 1, true); g.translate(0, -h / 2, 0);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(0xffd9a0) } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = -position.y/${h.toFixed(3)}; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 col; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float e = pow(abs(dot(vN,vV)),1.6); float f = pow(1.-clamp(vY,0.,1.),2.2); vec3 c = col*e*f*.3; gl_FragColor = vec4(c, clamp(max(c.r,max(c.g,c.b)),0.,1.)); }` });
  const b = new THREE.Mesh(g, m); b.position.set(x, -0.004, z); S.add(b);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .8 }));
  sp.scale.set(r0 * 3.2, r0 * 3.2, 1); sp.position.set(x, -0.006, z); S.add(sp);
  const l = new THREE.SpotLight(0xffd7a0, 2.5, 2, 0.55, 0.6, 1.3); l.position.set(x, -0.005, z); l.target.position.set(x, -1, z); S.add(l, l.target);
}
new GLTFLoader().load(`../../${SLUG}/model.glb`, g => {
  const m = g.scene; m.rotation.x = Math.PI;
  if (/FR047/.test(SLUG)) m.traverse(o => { if (/^clip[01]/.test(o.name)) { const h = o.children[0] && o.children[0].children[0]; if (h) h.rotation.z = -52.7 * Math.PI / 180; } }); m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); S.add(m); m.updateMatrixWorld(true);
  const parts = {}; m.traverse(o => { if (!o.isMesh) return; let n = o; while (n && !(n.name && /^[a-z]/i.test(n.name))) n = n.parent; const k = (n && n.name || '').replace(/__\d+$/, '');
    const b = new THREE.Box3().setFromObject(o); (parts[k] = parts[k] || []).push(b); });
  const union = arr => arr.reduce((a, b) => a.union(b), new THREE.Box3());
  const body = union(parts.body || [new THREE.Box3().setFromObject(m)]), all = new THREE.Box3().setFromObject(m);
  const hx = (body.max.x - body.min.x) / 2, hz = (body.max.z - body.min.z) / 2, H = all.max.y;
  // the opening(s) the light comes out of
  const op = parts.emit || parts.liner || parts.cone || parts.ring || parts.body;
  const ob = union(op.map(b => b.clone())); const ow = ob.max.x - ob.min.x;
  const centers = ow > 0.12 ? [-(ow / 4), ow / 4] : [0];
  const orad = Math.min((ob.max.z - ob.min.z), ow / centers.length) * 0.38;
  if (!FREE) {
    // gypsum board, cut through the middle so its section shows
    const BT = 0.0125, Y0 = 0.003, round = Math.abs(hx - hz) < 0.15 * hx;
    const sh = new THREE.Shape(), W = Math.max(0.35, hx * 6), D = Math.max(0.25, hz * 5);
    if (round) { const r = Math.min(hx, hz) * 0.93; sh.moveTo(-W, 0); sh.lineTo(-r, 0); sh.absarc(0, 0, r, Math.PI, 0, true); sh.lineTo(W, 0); }
    else { const rx = hx * 0.93, rz = hz * 0.9; sh.moveTo(-W, 0); sh.lineTo(-rx, 0); sh.lineTo(-rx, rz); sh.lineTo(rx, rz); sh.lineTo(rx, 0); sh.lineTo(W, 0); }
    sh.lineTo(W, D); sh.lineTo(-W, D); sh.lineTo(-W, 0);
    const bg = new THREE.ExtrudeGeometry(sh, { depth: BT, bevelEnabled: false, curveSegments: 64 }); bg.rotateX(-Math.PI / 2); bg.translate(0, Y0, 0);
    const board = new THREE.Mesh(bg, [new THREE.MeshStandardMaterial({ color: 0xece8e1, roughness: .93, envMapIntensity: .5 }), new THREE.MeshStandardMaterial({ color: 0xc9bfb0, roughness: 1, envMapIntensity: .45 })]);
    board.castShadow = board.receiveShadow = true; S.add(board);
  }
  centers.forEach(x => beam(x, 0, orad, 0.6, orad * 5));
  const size = Math.max(hx * 2, H * 1.6, 0.1);
  if (VIEW === 'below') { cam.position.set(size * 1.1, -size * 2.3, size * 2.2); cam.lookAt(0, H * 0.1, -0.01); }
  else if (FREE) { cam.position.set(size * 1.7, -size * 0.2, size * 2.1); cam.lookAt(0, -H * 0.1 + H * 0.5, 0); }
  else { cam.position.set(size * 1.45, -size * 0.75, size * 2.25); cam.lookAt(0, H * 0.18 - size * 0.12, -0.01); }
  R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
  R.render(S, cam); document.body.dataset.ready = 1;
});
