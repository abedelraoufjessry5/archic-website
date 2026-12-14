/* ARCHI banner, live: the planner's villa at night (/3d/planner/?hero=1). The real ARCHI pieces install themselves view by
   view (facade washers rise from the ground, canopy downlights go into their holes, the magnetic track goes into the
   salon ceiling and its modules click on) and light up; the camera moves between the views; each piece carries a tag with
   its code and name that opens its product page. Controls: lights on/off, 3000K / 4000K, replay. Nothing is drawn by hand:
   every piece is its own 3D model, at its real size. */
import * as THREE from 'three';

const DWELL = 8.5, FLY = 2.6;

export function startHero(H) {
  const { AR, T, cam, S, CAT, slotFor, install, remove, placed, tween, ease, me, assign, setCCT, toggleRoom, switchState, prodOf, nameOf, loadModel, FL, CEIL, MOBILE } = H;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const C = (room, x, z, y = CEIL) => ({ kind: 'ceiling', room, p: V3(x, y, z) });
  const G = (x, z) => ({ kind: 'ground', room: 'outdoor', p: V3(x, 0.03, z) });
  const FACADE = 'OM031_01638', WASH = 'OM032_01642', CANOPY = 'DL006B_01554', WALLOUT = '01946_oval-black-wall-light-side-junction-box-12w';
  const GIMBAL = '01889_white-gimbal-downlight-10w-3cct-archi-label', LINEAR = '01699_black-aluminium-profile-opal-cover', FR047 = 'FR047_08453';
  const MSPOT = '02128_black-magnetic-track-spot-medium-head-tbar-stem', MBAR = '02121_black-magnetic-track-4-tube-spot-bar', MLIN = '02148_black-magnetic-track-linear-bar-opal-strip';

  // ------------------------------------------------------------ the views and the pieces each one installs
  // cam: where the camera stands; at: what it looks at (the house is framed off the side where the page's text sits)
  const VIEWS = [
    { k: 'front', n: T('Facade & entrance', 'الواجهة والمدخل'), cam: [0.4, 9.0], at: [0, 2.6, -1], drift: [0.7, 0.5],
      jobs: [[CANOPY, 'down', [C('outdoor', -2.2, 1.35, 3.15), C('outdoor', 2.2, 1.35, 3.15)]],
        [WALLOUT, 'wallOut', [{ kind: 'wall', room: 'outdoor', p: V3(-1.15, 2.3, 0.25), n: V3(0, 0, 1), face: { ext: true, horiz: true } }]],
        [FACADE, 'facade', [-8.7, -7.3, -5.9, -4.5, -3.1, 2.6, 4.0, 5.4, 6.8, 8.2].map(x => G(x, 0.6))]],
      tags: [FACADE, CANOPY, WALLOUT] },
    { k: 'left', n: T('Washed facade', 'غسيل الواجهة'), cam: [-9.5, 7.5], at: [-1, 2.4, -3], drift: [0.8, 0.4],
      jobs: [[WASH, 'facade', [{ kind: 'wall', room: 'outdoor', p: V3(-9.25, 2.6, -3.0), n: V3(-1, 0, 0), face: { ext: true, horiz: false } }]],
        [FACADE, 'facade', [-1.2, -4.0, -7.0, -10.0].map(z => G(-9.75, z))]],
      tags: [WASH, FACADE] },
    { k: 'right', n: T('Side & driveway', 'الجانب والممر'), cam: [10.0, 7.0], at: [0.5, 2.4, -3], drift: [-0.8, 0.4],
      jobs: [[WASH, 'facade', [{ kind: 'wall', room: 'outdoor', p: V3(9.25, 2.6, -3.0), n: V3(1, 0, 0), face: { ext: true, horiz: false } }]],
        [FACADE, 'facade', [-1.2, -4.0, -7.0, -10.0].map(z => G(9.75, z))]],
      tags: [WASH, FACADE] },
    { k: 'inside', n: T('Inside: magnetic & spots', 'جوّا: ماجنتيك وسبوتات'), cam: [-5.0, -5.25], at: [-5.6, 2.6, -0.4], inside: true, drift: [0.35, 0.3],
      jobs: [[GIMBAL, 'down', [[-8.3, -0.6], [-8.3, -4.9], [-2.7, -0.6], [-2.7, -4.9]].map(([x, z]) => C('salon', x, z))],
        [LINEAR, 'linear', [C('salon', -5.5, -0.95)], { dim: 0.55 }],
        [MSPOT, 'track', [C('salon', -5.5, -2.0, CEIL + 0.22)], { modules: [[MBAR, -0.72], [MLIN, 0.74]] }]],
      tags: [MSPOT, MBAR, MLIN, GIMBAL] },
    { k: 'wide', n: T('The whole house', 'البيت كامل'), cam: [-3.5, 11.5], at: [0.5, 2.4, -2], drift: [0.9, 0.6], jobs: [], tags: [WASH, FACADE, CANOPY] },
  ];
  // lit behind the windows from the start, so the house is lived in
  const BASE = [[FR047, 'down', [C('hall', 0, -1.5), C('hall', 0, -3.5)]],
    [GIMBAL, 'down', [[3.6, -1.6], [3.6, -3.9], [6.4, -1.6], [6.4, -3.9]].map(([x, z]) => C('master', x, z))]];

  // ------------------------------------------------------------ page furniture: the views, the tags, the controls
  const css = document.createElement('style');
  css.textContent = `
body.hero>*:not(canvas):not(#load):not(.hz){display:none!important}
body.hero canvas{cursor:default}
html.solo .hz-shade{display:block}
#load{background:#0d0f24 center/cover no-repeat;color:transparent!important}
.hz{position:fixed;inset:0;pointer-events:none;z-index:3;font:500 12px/1.4 "Outfit","Tajawal","Inter",system-ui,sans-serif;color:#d9dcf5}
.hz-shade{display:none;position:fixed;inset:0;pointer-events:none;background:linear-gradient(${AR ? '90deg' : '270deg'},rgba(13,15,36,0) 38%,rgba(13,15,36,.5) 62%,rgba(13,15,36,.8) 100%)}
.hz-fade{position:fixed;inset:0;background:#0d0f24;opacity:0;transition:opacity .45s ease;pointer-events:none}
.hz-hud{position:absolute;inset-inline-end:24px;top:20px;pointer-events:auto;background:rgba(18,17,48,.62);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.08);max-width:calc(100% - 48px)}
.hz-hud .t{font-weight:600;color:#fff;margin:0 2px 8px;font-size:12.5px;display:flex;gap:8px;align-items:center}
.hz-hud .t i{width:7px;height:7px;border-radius:50%;background:#f7941d;box-shadow:0 0 8px #f7941d}
.hz-hud ol{list-style:none;margin:0;padding:0;display:flex;flex-wrap:nowrap;gap:2px}
.hz-hud ol button{border:0;background:none;color:inherit;font:inherit;opacity:.5;display:flex;gap:6px;align-items:baseline;padding:6px 8px;border-radius:9px;cursor:pointer;transition:opacity .3s,background .3s}
.hz-hud ol button b{font:600 10px/1 ui-monospace,Menlo,monospace;color:#f7941d}
.hz-hud ol button:hover{opacity:.85;background:rgba(255,255,255,.06)}.hz-hud ol button.on{opacity:1;color:#fff;background:rgba(255,255,255,.1)}.hz-hud ol button span{display:none}.hz-hud ol button.on span{display:inline}
.hz-st{margin:6px 4px 0;font-size:11.5px;color:#f7941d;transition:opacity .3s}.hz-st:empty{display:none}
.hz-ctl{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,.08)}
.hz-ctl>div{display:flex;gap:2px;padding:3px;border-radius:999px;background:rgba(255,255,255,.06)}
.hz-ctl button{border:0;background:none;color:#d9dcf5;font:600 11.5px/1 inherit;padding:7px 10px;border-radius:999px;cursor:pointer;white-space:nowrap;display:flex;gap:7px;align-items:center}
.hz-ctl button.on{background:#fff;color:#1f1e51}.hz-ctl button:hover:not(.on){background:rgba(255,255,255,.08)}
.hz-ctl .pw i{width:8px;height:8px;border-radius:50%;background:#7CFC9A;box-shadow:0 0 6px #7CFC9A;transition:.3s}.hz-ctl .pw.off i{background:#666;box-shadow:none}
.hz-note{font-size:10.5px;color:#9ea0c7;margin:7px 4px 0}
.hz-tags{position:absolute;inset:0;overflow:hidden}
.hz-tag{position:absolute;left:0;top:0;pointer-events:auto;display:flex;gap:7px;align-items:center;white-space:nowrap;text-decoration:none;color:#fff;background:rgba(17,17,24,.78);border:1px solid rgba(255,255,255,.16);padding:5px 10px 5px 6px;border-radius:999px;font-size:11.5px;opacity:0;transition:opacity .4s,border-color .2s;transform-origin:0 50%}
.hz-tag:hover{border-color:#f7941d}
.hz-tag:before{content:"";width:9px;height:9px;border-radius:50%;background:#f7941d;box-shadow:0 0 0 3px rgba(247,141,19,.25);flex:none}
.hz-tag b{font:600 11px/1 ui-monospace,Menlo,monospace;color:#f7941d}
.hz-tag span{max-width:210px;overflow:hidden;text-overflow:ellipsis}
.hz-tag.on{opacity:1}.hz-tag.fl{flex-direction:row-reverse;padding:5px 6px 5px 10px}
@media (max-width:760px){.hz-hud{inset-inline-end:10px;top:10px;padding:8px}.hz-hud ol button span{display:none}.hz-note{display:none}.hz-tag span{max-width:120px}.hz-tag{font-size:10.5px}}
@media (prefers-reduced-motion:reduce){.hz-tag{transition:none}}`;
  document.head.appendChild(css);
  document.body.classList.add('hero'); if (parent === window) document.documentElement.classList.add('solo');
  const ld = document.getElementById('load'); if (ld) ld.style.backgroundImage = `url(../hero/archi-night/front-${AR ? 'ar' : 'en'}.webp)`;
  const hz = document.createElement('div'); hz.className = 'hz'; document.body.appendChild(hz);
  hz.innerHTML = `<div class="hz-shade"></div><div class="hz-tags"></div><div class="hz-fade"></div>
    <div class="hz-hud"><div class="t"><i></i>${T('ARCHI · every light in its place', 'ARCHI · كل ضو بمكانه')}</div><ol>${VIEWS.map((v, i) => `<li><button type="button" data-v="${i}" title="${v.n}"><b>0${i + 1}</b><span>${v.n}</span></button></li>`).join('')}</ol><div class="hz-st"></div>
    <div class="hz-ctl"><div><button type="button" class="pw" data-pw><i></i>${T('Lights', 'الضو')}</button></div><div data-cct>${[3000, 4000].map(k => `<button type="button" data-k="${k}"${k === 3000 ? ' class="on"' : ''}>${k}K</button>`).join('')}</div><div><button type="button" data-re>↻ ${T('Replay', 'إعادة')}</button></div></div>
    <div class="hz-note">${T('Real ARCHI pieces, each from its own 3D model', 'قطع ARCHI حقيقية، كل وحدة من موديل الـ 3D تبعها')}</div></div>`;
  const $ = q => hz.querySelector(q), tagsEl = $('.hz-tags'), fade = $('.hz-fade'), st = $('.hz-st');
  const status = t => { st.textContent = t || ''; };

  // ------------------------------------------------------------ installing, view by view
  let gen = 0, busy = 0;
  const done = new Set();          // views whose pieces are in
  const entry = s => CAT.find(c => c[0] === s) || [s, 'track'];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function lightUp(item, to) {     // the light comes up softly once the piece is in
    if (!item || !placed.includes(item)) return; const end = to != null ? to : (item.dim == null ? 1 : item.dim); item.dim = 0;
    fading++; tween(0.9, k => { item.dim = end * ease(k); }, () => { fading--; });
  }
  let fading = 0;
  async function put(s, kind, h, quick, g, dim) {
    const slot = slotFor(kind, h); if (!slot || g !== gen) return null;
    const it = await install(entry(s), slot, { quick }); if (g !== gen || !placed.includes(it)) return null;
    it.hero = true; if (dim != null) it.dim = dim; if (!quick) lightUp(it); return it;
  }
  // more modules on a track that is already in: each slides in from the end of the track and clicks on
  async function module(track, s, off, g) {
    const base = await loadModel(s); if (g !== gen || !placed.includes(track)) return;
    const sl = track.slot, along = sl.along, m = base.clone(true), w = new THREE.Group(); w.add(m); m.rotation.x = Math.PI; w.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(m), top = bb.max.y; m.position.y = -top - 0.004; if (along.z) w.rotation.y = Math.PI / 2;
    const it = { s, type: 'track', slot: { p: sl.p.clone().addScaledVector(along, off), n: sl.n, along, len: 0.3 }, room: sl.room, root: new THREE.Group(), emit: [], light: null, wires: new THREE.Group(), gear: new THREE.Group(), quick: true, dim: 1, hero: true };
    m.traverse(o => { if (!o.isMesh) return; o.castShadow = true; let n = o; while (n && !(n.name && /^[a-z]/i.test(n.name))) n = n.parent;
      if ((n && /^(emit|cover)/.test(n.name)) || /refl|inner|bore|cone|lens|tube_in/i.test(o.material.name || '')) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xffe6c0); o.material.emissiveIntensity = 0; if (!(n && /^(emit|cover)/.test(n.name))) o.userData.inner = true; it.emit.push(o); } });
    it.root.add(w); S.add(it.root); placed.push(it);
    const to = it.slot.p.clone(), from = sl.p.clone().addScaledVector(along, (off < 0 ? -1 : 1) * (sl.len / 2 - 0.12));
    w.position.copy(from); await tween(0.9, k => w.position.copy(from).lerp(to, ease(k)));
    if (g !== gen) return;
    it.light = { kind: 'spot', at: V3(to.x, to.y - (bb.max.y - bb.min.y) * 0.9, to.z), dir: V3(0, -1, 0), angle: 0.42, w: 10 };
    assign(); lightUp(it);
  }
  async function installView(i, g) {
    const v = VIEWS[i]; if (done.has(i) || !v.jobs.length) { done.add(i); return; }
    done.add(i); busy++; status(T('Installing…', 'عم تتركّب…'));
    try {
      const runs = []; let d = 0;
      for (const [s, kind, hs, opt] of v.jobs) for (const h of hs) {
        const at = d; d += kind === 'facade' && hs.length > 3 ? 140 : 420;
        runs.push(wait(at).then(async () => { const it = await put(s, kind, h, false, g, opt && opt.dim);
          if (it && opt && opt.modules) for (const [ms, off] of opt.modules) { await wait(150); await module(it, ms, off, g); } }));
      }
      await Promise.all(runs);
    } finally { busy--; if (g === gen) status(''); }
  }

  // ------------------------------------------------------------ the camera
  const right = (cx, cz, tx, tz) => { const dx = tx - cx, dz = tz - cz, d = Math.hypot(dx, dz); return [-dz / d, dx / d, d]; };
  const narrow = () => innerWidth < 760;
  function frame(v) {               // camera position and look-at for a view, framed away from the text
    const [cx, cz] = v.cam, [tx, ty, tz] = v.at, [rx, rz, d] = right(cx, cz, tx, tz), k = narrow() ? 0 : (AR ? 0.3 : -0.3) * (v.inside ? 0.55 : 1);
    const y = (v.inside ? FL : 0.03) + 1.62, ax = tx + rx * k * d, az = tz + rz * k * d, ay = v.inside ? ty : y + (ty - 1.6) * 0.6;
    return { p: V3(cx, y, cz), l: V3(ax, ay, az), r: V3(rx, 0, rz) };
  }
  let cur = 0, from = null, to = frame(VIEWS[0]), t0 = 0, mode = 'still', arrived = 0, swapAt = 0;
  const par = new THREE.Vector2(), parT = new THREE.Vector2();
  function go(i, user) {
    if (i === cur && mode !== 'still') return; const prev = VIEWS[cur], next = VIEWS[i];
    from = { p: cam.position.clone(), l: look.clone() }; to = frame(next); cur = i; t0 = performance.now(); swapAt = 0;
    if (!prev) { cam.position.copy(to.p); look.copy(to.l); mode = 'still'; arrived = t0; }
    else mode = (!!prev.inside !== !!next.inside) ? 'fade' : 'fly';
    if (mode === 'fade') fade.style.opacity = 1;
    hz.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', +b.dataset.v === i));
    if (user) { holdUntil = performance.now() + 25000; picked = true; }
    tagsFor(i);
    const g = gen; setTimeout(() => installView(i, g), mode === 'fade' ? 650 : prev ? FLY * 600 : 600);
  }
  const look = to.l.clone();
  cam.position.copy(to.p); cam.lookAt(look);
  let holdUntil = 0, started = false, picked = false;

  // ------------------------------------------------------------ tags: one per kind of piece in the view, on the piece nearest the middle
  let tagList = [];
  function tagsFor(i) {
    tagsEl.innerHTML = ''; tagList = VIEWS[i].tags.map(s => {
      const p = prodOf(s), a = document.createElement('a'); a.className = 'hz-tag'; a.href = '#';
      const code = p ? p.code : (/^[A-Z]{2,}\d+[A-Z]*(?=_)/.exec(s) || [''])[0];   // opened on its own (no site data): the code in the model's name
      let nm = String(nameOf(s)); if (code && nm.toUpperCase().startsWith(String(code).toUpperCase())) nm = nm.slice(String(code).length).replace(/^[\s,·-]+/, '');
      a.innerHTML = `${code ? `<b dir="ltr">${code}</b>` : ''}${nm ? `<span dir="auto">${nm}</span>` : ''}`;
      a.onclick = e => { e.preventDefault(); if (p) { try { parent.location.hash = '#/p/' + encodeURIComponent(p.id); } catch (x) {} } };
      if (!p) a.style.cursor = 'default'; tagsEl.appendChild(a); return { s, el: a, item: null, at: null };
    });
  }
  const _v = new THREE.Vector3(), _c = new THREE.Vector3();
  let hudR = null;
  function placeTags() {
    const W = innerWidth, Hh = innerHeight; hudR = $('.hz-hud').getBoundingClientRect();
    for (const tg of tagList) {
      let best = null, bd = 1e9;
      for (const it of placed) { if (it.s !== tg.s || !it.hero || !it.light || (it.dim || 0) < 0.3) continue;
        if (!it.tagAt) it.tagAt = new THREE.Box3().setFromObject(it.root).getCenter(new THREE.Vector3());
        _v.copy(it.tagAt).project(cam); if (_v.z > 1 || Math.abs(_v.x) > 0.92 || Math.abs(_v.y) > 0.85) continue;
        const side = AR ? -_v.x : _v.x; const dd = Math.hypot(_v.x * 0.6, _v.y) + (narrow() ? 0 : Math.max(0, 0.1 - side) * 2);   // prefer pieces on the house side
        if (dd < bd) { bd = dd; best = it; } }
      if (!best || !switchState(best.room)) { tg.el.classList.remove('on'); continue; }
      _v.copy(best.tagAt).project(cam); const x = (_v.x + 1) / 2 * W, y = (1 - _v.y) / 2 * Hh;
      if (narrow() || (AR ? x > W * 0.6 - 230 : x < W * 0.4)) { tg.el.classList.remove('on'); continue; }   // phones: the page's text covers the middle
      // the pill runs away from its dot on the side that fits: inside the frame and clear of the view box
      const w = tg.el.offsetWidth || 160; let L = null;
      for (const o of (AR ? ['l', 'r'] : ['r', 'l'])) { const l = o === 'r' ? x - 10 : x + 10 - w; if (l < 8 || l + w > W - 8) continue;
        if (hudR && y - 13 < hudR.bottom + 6 && l < hudR.right + 6 && l + w > hudR.left - 6) continue; L = l; tg.el.classList.toggle('fl', o === 'l'); break; }
      if (L == null) { tg.el.classList.remove('on'); continue; }
      tg.el.style.transform = `translate(${Math.round(L)}px,${Math.round(y - 13)}px)`; tg.el.classList.add('on');
    }
    // keep tags from sitting on each other: push the later one down
    const on = tagList.filter(t => t.el.classList.contains('on')).map(t => ({ t, r: t.el.getBoundingClientRect() })).sort((a, b) => a.r.top - b.r.top);
    for (let i = 1; i < on.length; i++) for (let j = 0; j < i; j++) { const a = on[j].r, b = on[i].r; if (b.left < a.right && b.right > a.left && b.top < a.bottom + 4 && b.bottom > a.top) {
      const dy = a.bottom + 6 - b.top; on[i].r = new DOMRect(b.left, b.top + dy, b.width, b.height); const m = on[i].t.el.style.transform.match(/translate\((-?\d+)px,\s*(-?\d+)px\)/); if (m) on[i].t.el.style.transform = `translate(${m[1]}px,${+m[2] + dy}px)`; } }
  }

  // ------------------------------------------------------------ controls
  let lightsOn = true;
  hz.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.v != null) { go(+b.dataset.v, true); return; }
    if (b.hasAttribute('data-pw')) { lightsOn = !lightsOn; b.classList.toggle('off', !lightsOn); [...new Set(placed.map(p => p.room))].forEach(r => { if (switchState(r) !== lightsOn) toggleRoom(r); }); holdUntil = performance.now() + 20000; return; }
    if (b.dataset.k) { setCCT(+b.dataset.k); hz.querySelectorAll('[data-cct] button').forEach(x => x.classList.toggle('on', x === b)); holdUntil = performance.now() + 20000; return; }
    if (b.hasAttribute('data-re')) { replay(); }
  });
  addEventListener('pointermove', e => { parT.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); });
  function replay() {
    gen++; const g = gen; [...placed].forEach(remove); done.clear(); fading = 0; busy = 0; status('');
    if (!lightsOn) { lightsOn = true; $('[data-pw]').classList.remove('off'); }
    picked = false; start(g, 0);
  }
  async function start(g, first = 0) {
    for (const [s, kind, hs] of BASE) for (const h of hs) put(s, kind, h, true, g);
    cur = -1; go(first); holdUntil = Math.max(holdUntil, performance.now() + 1500); started = true;
  }

  // ------------------------------------------------------------ every frame
  let visible = true;
  try { new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; }).observe(document.documentElement); } catch (e) {}
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function step(dt, now) {
    const v = VIEWS[cur] || VIEWS[0];
    if (mode !== 'still' && from) {
      if (mode === 'fly') { const k = Math.min(1, (now - t0) / (FLY * 1000)), e = ease(k); cam.position.lerpVectors(from.p, to.p, e); look.lerpVectors(from.l, to.l, e); if (k >= 1) { mode = 'still'; arrived = now; } }
      else { const k = (now - t0) / 1000; if (k > 0.5 && !swapAt) { swapAt = now; cam.position.copy(to.p); look.copy(to.l); fade.style.opacity = 0; } if (k > 1.0) { mode = 'still'; arrived = now; } }
    } else {
      // a slow drift while the view holds, and a touch of parallax from the pointer
      const k = reduce ? 0 : Math.min(1, (now - arrived) / (DWELL * 1000)), e = ease(k);
      cam.position.copy(to.p).addScaledVector(to.r, v.drift[0] * e * (AR ? -1 : 1)).add(_c.copy(to.l).sub(to.p).setY(0).normalize().multiplyScalar(v.drift[1] * e));
      look.copy(to.l);
    }
    par.lerp(parT, Math.min(1, dt * 2)); _v.copy(look).addScaledVector(to.r, par.x * (v.inside ? 0.25 : 0.6)); _v.y -= par.y * (v.inside ? 0.12 : 0.3);
    cam.lookAt(_v);
    me.x = cam.position.x; me.z = cam.position.z;           // the light pool follows the camera
    if (fading) assign();
    placeTags();
    if (started && mode === 'still' && !busy && now > holdUntil && now - arrived > DWELL * 1000 && !reduce) go((cur + 1) % VIEWS.length);
    return visible;
  }

  // ------------------------------------------------------------ go: warm the models, then the first view
  const all = new Set([...VIEWS.flatMap(v => v.jobs.flatMap(j => [j[0], ...((j[3] && j[3].modules) || []).map(m => m[0])])), ...BASE.map(b => b[0]), '02084_black-recessed-magnetic-track-profile', '02079_archi-plastic-led-driver-white-cables-bare-wires-plug-cap', '02067_archi-alu-led-driver-400w-white-cables-plug-cap', '02116_black-square-feeder-box-with-end-cap']);
  Promise.all([...all].map(s => loadModel(s).catch(() => null))).then(() => start(gen, picked ? cur : 0));
  return { step };
}
