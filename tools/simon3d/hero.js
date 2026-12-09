// Simon hero: the real Simon 3D models (the same GLB files as their product pages) snap into a recessed
// magnetic track in a dark ceiling and light up one by one. Classic / Ultra, 3000K / 4000K, replay.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const H = 2.7;            // ceiling height (m)
const WALL_Z = -0.24;     // the wall behind the track
const GAP = 0.15;         // space between pieces on the track
// each opening shows a fresh mix: every slot draws one real Simon piece of the same kind and about the same length,
// so the row always fits (longest mix about as long as the first set); `codes` is the fallback if a model fails to load
const SPOT_U = ['SMU12B', 'SMU53B', 'SMU54B', 'SMU13B', 'SMU14B', 'SMU15B', 'SMU16B', 'SMU17B'];
const SETS = {
  SM: { w: 0.024, codes: ['SM142', 'SM160', 'SM152', 'SM170', 'SM159', 'SM141'], ctrl: 'SM180',   // SM180: Simon Classic smart knob
    pools: [['SM142', 'SM144', 'SM145', 'SM141', 'SM150'], ['SM158', 'SM159', 'SM160'], ['SM151', 'SM152', 'SM153', 'SM154', 'SM156', 'SM157'], ['SM170', 'SM139'], ['SM158', 'SM159', 'SM160'], ['SM141', 'SM145', 'SM150']] },
  SMU: { w: 0.034, codes: ['SMU20B', 'SMU53B', 'SMU21B', 'SMU18GR', 'SMU53B', 'SMU9B'],
    pools: [['SMU20B', 'SMU9B'], SPOT_U, ['SMU21B', 'SMU10B', 'SMU11B'], ['SMU18GR', 'SMU27B', 'SMU22B'], SPOT_U, ['SMU9B', 'SMU20B']] },
};
const CCT = { 3000: new THREE.Color(1.0, 0.70, 0.42), 4000: new THREE.Color(1.0, 0.82, 0.64) };
const GLOW_MATS = /opal|lens|led|diffuser|emit/i;

const easeOutBack = (t) => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const clamp01 = (t) => Math.max(0, Math.min(1, t));

export function mount(el, opts = {}) {
  const AR = opts.lang === 'ar';
  const RTL = !!opts.rtl, SGN = RTL ? -1 : 1;     // text on the right: the scene sits on the left, mirrored
  const info = opts.info || {};               // code -> { id, label, kind }
  const base = opts.base || '/3d/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 900px)').matches;

  // ---------- renderer ----------
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.25 : 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x111114, 1);
  el.appendChild(renderer.domElement);
  const ui = document.createElement('div'); ui.className = 's3-ui'; el.appendChild(ui);
  const tags = document.createElement('div'); tags.className = 's3-tags'; el.appendChild(tags);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x111114, 4.5, 10);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.12;
  scene.add(new THREE.HemisphereLight(0x8a8aa0, 0x1a1a1e, 0.25));
  const fill = new THREE.DirectionalLight(0x9a9ab4, 1.4); fill.position.set(1.2, -2.2, 3.0); scene.add(fill);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 30);
  const target = new THREE.Vector3(0.2 * SGN, 2.08, -0.05);

  // ---------- room: ceiling with a recessed track slot, the wall behind, a floor ----------
  const mCeil = new THREE.MeshStandardMaterial({ color: 0x4a4a52, roughness: 0.9 });
  const mWall = new THREE.MeshStandardMaterial({ color: 0x48443f, roughness: 0.96 });
  const mFloor = new THREE.MeshStandardMaterial({ color: 0x1b1b1f, roughness: 0.55, metalness: 0.0 });
  const mSlot = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 1 });
  const room = new THREE.Group(); scene.add(room);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, H), mWall); wall.position.set(0, H / 2, WALL_Z); room.add(wall);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), mFloor); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 3.6); room.add(floor);
  const SLOT_L = 3.3, SLOT_D = 0.05;
  let ceilParts = [];
  function buildCeiling(w) {
    ceilParts.forEach((m) => { room.remove(m); m.geometry.dispose(); }); ceilParts = [];
    const add = (sx, sy, sz, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); room.add(m); ceilParts.push(m); };
    const T = 0.12, Z0 = WALL_Z, Z1 = 4.5, sz = 0;            // slot centred on z = 0
    add(12, T, (sz - w / 2) - Z0, 0, H + T / 2, (Z0 + sz - w / 2) / 2, mCeil);              // wall side of the slot
    add(12, T, Z1 - (sz + w / 2), 0, H + T / 2, (Z1 + sz + w / 2) / 2, mCeil);              // room side
    const ends = (12 - SLOT_L) / 2;
    add(ends, T, w, -(SLOT_L / 2 + ends / 2), H + T / 2, sz, mCeil); add(ends, T, w, SLOT_L / 2 + ends / 2, H + T / 2, sz, mCeil);
    add(SLOT_L, 0.004, w, 0, H + SLOT_D, sz, mSlot);                                          // the slot: black inside
    add(SLOT_L, SLOT_D, 0.003, 0, H + SLOT_D / 2, sz - w / 2 + 0.0015, mSlot); add(SLOT_L, SLOT_D, 0.003, 0, H + SLOT_D / 2, sz + w / 2 - 0.0015, mSlot);
  }

  // ---------- light pool (fixed count, so switching sets never recompiles shaders) ----------
  const POOL = 6, lights = [];
  for (let i = 0; i < POOL; i++) {
    const s = new THREE.SpotLight(0xffffff, 0, 7, 0.4, 0.6, 1.6); s.position.set(0, H - 0.1, 0); s.target.position.set(0, 0, 0);
    scene.add(s); scene.add(s.target); lights.push(s);
  }

  // ---------- models ----------
  const loader = new GLTFLoader(), cache = {};
  const loadCode = (code) => cache[code] || (cache[code] = new Promise((res, rej) => loader.load(base + encodeURIComponent(code) + '/model.glb', (g) => res(g.scene), undefined, rej)));
  const rigOf = (code) => fetch(base + encodeURIComponent(code) + '/rig.json').then((r) => r.ok ? r.json() : {}).catch(() => ({}));
  const rigs = {};

  function makePiece(code, src, rig) {
    const root = new THREE.Group(), inner = src.clone(true);
    const glow = [], mats = [];
    inner.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material.clone(); o.material = m; mats.push(m);
      let p = o, isEmit = GLOW_MATS.test(m.name || '');
      while (p && !isEmit) { if (/^emit/.test(p.name || '')) isEmit = true; p = p.parent; }
      if (isEmit) { m.emissive = new THREE.Color(1, 1, 1); m.emissiveIntensity = 0; glow.push(m); }
    });
    if (!rig.hang) inner.rotation.x = Math.PI;                   // light face down, the adapter up into the track
    root.add(inner); root.updateMatrixWorld(true);
    let box = new THREE.Box3().setFromObject(inner);
    if (box.max.z - box.min.z > box.max.x - box.min.x + 0.02) { inner.rotation.y = Math.PI / 2; root.updateMatrixWorld(true); box = new THREE.Box3().setFromObject(inner); }
    // the body sits just under the ceiling; anything above it (the adapter) goes up into the slot
    let bodyTop = -Infinity; inner.traverse((o) => { if (o.isMesh) { let p = o, ad = false; while (p) { if (/^adapter/.test(p.name || '')) ad = true; p = p.parent; } if (!ad) { const b = new THREE.Box3().setFromObject(o); bodyTop = Math.max(bodyTop, b.max.y); } } });
    if (!isFinite(bodyTop)) bodyTop = box.max.y;
    inner.position.y -= bodyTop; inner.position.x -= (box.min.x + box.max.x) / 2; inner.position.z -= (box.min.z + box.max.z) / 2;
    root.updateMatrixWorld(true); box = new THREE.Box3().setFromObject(inner);
    // where the light comes out: the lowest glowing part
    let emitY = box.min.y; const eb = new THREE.Box3(); let any = false;
    inner.traverse((o) => { if (o.isMesh && glow.indexOf(o.material) >= 0) { eb.expandByObject(o); any = true; } });
    if (any) emitY = eb.min.y;
    const I = info[code] || {}; const kind = I.kind || '';
    const beam = /Spots/.test(kind) ? 0.24 : /Pendant/.test(kind) ? 0.34 : 0.95;
    const power = /Spots/.test(kind) ? 30 : /Pendant/.test(kind) ? 16 : 5;
    return { code, root, mats, glow, width: box.max.x - box.min.x, drop: box.min.y, emitY, beam, power, penumbra: beam > 0.5 ? 1 : 0.4, x: 0, t0: 0, on: 0 };
  }

  // ---------- state ----------
  let main = 1, mainTo = 1, autoAt = 0, manualUntil = 0, pressT = -9;
  let sys = opts.sys === 'SMU' ? 'SMU' : 'SM', cct = 3000, pieces = [], phase = 'idle', phaseT = 0, clock = 0, built = false;
  async function buildSet(which) {
    const set = SETS[which], used = new Set();
    const pick = set.pools.map((pool, i) => { const ok = pool.filter((c) => !Object.keys(info).length || info[c]); const free = ok.filter((c) => !used.has(c)), from = free.length ? free : ok.length ? ok : [set.codes[i]];
      const c = from[Math.floor(Math.random() * from.length)]; used.add(c); return c; });
    const got = await Promise.all(pick.map(async (c, i) => { try { if (!rigs[c]) rigs[c] = await rigOf(c); return [c, await loadCode(c)]; }
      catch (e) { const d = set.codes[i]; if (!rigs[d]) rigs[d] = await rigOf(d); return [d, await loadCode(d)]; } }));
    const list = [];
    for (const [c, src] of got) list.push(makePiece(c, src, rigs[c] || {}));
    const total = list.reduce((a, p) => a + p.width, 0) + GAP * (list.length - 1);
    let x = -total / 2; list.forEach((p, i) => { p.x = x + p.width / 2; x += p.width + GAP; p.t0 = 0.5 + i * 0.62; p.root.position.set(p.x, H, 0); scene.add(p.root); });
    buildCeiling(set.w);
    list.forEach((p, i) => { const L = lights[i]; L.angle = p.beam; L.penumbra = p.penumbra; L.position.set(p.x, H + p.emitY - 0.01, 0); L.target.position.set(p.x, 0, 0); L.intensity = 0; });
    for (let i = list.length; i < POOL; i++) lights[i].intensity = 0;
    if (set.ctrl) { if (!rigs[set.ctrl]) rigs[set.ctrl] = await rigOf(set.ctrl); list.ctrl = makeCtrl(set.ctrl, await loadCode(set.ctrl), list); }
    return list;
  }
  // the switch: Simon's smart knob on the wall under the track, at hand height; it turns the track on and off
  const CTRL_Y = 1.42;
  function makeCtrl(code, src, list) {
    const root = new THREE.Group(), inner = src.clone(true), mats = [], knob = [];
    inner.traverse((o) => { if (!o.isMesh) return; const m = o.material.clone(); o.material = m; mats.push(m); let p = o; while (p) { if (/^knob/.test(p.name || '')) { knob.push(o); break; } p = p.parent; } });
    inner.rotation.x = Math.PI / 2;                                  // its top (the knob) faces the room
    root.add(inner); root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(inner);
    inner.position.set(-(box.min.x + box.max.x) / 2, -(box.min.y + box.max.y) / 2, -box.min.z);
    const kz = knob.map((o) => o.position.z);
    const sp = list[2] || list[0]; const x = sp ? sp.x : 0;          // under the middle of the track
    root.position.set(x, CTRL_Y, WALL_Z + 0.001); scene.add(root);
    const lamp = new THREE.PointLight(0xfff1dd, 0, 1.1, 2); lamp.position.set(x, CTRL_Y + 0.35, WALL_Z + 0.25); scene.add(lamp);
    return { code, root, mats, knob, kz, lamp, x, t0: (list.length ? list[list.length - 1].t0 : 0) + 0.9, pressed: 0 };
  }
  function drop(list) { list.forEach((p) => { scene.remove(p.root); p.mats.forEach((m) => m.dispose()); }); if (list.ctrl) { scene.remove(list.ctrl.root); scene.remove(list.ctrl.lamp); list.ctrl.mats.forEach((m) => m.dispose()); } }

  async function start(which, keep) {
    phase = 'out'; phaseT = 0; const old = pieces;
    const next = await buildSet(which).catch(() => null); if (!next) return;
    const wait = () => new Promise((r) => { const k = () => (phase !== 'out' || phaseT > 0.55 || !old.length) ? r() : setTimeout(k, 30); k(); });
    await wait(); drop(old); pieces = next; sys = which; phase = 'in'; phaseT = reduce ? 99 : 0; main = mainTo = 1; autoAt = 0; drawUI(); built = true;
  }

  // ---------- labels ----------
  function drawTags() {
    tags.innerHTML = pieces.map((p, i) => { const I = info[p.code] || {}; return '<a class="s3-tag" data-i="' + i + '" href="' + (I.id ? '#/p/' + encodeURIComponent(I.id) : '#/simon') + '"><b>' + p.code + '</b>' + (I.label ? '<span>' + I.label + '</span>' : '') + '</a>'; }).join('') +
      (pieces.ctrl ? '<a class="s3-tag s3-ctl" data-c="1" href="' + ((info[pieces.ctrl.code] || {}).id ? '#/p/' + encodeURIComponent(info[pieces.ctrl.code].id) : '#/simon') + '"><b>' + pieces.ctrl.code + '</b><span>' + (AR ? 'كنترول ذكي' : 'Smart knob') + '</span><i></i></a>' : '');
  }
  const v = new THREE.Vector3();
  function placeTags(w, h) {
    const els = tags.children;
    for (let i = 0; i < els.length; i++) {
      if (els[i].hasAttribute('data-c')) { const C = pieces.ctrl; if (!C) continue; v.set(C.x + 0.06 * SGN, CTRL_Y, WALL_Z + 0.04).project(camera); const k = clamp01((phaseT - C.t0 - 0.5) / 0.5);
        els[i].style.transform = 'translate(' + ((v.x * 0.5 + 0.5) * w) + 'px,' + ((-v.y * 0.5 + 0.5) * h) + 'px) translate(' + (RTL ? '-100%' : '0') + ',-50%)'; els[i].style.opacity = phase === 'out' ? 0 : k;
        els[i].classList.toggle('off', mainTo < 0.5); continue; }
      const p = pieces[+els[i].getAttribute('data-i')]; if (!p) continue;
      v.set(p.x, p.root.position.y + p.drop - 0.035, 0).project(camera);
      const vis = (phase === 'hold' || p.on > 0.6) && v.z < 1 && phase !== 'out';
      els[i].style.transform = 'translate(' + ((v.x * 0.5 + 0.5) * w) + 'px,' + ((-v.y * 0.5 + 0.5) * h) + 'px) translate(-50%,0)';
      els[i].style.opacity = vis ? (phase === 'hold' ? 1 : Math.min(1, (p.on - 0.6) * 2.5)) : 0;
    }
  }

  // ---------- controls ----------
  const TX = { SM: AR ? 'كلاسيك' : 'Classic', SMU: AR ? 'ألترا' : 'Ultra', re: AR ? 'إعادة' : 'Replay' };
  function drawUI() {
    ui.innerHTML = '<div class="s3-seg">' + ['SM', 'SMU'].map((k) => '<button type="button" data-s3-sys="' + k + '"' + (k === sys ? ' class="on"' : '') + '>Simon ' + TX[k] + '</button>').join('') + '</div>' +
      '<div class="s3-seg">' + [3000, 4000].map((k) => '<button type="button" data-s3-cct="' + k + '"' + (k === cct ? ' class="on"' : '') + '>' + k + 'K</button>').join('') + '</div>' +
      '<button type="button" class="s3-re" data-s3-re="1" title="' + TX.re + '" aria-label="' + TX.re + '"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>';
    drawTags();
  }
  ui.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s3Sys && b.dataset.s3Sys !== sys) start(b.dataset.s3Sys);
    else if (b.dataset.s3Cct) { cct = +b.dataset.s3Cct; drawUI(); }
    else if (b.dataset.s3Re) start(sys);
  });

  // ---------- camera: slow drift, drag to look around ----------
  let az0 = 0.42 * SGN, dragAz = 0, dragEl = 0, drag = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const onKnob = (e) => { const C = pieces.ctrl; if (!C || !C.root.visible) return false; const r = el.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.intersectObject(C.root, true).length > 0; };
  el.addEventListener('pointermove', (e) => { if (!drag) el.style.cursor = onKnob(e) ? 'pointer' : ''; });
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('.s3-ui,.s3-tag')) return; drag = { x: e.clientX, y: e.clientY, a: dragAz, b: dragEl, k: onKnob(e) }; el.setPointerCapture(e.pointerId); el.classList.add('grab'); });
  el.addEventListener('pointermove', (e) => { if (!drag) return; dragAz = Math.max(-0.75, Math.min(0.75, drag.a - (e.clientX - drag.x) * 0.005)); dragEl = Math.max(-0.12, Math.min(0.2, drag.b + (e.clientY - drag.y) * 0.003)); });
  const endDrag = (e) => { if (drag && drag.k && e && e.type === 'pointerup' && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 6) toggle(true); drag = null; el.classList.remove('grab'); };
  el.addEventListener('pointerup', endDrag); el.addEventListener('pointercancel', endDrag);

  function placeCamera(t) {
    if (!drag) { dragAz *= 0.985; dragEl *= 0.985; }
    const az = az0 + (reduce ? 0 : 0.16 * Math.sin(t * 0.11)) + dragAz;
    const el_ = -0.13 + (reduce ? 0 : 0.03 * Math.sin(t * 0.07)) + dragEl;
    const r = (small ? 3.3 : 3.0) * Math.pow(Math.max(1, 1.3 / (W / Hh)), 0.95);
    camera.position.set(target.x + r * Math.sin(az) * Math.cos(el_), target.y + r * Math.sin(el_), target.z + r * Math.cos(az) * Math.cos(el_));
    camera.lookAt(target);
  }

  // ---------- frame ----------
  const col = new THREE.Color();
  function toggle(manual) { mainTo = mainTo > 0.5 ? 0 : 1; pressT = clock; if (manual) manualUntil = clock + 12; }
  function update(dt) {
    clock += dt; phaseT += dt;
    const c = CCT[cct], C = pieces.ctrl;
    if (C && phase === 'hold' && !reduce && clock > manualUntil) {      // the knob keeps switching the track on and off
      if (!autoAt) autoAt = clock + 2.6;
      if (clock > autoAt) { toggle(false); autoAt = clock + (mainTo ? 3.4 : 1.9); }
    }
    const pk = clock - pressT, push = pk < 0 ? 0 : pk < 0.12 ? pk / 0.12 : Math.max(0, 1 - (pk - 0.12) / 0.2);
    if (pk > 0.1) main += (mainTo - main) * Math.min(1, dt * 9);
    if (C) {
      const k = phase === 'out' ? 0 : clamp01((phaseT - C.t0) / 0.7), e = easeInOut(k);
      C.root.position.z = WALL_Z + 0.001 + 0.12 * (1 - e); C.root.visible = phase === 'out' ? phaseT < 0.3 : k > 0;
      C.mats.forEach((m) => { const tr = e < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = e; });
      C.knob.forEach((o, i) => { o.position.z = C.kz[i] - 0.004 * push; });
      C.lamp.intensity = 0.04 * e;
    }
    pieces.forEach((p, i) => {
      let y = H, z = 0, tilt = 0, op = 1, on = p.on;
      if (phase === 'in') {
        const k = clamp01((phaseT - p.t0) / 0.85);
        const e = easeOutBack(k);
        y = H - 0.55 * (1 - e); z = 0.28 * (1 - easeInOut(k)); tilt = 0.35 * (1 - easeInOut(k)); op = clamp01(k * 3);
        const s = phaseT - p.t0 - 0.85;                                   // after the click: a short flash, then steady
        on = s < 0 ? 0 : s < 0.12 ? 1.8 * (s / 0.12) : Math.max(1, 1.8 - (s - 0.12) * 2.2);
      } else if (phase === 'out') {
        const k = clamp01(phaseT / 0.5); y = H - 0.5 * k * k; op = 1 - k; on = Math.max(0, 1 - k * 3);
      }
      on *= main; p.on = on; p.root.position.set(p.x, y, z); p.root.rotation.z = tilt * (i % 2 ? 1 : -1);
      p.mats.forEach((m) => { const tr = op < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = op; });
      p.glow.forEach((m) => { m.emissive.copy(c); m.emissiveIntensity = 2.2 * on; });
      const L = lights[i]; if (L) { L.color.copy(c); L.intensity = p.power * Math.min(on, 1.4); L.position.y = y + p.emitY - 0.01; }
    });
    col.copy(c);
  }

  // ---------- post ----------
  let W = 1, Hh = 1;
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.7, 0.9); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  function resize() {
    const r = el.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); Hh = Math.max(1, Math.round(r.height));
    renderer.setSize(W, Hh, false); composer.setSize(W, Hh); bloom.setSize(W, Hh);
    camera.aspect = W / Hh; camera.updateProjectionMatrix();
    camera.setViewOffset(W, Hh, small ? 0 : -W * (RTL ? 0.1 : 0.06) * SGN, 0, W, Hh);
  }
  const ro = new ResizeObserver(resize); ro.observe(el); resize();

  let raf = 0, last = 0, visible = true, dead = false;
  const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) loop(); }, { threshold: 0.01 }); io.observe(el);
  function frame(now) {
    raf = 0; if (dead) return;
    if (!el.isConnected) return dispose();
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
    if (phase === 'in' && pieces.length && phaseT > pieces[pieces.length - 1].t0 + 2.5) phase = 'hold';
    update(dt); placeCamera(clock); composer.render(); placeTags(W, Hh);
    loop();
  }
  function loop() { if (!raf && visible && !document.hidden && !dead) raf = requestAnimationFrame(frame); }
  const onVis = () => { last = 0; loop(); }; document.addEventListener('visibilitychange', onVis);
  function dispose() {
    dead = true; if (raf) cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis);
    drop(pieces); composer.dispose && composer.dispose(); rt.dispose(); renderer.dispose(); pmrem.dispose();
  }

  // test hook: seek to a time and draw one frame (used for screenshots)
  const api = {
    ready: () => built,
    seek(t) { phase = 'in'; phaseT = 0; clock = 0; last = 0; main = mainTo = 1; autoAt = 0; manualUntil = 0; pressT = -9; const st = 1 / 30; for (let s = 0; s < t; s += st) { if (phase === 'in' && pieces.length && phaseT > pieces[pieces.length - 1].t0 + 2.5) phase = 'hold'; update(st); } placeCamera(clock); composer.render(); placeTags(W, Hh); },
    set: (k) => start(k), cct: (k) => { cct = k; drawUI(); }, toggle: () => toggle(true), dispose,
  };
  drawUI(); start(sys).then(() => { el.classList.add('ready'); loop(); });
  return api;
}
