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
  /* brand banners: a live 3D scene made of the real models */
  var HERO = { "#/archi": "archi", "#/chic": "chic" }, HV = { archi: "2ed9b451", chic: "0f9be975" };
  // warm the hero while the splash plays, so the scene is ready the moment the page shows
  var HM = { archi: ["FR047_08453", "01699_black-aluminium-profile-opal-cover", "OM032_01642", "01655_black-garden-post-double-horn-arms"],
    chic: ["B4_CM127G_wavy-ring-crystal-fringe-pendant-d80-gold", "01449_gold-hammered-disc-small-ring-chandelier-8-discs-3-wires", "B4_CM135G_gold-16-head-curved-arm-pendant"] };
  (function () {
    var m = /^#\/(archi|chic)\b/.exec(location.hash); if (!m || !window.fetch) return; var k = m[1];
    ["/3d/hero/" + k + "/" + k + ".js?v=" + HV[k]].concat(HM[k].map(function (n) { return "/3d/hero/models/" + n + ".glb"; }))
      .forEach(function (u) { try { fetch(u, { credentials: "same-origin" }).then(function (r) { return r.arrayBuffer(); }).catch(function () {}); } catch (e) {} });
  })();
  function hero() {
        var k = HERO[location.hash.replace(/\/$/, "")]; if (!k) return;
    var bg = document.querySelector(".bhero .bgimg"); if (!bg || bg.getAttribute("data-hero3d") === k) return;
    bg.setAttribute("data-hero3d", k);
    var ar = (document.documentElement.lang || "ar") !== "en";
    bg.innerHTML = '<iframe src="/3d/hero/' + k + '/?v=' + HV[k] + (ar ? "&lang=ar" : "") + '" title="" aria-hidden="true" tabindex="-1" ' +
      'style="position:absolute;inset:0;width:100%;height:100%;border:0;background:#1d1c4c"></iframe>';
    var pv = bg.parentNode && bg.parentNode.querySelector(":scope > .pv"); if (pv) pv.style.display = "none";
  }
  /* ---------- the store: a nav item, a page of every product with «Add to cart», and a row under the ranges ---------- */
  var AR = function () { return (document.documentElement.lang || "ar") !== "en"; };
  var T = function (en, ar) { return AR() ? ar : en; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var Lx = function (v) { return !v ? "" : typeof v === "string" ? v : (AR() ? (v.ar || v.en) : (v.en || v.ar)) || ""; };
  function prods() { var D = window.ARCHIC_DATA || {}; return (D.products || []).filter(function (p) { return p.b !== "archiway"; }); }
  function nameOf(p) { var D = window.ARCHIC_DATA || {}; return Lx(p.n) || Lx(((D.fams || {})[p.f] || {}).n) || p.code || p.id; }
  var SECN = { spot: ["Spots & downlights", "سبوت وداون لايت"], magnetic: ["Magnetic track", "المسار المغناطيسي"], linear: ["Linear", "الإنارة الخطية"], facade: ["Facade", "الواجهات"],
    outdoor: ["Outdoor", "الخارجية"], drivers: ["Drivers", "المحوّلات"], accessories: ["Accessories", "الإكسسوارات"], chandeliers: ["Chandeliers", "الثريات"], crystal: ["Crystal", "الكريستال"],
    wall: ["Wall brackets", "الجداريات"], floor: ["Floor & table", "الأرضية والطاولة"], modern: ["Modern 2026", "مودرن 2026"] };
  function card(p, cat) {
    var img = p.src || (p.img ? "img/cat/" + p.img : "");
    var sn = SECN[p.s] || [p.s, p.s];
    return '<div class="sc"><a class="pc" href="#/p/' + encodeURIComponent(p.id) + '"><div class="im">' + (img ? '<img loading="lazy" src="' + esc(img) + '" alt="' + esc(nameOf(p)) + '">' : "") +
      '</div><div class="tx">' + (cat ? '<span class="st-cat">' + esc(T(sn[0], sn[1])) + "</span>" : "") + '<b dir="ltr">' + esc(p.code || p.id) + '</b> <span class="fam">' + esc(nameOf(p)) + '</span></div></a>' +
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
    if (!document.getElementById("store-nav-css")) { var c = document.createElement("style"); c.id = "store-nav-css"; c.textContent = ".bar .ni a{white-space:nowrap}@media (max-width:1240px){.bar .nav .ni a{padding-left:8px;padding-right:8px}}"; document.head.appendChild(c); }
    document.querySelectorAll('a[href="#/tools"]').forEach(function (a) {
      var box = a.closest(".ni") || a.closest("li") || a; if (!box || !box.parentNode || box.parentNode.querySelector('[data-store-nav]')) return;
      if (box === a && a.parentNode.querySelector('a[href="#/store"]')) return;
      var n = box.cloneNode(true); n.setAttribute("data-store-nav", "1"); var l = n.matches("a") ? n : n.querySelector("a");
      l.setAttribute("href", "#/store"); l.setAttribute("data-nav", "store"); l.classList.remove("on"); l.textContent = T("Store", "المتجر");
      if (/^#\/store/.test(location.hash)) l.classList.add("on");
      box.parentNode.insertBefore(n, box);
    });
  }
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
    var list = all.filter(function (p) { return (!stF.b || p.b === stF.b) && (!stF.s || p.s === stF.s) && (!q || (String(p.code || p.id) + " " + nameOf(p)).toLowerCase().indexOf(q) >= 0); });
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
    var of = function (cat) { return prods().filter(function (x) { return x.b === b && x.s === cat && x.m3d; }); };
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
    main.innerHTML = '<div data-planner="1" style="height:calc(100vh - ' + top + 'px);min-height:520px;background:#1F1E51"><iframe title="ARCHIC 3D Planner" src="/3d/planner/?v=37708550' + (ar ? "&lang=ar" : "") + '" style="border:0;width:100%;height:100%;display:block" allow="fullscreen"></iframe></div>';
    window.scrollTo(0, 0);
  }
  // ARCHI magnetic: the whole range from the price lists, by system and by kind, each piece with its 3D page (no prices)
  var MAGS = [["MG", "Magnetic track 20 / 35 mm", "مسار مغناطيسي 20 / 35 مم"], ["MGU", "Ultra belt system", "نظام ألترا (حزام)"], ["MS", "Slim magnetic", "مسار مغناطيسي نحيف"], ["LF", "Loft suspended track", "مسار لوفت معلّق"], ["MC", "Accessories & power", "إكسسوارات وتغذية"], ["SM", "Simon Classic system", "نظام Simon كلاسيك"], ["SMU", "Simon Ultra system", "نظام Simon ألترا"]];
  var MGRP = [["Tracks", "المسارات"], ["Connectors & corners", "الوصلات والزوايا"], ["Linear lights", "الإنارة الخطية"], ["Grille lights", "الإنارة الشبكية"], ["Spots", "السبوتات"], ["Pendants & suspended", "المعلّقات"], ["Power supplies & feeds", "التغذية والباور سبلاي"], ["Accessories", "الإكسسوارات"]];
  var magSel = null;
  function magFams() { var D = window.ARCHIC_DATA; if (!D || !D.fams) return; MAGS.forEach(function (m) { if (!D.fams[m[0]]) D.fams[m[0]] = { b: "archi", s: "magnetic", n: { en: m[1], ar: m[2] } }; }); }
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
      '</p><a class="btn" href="#/archi/magnetic" data-simon-sys="SM">' + esc(T("See the Simon range", "شوف مجموعة Simon")) + '</a></div><div class="sys">' + cards + "</div></div></section>";
    sec.parentNode.insertBefore(d.firstChild, sec.nextSibling);
  }
  var magJump = false;
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("[data-simon-sys]"); if (a) { magSel = a.getAttribute("data-simon-sys"); magJump = true; } });
  function tick() { swap(); hero(); navItem(); navPlanner(); navTrim(); storePage(); plannerPage(); storeRow(); eager(); wayGrey(); magFams(); magPage(); homeSimon(); }
  var t = null;
  new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = null; tick(); }, 60); })
    .observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("hashchange", tick); tick();
})();
