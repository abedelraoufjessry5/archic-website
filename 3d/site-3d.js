/* ARCHIC: show the product's 3D model in place of its photo on the product page. */
(function () {
  "use strict";
  /* 3D pictures sit whole in any frame, on the viewer's own navy */
  var st = document.createElement("style");
  st.textContent = 'img[src^="/3d/_t/"]{object-fit:contain!important;background:#28284f}.bgimg img[src^="/3d/_t/"]{object-position:center;padding:4% 3% 4% 50%;box-sizing:border-box}';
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
    var p = current(); if (!p || !p.m3d) return;
    var well = document.querySelector(".pwell"); if (!well || well.getAttribute("data-m3d") === p.m3d) return;
    well.setAttribute("data-m3d", p.m3d);
    var ar = (document.documentElement.lang || "ar") !== "en";
    well.innerHTML = '<iframe src="/3d/' + encodeURIComponent(p.m3d) + '/?embed=1' + (ar ? "&lang=ar" : "") +
      '" title="3D" loading="lazy" allow="fullscreen" style="display:block;width:100%;height:100%;min-height:420px;border:0;border-radius:inherit;background:#1F214A"></iframe>';
    well.classList.add("m3d");
  }
  /* brand banners: a live 3D scene made of the real models (shown with ?hero3d=1 until approved) */
  var HERO = { "#/archi": "archi" };
  function hero() {
    if (!(/[?&]hero3d=1/.test(location.search) || window.ARCHIC_HERO3D)) return;
    var k = HERO[location.hash.replace(/\/$/, "")]; if (!k) return;
    var bg = document.querySelector(".bhero .bgimg"); if (!bg || bg.getAttribute("data-hero3d") === k) return;
    bg.setAttribute("data-hero3d", k);
    var ar = (document.documentElement.lang || "ar") !== "en";
    bg.innerHTML = '<iframe src="/3d/hero/' + k + '/?v=21383238' + (ar ? "&lang=ar" : "") + '" title="" aria-hidden="true" tabindex="-1" ' +
      'style="position:absolute;inset:0;width:100%;height:100%;border:0;background:#1d1c4c"></iframe>';
    var pv = bg.parentNode && bg.parentNode.querySelector(":scope > .pv"); if (pv) pv.style.display = "none";
  }
  function tick() { swap(); hero(); }
  var t = null;
  new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = null; tick(); }, 60); })
    .observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("hashchange", tick); tick();
})();
