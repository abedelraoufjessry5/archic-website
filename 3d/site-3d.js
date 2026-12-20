/* ARCHIC: show the product's 3D model in place of its photo on the product page. */
(function () {
  "use strict";
  /* 3D pictures sit whole in any frame, on the viewer's own navy */
  var st = document.createElement("style");
  st.textContent = 'img[src^="/3d/_t/"]{object-fit:contain!important;background:#28284f}.bgimg img[src^="/3d/_t/"]{object-position:center;padding:4% 3% 4% 50%;box-sizing:border-box}' +
    /* real product photos: the whole piece, on a light studio backdrop */
    'img[src^="/3d/real/"]{object-fit:contain!important;background:#f3f2ef;padding:5%;box-sizing:border-box}.bgimg img[src^="/3d/real/"]{object-position:center;padding:4% 3% 4% 50%}' +
    'img[src^="/3d/real/simon/"]{padding:0!important;background:#111116!important;object-fit:cover!important}' +
    '.pwell.rvw{background:#f3f2ef}.rpv{position:relative;display:flex;flex-direction:column;width:100%;height:100%;min-height:420px;border-radius:inherit;overflow:hidden;background:#f3f2ef}' +
    '.rv-tabs{position:absolute;top:12px;inset-inline-start:12px;z-index:3;display:flex;gap:4px;background:rgba(255,255,255,.85);border-radius:999px;padding:4px;box-shadow:0 2px 10px rgba(31,30,81,.1)}' +
    '.rv-tabs button{border:0;background:none;border-radius:999px;padding:7px 14px;font:inherit;font-size:13px;font-weight:600;color:#1f1e51;cursor:pointer}.rv-tabs button.on{background:#1f1e51;color:#fff}' +
    '.rv-stage{position:relative;flex:1;min-height:360px;cursor:grab;touch-action:pan-y;user-select:none}.rv-stage.drag{cursor:grabbing}' +
    '.rv-stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:6% 6% 4%;box-sizing:border-box;opacity:0;transition:opacity .12s linear;pointer-events:none}.rv-stage img.on{opacity:1}' +
    '.rv-badge{position:absolute;bottom:10px;inset-inline-end:12px;font-size:11.5px;font-weight:600;color:#1f1e51;background:rgba(255,255,255,.8);border-radius:999px;padding:5px 11px}' +
    '.rv-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:10px 14px 14px}.rv-ctl input{flex:1 1 100%;accent-color:#f7941d}' +
    '.rv-ctl button{border:1px solid rgba(31,30,81,.18);background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:12.5px;cursor:pointer;color:#1f1e51}.rv-ctl button.on{background:#1f1e51;color:#fff;border-color:#1f1e51}.rv-ctl [data-rvplay]{margin-inline-start:auto;color:#f7941d;font-weight:700}' +
    '.rv-3d{flex:1;display:none}.rpv.is3d .rv-3d{display:block}.rpv.is3d .rv-stage,.rpv.is3d .rv-ctl{display:none}.rv-3d iframe{display:block;width:100%;height:100%;min-height:420px;border:0;background:#1F214A}';
  (document.head || document.documentElement).appendChild(st);
  function current() {
    var m = /^#\/p\/([^?]+)/.exec(location.hash); if (!m) return null;
    var id = m[1]; try { id = decodeURIComponent(id); } catch (e) {}
    var D = window.ARCHIC_DATA; if (!D || !D.products) return null;
    for (var i = 0; i < D.products.length; i++) if (D.products[i].id === id) return D.products[i];
    return null;
  }
  /* a listing hidden because it was listed twice: its old address opens the listing that kept the 3D */
  function redirect() {
    var m = /^#\/p\/([^?]+)/.exec(location.hash); if (!m) return false;
    var L = (window.ARCHIC_CMS || {}).links || {}, to = L["#/p/" + m[1]];
    if (to && to !== location.hash) { location.replace(to); return true; }
    return false;
  }
  function swap() {
    if (redirect()) return;
    var p = current(); var key = p && (p.m3d || (p.real && p.rdir)); if (!key) return; // rdir: a photo folder for products that have photos but no 3D model
    var well = document.querySelector(".pwell"); if (!well || well.getAttribute("data-m3d") === key) return;
    well.setAttribute("data-m3d", key);
    var ar = (document.documentElement.lang || "ar") !== "en";
    if (p.real) { well.innerHTML = realViewer(p, ar); well.classList.add("rvw"); return; }
    well.innerHTML = '<iframe src="/3d/' + encodeURIComponent(p.m3d) + '/?embed=1' + (ar ? "&lang=ar" : "") +
      '" title="3D" loading="lazy" allow="fullscreen" style="display:block;width:100%;height:100%;min-height:420px;border:0;border-radius:inherit;background:#1F214A"></iframe>';
    well.classList.add("m3d");
  }
  /* real photos: the product's own photographs from 3 sides; drag, slide or play to turn it. The 3D model stays one tab away. */
  function realViewer(p, ar) {
    var t = function (en, a) { return ar ? a : en; }, n = Math.min(+p.real || 1, 3), base = "/3d/real/" + encodeURIComponent(p.m3d || p.rdir) + "/";
    var q = String(p.src || "").split("?")[1]; q = q ? "?" + q : ""; // the photo's version travels with all its views, so a re-shot photo is never served from an old cache
    var names = p.cat ? [t("Catalogue", "كتالوج"), t("Photo 1", "صورة 1"), t("Photo 2", "صورة 2")] : [t("Front", "قدّام"), t("Angle", "مايل"), t("Side", "جنب")], im = "", bt = "";
    for (var i = 0; i < n; i++) { im += '<img src="' + base + (i + 1) + '.webp' + q + '" alt="" draggable="false"' + (i ? ' loading="lazy"' : ' class="on"') + ">"; bt += '<button type="button" data-rvv="' + i + '"' + (i ? "" : ' class="on"') + ">" + names[i] + "</button>"; }
    return '<div class="rpv" data-rv="' + n + '" data-m3d="' + esc(p.m3d) + '"><div class="rv-tabs"><button type="button" class="on" data-rvt="real">' + (p.cat ? t("Photos", "الصور") : p.fp ? t("Factory picture", "صورة المصنع") : /^SIMON-/.test(p.id) ? t("Simon picture", "صورة Simon") : t("Real photos", "صور حقيقية")) + '</button>' + (p.m3d ? '<button type="button" data-rvt="3d">3D</button>' : '') + '</div>' +
      '<div class="rv-stage">' + im + '<span class="rv-badge">' + (p.cat ? t("1st: catalogue image from the real section · then real photos", "الأولى صورة كتالوج من المقطع الحقيقي، وبعدها صور حقيقية") : p.fp ? t("Factory picture", "صورة المصنع") : /^SIMON-/.test(p.id) ? t("Picture from Simon", "صورة من Simon") : t("Real photos, not a render", "صور حقيقية، مش رسم")) + "</span></div>" +
      (n > 1 ? '<div class="rv-ctl"><input type="range" min="0" max="' + (n - 1) * 100 + '" value="0" step="1" data-rvr aria-label="' + t("Turn", "لفّ") + '">' + bt + '<button type="button" data-rvplay>▶ ' + t("Full turn", "لفّة كاملة") + "</button></div>" : "") +
      '<div class="rv-3d"></div></div>';
  }
  function rvSet(rv, v) {
    var n = +rv.getAttribute("data-rv"), max = (n - 1) * 100; v = Math.max(0, Math.min(max, v)); rv._v = v;
    var ims = rv.querySelectorAll(".rv-stage img");
    for (var i = 0; i < ims.length; i++) { var o = Math.max(0, 1 - Math.abs(v - i * 100) / 100); ims[i].style.opacity = o; ims[i].classList.toggle("on", o > 0.5); }
    var r = rv.querySelector("[data-rvr]"); if (r && +r.value !== Math.round(v)) r.value = Math.round(v);
    var b = rv.querySelectorAll("[data-rvv]"); for (var j = 0; j < b.length; j++) b[j].classList.toggle("on", Math.round(v / 100) === j);
  }
  function rvGo(rv, to, ms) {
    var from = rv._v || 0, t0 = performance.now(); rv._a = (rv._a || 0) + 1; var me = rv._a;
    (function step(now) { if (me !== rv._a) return; var k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; rvSet(rv, from + (to - from) * e); if (k < 1) requestAnimationFrame(step); })(t0);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".rpv [data-rvt], .rpv [data-rvv], .rpv [data-rvplay]"); if (!b) return;
    var rv = b.closest(".rpv");
    if (b.hasAttribute("data-rvt")) {
      var is3 = b.getAttribute("data-rvt") === "3d"; rv.classList.toggle("is3d", is3);
      rv.querySelectorAll("[data-rvt]").forEach(function (x) { x.classList.toggle("on", x === b); });
      var box = rv.querySelector(".rv-3d");
      if (is3 && !box.firstChild) box.innerHTML = '<iframe src="/3d/' + encodeURIComponent(rv.getAttribute("data-m3d")) + "/?embed=1" + (AR() ? "&lang=ar" : "") + '" title="3D" allow="fullscreen"></iframe>';
      return;
    }
    if (b.hasAttribute("data-rvv")) { rvGo(rv, +b.getAttribute("data-rvv") * 100, 450); return; }
    var max = (+rv.getAttribute("data-rv") - 1) * 100; rvSet(rv, 0); rvGo(rv, max, 1300 * (max / 100));
    setTimeout(function () { if (!rv.classList.contains("is3d")) rvGo(rv, 0, 1300 * (max / 100)); }, 1300 * (max / 100) + 500);
  });
  document.addEventListener("input", function (e) { var r = e.target.closest && e.target.closest(".rpv [data-rvr]"); if (r) { var rv = r.closest(".rpv"); rv._a = (rv._a || 0) + 1; rvSet(rv, +r.value); } });
  document.addEventListener("pointerdown", function (e) {
    var st = e.target.closest && e.target.closest(".rv-stage"); if (!st) return; var rv = st.closest(".rpv"); if (+rv.getAttribute("data-rv") < 2) return;
    var x0 = e.clientX, v0 = rv._v || 0, w = st.clientWidth || 600, rtl = getComputedStyle(st).direction === "rtl"; rv._a = (rv._a || 0) + 1; st.classList.add("drag");
    var mv = function (ev) { var dx = (ev.clientX - x0) * (rtl ? 1 : -1); rvSet(rv, v0 + dx / w * 260); };
    var up = function () { st.classList.remove("drag"); removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); rvGo(rv, Math.round((rv._v || 0) / 100) * 100, 250); };
    addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  });
  /* brand banners: a live 3D scene made of the real models */
  var HERO = { "#/archi": "archi", "#/chic": "chic" }, HV = { archi: "617ccd88", chic: "0f9be975" };
  // warm the hero while the splash plays, so the scene is ready the moment the page shows
  var HM = { archi: ["FR047_08453", "01699_black-aluminium-profile-opal-cover", "OM032_01642"],
    chic: ["B4_CM127G_wavy-ring-crystal-fringe-pendant-d80-gold", "01449_gold-hammered-disc-small-ring-chandelier-8-discs-3-wires", "B4_CM135G_gold-16-head-curved-arm-pendant"] };
  (function () {
    var m = /^#\/(archi|chic)\b/.exec(location.hash); if (!m || !window.fetch) return; var k = m[1];
    (k === "archi" ? ["/3d/hero/archi-night/front-" + ((document.documentElement.lang || "ar") !== "en" ? "ar" : "en") + ".webp", "/3d/planner/planner.js?v=" + HV.archi] :   // ARCHI: the villa at night, live (its still is the poster)
      ["/3d/hero/" + k + "/" + k + ".js?v=" + HV[k]].concat(HM[k].map(function (n) { return "/3d/hero/models/" + n + ".glb"; })))
      .forEach(function (u) { try { fetch(u, { credentials: "same-origin" }).then(function (r) { return r.arrayBuffer(); }).catch(function () {}); } catch (e) {} });
  })();
  function hero() {
        var k = HERO[location.hash.replace(/\/$/, "")]; if (!k) return;
    var bg = document.querySelector(".bhero .bgimg"); if (!bg || bg.getAttribute("data-hero3d") === k) return;
    bg.setAttribute("data-hero3d", k);
    var ar = (document.documentElement.lang || "ar") !== "en";
    // ARCHI: the planner's villa at night, live: the pieces install themselves view by view, each with its code (falls back to the stills without WebGL)
    var live = false; if (k === "archi") { try { var c = document.createElement("canvas"); live = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) {} }
    if (live) {
      if (!document.getElementById("hero3d-css")) { var hs = document.createElement("style"); hs.id = "hero3d-css";
        hs.textContent = ".bhero[data-live3d] .wrap{pointer-events:none}.bhero[data-live3d] .wrap a,.bhero[data-live3d] .wrap button,.bhero[data-live3d] .wrap input{pointer-events:auto}" +
          ".bhero[data-live3d]:before{opacity:.18!important;pointer-events:none}.bhero[data-live3d] .bgimg:after{pointer-events:none;background:linear-gradient(90deg,rgba(31,30,81,.95) 0%,rgba(31,30,81,.62) 34%,rgba(31,30,81,0) 58%)!important}" +
          "html[lang=ar] .bhero[data-live3d] .bgimg:after{background:linear-gradient(270deg,rgba(31,30,81,.95) 0%,rgba(31,30,81,.62) 34%,rgba(31,30,81,0) 58%)!important}"; document.head.appendChild(hs); }
      var bh = bg.closest(".bhero"); if (bh) bh.setAttribute("data-live3d", "1");
      bg.innerHTML = '<iframe src="/3d/planner/?hero=1&t=night&v=' + HV.archi + (ar ? "&lang=ar" : "") + '" title="ARCHI 3D" allow="fullscreen" ' +
        'style="position:absolute;inset:0;width:100%;height:100%;border:0;background:#0d0f24"></iframe>';
    } else bg.innerHTML = '<iframe src="/3d/hero/' + (k === "archi" ? "archi-night" : k) + '/?v=' + HV[k] + (ar ? "&lang=ar" : "") + '" title="" aria-hidden="true" tabindex="-1" ' +
      'style="position:absolute;inset:0;width:100%;height:100%;border:0;background:#1d1c4c"></iframe>';
    var pv = bg.parentNode && bg.parentNode.querySelector(":scope > .pv"); if (pv) pv.style.display = "none";
  }
  /* ---------- the store: a nav item, a page of every product with «Add to cart», and a row under the ranges ---------- */
  var AR = function () { return (document.documentElement.lang || "ar") !== "en"; };
  var T = function (en, ar) { return AR() ? ar : en; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var Lx = function (v) { return !v ? "" : typeof v === "string" ? v : (AR() ? (v.ar || v.en) : (v.en || v.ar)) || ""; };
  var __SG = ["Downlights & spots", "Track lights", "Floodlights & outdoor", "LED strips, T5 & panels", "Lamps, frames & holders", "Smart home", "Wiring devices & protection"], __AS = ["spot", "facade", "outdoor", "linear", "magnetic", "drivers", "accessories"], __CS = ["chandeliers", "wall", "floor", "crystal"], __COL = /^(black|white|gold|golden|grey|gray|silver|brass|clear|smoke|smoked|bronze|copper|matte|matt|brushed|dark|light|small|large|big|mini|new|warm)$/, __RKM = null;
  function __grp(p) { var i; if (/^SIMON-/.test(String(p.id || ""))) { i = __SG.indexOf(p.g); return i < 0 ? 9 : i; } if (p.b === "archi") { i = __AS.indexOf(p.s); return 10 + (i < 0 ? 9 : i); } if (p.b === "chic") { i = __CS.indexOf(p.s); return 20 + (i < 0 ? 9 : i); } return 30; }
  function __tier(p) { var s = String(p.src || ""); return p.fp ? 4 : (p.top || p.real || /\/3d\/magpics\//.test(s)) ? 5 : /\/3d\/real\/simon\/[a-z]+\.webp/.test(s) ? 2 : /\/3d\/_t\//.test(s) ? 1 : (s || p.img) ? 3 : 0; }
  function __fam(p) { var id = String(p.id || ""), m = String(p.m3d || ""), x, n; if (/^SIMON-/.test(id)) { if (p.rdir) return "s:" + String(p.rdir).split("-")[1]; n = p.n && typeof p.n === "object" ? (p.n.en || p.n.ar || "") : String(p.n || ""); return "s:" + String(n.split(/\s+/)[1] || "").toLowerCase(); } if ((x = m.match(/^[A-Z]+/))) return "a:" + x[0]; if (m.indexOf("_") > 0) return "w:" + m.split("_")[1].split("-").filter(function (t) { return t && !__COL.test(t) && !/^\d/.test(t); }).slice(0, 2).join("-"); return "f:" + (p.f || ""); }
  function __nk(p) { return String(p.code || p.id || "").replace(/\d+/g, function (d) { return ("000000" + d).slice(-6); }); }
  function __rkBuild(P) { var G = {}; P.forEach(function (p, i) { var k = __grp(p) + "|" + __tier(p), f = __fam(p), F; G[k] = G[k] || {}; F = G[k][f] = G[k][f] || { top: 1e9, first: i, items: [] }; if (p.top && p.top < F.top) F.top = p.top; F.items.push(p); });
    __RKM = { n: P.length, v: {} }; Object.keys(G).forEach(function (k) { Object.keys(G[k]).map(function (f) { return G[k][f]; }).sort(function (a, b) { return a.top - b.top || a.first - b.first; }).forEach(function (F, fi) {
      F.items.sort(function (a, b) { var x = __nk(a), y = __nk(b); return ((a.top || 1e9) - (b.top || 1e9)) || (x < y ? -1 : x > y ? 1 : 0); }).forEach(function (p, mi) { __RKM.v[p.id] = (100 - __grp(p)) * 1e7 + __tier(p) * 1e6 - Math.min(fi, 999) * 1e3 - Math.min(mi, 999); }); }); }); }
  /* list order: company (Simon, ARCHI, CHIC, ARCHI WAY) > kind > photos, factory pictures, images, Simon tiles, 3D > same-shape pieces side by side (families with chosen pieces first) */
  function __rk(p) { var P = (window.ARCHIC_DATA || {}).products || []; if (!__RKM || __RKM.n !== P.length) __rkBuild(P); var v = __RKM.v[p.id]; return v != null ? v : (100 - __grp(p)) * 1e7 + __tier(p) * 1e6 - 999999; }
  function rk(p) { return __rk(p); }
  function prods() { var D = window.ARCHIC_DATA || {}; return (D.products || []).filter(function (p) { return p.b !== "archiway"; }); }
  function nameOf(p) { var D = window.ARCHIC_DATA || {}; return Lx(p.n) || Lx(((D.fams || {})[p.f] || {}).n) || p.code || p.id; }
  var SECN = { spot: ["Spots & downlights", "سبوت وداون لايت"], magnetic: ["Magnetic track", "المسار المغناطيسي"], linear: ["Linear", "الإنارة الخطية"], facade: ["Facade", "الواجهات"],
    outdoor: ["Outdoor", "الخارجية"], drivers: ["Drivers", "المحوّلات"], accessories: ["Accessories", "الإكسسوارات"], chandeliers: ["Chandeliers", "الثريات"], crystal: ["Crystal", "الكريستال"],
    wall: ["Wall brackets", "الجداريات"], floor: ["Floor & table", "الأرضية والطاولة"], modern: ["Modern 2026", "مودرن 2026"] };
  function card(p, cat) {
    var img = p.src || (p.img ? "img/cat/" + p.img : "");
    var sn = SECN[p.s] || [p.s, p.s];
    return '<div class="sc"><a class="pc" href="#/p/' + encodeURIComponent(p.id) + '"><div class="im">' + (img ? '<img loading="lazy" src="' + esc(img) + '" alt="' + esc(nameOf(p)) + '">' : "") +
      '</div><div class="tx">' + (cat ? '<span class="st-cat">' + esc(T(sn[0], sn[1])) + "</span>" : "") + (p.code ? '<b dir="ltr">' + esc(p.code) + "</b> " : "") + '<span class="fam">' + esc(nameOf(p)) + '</span></div></a>' +
      '<button type="button" class="btn cart-add sc-add" data-cart="' + esc(p.id) + '"><span>' + esc(T("Add to cart", "أضف إلى السلة")) + "</span></button></div>";
  }
  function css() {
    if (document.getElementById("store-css")) return; var s = document.createElement("style"); s.id = "store-css";
    s.textContent = ".sc{display:flex;flex-direction:column;gap:8px}.sc .pc{flex:1}.sc-add{width:100%;justify-content:center}" +
      ".st-head{background:linear-gradient(120deg,#1f1e51,#2b2a68);color:#fff;padding:64px 0 40px}.st-head h1{margin:6px 0 8px;font-size:clamp(30px,4vw,46px)}.st-head p{opacity:.8;max-width:640px;margin:0}" +
      ".st-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:26px 0 22px}.st-bar button{border:1px solid rgba(31,30,81,.18);background:#fff;border-radius:999px;padding:8px 14px;font:inherit;font-size:13px;cursor:pointer}" +
      ".st-bar button.on{background:#1f1e51;color:#fff;border-color:#1f1e51}.st-bar input{margin-inline-start:auto;border:1px solid rgba(31,30,81,.18);border-radius:999px;padding:9px 16px;font:inherit;min-width:220px}" +
      ".st-six{grid-template-columns:repeat(3,minmax(0,1fr))!important}@media (max-width:760px){.st-six{grid-template-columns:repeat(2,minmax(0,1fr))!important}}.st-cat{display:block;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#f7941d;margin-bottom:4px}" +
      ".st-scroll{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 14px;margin-top:20px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}.st-scroll .sc{flex:0 0 210px;scroll-snap-align:start}.st-scroll .pc .tx{padding:10px 12px}.st-scroll .pc .tx b{font-size:13px}.st-scroll .pc .fam{font-size:12.5px}.st-scroll .sc-add{padding:9px 10px;font-size:13px}" +
      ".st-nav{display:flex;align-items:center;gap:8px}.st-nav button{width:38px;height:38px;border-radius:50%;border:1px solid rgba(31,30,81,.2);background:#fff;font-size:20px;line-height:1;cursor:pointer;color:#1f1e51}.st-nav .more{margin-inline-start:10px}@media (max-width:760px){.st-scroll .sc{flex-basis:46%}}" +
      ".st-n{font-size:13px;opacity:.6;margin:0 0 14px}.st-row .shead{display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap}.st-row .more{font-weight:600}.st-mini .st-scroll .sc{flex:0 0 180px}.st-in{margin-top:clamp(44px,6vw,72px)}.st-in>.wrap{padding:0;max-width:none;width:auto;margin:0}@media (max-width:640px){.st-mini .st-scroll .sc{flex:0 0 40%}}";
    document.head.appendChild(s);
  }
  function navItem() {
    if (!document.getElementById("store-nav-css")) { var c = document.createElement("style"); c.id = "store-nav-css"; c.textContent = ".bar .ni a{white-space:nowrap}@media (max-width:1320px){.bar .nav .ni a{padding-left:8px;padding-right:8px}}@media (max-width:1180px){.bar .nav .ni a{padding-left:5px;padding-right:5px;font-size:13.5px}.bar .nav .ni a svg{width:10px}}@media (max-width:1080px){.bar .nav .ni a{padding-left:4px;padding-right:4px;font-size:13px;letter-spacing:0}}"; document.head.appendChild(c); }
    document.querySelectorAll('a[href="#/tools"]').forEach(function (a) {
      var box = a.closest(".ni") || a.closest("li") || a; if (!box || !box.parentNode || box.parentNode.querySelector('[data-store-nav]')) return;
      if (box === a && a.parentNode.querySelector('a[href="#/store"]')) return;
      var n = box.cloneNode(true); n.setAttribute("data-store-nav", "1"); var l = n.matches("a") ? n : n.querySelector("a");
      l.setAttribute("href", "#/store"); l.setAttribute("data-nav", "store"); l.classList.remove("on"); l.textContent = T("Store", "المتجر");
      if (/^#\/store/.test(location.hash)) l.classList.add("on");
      box.parentNode.insertBefore(n, box);
    });
  }
  // Simon: its own item in the top bar, right after the three brands (before Store), with a drop-down like theirs:
  // a live 3D of one Simon piece (a different one each time) with its details, and the systems and kinds with their counts
  var SIN = [["Linear lights", "إنارة خطية"], ["Grille lights", "إنارة شبكية"], ["Spots", "سبوتات"], ["Pendants & suspended", "معلّقات"], ["Power supplies & feeds", "تغذية وباور سبلاي"], ["Accessories", "إكسسوارات"]];
  function simonAll() { return prods().filter(function (p) { return p.f === "SM" || p.f === "SMU"; }); }
  function navSimon() {
    var all = simonAll(); if (!all.length) return;
    if (!document.getElementById("si-nav-css")) { var c = document.createElement("style"); c.id = "si-nav-css";
      c.textContent = ".nav>.ni>.drop.si-drop{min-width:0;width:560px;display:grid;grid-template-columns:230px 1fr;gap:6px 14px;padding:10px}.si-drop .head{grid-column:1/-1}" +
        ".si-drop .si-3d{display:flex;flex-direction:column;gap:8px}.si-drop .si-box{position:relative;width:230px;height:200px;border-radius:12px;overflow:hidden;background:radial-gradient(90% 80% at 50% 40%,#ffffff,#ececee 65%,#dedee2)}" +
        ".si-drop .si-box iframe{position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none}.si-drop .si-box .ld{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;color:#8a8ca8}" +
        ".si-drop a.si-pc{display:block;padding:6px 8px;white-space:normal;width:230px}.si-drop a.si-pc *{white-space:normal}.si-drop a.si-pc b{display:block;font-family:'Roboto Mono',monospace;font-size:12.5px;color:#f7941d}.si-drop a.si-pc span{display:block;font-size:13px;line-height:1.35;color:var(--navy)}.si-drop a.si-pc small{display:block;font-size:11.5px;color:#8a8ca8;margin-top:2px}" +
        ".si-drop .si-ls{display:flex;flex-direction:column}.si-drop .si-ls .sep{height:1px;background:var(--line);margin:4px 6px}@media (max-width:900px){.nav>.ni>.drop.si-drop{width:auto;grid-template-columns:1fr}.si-drop .si-3d{display:none}}";
      document.head.appendChild(c); }
    document.querySelectorAll('a[href="#/store"][data-nav="store"]').forEach(function (a) {
      var box = a.closest(".ni") || a.closest("li") || a; if (!box || !box.parentNode) return;
      var old = box.parentNode.querySelector("[data-simon-nav]");
      if (!box.parentNode.matches("nav.nav")) { // the phone menu, the tools list and the footer keep a plain link, like Store's
        if (old) return; var m = box.cloneNode(true); m.removeAttribute("data-store-nav"); m.setAttribute("data-simon-nav", "1"); var ml = m.matches("a") ? m : m.querySelector("a");
        ml.setAttribute("href", "#/simon"); ml.setAttribute("data-nav", "simon"); ml.classList.remove("on"); ml.textContent = "Simon"; box.parentNode.insertBefore(m, box); return; }
      if (old && old.querySelector(".si-drop")) return; if (old) old.remove();
      var n = document.createElement("div"); n.className = box.classList.contains("ni") ? "ni" : ""; n.setAttribute("data-simon-nav", "1");
      var cnt = function (f) { return all.filter(function (p) { return p.f === f; }).length; };
      n.innerHTML = '<a href="#/simon" data-nav="simon"><span class="brandtag">Simon</span><svg class="caret" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 3.5l3 3 3-3"/></svg></a>' +
        '<div class="drop si-drop"><a class="head" href="#/simon"><span>' + esc(T("Magnetic lighting systems", "أنظمة إنارة مغناطيسية")) + '</span><svg class="flip" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>' +
        '<div class="si-3d"><div class="si-box"><div class="ld">3D</div></div><a class="si-pc" href="#/simon"></a></div><div class="si-ls">' +
        '<a href="#/simon" data-simon-sys="SM"><span>Simon ' + esc(T("Classic", "كلاسيك")) + '</span><span class="n">' + cnt("SM") + '</span></a><a href="#/simon" data-simon-sys="SMU"><span>Simon ' + esc(T("Ultra", "ألترا")) + '</span><span class="n">' + cnt("SMU") + '</span></a><div class="sep"></div>' +
        SIN.map(function (g) { var k = all.filter(function (p) { return p.g === g[0]; }).length; return k ? '<a href="#/simon" data-si-g-nav="' + esc(g[0]) + '"><span>' + esc(T(g[0], g[1])) + '</span><span class="n">' + k + "</span></a>" : ""; }).join("") + "</div></div>";
      box.parentNode.insertBefore(n, box);
      n.addEventListener("mouseenter", function () { simonPeek(n); });
    });
    document.querySelectorAll("[data-simon-nav] > a, a[data-simon-nav]").forEach(function (l) { l.classList.toggle("on", /^#\/simon/.test(location.hash)); });
  }
  var peekAt = 0;
  function simonPeek(n) {
    if (!matchMedia("(hover:hover) and (min-width:901px)").matches || Date.now() - peekAt < 1500) return; peekAt = Date.now();
    var l = simonAll().filter(function (p) { return p.m3d && ["Linear lights", "Grille lights", "Spots", "Pendants & suspended"].indexOf(p.g) >= 0; }); if (!l.length) return;
    var p = l[Math.floor(Math.random() * l.length)], sp = p.sp || {};
    var bx = n.querySelector(".si-box"), pc = n.querySelector(".si-pc"); if (!bx || !pc) return;
    bx.innerHTML = '<div class="ld">3D</div><iframe title="3D" loading="eager" src="/3d/' + encodeURIComponent(p.m3d) + "/?embed=1&ui=0&bg=light" + (AR() ? "&lang=ar" : "") + '"></iframe>';
    pc.setAttribute("href", "#/p/" + encodeURIComponent(p.id));
    pc.innerHTML = "<b>" + esc(p.code || p.id) + "</b><span>" + esc(nameOf(p)) + "</span><small>" + esc([sp.power, sp.cct, sp.dimensions].filter(Boolean).join(" · ")) + "</small>";
  }
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("[data-si-g-nav]"); if (a) { siG = a.getAttribute("data-si-g-nav"); var k = function (f) { return simonAll().filter(function (p) { return p.f === f && p.g === siG; }).length; }; siSel = k("SM") >= k("SMU") ? "SM" : "SMU"; magJump = true; siHere(); } });
  function siHere() { if (!/^#\/simon/.test(location.hash)) return; magJump = false; drawSimon(); var r = document.querySelector("[data-si-range]"); if (r) r.scrollIntoView({ behavior: "smooth", block: "start" }); var d = document.activeElement; if (d && d.blur) d.blur(); }
  var stF = { b: "", s: "", q: "" };
  function storePage() {
    if (!/^#\/store/.test(location.hash)) return;
    var main = document.getElementById("main"); if (!main) return;
    if (main.querySelector("[data-store]")) return;
    var m = /[?&]b=(archi|chic)/.exec(location.hash); if (m) stF.b = m[1];
    css(); document.title = T("Store — ARCHIC", "المتجر — ARCHIC");
    main.innerHTML = '<div class="view-in" data-store="1"><section class="st-head"><div class="wrap"><span class="eyebrow label" style="color:#f7941d">ARCHIC</span><h1>' + esc(T("Store", "المتجر")) + "</h1><p>" +
      esc(T("Pick the pieces, add them to your cart, and send the order on WhatsApp. We confirm prices, availability and delivery with you there.", "اختار القطع، ضيفها عالسلة، وابعت الطلب عالواتساب. منأكّد معك الأسعار والتوفّر والتوصيل هونيك.")) +
      '</p></div></section><section class="pad" style="padding-top:0"><div class="wrap"><div class="st-bar"></div><p class="st-n"></p><div class="pgrid st-grid"></div></div></section></div>';
    drawStore(); window.scrollTo(0, 0);
  }
  function drawStore() {
    var root = document.querySelector("[data-store]"); if (!root) return;
    var all = prods(), bar = root.querySelector(".st-bar");
    var secs = []; all.forEach(function (p) { if ((!stF.b || p.b === stF.b) && secs.indexOf(p.s) < 0) secs.push(p.s); });
    var chip = function (k, v, on, label) { return '<button type="button" data-' + k + '="' + v + '" class="' + (on ? "on" : "") + '">' + esc(label) + "</button>"; };
    bar.innerHTML = chip("b", "", !stF.b, T("All", "الكل")) + chip("b", "archi", stF.b === "archi", "ARCHI") + chip("b", "chic", stF.b === "chic", "CHIC") + '<span style="width:12px"></span>' +
      secs.map(function (s) { var n = SECN[s] || [s, s]; return chip("s", s, stF.s === s, T(n[0], n[1])); }).join("") +
      '<input type="search" placeholder="' + esc(T("Search a code or a name", "دوّر على كود أو اسم")) + '" value="' + esc(stF.q) + '">';
    var q = stF.q.trim().toLowerCase();
    var list = all.filter(function (p) { return (!stF.b || p.b === stF.b) && (!stF.s || p.s === stF.s) && (!q || (String(p.code || "") + " " + nameOf(p)).toLowerCase().indexOf(q) >= 0); });
    // the chosen pieces first (top, in their order), then real photos, then the Simon tiles, then the 3D-only pieces last
    list = list.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return rk(b[0]) - rk(a[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; });
    root.querySelector(".st-n").textContent = list.length + " " + T("products", "منتج");
    root.querySelector(".st-grid").innerHTML = list.map(card).join("");
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-store] .st-bar button"); if (!b) return;
    if (b.hasAttribute("data-b")) { stF.b = b.getAttribute("data-b"); stF.s = ""; } else { var s = b.getAttribute("data-s"); stF.s = stF.s === s ? "" : s; }
    drawStore();
  });
  document.addEventListener("input", function (e) { if (e.target.closest && e.target.closest("[data-store] .st-bar input")) { stF.q = e.target.value; var pos = e.target.selectionStart; drawStore(); var i = document.querySelector("[data-store] .st-bar input"); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) {} } } });
  function stRowHTML(kind, b, pick) {
    var mini = kind === "ranges";
    return '<section class="pad st-row' + (mini ? " st-mini" : "") + '" data-store-row="' + kind + '" style="background:var(--paper)"><div class="wrap"><div class="shead"><div><span class="eyebrow label">' + esc(T("Store", "المتجر")) + "</span><h2>" +
      esc(mini ? T("One from each range", "قطعة من كل فئة") : T("Order from the store", "اطلب من المتجر")) +
      '</h2></div><div class="st-nav"><button type="button" class="st-prev" aria-label="' + esc(T("Previous", "السابق")) + '">‹</button><button type="button" class="st-next" aria-label="' + esc(T("Next", "التالي")) + '">›</button>' +
      '<a class="more" href="#/store?b=' + b + '">' + esc(T("Open the store →", "افتح المتجر ←")) + '</a></div></div><div class="st-scroll">' + pick.map(function (p) { return card(p, true); }).join("") + "</div></div></section>";
  }
  function insertAfter(sec, html) { var d = document.createElement("div"); d.innerHTML = html; var n = d.firstChild; sec.parentNode.insertBefore(n, sec.nextSibling); }
  function storeRow() {
    var m = /^#\/(archi|chic)\/?$/.exec(location.hash); if (!m) return;
    var b = m[1];
    var ORDER = b === "archi" ? ["spot", "magnetic", "linear", "facade", "outdoor", "drivers", "accessories"] : ["chandeliers", "crystal", "wall", "floor", "modern"];
    var of = function (cat) { var l = prods().filter(function (x) { return x.b === b && x.s === cat && x.m3d; }); return l.filter(function (x) { return x.real; }).concat(l.filter(function (x) { return !x.real; })); };
    // the main row: first two pieces of each range, under the studio shelf (ARCHI) or the showroom mosaic (CHIC)
    var main = [];
    for (var round = 0; round < 2; round++) ORDER.forEach(function (c) { var p = of(c).filter(function (x) { return main.indexOf(x) < 0; })[0]; if (p) main.push(p); });
    var tile = document.querySelector("#main a.scard, #main a.tile");
    var ranges = tile && tile.closest("section");
    var deep = document.querySelector("#main .shelf, #main .mosaic"); deep = deep && deep.closest("section");
    if (!ranges && !deep) return;
    css();
    // one piece from each range, right under the ranges; a different piece from the main row where the range has one
    if (ranges && !document.querySelector('#main [data-store-row="ranges"]')) {
      var one = [];
      ORDER.forEach(function (c) { var l = of(c), p = l.filter(function (x) { return main.indexOf(x) < 0; })[0] || l[0]; if (p) one.push(p); });
      // inside the ranges section itself, under the last range card: one section, one background
      var host = ranges.querySelector(".wrap") || ranges;
      if (one.length) { var d = document.createElement("div"); d.innerHTML = stRowHTML("ranges", b, one).replace(/^<section/, "<div").replace(/<\/section>$/, "</div>"); var n = d.firstChild; n.removeAttribute("style"); n.classList.remove("pad"); n.classList.add("st-in"); host.appendChild(n); }
    }
    if (deep && !document.querySelector('#main [data-store-row="main"]')) insertAfter(deep, stRowHTML("main", b, main));
  }
  document.addEventListener("click", function (e) {
    var bt = e.target.closest && e.target.closest("[data-store-row] .st-prev, [data-store-row] .st-next"); if (!bt) return;
    var sc = bt.closest("[data-store-row]").querySelector(".st-scroll"); var dir = bt.classList.contains("st-next") ? 1 : -1; if (getComputedStyle(sc).direction === "rtl") dir = -dir;
    sc.scrollBy({ left: dir * sc.clientWidth * 0.8, behavior: "smooth" });
  });
  // the top bar goes ARCHI · CHIC · ARCHI WAY · Store · Tools · Downloads · Contact (no Products)
  function navTrim() { var a = document.querySelector('.bar .nav .ni > a[href="#/products"]'); if (a && a.parentElement.style.display !== "none") a.parentElement.style.display = "none"; }
  // pictures on the brand pages load straight away, not as they scroll into view
  function eager() { if (!/^#\/(archi|chic)\/?$/.test(location.hash)) return; var l = document.querySelectorAll('#main img[loading="lazy"]'); for (var i = 0; i < l.length; i++) l[i].loading = "eager"; }
  // ARCHI WAY colours as Zoho names them: "Dark grey" is "Grey"
  function wayGrey() { var F = window.ARCHIC_DATA && window.ARCHIC_DATA.fams; if (F && F.AWDG && F.AWDG.n && F.AWDG.n.en !== "Grey") F.AWDG.n = { en: "Grey", ar: "رمادي" };
    if (!/^#\/archi-way/.test(location.hash)) return; var b = document.querySelectorAll("#main button, #main .chip, #main a"); for (var i = 0; i < b.length; i++) { var n = b[i].firstChild; if (n && n.nodeType === 3 && /^\s*Dark grey\s*$/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace("Dark grey", "Grey"); if (n && n.nodeType === 3 && /^\s*رمادي غامق\s*$/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace("رمادي غامق", "رمادي"); } }
  // 3D Planner: a page in the top bar, right after Tools — the ARCHIC house, where each real piece is installed in its own place
  function navPlanner() {
    document.querySelectorAll('a[href="#/tools"]').forEach(function (a) {
      var box = a.closest(".ni") || a.closest("li") || a; if (!box || !box.parentNode || box.parentNode.querySelector("[data-planner-nav]")) return;
      var n = box.cloneNode(true); n.setAttribute("data-planner-nav", "1"); var l = n.matches("a") ? n : n.querySelector("a");
      l.setAttribute("href", "#/planner"); l.setAttribute("data-nav", "planner"); l.classList.remove("on"); l.textContent = T("3D Planner", "مخطّط 3D");
      if (/^#\/planner/.test(location.hash)) l.classList.add("on");
      box.parentNode.insertBefore(n, box.nextSibling);
    });
  }
  function plannerPage() {
    var on = /^#\/planner/.test(location.hash); document.body.classList.toggle("pl-on", on);
    if (!document.getElementById("pl-css")) { var c = document.createElement("style"); c.id = "pl-css"; c.textContent = "body.pl-on #wa,body.pl-on .ab-launch,body.pl-on .ab-teaser{display:none!important}body.pl-on footer{display:none}"; document.head.appendChild(c); }
    if (!on) return; var main = document.getElementById("main"); if (!main || main.querySelector("[data-planner]")) return;
    var bar = document.querySelector(".bar"), top = bar ? Math.round(bar.getBoundingClientRect().bottom) : 75, ar = (document.documentElement.lang || "").indexOf("ar") === 0;
    document.title = T("3D Planner — ARCHIC", "مخطّط 3D — ARCHIC");
    main.innerHTML = '<div data-planner="1" style="height:calc(100vh - ' + top + 'px);min-height:520px;background:#1F1E51"><iframe title="ARCHIC 3D Planner" src="/3d/planner/?v=617ccd88' + (ar ? "&lang=ar" : "") + '" style="border:0;width:100%;height:100%;display:block" allow="fullscreen"></iframe></div>';
    window.scrollTo(0, 0);
  }
  // ARCHI magnetic: the whole range from the price lists, by system and by kind, each piece with its 3D page (no prices)
  var MAGS = [["MG", "Magnetic track 20 / 35 mm", "مسار مغناطيسي 20 / 35 مم"], ["MGU", "Ultra belt system", "نظام ألترا (حزام)"], ["MS", "Slim magnetic", "مسار مغناطيسي نحيف"], ["LF", "Loft suspended track", "مسار لوفت معلّق"], ["MC", "Accessories & power", "إكسسوارات وتغذية"], ["SM", "Simon Classic system", "نظام Simon كلاسيك"], ["SMU", "Simon Ultra system", "نظام Simon ألترا"]];
  var MGRP = [["Tracks", "المسارات"], ["Connectors & corners", "الوصلات والزوايا"], ["Linear lights", "الإنارة الخطية"], ["Grille lights", "الإنارة الشبكية"], ["Spots", "السبوتات"], ["Pendants & suspended", "المعلّقات"], ["Power supplies & feeds", "التغذية والباور سبلاي"], ["Accessories", "الإكسسوارات"]];
  var magSel = null;
  function magFams() { var D = window.ARCHIC_DATA; if (!D || !D.fams) return; if (!D.fams.SIX) D.fams.SIX = { b: "archi", s: "accessories", n: { en: "Simon", ar: "Simon" } }; MAGS.forEach(function (m) { if (!D.fams[m[0]]) D.fams[m[0]] = { b: "archi", s: "magnetic", n: { en: m[1], ar: m[2] } }; }); }
  function magPage() {
    if (!/^#\/archi\/magnetic/.test(location.hash)) return; var main = document.getElementById("main"); if (!main || main.querySelector("[data-magrange]")) return;
    var sec = main.querySelector(".magsec"); if (!sec) return;
    var all = prods().filter(function (p) { return p.s === "magnetic" && p.g; }); if (!all.length) return;
    css();
    var cta = sec.querySelector(".ctaband.dark p"); if (cta) cta.textContent = T("Every magnetic reference is listed below with its 3D page. Ask for prices on WhatsApp.", "كل مراجع الماجنتيك تحت، وكل قطعة إلها صفحة 3D. اطلب الأسعار عالواتساب.");
    var d = document.createElement("div"); d.innerHTML = '<section class="pad" data-magrange="1"><div class="wrap"><div class="shead"><div><span class="eyebrow label">ARCHI</span><h2>' +
      esc(T("The magnetic range, with order codes", "مجموعة الماجنتيك بأكوادها")) + '</h2><p class="muted">' + esc(T("Pick the system, then the piece: every one opens its own 3D page. Tracks and modules of one system work together.", "اختار النظام وبعدين القطعة، وكل وحدة بتفتح صفحتها بالـ 3D. المسارات والقطع من نفس النظام بيشتغلوا مع بعض.")) +
      '</p></div></div><div class="st-bar" data-magtabs></div><div data-maglist></div></div></section>';
    sec.parentNode.insertBefore(d.firstChild, sec.nextSibling); drawMag();
    if (magJump) { magJump = false; setTimeout(function () { var r = document.querySelector("[data-magrange]"); if (r) r.scrollIntoView({ behavior: "smooth", block: "start" }); }, 120); }
  }
  function drawMag() {
    var root = document.querySelector("[data-magrange]"); if (!root) return;
    var all = prods().filter(function (p) { return p.s === "magnetic" && p.g; });
    var have = MAGS.filter(function (m) { return all.some(function (p) { return p.f === m[0]; }); }); if (!have.length) return;
    if (!magSel || !have.some(function (m) { return m[0] === magSel; })) magSel = have[0][0];
    root.querySelector("[data-magtabs]").innerHTML = have.map(function (m) { var n = all.filter(function (p) { return p.f === m[0]; }).length;
      return '<button type="button" data-mag="' + m[0] + '" class="' + (m[0] === magSel ? "on" : "") + '">' + esc(T(m[1], m[2])) + ' <span style="opacity:.6">' + m[0] + " · " + n + "</span></button>"; }).join("");
    var list = all.filter(function (p) { return p.f === magSel; });
    root.querySelector("[data-maglist]").innerHTML = MGRP.map(function (g) { var it = list.filter(function (p) { return p.g === g[0]; }); if (!it.length) return "";
      return '<h3 class="maggrp" style="margin:28px 0 12px">' + esc(T(g[0], g[1])) + ' <span style="opacity:.55;font-weight:500">' + it.length + '</span></h3><div class="pgrid st-grid">' + it.map(function (p) { return card(p); }).join("") + "</div>"; }).join("");
  }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-mag]"); if (!b) return; magSel = b.getAttribute("data-mag"); drawMag(); });
  // home page: a band for the Simon magnetic systems ARCHIC carries, right after the three brands
  // the Simon page: the systems ARCHIC carries, every piece with its 3D page
  var siSel = "SM", siG = "";
  var SIS = { SM: ["Simon Classic", "Simon كلاسيك", "The classic Simon magnetic track: a 20 mm channel that takes linear diffusers, grille lights, folding modules, track spots and pendants, fed by 48 V power supplies, with a 2.4G dimmable driver and a smart knob.",
      "مسار Simon المغناطيسي الكلاسيك: مجرى 20 مم بيركب عليه إنارة خطية ناشرة، شبكية، قطع قابلة للطي، سبوتات ومعلّقات، بتغذية 48 فولت، مع درايفر 2.4G قابل للتعتيم وكنترول دوّار ذكي."],
    SMU: ["Simon Ultra", "Simon ألترا", "The Ultra system: a slimmer profile with diffuser and grille lights, zoom and accent spots, round and square downlights on the track, pendants, and intelligent 100 W / 300 W power supplies.",
      "نظام ألترا: بروفايل أنحف، إنارة ناشرة وشبكية، سبوتات زووم وتركيز، داونلايت دائري ومربّع عالمسار، معلّقات، وباور سبلاي ذكي 100 و300 واط."],
    SIX: ["Lighting, smart home & electrical", "إنارة، سمارت هوم وكهربا", "The rest of the Simon range we carry, with the codes and names of our stock list: downlights and spots, lamps and frames, LED strips and panels, floodlights and garden posts, smart switches, sensors and locks, breakers and sockets.",
      "باقي مجموعة Simon اللي منوفّرها، بأكوادها وأساميها متل ما هي بلائحة البضاعة: داونلايت وسبوتات، لمبات وإطارات، ستريب ليد وبانل، فلود لايت وأعمدة حدائق، سويتشات ذكية وحسّاسات وأقفال، قواطع وبرايز."] };
  var XGRP = [["Downlights & spots", "داونلايت وسبوتات"], ["Lamps, frames & holders", "لمبات وإطارات وقواعد"], ["Track lights", "إنارة تراك"], ["LED strips, T5 & panels", "ستريب ليد، T5 وبانل"],
    ["Floodlights & outdoor", "فلود لايت وإنارة خارجية"], ["Smart home", "سمارت هوم"], ["Wiring devices & protection", "أدوات كهربا وقواطع"]];
  // the site's own WhatsApp number, as its WhatsApp button has it
  function waLink(t) { var a = document.querySelector('a[href*="wa.me/"]'), m = a && /wa\.me\/(\d+)/.exec(a.getAttribute("href")); return "https://wa.me/" + (m ? m[1] : "9647847440000") + "?text=" + encodeURIComponent(t); }
  function siCss() {
    if (document.getElementById("si-css")) return; var c = document.createElement("style"); c.id = "si-css";
    c.textContent = ".si-hero{position:relative;overflow:hidden;background:radial-gradient(80% 120% at 85% 10%,#3a3a44 0%,#17171c 55%,#0d0d10 100%);color:#fff;padding:clamp(70px,9vw,120px) 0 clamp(56px,7vw,90px)}" +
      ".si-hero:after{content:'';position:absolute;inset:auto -10% -40% 40%;height:70%;background:radial-gradient(closest-side,rgba(247,148,29,.22),transparent);pointer-events:none}" +
      ".si-hero>.wrap{position:relative;z-index:2;pointer-events:none}.si-hero>.wrap>*{pointer-events:auto}" +
      ".si-stage{position:absolute;inset:0 0 0 36%;z-index:1;opacity:0;transition:opacity 1.4s ease;touch-action:pan-y;cursor:grab;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14%);mask-image:linear-gradient(90deg,transparent,#000 14%)}.si-stage.ready{opacity:1}.si-stage.grab{cursor:grabbing}" +
      "[dir=rtl] .si-stage{inset:0 36% 0 0;-webkit-mask-image:linear-gradient(270deg,transparent,#000 14%);mask-image:linear-gradient(270deg,transparent,#000 14%)}[dir=rtl] .si-hero .wm{text-align:right}[dir=rtl] .s3-ui{right:auto;left:18px}" +
      "@media (max-width:1240px) and (min-width:901px){.si-stage{inset:0 0 0 46%}[dir=rtl] .si-stage{inset:0 46% 0 0}}" +
      ".si-stage canvas{width:100%!important;height:100%!important;display:block}.s3-ui{position:absolute;right:18px;bottom:18px;display:flex;gap:8px;z-index:2;flex-wrap:wrap;justify-content:flex-end}" +
      ".s3-seg{display:flex;background:rgba(255,255,255,.09);border-radius:999px;padding:3px}.s3-seg button,.s3-re{border:0;background:none;color:#fff;font:500 12.5px/1 inherit;padding:8px 12px;border-radius:999px;cursor:pointer;opacity:.78}" +
      ".s3-seg button.on{background:#fff;color:#14141a;opacity:1}.s3-re{background:rgba(255,255,255,.09);opacity:1;display:grid;place-items:center;width:34px;height:34px;padding:0}.s3-re:hover,.s3-seg button:hover{opacity:1}" +
      ".s3-tags{position:absolute;inset:0;pointer-events:none;overflow:hidden}.s3-tag{position:absolute;left:0;top:0;pointer-events:auto;display:flex;gap:6px;align-items:center;white-space:nowrap;font-size:11px;color:#fff;background:rgba(17,17,20,.74);border:1px solid rgba(255,255,255,.14);padding:4px 9px;border-radius:999px;transition:opacity .35s;opacity:0}" +
      ".s3-part{text-decoration:none;gap:8px;padding:6px 12px 6px 6px;border-radius:12px;background:rgba(17,17,20,.82)}.s3-part b{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#f7941d;color:#111!important;font:700 12px Outfit,system-ui!important}.s3-part span{display:flex;flex-direction:column;line-height:1.25}.s3-part em{font-style:normal;font-weight:600;font-size:12.5px}.s3-part small{opacity:.72;font-size:11px}" +
      ".si-es{display:inline-flex;align-items:center;gap:10px;margin:2px 0 14px;padding:6px 12px 6px 6px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);font-size:13px}.si-es i{display:block;width:30px;height:20px;border-radius:4px;background:linear-gradient(180deg,#aa151b 0 25%,#f1bf00 25% 75%,#aa151b 75%);box-shadow:0 0 0 1px rgba(0,0,0,.2)}.si-es b{font-weight:600}" +
      ".si-about{display:grid;grid-template-columns:1.1fr 1.4fr;gap:clamp(24px,4vw,56px);align-items:start;background:#1f1e51;color:#fff;border-radius:24px;padding:clamp(24px,4vw,48px)}.si-about h2{margin:6px 0 12px}.si-about p{opacity:.8;margin:0 0 16px}.si-about .es{display:flex;align-items:center;gap:10px;font-weight:600}.si-about .es i{width:42px;height:28px;border-radius:5px;background:linear-gradient(180deg,#aa151b 0 25%,#f1bf00 25% 75%,#aa151b 75%)}" +
      ".si-tl{display:grid;gap:12px}.si-tl div{display:grid;grid-template-columns:92px 1fr;gap:14px;align-items:baseline;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.12)}.si-tl b{font:600 22px Outfit,system-ui;color:#f7941d}.si-tl span{opacity:.86}.si-areas{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}.si-areas em{font-style:normal;font-size:12.5px;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.1)}.si-about small{display:block;margin-top:14px;opacity:.5;font-size:11.5px}" +
      "@media (max-width:820px){.si-about{grid-template-columns:1fr}}" +
      ".s3-tag b{font:600 11px 'Roboto Mono',monospace;color:#f7941d}.s3-tag:hover{border-color:#f7941d}.s3-ctl i{width:7px;height:7px;border-radius:50%;background:#7CFC9A;box-shadow:0 0 6px #7CFC9A;transition:.3s}.s3-ctl.off i{background:#555;box-shadow:none}" +
      "@media (max-width:900px){.si-stage,[dir=rtl] .si-stage{position:relative;inset:auto;height:360px;margin-top:18px;-webkit-mask-image:linear-gradient(180deg,transparent,#000 10%,#000 90%,transparent);mask-image:linear-gradient(180deg,transparent,#000 10%,#000 90%,transparent)}.s3-ui{right:10px;bottom:10px}.s3-tag span{display:none}}" +
      ".si-hero .wm{font:600 clamp(80px,14vw,190px)/.82 Outfit,system-ui,sans-serif;letter-spacing:-.045em;margin:10px 0 18px}.si-hero .wm i{font-style:normal;color:#f7941d}" +
      ".si-hero h1{font-size:clamp(24px,3vw,36px);margin:0 0 12px;font-weight:600}.si-hero p{max-width:620px;opacity:.78;margin:0 0 26px;font-size:17px;line-height:1.6}" +
      ".si-stats{display:flex;flex-wrap:wrap;gap:clamp(18px,4vw,54px);margin-top:34px;padding-top:26px;border-top:1px solid rgba(255,255,255,.12)}.si-stats b{display:block;font:600 clamp(28px,3.4vw,40px)/1 Outfit,system-ui;color:#fff}.si-stats span{font-size:13px;opacity:.65;letter-spacing:.04em}" +
      ".si-sys{display:grid;grid-template-columns:1fr 1fr;gap:20px}.si-card{display:grid;grid-template-rows:auto 1fr;background:#111116;color:#fff;border-radius:22px;overflow:hidden;cursor:pointer;border:1px solid rgba(255,255,255,.06);transition:transform .25s,box-shadow .25s}" +
      ".si-card:hover{transform:translateY(-4px);box-shadow:0 22px 50px rgba(0,0,0,.28)}.si-card .ims{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;background:#1c1c22}.si-card .ims img{width:100%;aspect-ratio:1;object-fit:cover;display:block}" +
      ".si-swstrip{position:absolute;z-index:3;top:50%;inset-inline-end:3%;display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:16px;background:rgba(14,14,18,.62);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.1);color:#fff;text-decoration:none}" +
      ".si-swstrip b{font-size:12.5px;font-weight:600;color:#f7941d}.si-swstrip .th{display:flex;gap:10px}.si-swstrip i{display:flex;flex-direction:column;align-items:center;gap:5px;font-style:normal}.si-swstrip img{width:52px;height:52px;border-radius:8px;background:#fff;object-fit:contain}.si-swstrip em{font-style:normal;font-size:11.5px;color:rgba(255,255,255,.8)}" +
      "@media(max-width:900px){.si-swstrip{position:relative;inset:auto;margin:16px auto 0;width:max-content;max-width:92%}}" +
      ".sw-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:16px}@media(max-width:1200px){.sw-grid{grid-template-columns:repeat(3,1fr)}}@media(max-width:800px){.sw-grid{grid-template-columns:repeat(2,1fr)}}@media(max-width:520px){.sw-grid{grid-template-columns:1fr}}" +
      ".sw-card{border:1px solid rgba(31,30,81,.1);border-radius:20px;overflow:hidden;background:#fff;display:flex;flex-direction:column}.sw-im{background:#fff;aspect-ratio:1/1;display:flex;align-items:center;justify-content:center}.sw-im img{width:78%;height:78%;object-fit:contain}" +
      ".sw-card .tx{padding:18px 22px 22px;border-top:1px solid rgba(31,30,81,.08)}.sw-card h3{margin:0 0 6px;font-size:22px}.sw-card p{margin:0 0 14px;color:#5c5b78;font-size:14px;line-height:1.6}" +
      ".sw-fin{display:flex;flex-wrap:wrap;gap:8px}.sw-fin button{width:30px;height:30px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(31,30,81,.18);background-size:260%;background-position:center;cursor:pointer;padding:0}.sw-fin button.on{box-shadow:0 0 0 2px #f7941d}.sw-n{display:block;margin-top:10px;font-size:12.5px;color:#8a89a3}" +
      ".si-wide{grid-column:1/-1;grid-template-rows:auto;background:radial-gradient(80% 140% at 90% 0%,#3a3a44 0%,#17171c 60%,#0d0d10 100%)}.si-card .tx{padding:22px 24px 24px}.si-card h3{margin:0 0 8px;font-size:24px}.si-card p{margin:0 0 16px;opacity:.72;line-height:1.6;font-size:14.5px}.si-card .n{color:#f7941d;font-weight:600}" +
      ".si-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 10px}.si-tabs button{border:1px solid rgba(17,17,22,.18);background:#fff;border-radius:999px;padding:10px 18px;font:inherit;font-weight:600;cursor:pointer}.si-tabs button.on{background:#111116;color:#fff;border-color:#111116}" +
      ".si-grps{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 6px}.si-grps button{border:0;background:#f1efea;border-radius:999px;padding:7px 13px;font:inherit;font-size:13px;cursor:pointer}.si-grps button.on{background:#f7941d;color:#fff}" +
      ".si-facts{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}.si-facts div{background:#f6f4f0;border-radius:18px;padding:20px}.si-facts h4{margin:0 0 6px;font-size:16px}.si-facts p{margin:0;opacity:.7;font-size:14px;line-height:1.55}" +
      ".si-cta{background:#111116;color:#fff;border-radius:24px;padding:clamp(28px,4vw,48px);display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between}.si-cta h2{margin:0 0 6px}.si-cta p{margin:0;opacity:.72}" +
      "@media (max-width:900px){.si-sys{grid-template-columns:1fr}.si-facts{grid-template-columns:1fr 1fr}}";
    document.head.appendChild(c);
  }
  var stage3d = null;
  /* Simon switches: the maker's own product photos (simon.com.cn), one card per range with its finishes */
  var SWR = [
    ["M7", [["M7-finish1", "Finish 1 of 9", "اللون 1 من 9"], ["M7-finish2", "Finish 2 of 9", "اللون 2 من 9"], ["M7-finish3", "Finish 3 of 9", "اللون 3 من 9"], ["M7-finish4", "Finish 4 of 9", "اللون 4 من 9"], ["M7-finish5", "Finish 5 of 9", "اللون 5 من 9"], ["M7-finish6", "Finish 6 of 9", "اللون 6 من 9"], ["M7-finish7", "Finish 7 of 9", "اللون 7 من 9"], ["M7-finish8", "Finish 8 of 9", "اللون 8 من 9"], ["M7-finish9", "Finish 9 of 9", "اللون 9 من 9"]],
      "Simon's flagship range: 5.1 mm plates, KNX, RS485, ZigBee and Wi-Fi, in aluminium, 7H glass and PC with nine finishes; iF and Red Dot design awards.",
      "السلسلة الرائدة عند Simon: بلاك سماكتها 5.1 مم، KNX وRS485 وZigBee وWiFi، ألمنيوم وزجاج 7H وPC بـ9 ألوان، وحاصلة على جوائز iF وRed Dot."],
    ["S20", [["S20-champagne-gold", "Champagne gold", "ذهبي شامباني"], ["S20-space-grey", "Space grey", "رمادي"]],
      "A touch strip in the middle of a flat plate, in champagne gold or space grey.",
      "شريط لمس بنص بلاك مسطّحة، ذهبي شامباني أو رمادي."],
    ["E35", [["E35-colours", "White, smoky grey, matt champagne", "أبيض، رمادي دخاني، شامباني مطفي"], ["E35-white", "White", "أبيض"], ["E35-graphite", "Graphite black, with glow indicator", "أسود جرافيت، مع مؤشر مضيء"]],
      "Soft curved edges and a large 72 x 72 mm rocker on an 86 x 86 mm plate; one to four gangs, with an optional glow indicator; matt champagne, smoky grey, graphite black and more.",
      "حواف منحنية ناعمة وكبسة كبيرة 72×72 مم على بلاك 86×86 مم؛ من خط لـ4 خطوط مع مؤشر مضيء اختياري؛ شامباني مطفي ورمادي دخاني وأسود جرافيت وألوان تانية."],
    ["i6", [["i6-white", "White", "أبيض"], ["i6-champagne-gold", "Champagne gold", "ذهبي شامباني"], ["i6-fluorescent-grey", "Fluorescent grey", "رمادي"]],
      "Soft, rounded plates in white, champagne gold or grey.",
      "بلاك ناعمة بزوايا مدوّرة، أبيض أو ذهبي شامباني أو رمادي."],
    ["i7 Smart", [["i7-smart-white", "White", "أبيض"], ["i7-smart-champagne", "Champagne", "شامباني"], ["i7-smart-grey", "Grey", "رمادي"]],
      "Smart switches for the home: one to four gangs, scene and dimming modules, run from the app; white, champagne or grey.",
      "سويتشات ذكية للبيت: من خط لـ4 خطوط، مع مشاهد وديمر، بتشتغل من التطبيق؛ أبيض أو شامباني أو رمادي."]];
  function swSection() {
    var B = "/3d/real/simon/sw/";
    return '<section class="pad" data-si-sw><div class="wrap"><div class="shead"><div><span class="eyebrow label">' + esc(T("Switches & smart home", "سويتشات وسمارت هوم")) + "</span><h2>" + esc(T("Simon switch ranges", "سلاسل سويتشات Simon")) + '</h2></div></div><div class="sw-grid">' +
      SWR.map(function (r) { var f0 = r[1][0]; return '<div class="sw-card"><div class="sw-im"><img loading="lazy" src="' + B + f0[0] + '.webp" alt="Simon ' + esc(r[0]) + '"></div><div class="tx"><h3 dir="ltr">' + esc(r[0]) + "</h3><p>" + esc(T(r[2], r[3])) + '</p><div class="sw-fin">' +
        r[1].map(function (f, i) { return '<button type="button" data-swf="' + B + f[0] + '.webp" title="' + esc(T(f[1], f[2])) + '" aria-label="' + esc(T(f[1], f[2])) + '"' + (i ? "" : ' class="on"') + ' style="background-image:url(' + B + f[0] + '.webp)"></button>'; }).join("") +
        '</div><span class="sw-n">' + esc(T(f0[1], f0[2])) + "</span></div></div>"; }).join("") + "</div></div></section>";
  }
  document.addEventListener("click", function (e) {
    var j = e.target.closest && e.target.closest("[data-si-swjump]"); if (j) { e.preventDefault(); var t = document.querySelector("[data-si-sw]"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    var b = e.target.closest && e.target.closest("[data-swf]"); if (!b) return; var c = b.closest(".sw-card");
    c.querySelector(".sw-im img").src = b.getAttribute("data-swf"); c.querySelector(".sw-n").textContent = b.title;
    c.querySelectorAll("[data-swf]").forEach(function (x) { x.classList.toggle("on", x === b); });
  });
  // quick facts about Simon, from Simon's own corporate pages (simonelectric.com)
  function aboutSimon() {
    var tl = [["1916", T("A small workshop opens in Olot, Catalonia, and starts making lamp holders, which were scarce at the time.", "انفتحت ورشة زغيرة بمدينة أولوت بكاتالونيا، وبلّشت تصنع قواعد لمبات كانت مفقودة وقتها.")],
      ["2016", T("100 years, and Spain's National Design Award in the companies category.", "مية سنة، وجايزة التصميم الوطنية بإسبانيا بفئة الشركات.")],
      [T("Today", "اليوم"), T("A family group led by the fourth generation, headquartered in Barcelona and present in more than 90 countries.", "مجموعة عائلية بيقودها الجيل الرابع، مقرّها ببرشلونة وموجودة بأكتر من 90 دولة.")],
      [T("Iraq", "العراق"), T("ARCHIC is Simon's partner in Iraq.", "ARCHIC شريك Simon بالعراق.")]];
    var ar = [T("Switches & sockets", "سويتشات وبرايز"), T("Workplace connectivity", "كونيكتيفيتي للمكاتب"), T("Control systems & smart home", "أنظمة تحكّم وسمارت هوم"), T("Indoor & urban lighting", "إنارة داخلية وخارجية"), T("EV charging", "شحن السيارات الكهربائية")];
    return '<section class="pad" style="padding-top:0"><div class="wrap"><div class="si-about"><div><span class="eyebrow label" style="color:#f7941d">' + esc(T("About Simon", "عن Simon")) + '</span><h2>' + esc(T("A Spanish brand since 1916", "براند إسباني من سنة 1916")) + "</h2><p>" +
      esc(T("Simon is a Spanish family company from Catalonia. For more than a century it has made the electrical equipment people use every day, from the switch on the wall to the light it turns on.", "Simon شركة عائلية إسبانية من كاتالونيا. من أكتر من مية سنة عم تصنع المعدّات الكهربائية اللي منستعملها كل يوم، من السويتش عالحيط للضو اللي بيشغّلو.")) +
      '</p><div class="es"><i aria-hidden="true"></i>' + esc(T("Simon · Barcelona, Spain", "Simon · برشلونة، إسبانيا")) + '</div><div class="si-areas">' + ar.map(function (a) { return "<em>" + esc(a) + "</em>"; }).join("") + '</div></div><div class="si-tl">' +
      tl.map(function (r) { return "<div><b>" + esc(r[0]) + "</b><span>" + esc(r[1]) + "</span></div>"; }).join("") + "<small>" + esc(T("Source: Simon (simonelectric.com)", "المصدر: Simon (simonelectric.com)")) + "</small></div></div></div></section>";
  }
  function simonPage() {
    if (stage3d && !stage3d.el.isConnected) { try { stage3d.api.dispose(); } catch (e) {} stage3d = null; }
    if (!/^#\/simon/.test(location.hash)) return; var main = document.getElementById("main"); if (!main) return;
    var all = prods().filter(function (p) { return p.f === "SM" || p.f === "SMU"; }); if (!all.length || main.querySelector("[data-simonpage]")) return;
    var six = prods().filter(function (p) { return p.f === "SIX"; });
    var sixCard = six.length ? '<div class="si-card si-wide" data-si-sys="SIX"><div class="tx"><h3>' + esc(T(SIS.SIX[0], SIS.SIX[1])) + "</h3><p>" + esc(T(SIS.SIX[2], SIS.SIX[3])) + '</p><span class="n">' + six.length + " " + esc(T("order codes →", "كود ←")) + "</span></div></div>" : "";
    css(); siCss(); document.title = T("Simon — ARCHIC", "Simon — ARCHIC");
    var by = function (f) { return all.filter(function (p) { return p.f === f; }); };
    var pics = function (f) { var l = by(f).filter(function (p) { return p.m3d; }); var pick = []; ["Linear lights", "Spots", "Grille lights", "Pendants & suspended", "Power supplies & feeds"].forEach(function (g) { var x = l.filter(function (p) { return p.g === g && pick.indexOf(p) < 0; })[0]; if (x && pick.length < 3) pick.push(x); }); return pick; };
    var sysCard = function (f) { var s = SIS[f]; return '<div class="si-card" data-si-sys="' + f + '"><div class="ims">' + pics(f).map(function (p) { return '<img loading="lazy" src="' + esc(p.src) + '" alt="' + esc(nameOf(p)) + '">'; }).join("") +
      '</div><div class="tx"><h3>' + esc(T(s[0], s[1])) + "</h3><p>" + esc(T(s[2], s[3])) + '</p><span class="n">' + by(f).length + " " + esc(T("pieces, each in 3D →", "قطعة، كل وحدة بالـ 3D ←")) + "</span></div></div>"; };
    var facts = [[T("Magnetic fixing", "تثبيت مغناطيسي"), T("Every module clicks onto the track by magnet and takes its power from it: move it, add it or remove it without tools.", "كل قطعة بتلقط عالمسار بالمغناطيس وبتاخد تغذيتها منه: بتحرّكها أو بتزيدها أو بتشيلها بلا عدّة.")],
      [T("Safe 48 V", "48 فولت آمن"), T("Low-voltage DC from Simon's own power supplies, on the track or in the ceiling.", "تيار مستمر منخفض من باور سبلاي Simon نفسه، عالمسار أو بالسقف.")],
      [T("Smart control", "تحكّم ذكي"), T("2.4G dimmable driver, smart power supplies and a rotary knob for scenes and dimming.", "درايفر 2.4G قابل للتعتيم، باور سبلاي ذكي، وكنترول دوّار للمشاهد والتعتيم.")],
      [T("Supplied in Baghdad", "التوريد من بغداد"), T("ARCHIC supplies the Simon systems and helps lay out the track and the modules for your project.", "ARCHIC بتورّد أنظمة Simon وبتساعدك بتوزيع المسار والقطع لمشروعك.")]];
    var msg = T("Hello ARCHIC, I'd like prices and availability for the Simon magnetic systems.", "مرحباً ARCHIC، بدي أسعار وتوفّر أنظمة Simon المغناطيسية.");
    main.innerHTML = '<div class="view-in" data-simonpage="1"><section class="si-hero"><div class="wrap"><span class="eyebrow label" style="color:#f7941d">' + esc(T("Simon partner in Iraq · ARCHIC", "ARCHIC · شريك Simon بالعراق")) + '</span>' +
      '<div class="wm" dir="ltr">Simon<i>.</i></div><div class="si-es"><i aria-hidden="true"></i><span><b>' + esc(T("Spanish brand", "براند إسباني")) + "</b> · " + esc(T("since 1916", "من سنة 1916")) + '</span></div><h1>' + esc(T("Simon: the complete electrical system", "Simon: منظومة كهربائية كاملة")) + "</h1><p>" +
      esc(T("From Spain since 1916: breakers, switches and sockets (M7, S20, E35, i6, i7 Smart), smart home, and lighting, from the magnetic track to spots, strips and floodlights. ARCHIC is Simon's partner in Iraq: supply, layout and support for your project.", "من إسبانيا من سنة 1916: قواطع، سويتشات وبرايز (M7 وS20 وE35 وi6 وi7 Smart)، سمارت هوم، وإنارة من المسار المغناطيسي للسبوتات والستريب والكشّافات. ARCHIC شريك Simon بالعراق: توريد، توزيع ودعم لمشروعك.")) +
      '</p><div class="cta"><a class="btn" href="#/simon" data-si-jump="1">' + esc(T("Browse the range", "تصفّح المجموعة")) + '</a> <a class="btn line" style="color:#fff;border-color:rgba(255,255,255,.4)" href="' + waLink(msg) + '" target="_blank" rel="noopener">WhatsApp</a></div>' +
      '<div class="si-stats"><div><b>1916</b><span>' + esc(T("founded in Spain", "تأسست بإسبانيا")) + '</span></div><div><b>90+</b><span>' + esc(T("countries", "دولة")) + '</span></div><div><b>5</b><span>' + esc(T("switch ranges", "سلاسل سويتشات")) + '</span></div><div><b>' + (all.length + six.length) + "</b><span>" + esc(T("pieces at ARCHIC", "قطعة عند ARCHIC")) + "</span></div></div></div>" +
      '<div class="si-stage" data-si-stage dir="ltr" aria-label="' + esc(T("A Simon electrical system in 3D: power runs from the Simon breakers to the switches and sockets, the smart home and the lights", "منظومة Simon الكهربائية بالـ 3D: الكهربا بتمشي من قواطع Simon للسويتشات والبرايز والسمارت هوم والإنارة")) + '"></div>' +
      '</section>' +
      swSection() +
      '<section class="pad"><div class="wrap"><div class="shead"><div><span class="eyebrow label">' + esc(T("Two systems", "نظامين")) + "</span><h2>" + esc(T("Choose the system", "اختار النظام")) + '</h2></div></div><div class="si-sys">' + sysCard("SM") + sysCard("SMU") + sixCard + "</div></div></section>" +
      '<section class="pad" style="padding-top:0"><div class="wrap"><div class="si-facts">' + facts.map(function (f) { return "<div><h4>" + esc(f[0]) + "</h4><p>" + esc(f[1]) + "</p></div>"; }).join("") + "</div></div></section>" +
      '<section class="pad" data-si-range style="padding-top:0"><div class="wrap"><div class="shead"><div><span class="eyebrow label">' + esc(T("The range", "المجموعة")) + "</span><h2>" + esc(T("Every Simon piece, with its order code", "كل قطع Simon بأكوادها")) +
      '</h2></div></div><div class="si-tabs"></div><div class="si-grps"></div><p class="st-n"></p><div class="pgrid st-grid si-grid"></div></div></section>' +
      aboutSimon() +
      '<section class="pad" style="padding-top:0"><div class="wrap"><div class="si-cta"><div><h2>' + esc(T("Planning a project with Simon?", "عندك مشروع مع Simon؟")) + "</h2><p>" + esc(T("Send us the plan: we lay out the track, pick the modules and send the list with prices.", "ابعتلنا المخطط: منوزّع المسار ومنختار القطع ومنبعتلك اللائحة مع الأسعار.")) +
      '</p></div><a class="btn" href="' + waLink(msg) + '" target="_blank" rel="noopener">WhatsApp</a></div></div></section></div>';
    drawSimon(); window.scrollTo(0, 0); simonStage(all);
    if (magJump) { magJump = false; setTimeout(function () { var r = document.querySelector("[data-si-range]"); if (r) r.scrollIntoView({ behavior: "smooth", block: "start" }); }, 150); }
  }
  // the hero's live 3D: the real Simon models (same files as their product pages) clicking onto a recessed track
  function simonStage(all) {
    var el = document.querySelector("[data-si-stage]"); if (!el || el.getAttribute("data-on")) return; el.setAttribute("data-on", "1");
    try { var c = document.createElement("canvas"); if (!(c.getContext("webgl2") || c.getContext("webgl"))) { el.remove(); return; } } catch (e) { el.remove(); return; }
    var info = {}; all.forEach(function (p) { info[p.code || p.id] = { id: p.id, label: (p.sp && p.sp.power) || "", kind: p.g || "" }; });
    var go = function () { import("/3d/simon-system.js?v=1").then(function (m) { if (el.isConnected) stage3d = { el: el, api: m.mount(el, { info: info, lang: AR() ? "ar" : "en", rtl: AR(), base: "/3d/", img: "/3d/real/simon/" }) }; }).catch(function () { el.remove(); }); };
    if (document.readyState === "complete") setTimeout(go, 150); else addEventListener("load", function () { setTimeout(go, 150); }, { once: true });
  }
  function drawSimon() {
    var root = document.querySelector("[data-simonpage]"); if (!root) return; var all = prods().filter(function (p) { return p.f === siSel; });
    root.querySelector(".si-tabs").innerHTML = ["SM", "SMU", "SIX"].filter(function (f) { return prods().some(function (p) { return p.f === f; }); }).map(function (f) { return '<button type="button" data-si-tab="' + f + '" class="' + (f === siSel ? "on" : "") + '">' + esc(T(SIS[f][0], SIS[f][1])) + "</button>"; }).join("");
    var gs = (siSel === "SIX" ? XGRP : MGRP).filter(function (g) { return all.some(function (p) { return p.g === g[0]; }); });
    root.querySelector(".si-grps").innerHTML = '<button type="button" data-si-g="" class="' + (!siG ? "on" : "") + '">' + esc(T("All", "الكل")) + "</button>" + gs.map(function (g) { return '<button type="button" data-si-g="' + esc(g[0]) + '" class="' + (siG === g[0] ? "on" : "") + '">' + esc(T(g[0], g[1])) + "</button>"; }).join("");
    var list = all.filter(function (p) { return !siG || p.g === siG; }); root.querySelector(".st-n").textContent = list.length + " " + T("pieces", "قطعة");
    root.querySelector(".si-grid").innerHTML = list.map(function (p) { return card(p); }).join("");
  }
  document.addEventListener("click", function (e) {
    var g = e.target.closest && e.target.closest("[data-si-go]"); if (!g) return; e.preventDefault();
    var v = g.getAttribute("data-si-go"); setTimeout(function () {
      if (v === "sw") { var w = document.querySelector("[data-si-sw]"); if (w) w.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      var q = v.split("|"); siSel = q[0]; siG = q[1] || ""; drawSimon(); var r = document.querySelector("[data-si-range]"); if (r) r.scrollIntoView({ behavior: "smooth", block: "start" }); }, 900);
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-si-tab],[data-si-g],[data-si-sys],[data-si-jump]"); if (!t) return;
    if (t.hasAttribute("data-si-tab")) { siSel = t.getAttribute("data-si-tab"); siG = ""; drawSimon(); }
    else if (t.hasAttribute("data-si-g")) { siG = t.getAttribute("data-si-g"); drawSimon(); }
    else { e.preventDefault(); if (t.hasAttribute("data-si-sys")) { siSel = t.getAttribute("data-si-sys"); siG = ""; drawSimon(); } var r = document.querySelector("[data-si-range]"); if (r) r.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });
  function homeSimon() {
    if (!/^(#\/?)?$/.test(location.hash)) return; var main = document.getElementById("main"); if (!main || main.querySelector("[data-simon]")) return;
    var b3 = main.querySelector(".brands3"); var sec = b3 && b3.closest("section"); if (!sec) return;
    var all = prods().filter(function (p) { return p.s === "magnetic" && (p.f === "SM" || p.f === "SMU"); }); if (!all.length) return;
    var pickOf = function (f) { var l = all.filter(function (p) { return p.f === f && p.src; }); return l.filter(function (p) { return p.g === "Linear lights" || p.g === "Spots"; })[0] || l[0]; };
    var sys = [["SM", "Simon Classic", "Simon كلاسيك", "20 mm track · linear, grille and spot modules · power supplies", "مسار 20 مم · قطع خطّية وشبكية وسبوتات · باور سبلاي"],
               ["SMU", "Simon Ultra", "Simon ألترا", "Ultra-slim track · diffuser and grille lights · smart power", "مسار ألترا نحيف · إنارة ناشرة وشبكية · تغذية ذكية"]];
    if (!document.getElementById("simon-css")) { var c = document.createElement("style"); c.id = "simon-css";
      c.textContent = ".simon{background:linear-gradient(135deg,#f6f3ee 0%,#ece7df 100%);border-top:1px solid rgba(31,30,81,.08);border-bottom:1px solid rgba(31,30,81,.08)}" +
        ".simon .wrap{display:grid;grid-template-columns:1.05fr 1.35fr;gap:clamp(24px,4vw,56px);align-items:center}.simon .wm{font:600 clamp(54px,8vw,104px)/.9 Outfit,system-ui,sans-serif;letter-spacing:-.035em;color:#1f1e51;margin:6px 0 14px}" +
        ".simon .wm i{font-style:normal;color:#f7941d}.simon p{max-width:460px;opacity:.8;margin:0 0 20px}.simon .sys{display:grid;grid-template-columns:1fr 1fr;gap:16px}" +
        ".simon .sy{display:flex;flex-direction:column;background:#1f1e51;color:#fff;border-radius:18px;overflow:hidden;text-decoration:none;transition:transform .25s,box-shadow .25s}.simon .sy:hover{transform:translateY(-4px);box-shadow:0 18px 40px rgba(31,30,81,.25)}" +
        ".simon .sy .im{aspect-ratio:1/1;background:radial-gradient(70% 60% at 50% 45%,#34337a,#1f1e51)}.simon .sy img{width:100%;height:100%;object-fit:cover;display:block}" +
        ".simon .sy .tx{padding:14px 16px 16px}.simon .sy b{display:block;font-size:18px}.simon .sy small{display:block;opacity:.72;margin-top:4px;line-height:1.45}.simon .sy .n{display:inline-block;margin-top:10px;color:#f7941d;font-weight:600;font-size:13px}" +
        "@media (max-width:820px){.simon .wrap{grid-template-columns:1fr}}"; document.head.appendChild(c); }
    var cards = sys.map(function (s) { var p = pickOf(s[0]), n = all.filter(function (x) { return x.f === s[0]; }).length; if (!n) return "";
      return '<a class="sy" href="#/archi/magnetic" data-simon-sys="' + s[0] + '"><div class="im">' + (p ? '<img loading="lazy" src="' + esc(p.src) + '" alt="' + esc(T(s[1], s[2])) + '">' : "") + '</div><div class="tx"><b>' + esc(T(s[1], s[2])) +
        "</b><small>" + esc(T(s[3], s[4])) + '</small><span class="n">' + n + " " + esc(T("pieces, each in 3D →", "قطعة، كل وحدة بالـ 3D ←")) + "</span></div></a>"; }).join("");
    var d = document.createElement("div"); d.innerHTML = '<section class="pad simon" data-simon="1"><div class="wrap"><div><span class="eyebrow label">' + esc(T("Now at ARCHIC", "جديد عند ARCHIC")) +
      '</span><div class="wm" dir="ltr">Simon<i>.</i></div><h2 style="margin:0 0 10px">' + esc(T("Magnetic systems by Simon", "أنظمة Simon المغناطيسية")) + "</h2><p>" +
      esc(T("Two complete magnetic track systems from Simon, Classic and Ultra: tracks, linear, grille and spot modules, and their power supplies. Every piece has its own 3D page.", "نظامين مسار مغناطيسي كاملين من Simon، كلاسيك وألترا: مسارات، قطع خطّية وشبكية وسبوتات، والباور سبلاي تبعهن. كل قطعة إلها صفحتها بالـ 3D.")) +
      '</p><a class="btn" href="#/simon" data-simon-sys="SM">' + esc(T("See the Simon range", "شوف مجموعة Simon")) + '</a></div><div class="sys">' + cards + "</div></div></section>";
    sec.parentNode.insertBefore(d.firstChild, sec.nextSibling);
  }
  var magJump = false;
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("[data-simon-sys]"); if (a) { magSel = a.getAttribute("data-simon-sys"); siSel = magSel; siG = ""; magJump = true; siHere(); } });
  function tick() { swap(); hero(); navItem(); navPlanner(); navTrim(); storePage(); plannerPage(); storeRow(); eager(); wayGrey(); magFams(); magPage(); homeSimon(); navSimon(); simonPage(); }
  var t = null;
  new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = null; tick(); }, 60); })
    .observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("hashchange", tick); tick();
})();
