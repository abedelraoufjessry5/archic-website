/*!
 * Meta Pixel — ARCHIC
 * ----------------------------------------------------------------
 * التركيب: حط هالملف جنب index.html، وزيد هالسطر جوّا <head>:
 *     <script src="meta-pixel.js" defer></script>
 *
 * التفعيل: حط رقم البيكسل بـ PIXEL_ID تحت. طول ما هو فاضي، الملف ما بيحمّل
 *          شي من ميتا وما بيبعت ولا حدث.
 *
 * التجربة: افتح الموقع وآخر الرابط ?pixel_debug=1 وشوف الـ Console —
 *          كل حدث بيطلع مكتوب، حتى لو لسا ما في PIXEL_ID.
 *
 * يدوي:    metaTrack('ViewContent', { content_name: 'ARC-001' })
 *          أو على أي زر: data-fb-event="Lead" data-fb-content_name="..."
 * ----------------------------------------------------------------
 */
(function () {
  'use strict';

  var CONFIG = {
    // رقم البيكسل من Events Manager — مثال: '123456789012345'
    PIXEL_ID: '',

    // الدومينات المسموحة. إذا فاضية بيشتغل بكل مكان.
    // مثال: ['archic.com', 'www.archic.com'] — هيك نسخ التجربة على vercel.app ما بتوسّخ البيانات
    HOSTS: [],

    // صفحات الموقع الداخلية (كل view بيفتح = PageView)
    VIEW_SELECTOR: '.view[id^="v-"]',

    // صفحة المنتج الواحد (v-detail) — بتبعت كمان ViewContent مع كود المنتج
    PRODUCT_VIEW: /^v-detail$/,
    PRODUCT_CODE: '#d-code',
    PRODUCT_NAME: '#d-title',
    PRODUCT_CATEGORY: '#d-eyebrow',

    // روابط بتنعدّ تنزيل (كتالوج، داتا شيت، ملف IES)
    DOWNLOAD_EXT: /\.(pdf|ies|ldt|dwg|dxf|zip)(?:[?#]|$)/i
  };

  var STANDARD = {
    PageView: 1, ViewContent: 1, Search: 1, Contact: 1, Lead: 1, FindLocation: 1,
    Schedule: 1, SubmitApplication: 1, Subscribe: 1, CompleteRegistration: 1,
    CustomizeProduct: 1, AddToCart: 1, AddToWishlist: 1, InitiateCheckout: 1,
    AddPaymentInfo: 1, Purchase: 1, StartTrial: 1, Donate: 1
  };

  /* ---------- وضع التشغيل ---------- */

  var debug = /[?&]pixel_debug=1(?:&|$)/.test(location.search);
  try { if (localStorage.getItem('pixel_debug') === '1') debug = true; } catch (e) {}

  var hostOk = !CONFIG.HOSTS.length || CONFIG.HOSTS.indexOf(location.hostname) !== -1;
  var active = !!CONFIG.PIXEL_ID && hostOk;
  if (!active && !debug) return;

  function log() {
    if (!debug) return;
    var args = ['%c[Meta Pixel]', 'color:#F78D13;font-weight:600'];
    for (var i = 0; i < arguments.length; i++) args.push(arguments[i]);
    console.log.apply(console, args);
  }

  if (!active) {
    log(CONFIG.PIXEL_ID ? 'الدومين مو بقائمة HOSTS — تجربة بس' : 'ما في PIXEL_ID — تجربة بس، ما في شي عم ينبعت');
  }

  /* ---------- كود ميتا الأساسي ---------- */

  if (active) {
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    // ميتا بتعدّ تغيير الرابط PageView لحالها؛ نحنا عم نعدّه هون، فمنطفّي تبعها لما ينحسب مرتين
    window.fbq.disablePushState = true;
    window.fbq('init', CONFIG.PIXEL_ID);
  }

  /* ---------- الإرسال ---------- */

  function send(name, params) {
    if (!name) return;
    var method = STANDARD[name] ? 'track' : 'trackCustom';
    var clean = null;
    if (params) {
      for (var k in params) {
        if (params[k] !== '' && params[k] != null) { (clean = clean || {})[k] = params[k]; }
      }
    }
    log(method, name, clean || '');
    if (!active) return;
    if (clean) window.fbq(method, name, clean); else window.fbq(method, name);
  }
  window.metaTrack = send;

  var lastPageView = 0;
  function pageView() {
    var now = Date.now();
    if (now - lastPageView < 600) return; // تغيير الرابط وتبديل الصفحة بنفس اللحظة = زيارة وحدة
    lastPageView = now;
    send('PageView');
  }

  function text(el) {
    return el ? (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100) : '';
  }

  pageView();

  /* ---------- تغيير الرابط (history) ----------
   * الـ #hash ما بينعدّ: روابط مثل #contact بس بتنزّل الصفحة لقسم، مو صفحة جديدة.
   * إذا الـ hash عم يبدّل view، الـ observer تحت بيلقطه. */

  var lastUrl = location.pathname + location.search;
  function onUrl() {
    var u = location.pathname + location.search;
    if (u === lastUrl) return;
    lastUrl = u;
    pageView();
  }
  var push = history.pushState;
  if (push) {
    history.pushState = function () {
      var r = push.apply(this, arguments);
      onUrl();
      return r;
    };
  }
  window.addEventListener('popstate', onUrl);

  /* ---------- الصفحات الداخلية (views) ---------- */

  function shown(el) {
    if (el.hidden) return false;
    var cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }

  function watchViews() {
    var views = [].slice.call(document.querySelectorAll(CONFIG.VIEW_SELECTOR));
    if (!views.length || !window.MutationObserver) return;

    var state = views.map(shown);
    var timer = null;

    function check() {
      timer = null;
      views.forEach(function (v, i) {
        var now = shown(v);
        if (now && !state[i]) onViewShown(v);
        if (!now && state[i] && isProductView(v)) lastProduct = ''; // طلع من صفحة المنتج
        state[i] = now;
      });
    }

    // من منتج لمنتج بدون ما تتسكّر صفحة المنتج: منراقب كود المنتج نفسه
    views.filter(isProductView).forEach(function (v) {
      var codeEl = v.querySelector(CONFIG.PRODUCT_CODE);
      if (!codeEl) return;
      var t = null;
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { if (shown(v)) productView(v); }, 150);
      }).observe(codeEl, { childList: true, characterData: true, subtree: true });
    });

    var mo = new MutationObserver(function () {
      if (!timer) timer = setTimeout(check, 120);
    });
    var opts = { attributes: true, attributeFilter: ['class', 'style', 'hidden', 'data-view', 'data-page'] };
    var targets = [document.documentElement, document.body];
    views.forEach(function (v) {
      targets.push(v);
      if (v.parentElement) targets.push(v.parentElement);
    });
    targets.filter(function (t, i) { return t && targets.indexOf(t) === i; })
      .forEach(function (t) { mo.observe(t, opts); });
  }

  function isProductView(v) { return !!v && CONFIG.PRODUCT_VIEW.test(v.id || ''); }

  function productCode(v) { return text(v.querySelector(CONFIG.PRODUCT_CODE)); }

  var lastProduct = '';
  function productView(v) {
    var code = productCode(v);
    if (!code || code === lastProduct) return; // تبديل اللغة بيعيد رسم نفس المنتج — ما منعدّه مرتين
    lastProduct = code;
    var name = text(v.querySelector(CONFIG.PRODUCT_NAME));
    send('ViewContent', {
      content_type: 'product',
      content_ids: [code],
      content_name: name && name !== code ? name : '',
      content_category: text(v.querySelector(CONFIG.PRODUCT_CATEGORY))
    });
  }

  function onViewShown(v) {
    pageView();
    if (isProductView(v)) productView(v);
  }

  /* ---------- الكبسات ---------- */

  function fbParams(el) {
    var p = {};
    for (var i = 0; i < el.attributes.length; i++) {
      var a = el.attributes[i];
      if (a.name.indexOf('data-fb-') === 0 && a.name !== 'data-fb-event') p[a.name.slice(8)] = a.value;
    }
    return p;
  }

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-fb-event], a[href]') : null;
    if (!el) return;

    var custom = el.getAttribute('data-fb-event');
    if (custom) {
      var p = fbParams(el);
      // زر جوّا صفحة المنتج: منزيد كود المنتج لحاله
      var pv = el.closest(CONFIG.VIEW_SELECTOR);
      if (!p.content_ids && isProductView(pv) && productCode(pv)) p.content_ids = [productCode(pv)];
      send(custom, p);
      return;
    }

    var href = el.getAttribute('href') || '';
    if (/^tel:/i.test(href)) send('Contact', { method: 'phone' });
    else if (/^mailto:/i.test(href)) send('Contact', { method: 'email' });
    else if (/wa\.me\/|whatsapp\.com|^whatsapp:/i.test(href)) send('Contact', { method: 'whatsapp' });
    else if (/^viber:/i.test(href)) send('Contact', { method: 'viber' });
    else if (/t\.me\//i.test(href)) send('Contact', { method: 'telegram' });
    else if (/google\.[a-z.]+\/maps|maps\.google\.|goo\.gl\/maps|maps\.app\.goo\.gl/i.test(href)) send('FindLocation');
    else if (CONFIG.DOWNLOAD_EXT.test(href) || el.hasAttribute('download')) {
      send('Download', { file: decodeURIComponent(href.split(/[?#]/)[0].split('/').pop() || '') || text(el) });
    }
  }, true);

  /* ---------- البحث ---------- */

  function isSearch(el) {
    if (!el || el.tagName !== 'INPUT') return false;
    if (el.type === 'search' || el.hasAttribute('data-fb-search')) return true;
    var s = [el.name, el.id, el.placeholder, el.className, el.getAttribute('aria-label')].join(' ').toLowerCase();
    return /search|بحث|ابحث/.test(s);
  }

  var lastSearch = '';
  var searchTimer = null;
  function searchFire(v) {
    v = (v || '').trim();
    if (v.length < 2 || v === lastSearch) return;
    lastSearch = v;
    send('Search', { search_string: v });
  }

  document.addEventListener('input', function (e) {
    if (!isSearch(e.target)) return;
    var t = e.target;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { searchFire(t.value); }, 1500);
  }, true);

  document.addEventListener('change', function (e) {
    if (!isSearch(e.target)) return;
    clearTimeout(searchTimer);
    searchFire(e.target.value);
  }, true);

  /* ---------- النماذج ---------- */

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || f.hasAttribute('data-fb-skip')) return;
    var inputs = f.querySelectorAll('input');
    for (var i = 0; i < inputs.length; i++) {
      if (isSearch(inputs[i])) { clearTimeout(searchTimer); searchFire(inputs[i].value); return; }
    }
    send(f.getAttribute('data-fb-event') || 'Lead', { form: f.id || f.getAttribute('name') || '' });
  }, true);

  /* ---------- تشغيل ---------- */

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchViews);
  else watchViews();
})();
