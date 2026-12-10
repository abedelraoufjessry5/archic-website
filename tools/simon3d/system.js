// Simon hero: the complete electrical system. Power leaves the Simon breaker board, runs through the walls to the
// switches and sockets, the smart-home controls and sensors, and up to the ceiling, where the real Simon magnetic
// models (the same GLB files as their product pages) click onto the track and light up. Devices on the wall are shown
// with Simon's own product photos, so nothing is drawn: the 3D is the room and the wiring.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const H = 2.7, WZ = -0.24, ORANGE = new THREE.Color(0xf7941d);
const TRACK = { w: 0.024, codes: ['SM142', 'SM160', 'SM152', 'SM159', 'SM141'],
  pools: [['SM142', 'SM144', 'SM145', 'SM141'], ['SM158', 'SM159', 'SM160'], ['SM151', 'SM152', 'SM153', 'SM154'], ['SM158', 'SM159', 'SM160'], ['SM141', 'SM145', 'SM150']] };
const TX = -0.05;                       // track centre x
const GLOW_MATS = /opal|lens|led|diffuser|emit/i;
const easeOutBack = (t) => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const c01 = (t) => Math.max(0, Math.min(1, t));

// timeline (seconds)
const T = { board: 0.6, toWall: 3.2, wall: 4.6, toCeil: 7.4, lights: 8.8, back: 12.6, end: 14.6 };

export function mount(el, opts = {}) {
  const AR = opts.lang === 'ar', RTL = !!opts.rtl, SGN = RTL ? -1 : 1;
  const info = opts.info || {}, base = opts.base || '/3d/', img = opts.img || '/3d/real/simon/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 900px)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.25 : 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.setClearColor(0x111114, 1);
  el.appendChild(renderer.domElement);
  const ui = document.createElement('div'); ui.className = 's3-ui'; el.appendChild(ui);
  const tags = document.createElement('div'); tags.className = 's3-tags'; el.appendChild(tags);

  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x111114, 6, 13);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.2;
  scene.add(new THREE.HemisphereLight(0x9a9ab0, 0x1a1a1e, 0.45));
  const key = new THREE.DirectionalLight(0xb8b8cc, 1.5); key.position.set(1.5, 1.0, 4.0); scene.add(key);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 40);

  // ---------- room ----------
  const mWall = new THREE.MeshStandardMaterial({ color: 0x55504a, roughness: 0.95 });
  const mCeil = new THREE.MeshStandardMaterial({ color: 0x4a4a52, roughness: 0.9 });
  const mFloor = new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.5 });
  const mDark = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 1 });
  const room = new THREE.Group(); scene.add(room);
  const box = (sx, sy, sz, x, y, z, m, g = room) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); o.position.set(x, y, z); g.add(o); return o; };
  box(10, H, 0.1, 0, H / 2, WZ - 0.05, mWall);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), mFloor); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 3.6); room.add(floor);
  // ceiling with the recessed magnetic track slot
  const SL = 1.9, Tk = 0.12, w = TRACK.w, Z1 = 4.5;
  box(10, Tk, -w / 2 - WZ, 0, H + Tk / 2, (WZ - w / 2) / 2, mCeil);
  box(10, Tk, Z1 - w / 2, 0, H + Tk / 2, (Z1 + w / 2) / 2, mCeil);
  const ends = (10 - SL) / 2;
  box(ends + TX, Tk, w, -5 + (ends + TX) / 2, H + Tk / 2, 0, mCeil); box(ends - TX, Tk, w, 5 - (ends - TX) / 2, H + Tk / 2, 0, mCeil);
  box(SL, 0.004, w, TX, H + 0.05, 0, mDark);

  // ---------- Simon photos on the wall (real product images, nothing drawn) ----------
  const tl = new THREE.TextureLoader();
  const tex = (u) => new Promise((res) => tl.load(u, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, () => res(null)));
  const devices = [];       // { g, mat, glowAt, kind }
  async function photo(url, wM, pos, opt = {}) {
    const t = await tex(url); if (!t) return null;
    const a = t.image.width / t.image.height, hM = opt.h || wM / a;
    const g = new THREE.Group(); g.position.copy(pos); if (opt.rot) g.rotation.set(...opt.rot);
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.0, transparent: true, alphaTest: 0.04, emissive: new THREE.Color(1, 1, 1), emissiveMap: t, emissiveIntensity: 0 });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(wM, hM), m); p.position.z = opt.d || 0.006; g.add(p);
    if (opt.shadow !== false) { const s = new THREE.Mesh(new THREE.PlaneGeometry(wM * 1.04, hM * 1.04), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 })); s.position.set(0.004, -0.006, 0.001); g.add(s); }
    if (opt.dim) m.color.setScalar(opt.dim);
    scene.add(g); const d = { g, m, glowAt: opt.at || 0, kind: opt.kind, w: wM, h: hM, base: opt.glow ?? 0.06 }; devices.push(d); return d;
  }
  const P = (x, y, z = WZ) => new THREE.Vector3(x, y, z);
  const SW = img + 'sw/', SY = img + 'sys/';

  // the breaker board: an open flush box, Simon MCBs on the DIN rail (their photo on each module front)
  const BX = -0.2, BY = 1.75, board = new THREE.Group(); board.position.set(BX, BY, WZ); scene.add(board);
  const mBoard = new THREE.MeshStandardMaterial({ color: 0xd9d6d0, roughness: 0.7 });
  box(0.47, 0.3, 0.012, 0, 0, 0.006, mDark, board);                                    // recess back
  [[0.49, 0.02, 0, 0.15], [0.49, 0.02, 0, -0.15], [0.02, 0.32, -0.235, 0], [0.02, 0.32, 0.235, 0]].forEach(([sx, sy, x, y]) => box(sx, sy, 0.1, x, y, 0.05, mBoard, board));
  box(0.45, 0.035, 0.01, 0, 0.01, 0.02, new THREE.MeshStandardMaterial({ color: 0x9a9aa2, metalness: 0.7, roughness: 0.35 }), board); // DIN rail
  const door = new THREE.Group(); door.position.set(-0.245, 0, 0.1); board.add(door);
  box(0.49, 0.32, 0.012, 0.245, 0, 0, mBoard, door); door.rotation.y = -1.9;
  const mcbs = [];
  // the breakers: Simon SMB65C MCBs on the rail, shown with Simon's own product photos (3P, 2P, then 1P)
  { const row = [['mcb-3p', 0.093], ['mcb-2p', 0.077], ['mcb', 0.06], ['mcb', 0.06], ['mcb', 0.06], ['mcb', 0.06]];
    let x = -row.reduce((a, r) => a + r[1], 0) / 2;
    row.forEach(([f, wM], i) => { photo(SY + f + '.webp', wM, P(BX + x + wM / 2, BY + 0.01, WZ + 0.06), { kind: 'mcb', at: T.board + 0.25 * i, shadow: false, glow: 0.12 }); x += wM; }); }

  // ---------- wiring in the walls: glowing runs that carry the power from the board ----------
  const runs = [];
  const flowMat = (t0, t1) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.NormalBlending,
    uniforms: { uT: { value: 0 }, uP: { value: 0 }, uC: { value: ORANGE } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform float uT; uniform float uP; uniform vec3 uC; varying vec2 vU;' +
      'void main(){ float on = step(vU.x, uP); float head = on * smoothstep(uP - 0.05, uP, vU.x);' +
      ' float dash = 0.5 + 0.5 * sin((vU.x * 60.0 - uT * 7.0));' +
      ' vec3 c = mix(vec3(0.16, 0.12, 0.09), uC * (1.1 + 0.9 * dash * dash + 3.0 * head), on);' +
      ' gl_FragColor = vec4(c, mix(0.55, 0.9, on)); }',
  });
  function run(pts, t0, t1, r = 0.006) {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.02);
    const m = flowMat(); const g = new THREE.TubeGeometry(curve, Math.max(40, pts.length * 24), r, 6, false);
    const o = new THREE.Mesh(g, m); scene.add(o);
    // the conduit itself, always visible: a dark chase cut in the wall
    runs.push({ m, t0, t1 }); return o;
  }
  const z = WZ + 0.004;
  // board -> down to the switches row, along the plates, then the smart controls
  run([P(-0.36, BY - 0.16, z), P(-0.36, 1.16, z)], T.toWall, T.wall - 0.4);
  run([P(-0.36, 1.16, z), P(0.12, 1.16, z)], T.wall - 0.4, T.wall + 0.3);
  run([P(0.12, 1.16, z), P(0.3, 1.16, z)], T.wall + 0.3, T.wall + 0.6);
  // board -> down the wall and out across the floor to the floor box
  run([P(BX + 0.245, BY - 0.1, z), P(0.48, BY - 0.1, z), P(0.48, 0.06, z), P(0.42, 0.003, WZ + 0.1), P(0.12, 0.003, 0.48), P(0.04, 0.003, 0.52)], T.toWall + 0.3, T.wall + 1.2, 0.005);
  // board -> up the wall to the ceiling: the track feed, the PIR on the wall and the smoke alarm on the ceiling
  run([P(BX, BY + 0.16, z), P(BX, H - 0.06, z), P(BX, H - 0.004, WZ + 0.02), P(BX, H - 0.004, 0)], T.toCeil, T.lights);
  run([P(BX, H - 0.06, z), P(0.45, H - 0.06, z)], T.toCeil + 0.4, T.lights + 0.4);
  run([P(BX, H - 0.004, WZ + 0.02), P(-0.55, H - 0.004, 0.6)], T.toCeil + 0.4, T.lights + 0.2, 0.005);

  // ---------- the Simon devices (photos) ----------
  const plates = [['M7-finish1', -0.36], ['S20-space-grey', -0.24], ['E35-white', -0.12], ['i6-white', 0.0]];
  plates.forEach(([f, x], i) => photo(SW + f + '.webp', 0.088, P(x, 1.16), { kind: 'sw', at: T.wall - 0.3 + i * 0.12, d: 0.014 }));
  photo(SW + 'i7-smart-white.webp', 0.088, P(0.12, 1.16), { kind: 'smart', at: T.wall + 0.3, d: 0.014 });
  photo(SY + 'simpad86.webp', 0.088, P(0.3, 1.16), { kind: 'smart', at: T.wall + 0.6, d: 0.012 });
  photo(SY + 'floorbox.webp', 0.16, P(0.0, 0.004, 0.56), { kind: 'sw', at: T.wall + 1.2, rot: [-Math.PI / 2, 0, 0], shadow: false, d: 0, glow: 0.0, dim: 0.5 });
  photo(SY + 'pir.webp', 0.05, P(0.45, H - 0.1), { kind: 'sensor', at: T.lights + 0.4, d: 0.03 });
  photo(SY + 'smoke.webp', 0.1, P(-0.55, H - 0.056, 0.6), { kind: 'sensor', at: T.lights + 0.2, rot: [0, 0, Math.PI], shadow: false, d: 0 });
  // sensor pulses: rings that spread from each sensor once it has power
  const rings = [];
  [[P(0.45, H - 0.1, WZ + 0.04), 0], [P(-0.55, H - 0.01, 0.6), 1]].forEach(([p, flat], i) => {
    const m = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const o = new THREE.Mesh(new THREE.RingGeometry(0.07, 0.075, 48), m); if (flat) o.rotation.x = Math.PI / 2; o.position.copy(p); scene.add(o); rings.push({ o, m, at: T.lights + 0.6 + i * 0.4 });
  });

  // ---------- the magnetic track: real Simon models ----------
  const loader = new GLTFLoader(), cache = {};
  const load = (c) => cache[c] || (cache[c] = new Promise((res, rej) => loader.load(base + encodeURIComponent(c) + '/model.glb', (g) => res(g.scene), undefined, rej)));
  const rigOf = (c) => fetch(base + encodeURIComponent(c) + '/rig.json').then((r) => r.ok ? r.json() : {}).catch(() => ({}));
  const lights = []; for (let i = 0; i < 5; i++) { const s = new THREE.SpotLight(0xffffff, 0, 7, 0.4, 0.6, 1.6); scene.add(s); scene.add(s.target); lights.push(s); }
  const CCT = new THREE.Color(1.0, 0.72, 0.45);
  let pieces = [], built = false;
  function piece(code, src, rig) {
    const root = new THREE.Group(), inner = src.clone(true), glow = [], mats = [];
    inner.traverse((o) => { if (!o.isMesh) return; const m = o.material.clone(); o.material = m; mats.push(m);
      let p = o, em = GLOW_MATS.test(m.name || ''); while (p && !em) { if (/^emit/.test(p.name || '')) em = true; p = p.parent; }
      if (em) { m.emissive = new THREE.Color(1, 1, 1); m.emissiveIntensity = 0; glow.push(m); } });
    if (!rig.hang) inner.rotation.x = Math.PI;
    root.add(inner); root.updateMatrixWorld(true);
    let bx = new THREE.Box3().setFromObject(inner);
    if (bx.max.z - bx.min.z > bx.max.x - bx.min.x + 0.02) { inner.rotation.y = Math.PI / 2; root.updateMatrixWorld(true); bx = new THREE.Box3().setFromObject(inner); }
    let top = -Infinity; inner.traverse((o) => { if (o.isMesh) { let p = o, ad = false; while (p) { if (/^adapter/.test(p.name || '')) ad = true; p = p.parent; } if (!ad) top = Math.max(top, new THREE.Box3().setFromObject(o).max.y); } });
    if (!isFinite(top)) top = bx.max.y;
    inner.position.y -= top; inner.position.x -= (bx.min.x + bx.max.x) / 2; inner.position.z -= (bx.min.z + bx.max.z) / 2;
    root.updateMatrixWorld(true); bx = new THREE.Box3().setFromObject(inner);
    let emitY = bx.min.y; const eb = new THREE.Box3(); let any = false; inner.traverse((o) => { if (o.isMesh && glow.indexOf(o.material) >= 0) { eb.expandByObject(o); any = true; } }); if (any) emitY = eb.min.y;
    const kind = (info[code] || {}).kind || '';
    return { code, root, mats, glow, width: bx.max.x - bx.min.x, emitY, beam: /Spots/.test(kind) ? 0.26 : 0.95, power: /Spots/.test(kind) ? 30 : 5, x: 0, t0: 0, on: 0 };
  }
  async function buildTrack() {
    const used = new Set();
    const pick = TRACK.pools.map((pool, i) => { const ok = pool.filter((c) => !Object.keys(info).length || info[c]); const free = ok.filter((c) => !used.has(c)); const from = free.length ? free : ok.length ? ok : [TRACK.codes[i]]; const c = from[Math.floor(Math.random() * from.length)]; used.add(c); return c; });
    const got = await Promise.all(pick.map(async (c, i) => { try { return [c, await load(c), await rigOf(c)]; } catch (e) { const d = TRACK.codes[i]; return [d, await load(d), await rigOf(d)]; } }));
    const list = got.map(([c, s, r]) => piece(c, s, r));
    const gap = 0.14, total = list.reduce((a, p) => a + p.width, 0) + gap * (list.length - 1);
    let x = TX - total / 2; list.forEach((p, i) => { p.x = x + p.width / 2; x += p.width + gap; p.t0 = T.lights + i * 0.45; p.root.position.set(p.x, H, 0); scene.add(p.root);
      const L = lights[i]; L.angle = p.beam; L.penumbra = p.beam > 0.5 ? 1 : 0.4; L.position.set(p.x, H + p.emitY - 0.01, 0); L.target.position.set(p.x, 0, 0.3); });
    return list;
  }

  // ---------- tags: the four parts of the system ----------
  // each tag sits at the outer side of its part: to the right in English, to the left in Arabic
  const PARTS = [
    { k: 'pro', at: T.board + 0.6, p: P(BX + 0.26 * SGN, BY + 0.12, WZ + 0.05), t: AR ? 'الحماية' : 'Protection', s: AR ? 'قواطع Simon MCB' : 'Simon MCB breakers', go: 'SIX|Wiring devices & protection' },
    { k: 'sw', at: T.wall + 0.2, p: P(RTL ? 0.04 : -0.4, 1.03, WZ + 0.05), t: AR ? 'سويتشات وبرايز' : 'Switches & sockets', s: 'M7 · S20 · E35 · i6', go: 'sw' },
    { k: 'smart', at: T.wall + 0.8, p: P(RTL ? 0.08 : 0.08, 1.33, WZ + 0.05), t: AR ? 'سمارت هوم' : 'Smart home', s: AR ? 'i7 Smart · Simpad · حسّاسات' : 'i7 Smart · Simpad · sensors', go: 'SIX|Smart home' },
    { k: 'light', at: T.lights + 1.6, p: P(TX + 0.3 * SGN, H - 0.12, 0.05), t: AR ? 'إنارة' : 'Lighting', s: AR ? 'مسار مغناطيسي · سبوتات · ستريب' : 'Magnetic track · spots · strips', go: 'SM|' },
  ];
  tags.innerHTML = PARTS.map((q, i) => '<a class="s3-tag s3-part" href="#/simon" data-i="' + i + '" data-si-go="' + q.go + '"><b>' + (i + 1) + '</b><span><em>' + q.t + '</em><small>' + q.s + '</small></span></a>').join('');

  // ---------- camera: a short tour, then the whole room ----------
  const K = {
    all: { t: new THREE.Vector3(-0.05, 1.38, 0.2), o: [0.15, -0.12], p: new THREE.Vector3(0.49, 1.67, 4.61) },
    board: { t: new THREE.Vector3(-0.2, 1.7, -0.2), o: [0.17, -0.1], p: new THREE.Vector3(0.15, 1.83, 1.76) },
    wall: { t: new THREE.Vector3(-0.03, 1.2, -0.2), o: [0.2, -0.1], p: new THREE.Vector3(0.23, 1.34, 2.04) },
    ceil: { t: new THREE.Vector3(-0.05, 2.35, 0.1), o: [0.15, -0.08], p: new THREE.Vector3(0.35, 1.55, 2.55) },
  };
  const SHOTS = [[0, 'all', 'board'], [T.board + 0.2, 'board', 'board'], [T.toWall, 'board', 'wall'], [T.wall + 0.3, 'wall', 'wall'], [T.toCeil - 0.6, 'wall', 'ceil'], [T.lights + 0.2, 'ceil', 'ceil'], [T.back, 'ceil', 'all']];
  const oOf = (q) => q.o[RTL ? 1 : 0]; let camO = 0;
  const camT = new THREE.Vector3(), camP = new THREE.Vector3(), tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  let fly = null;     // a tag click flies the camera to its part
  let dragAz = 0, dragEl = 0, drag = null;
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('.s3-ui,.s3-tag')) return; drag = { x: e.clientX, y: e.clientY, a: dragAz, b: dragEl }; el.setPointerCapture(e.pointerId); el.classList.add('grab'); });
  el.addEventListener('pointermove', (e) => { if (!drag) return; dragAz = Math.max(-0.6, Math.min(0.6, drag.a - (e.clientX - drag.x) * 0.004)); dragEl = Math.max(-0.15, Math.min(0.2, drag.b + (e.clientY - drag.y) * 0.003)); });
  const endDrag = () => { drag = null; el.classList.remove('grab'); }; el.addEventListener('pointerup', endDrag); el.addEventListener('pointercancel', endDrag);
  function shotAt(t) {
    let s = SHOTS[0], n = null; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) { s = SHOTS[i]; n = SHOTS[i + 1]; }
    const a = K[s[1]], b = K[s[2]]; const dur = n ? n[0] - s[0] : 2.0; const k = ease(c01((t - s[0]) / Math.min(dur, 2.0)));
    camT.lerpVectors(a.t, b.t, k); camP.lerpVectors(a.p, b.p, k); camO = oOf(a) + (oOf(b) - oOf(a)) * k;
  }
  function placeCamera(t) {
    if (fly) { const k = ease(c01((clock - fly.t0) / 1.4)); tmpA.lerpVectors(fly.ft, K[fly.to].t, k); tmpB.lerpVectors(fly.fp, K[fly.to].p, k); camT.copy(tmpA); camP.copy(tmpB); camO = fly.fo + (oOf(K[fly.to]) - fly.fo) * k; }
    else shotAt(Math.min(t, T.end + 1));
    if (!drag) { dragAz *= 0.985; dragEl *= 0.985; }
    const idle = t > T.end ? (reduce ? 0 : 0.07 * Math.sin((t - T.end) * 0.12)) : 0;
    const off = camP.clone().sub(camT), r = off.length(); let az = Math.atan2(off.x, off.z) + dragAz + idle, elv = Math.asin(off.y / r) + dragEl;
    const fit = Math.pow(Math.max(1, 1.35 / (W / Hh)), 0.9);
    camera.position.set(camT.x + r * fit * Math.sin(az) * Math.cos(elv), camT.y + r * fit * Math.sin(elv), camT.z + r * fit * Math.cos(az) * Math.cos(elv));
    if (RTL) camera.position.x = 2 * camT.x - camera.position.x;
    camera.lookAt(camT);
    camera.setViewOffset(W, Hh, small ? 0 : -W * camO, 0, W, Hh);
  }
  tags.addEventListener('click', (e) => {
    const a = e.target.closest('.s3-part'); if (!a) return; const q = PARTS[+a.dataset.i];
    // fly there, and let the page scroll to that part of the range (the page handles data-si-go)
    if (clock < T.end) seekTo(T.end + 0.1);
    fly = { t0: clock, ft: camT.clone(), fp: camP.clone(), fo: camO, to: q.k === 'pro' ? 'board' : q.k === 'light' ? 'ceil' : 'wall' };
    setTimeout(() => { fly = null; manualAll(); }, 6000);
  });
  function manualAll() { /* back to the whole room on the next idle frame */ }

  // ---------- frame ----------
  let clock = 0;
  function update(dt) {
    clock += dt; const t = clock;
    runs.forEach((r) => { r.m.uniforms.uT.value = t; r.m.uniforms.uP.value = c01((t - r.t0) / (r.t1 - r.t0)) * 1.02; });
    mcbs.forEach((b) => { const k = c01((t - b.at) / 0.25); b.m.position.z = 0.045 + 0.004 * Math.sin(Math.PI * k); if (b.mat.emissiveIntensity !== undefined) b.mat.emissiveIntensity = 0.12 * k; });
    devices.forEach((d) => { const k = c01((t - d.glowAt) / 0.5); d.m.emissiveIntensity = d.base * k + 0.25 * Math.max(0, 1 - Math.abs(t - d.glowAt - 0.35) * 2.5) * k; });
    rings.forEach((r) => { if (t < r.at) { r.m.opacity = 0; return; } const ph = ((t - r.at) % 1.8) / 1.8; r.o.scale.setScalar(1 + ph * 4); r.m.opacity = 0.7 * (1 - ph); });
    pieces.forEach((p, i) => {
      const k = c01((t - p.t0) / 0.85), e = easeOutBack(k);
      const y = H - 0.55 * (1 - e), zz = 0.28 * (1 - ease(k)), tilt = 0.35 * (1 - ease(k)), op = c01(k * 3);
      const s = t - p.t0 - 0.85, on = s < 0 ? 0 : s < 0.12 ? 1.8 * (s / 0.12) : Math.max(1, 1.8 - (s - 0.12) * 2.2);
      p.root.position.set(p.x, y, zz); p.root.rotation.z = tilt * (i % 2 ? 1 : -1); p.root.visible = k > 0;
      p.mats.forEach((m) => { const tr = op < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = op; });
      p.glow.forEach((m) => { m.emissive.copy(CCT); m.emissiveIntensity = 2.2 * on; });
      const L = lights[i]; if (L) { L.color.copy(CCT); L.intensity = p.power * Math.min(on, 1.4); L.position.y = y + p.emitY - 0.01; }
    });
    const all = c01((t - T.lights - 2) / 1.5); key.intensity = 1.5 - 0.5 * all;
  }
  function placeTags(w, h) {
    const els = tags.children, v = new THREE.Vector3();
    for (let i = 0; i < els.length; i++) { const q = PARTS[i]; v.copy(q.p).project(camera); const vis = clock > q.at && v.z < 1;
      els[i].style.transform = 'translate(' + ((v.x * 0.5 + 0.5) * w) + 'px,' + ((-v.y * 0.5 + 0.5) * h) + 'px) translate(' + (RTL ? '-100%' : '0') + ',-50%)';
      els[i].style.opacity = vis ? c01((clock - q.at) / 0.5) : 0; els[i].style.pointerEvents = vis ? 'auto' : 'none'; }
  }
  function seekTo(t) { const st = 1 / 30; while (clock < t) update(st); }
  ui.innerHTML = '<button type="button" class="s3-re" data-s3-re="1" title="' + (AR ? 'إعادة' : 'Replay') + '" aria-label="' + (AR ? 'إعادة' : 'Replay') + '"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>';
  ui.addEventListener('click', (e) => { if (e.target.closest('[data-s3-re]')) { clock = 0; fly = null; } });

  // ---------- post ----------
  let W = 1, Hh = 1;
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.6, 0.6, 0.85); composer.addPass(bloom); composer.addPass(new OutputPass());
  function resize() { const r = el.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); Hh = Math.max(1, Math.round(r.height));
    renderer.setSize(W, Hh, false); composer.setSize(W, Hh); bloom.setSize(W, Hh); camera.aspect = W / Hh; camera.updateProjectionMatrix();
    camera.setViewOffset(W, Hh, small ? 0 : -W * camO, 0, W, Hh); }
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  let raf = 0, last = 0, visible = true, dead = false;
  const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) loop(); }, { threshold: 0.01 }); io.observe(el);
  function frame(now) { raf = 0; if (dead) return; if (!el.isConnected) return dispose();
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; if (built) update(dt); placeCamera(clock); composer.render(); placeTags(W, Hh); loop(); }
  function loop() { if (!raf && visible && !document.hidden && !dead) raf = requestAnimationFrame(frame); }
  const onVis = () => { last = 0; loop(); }; document.addEventListener('visibilitychange', onVis);
  function dispose() { dead = true; if (raf) cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis);
    composer.dispose && composer.dispose(); rt.dispose(); renderer.dispose(); pmrem.dispose(); }
  const api = { ready: () => built, seek(t) { clock = 0; fly = null; seekTo(t); placeCamera(clock); composer.render(); placeTags(W, Hh); }, dispose };
  buildTrack().then((l) => { pieces = l; built = true; const sk = +(new URLSearchParams(location.search).get('s3seek') || 0); if (reduce) seekTo(T.end + 0.5); else if (sk) seekTo(sk); el.classList.add('ready'); loop(); }).catch(() => { built = true; loop(); });
  return api;
}
