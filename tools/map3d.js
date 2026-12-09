// ARCHIC: link site products <-> Zoho <-> 3D models, build the content-panel patch.
// node map3d.js <in.json> <outdir>            -> report + patch (changes nothing on the site)
// node map3d.js <in.json> <outdir> --apply     -> also backs up data/, writes the patch into draft.json (preview)
// node map3d.js <in.json> <outdir> --publish   -> also writes it into live.json (visitors see it)
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const [, , IN, OUT] = process.argv; const APPLY = process.argv.includes('--apply'), PUBLISH = process.argv.includes('--publish');
const SITE = '/opt/archic', JS = SITE + '/js/';
fs.mkdirSync(OUT, { recursive: true });

// ---- load the site's own catalogue exactly as the browser builds it
const noop = () => {}; const el = () => ({ addEventListener: noop, appendChild: noop, setAttribute: noop, style: {}, classList: { add: noop, remove: noop } });
const ctx = { console, setTimeout: noop, clearTimeout: noop, navigator: { userAgent: '' }, location: { hash: '', search: '', pathname: '/', origin: 'https://archic.co' },
  localStorage: { getItem: () => null, setItem: noop }, addEventListener: noop,
  document: { addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: el, documentElement: { lang: 'ar' }, body: el() } };
ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx);
for (const f of ['data.js', 'tiles.js', 'chic-photos.js', 'studio-refs.js', 'studio-refs2.js', 'way-data.js']) {
  try { vm.runInContext(fs.readFileSync(JS + f, 'utf8'), ctx, { filename: f }); } catch (e) { console.log('note: ' + f + ': ' + e.message); }
}
const D = ctx.ARCHIC_DATA; if (!D || !Array.isArray(D.products)) { console.log('could not read the catalogue'); process.exit(1); }
const site = D.products.filter(p => p.b !== 'archiway');
const { three, zoho } = JSON.parse(fs.readFileSync(IN, 'utf8'));

// ---- helpers
const up = s => String(s || '').toUpperCase();
const confirmed = t => ['high', 'medium', 'b4'].includes(t.conf);
const normName = (name, code) => up(name).replace(up(code), ' ').replace(/[一-鿿]/g, ' ').replace(/LED/g, ' ').replace(/[^A-Z0-9*+.]/g, ' ').replace(/\s+/g, ' ').trim();
const zByCode = {}; zoho.forEach(z => { const c = up(z.sku) || up((z.name.match(/^[A-Za-z0-9+\-]+/) || [''])[0]); if (c && !zByCode[c]) zByCode[c] = z; });
const W = s => (up(s).match(/\d+(?:\.\d+)?\s*\*\s*\d+(?:\.\d+)?W|\d+(?:\.\d+)?W/) || [''])[0].replace(/\s/g, '');
const dims = s => up(s).replace(/MM|SIZE|[ØΦ⊘φ]/g, '').replace(/[X×]/g, '*').replace(/[^0-9*H.]/g, '').replace(/^\*+|\*+$/g, '');
const fin = s => { s = up(s).replace(/\s/g, ''); if (!s) return ''; if (/GR/.test(s)) return 'GR'; if (/^WH/.test(s)) return /BK/.test(s) ? 'WH+BK' : 'WH'; if (/^BK|BLACK/.test(s)) return 'BK'; return s; };
const frameOf = {}; three.forEach(t => (t.frames || []).forEach(n => { (frameOf[n] = frameOf[n] || []).push(t); }));
const t3byCode = {}; three.forEach(t => { if (t.code) (t3byCode[up(t.code)] = t3byCode[up(t.code)] || []).push(t); });

// spec keys of a 3D product read from its Zoho name
const zspec = t => { const n = t.zname || ''; const m = n.match(/(?:DIM\.|SIZE|Dimension:)\s*([^\s,]+(?:\s*\*\s*[^\s,]+)*)/i) || n.match(/\b(\d+\*\d+(?:\*[hH]?\d+)?)\b/);
  const c = n.match(/(?:COLOR|Body color)\s*:?\s*([A-Za-z+ ]+?)(?:\s+Reflect|\s*$|\s+[A-Z][a-z])/i);
  return { w: W(n), d: m ? dims(m[1]) : '', f: fin(c ? c[1] : (/GREY/i.test(n) ? 'GR' : '')) }; };

const links = [], doubt = [], used = new Set(), dups = [];
// the same Zoho product modelled twice (two photo sets): keep the first model only
const uniq = arr => { const seen = new Set(); return arr.filter(t => { const k = confirmed(t) && t.code ? up(t.code) : t.slug; if (seen.has(k)) return false; seen.add(k); return true; }); };
const twin = new Set(); { const seen = new Set(); three.forEach(t => { const k = confirmed(t) && t.code ? up(t.code) : t.slug; if (seen.has(k)) twin.add(t.slug); seen.add(k); }); }
for (const p of site) {
  let hit = null, how = '';
  if (p.studio) { const n = parseInt(String(p.studio).replace(/\D/g, ''), 10); const c = frameOf[n] || []; if (c.length === 1) { hit = c[0]; how = 'same photo set (' + p.studio + ')'; } }
  if (!hit && t3byCode[up(p.code)]) { const c = uniq(t3byCode[up(p.code)].filter(confirmed)); if (c.length === 1) { hit = c[0]; how = 'same code'; } }
  if (!hit) { const z = zByCode[up(p.code)]; if (z) { const key = normName(z.name, p.code); const c = uniq(three.filter(t => confirmed(t) && t.zname && normName(t.zname, t.code) === key));
      if (c.length === 1) { hit = c[0]; how = 'Zoho ' + p.code + ' = Zoho ' + c[0].code + ' (same spec line)'; } else if (c.length > 1) doubt.push([p.id, 'several 3D with the same Zoho spec: ' + c.map(x => x.code).join(', ')]); } }
  if (!hit) { const sp = p.sp || {}; const w = W(sp.power), d = dims(sp.dimensions);
    const f = fin(sp.finish) || ((up(p.code).match(/(GR|BK|WH)\d?$/) || [])[1] ? fin(up(p.code).match(/(GR|BK|WH)\d?$/)[1]) : '');
    if (w && d && !f) { const c = uniq(three.filter(t => confirmed(t) && t.zname && zspec(t).w === w && zspec(t).d === d)); if (c.length) doubt.push([p.id, 'power + size match ' + c.map(x => x.code).join(', ') + ' but the site gives no colour (' + w + ', ' + sp.dimensions + ')']); }
    if (w && d && f) { const c = uniq(three.filter(t => { if (!confirmed(t) || !t.zname) return false; const z = zspec(t); return z.w === w && z.d === d && z.f === f; }));
      if (c.length === 1) { hit = c[0]; how = 'same power + size' + (f ? ' + finish' : '') + ' (' + w + ', ' + sp.dimensions + ')'; } else if (c.length > 1) doubt.push([p.id, 'several 3D match ' + w + ' ' + sp.dimensions + ': ' + c.map(x => x.code).join(', ')]); } }
  if (hit) { if (used.has(hit.slug)) { dups.push([p, hit]); continue; } links.push([p, hit, how]); used.add(hit.slug); }
}

// ---- patch for the content panel
const T = s => '/3d/_t/' + s + '.webp';
const P = {}, added = [];
const named = t => confirmed(t) || !t.code;           // Zoho names only where the Zoho code is confirmed; photo names otherwise
for (const [p, t] of links) {
  const o = { src: T(t.slug), m3d: t.slug };
  if (named(t)) { o.n = { en: t.t_en, ar: t.t_ar }; o.d = { en: t.d_en, ar: t.d_ar }; }
  P[p.id] = o;
}
// ARCHI WAY: code and name exactly as in Zoho (owner's ask, Dec 2026). Site id -> [Zoho SKU, Zoho name without the SKU].
const WAYZ = {"AW101BK": ["A1BK1", "PIANO one gang one way BLACK KS60-001"], "AW101DG": ["A1GR1", "PIANO one gang one way GREY KS60-001"], "AW101GD": ["A1GD1", "PIANO one gang one way GOLDEN PIANO KS60-001"], "AW101WH": ["A1WH1", "PIANO one gang one way WHITE KS60-001"], "AW102BK": ["A2BK1", "PIANO two gang one way BLACK KS60-003"], "AW102DG": ["A2GR1", "PIANO two gang one way GREY KS60-003"], "AW102GD": ["A2GD1", "PIANO two gang one way GOLDEN KS60-003"], "AW102WH": ["A2WH1", "PIANO two gang ONE way WHITE KS60-003"], "AW103BK": ["A3BK1", "PIANO three gang one way BLACK KS60-005"], "AW103DG": ["A3GR1", "PIANO three gang one way GREY KS60-005"], "AW103GD": ["A3GD1", "PIANO three gang one way GOLDEN KS60-005"], "AW103WH": ["A3WH1", "PIANO three gang one way WHITE KS60-005"], "AW104BK": ["A4BK1", "PIANO four gang one way BLACK KS60-007"], "AW104DG": ["A4GR1", "PIANO four gang one way GREY KS60-007"], "AW104GD": ["A4GD1", "PIANO four gang one way GOLDEN KS60-007"], "AW104WH": ["A4WH1", "PIANO four gang one way WHITE KS60-007"], "AW105BK": ["A23BK", "45A GRID SWITCH BLACK KS60-034"], "AW105DG": ["A23GR", "45A GRID SWITCH GREY KS60-034"], "AW105GD": ["A23GD", "45A GRID SWITCH GOLDEN KS60-034"], "AW105WH": ["A23WH", "45A WHITE KS60-034"], "AW106BK": ["A8BK", "door bell BLACK KS60-009"], "AW106DG": ["A8GR", "door bell GREY KS60-009"], "AW106GD": ["A8GD", "door bell GOLDEN KS60-009"], "AW106WH": ["A8WH", "door bell WHITE KS60-009"], "AW107BK": ["A20BK", "light dimmer BLACK KS60-035"], "AW107DG": ["A20GR", "light dimmer GREY KS60-035"], "AW107GD": ["A20GD", "light dimmer GOLDEN KS60-035"], "AW107WH": ["A20WH", "light dimmer WHITE KS60-035"], "AW108BK": ["A21BK", "fan dimmer 5 gears with capacitor BLACK KS60-036"], "AW108DG": ["A21GR", "fan dimmer 5 gears with capacitor GREY KS60-036"], "AW108GD": ["A21GD", "fan dimmer 5 gears with capacitor GOLDEN KS60-036"], "AW108WH": ["A21WH", "fan dimmer 5 gears with capacitor WHITE KS60-036"], "AW109BK": ["A22BK", "Human body sensor switch BLACK KS60-040"], "AW109DG": ["A22GR", "Human body sensor switch GREY KS60-040"], "AW109GD": ["A22GD", "Human body sensor switch GOLDEN KS60-040"], "AW109WH": ["A22WH", "Human body sensor switch WHITE KS60-040"], "AW110BK": ["A10BK", "Door bell switch with \"do not disturb\" BLACK KS60-037"], "AW110DG": ["A10GR", "Door bell switch with \"do not disturb\" GREY KS60-037"], "AW110GD": ["A10GD", "Door bell switch with \"do not disturb\" GOLDEN KS60-037"], "AW110WH": ["A10WH", "Door bell switch with \"do not disturb\" WHITE KS60-037"], "AW123DG": ["A3GR1T", "SILVER toggle three gang one way GREY KS60-005L"], "AW123GD": ["A3GD1T", "golden toggle three gang one way GOLDEN KS60-005L"], "AW123WH": ["A3WH1T", "golden toggle three gang one way WHITE KS60-005L"], "AW201BK": ["A11BK", "multi socket 13A BLACK KS60-015"], "AW201DG": ["A11GR", "muti socket 13A GREY KS60-015"], "AW201GD": ["A11GD", "multi socket 13A GOLDEN KS60-015"], "AW201WH": ["A11WH", "muti socket 13A WHITE KS60-015"], "AW202BK": ["A12BK", "5pin socket 13A BLACK KS60-016"], "AW202DG": ["A12GR", "5pin socket 13A GREY KS60-016"], "AW202GD": ["A12GD", "5pin socket 13A GOLDEN KS60-016"], "AW202WH": ["A12WH", "5pin socket 13A WHITE KS60-016"], "AW203BK": ["A13BK", "muti socket 13A with A+C BLACK KS60-055"], "AW203DG": ["A13GR", "multi socket 13A with A+C GREY KS60-055"], "AW203GD": ["A13GD", "multi socket 13A with A+C GOLDEN KS60-055"], "AW203WH": ["A13WH", "muti socket 13A with A+C WHITE KS60-055"], "AW204BK": ["A16BK", "double muti socket 13A BLACK KS60-046"], "AW204DG": ["A16GR", "double muti socket 13A GREY KS60-046"], "AW204GD": ["A16GD", "double multi socket 13A GOLDEN KS60-046"], "AW204WH": ["A16WH", "double muti socket 13A WHITE KS60-046"], "AW205BK": ["A14BK", "UK socket 15A BLACK KS60-018"], "AW205DG": ["A14GR", "UK socket 15A GREY KS60-018"], "AW205GD": ["A14GD", "UK socket 15A GOLDEN KS60-018"], "AW205WH": ["A14WH", "UK socket 15A WHITE KS60-018"], "AW206BK": ["A15BK", "European Socket 16A BLACK KS60-043"], "AW206DG": ["A15GR", "European Socket 16A GREY KS60-043"], "AW206GD": ["A15GD", "European Socket 16A GOLDEN KS60-043"], "AW206WH": ["A15WH", "European Socket 16A WHITE KS60-043"], "AW301BK": ["A17BK", "TV BLACK KS60-019"], "AW301DG": ["A17GR", "TV GREY KS60-019"], "AW301GD": ["A17GD", "TV GOLDEN KS60-019"], "AW301WH": ["A17WH", "TV WHITE KS60-019"], "AW303BK": ["A19BK", "satellite +computer BLACK KS60-029"], "AW303DG": ["A19GR", "satellite +computer GREY KS60-029"], "AW303GD": ["A19GD", "satellite +computer GOLDEN KS60-029"], "AW303WH": ["A19WH", "satellite +computer WHITE KS60-029"], "AW304BK": ["A18BK", "satellite +tel BLACK KS60-028"], "AW304DG": ["A18GR", "satellite +tel GREY KS60-028"], "AW304GD": ["A18GD", "satellite +Tel GOLDEN KS60-028"], "AW304WH": ["A18WH", "satellite +Tel WHITE KS60-028"], "AW401BK": ["A7BK", "blank plate BLACK KS60-042"], "AW401DG": ["A7GR", "blank plate GREY KS60-042"], "AW401GD": ["A7GD", "blank plate GOLDEN KS60-042"], "AW401WH": ["A7WH", "blank plate WHITE KS60-042"], "AW402BK": ["A6BK", "DOUBLE blank plate BLACK KS60-047"], "AW402DG": ["A6GR", "DOUBLE blank plate GREY KS60-047"], "AW402GD": ["A6GD", "DOUBLE blank plate GOLDEN KS60-047"], "AW402WH": ["A6WH", "DOUBLE blank plate WHITE KS60-047"]};
// ARCHI WAY 3D models (one per reference, built from each plate's own photo): the product page shows the model; the cards keep their photos
for (const id of ['AW302DG', 'AW302WH', 'AW302GD', 'AW302BK', 'AW501', 'AW502'].concat(Object.keys(WAYZ))) P[id] = Object.assign({}, P[id], { m3d: id });
for (const id in WAYZ) { const [code, name] = WAYZ[id]; const f = (code.match(/(GR|WH|GD|BK)/) || [])[1]; P[id] = Object.assign({}, P[id], { code, n: { en: name, ar: name } }, f ? { sp: { finish: { GR: 'Grey', WH: 'White', GD: 'Gold', BK: 'Black' }[f] } } : {}); }
const hiddenIds = [];
for (const p of site) if (!P[p.id]) { P[p.id] = { hidden: true }; hiddenIds.push(p); }
for (const t of three) if (!used.has(t.slug) && !twin.has(t.slug) && !(confirmed(t) && t.code && links.some(l => up(l[1].code) === up(t.code) && confirmed(l[1])))) {
  const id = '3D-' + (t.code && confirmed(t) ? t.code : t.slug.replace(/^B\d_/, '').split('_')[0]);
  const spx = {}; for (const [k, v] of Object.entries(t.sp || {})) { const key = { 'Power': 'power', 'Output power': 'power', 'Colour temperature': 'cct', 'Size': 'dimensions', 'Protection': 'ip', 'Voltage': 'voltage', 'Output voltage': 'voltage', 'LED chips': 'led', 'Factory model': 'model', 'Finish': 'finish', 'Material': 'material', 'Colour': 'finish' }[k]; if (key && confirmed(t)) spx[key] = v; }
  added.push({ id: added.some(a => a.id === id) ? id + '-' + t.slug.slice(-5) : id, code: (t.code && confirmed(t)) ? t.code : '', f: t.f, b: t.b, s: t.s,
    n: { en: t.t_en, ar: t.t_ar }, d: { en: t.d_en, ar: t.d_ar }, sp: spx, src: T(t.slug), m3d: t.slug, req: true });
}

// ---- ARCHI magnetic range from the price lists (Dec 2026): products built by mag/integrate.py, no prices. mag.json sits next to the input file.
{ const mp = path.join(path.dirname(IN), 'mag.json'); if (fs.existsSync(mp)) { const M = JSON.parse(fs.readFileSync(mp, 'utf8')); const ids = new Set(added.map(a => a.id)); M.forEach(m => { if (!ids.has(m.id)) added.push(m); }); console.log('magnetic range', M.length); } }

// ---- every old product photo used elsewhere on the site (banners, tiles, covers) -> a 3D picture
const REP = { 'archi/spot': 'FR047_08453', 'archi/linear': '01699_black-aluminium-profile-opal-cover', 'archi/facade': 'OM033_01684',
  'archi/outdoor': '01655_black-garden-post-double-horn-arms', 'archi/drivers': 'PS008_01883', 'archi/accessories': '02036_beige-flat-y-splitter-cable-two-5pin-connectors-one-bare-leg',
  'archi/magnetic': '02121_black-magnetic-track-4-tube-spot-bar', 'chic/chandeliers': 'B4_CM127G_wavy-ring-crystal-fringe-pendant-d80-gold', 'chic/crystal': 'B4_CM128G_s-wave-crystal-fringe-pendant-120-gold',
  'chic/wall': 'B4_WM008G_wall-lamp-blade-disc-gold', 'chic/floor': 'B4_CM130G_round-crystal-fringe-floor-lamp-d40-gold', 'chic/modern': 'B4_CM135G_gold-16-head-curved-arm-pendant' };
const have = new Set(three.map(t => t.slug)); Object.keys(REP).forEach(k => { if (!have.has(REP[k])) delete REP[k]; });
const BIG = s => '/3d/_t/big/' + s + '.jpg';
const linkOf = id => { const l = links.find(x => x[0].id === id); return l ? l[1].slug : null; };
const secOf = id => { const p = site.find(x => x.id === id || up(x.code) === up(id)); return p ? p.b + '/' + p.s : null; };
const byFrame = n => { const c = frameOf[n] || []; return c.length ? c[0].slug : null; };
const images = {}, imgWhy = [];
const ls = d => { try { return fs.readdirSync(SITE + '/img/' + d).filter(f => /\.(jpe?g|png|webp)$/i.test(f)); } catch (e) { return []; } };
const put = (key, slug, why) => { if (slug) { images[key] = BIG(slug); imgWhy.push(key + ' -> ' + slug + '  [' + why + ']'); } else imgWhy.push(key + ' -> (left as is: no 3D to show)'); };
for (const f of ls('')) if (/^DSC\d+/i.test(f)) { const n = parseInt(f.replace(/\D/g, ''), 10); put('img/' + f, byFrame(n) || REP['archi/spot'], byFrame(n) ? 'same photo set' : 'ARCHI spot section'); }
for (const d of ['cat', 'catn', 'chic']) for (const f of ls(d)) { const id = f.replace(/-p\d+\.\w+$|\.\w+$/, ''); const s = linkOf(id) || REP[secOf(id)]; put('img/' + d + '/' + f, s, linkOf(id) ? 'its own 3D' : 'section ' + secOf(id)); }
for (const f of ls('studio')) { const n = parseInt(f.replace(/\D/g, ''), 10); const s = byFrame(n); put('img/studio/' + f, s || REP['archi/spot'], s ? 'same photo set' : 'ARCHI spot section'); }
for (const f of ls('studio2')) { const id = f.replace(/\.\w+$/, ''); const s = linkOf(id) || REP[secOf(id)]; put('img/studio2/' + f, s, linkOf(id) ? 'its own 3D' : 'section ' + secOf(id)); }
for (const f of ls('mag')) { const m = f.match(/^p(\d{4})/); const s = m ? byFrame(parseInt(m[1], 10)) : null; put('img/mag/' + f, s || REP['archi/magnetic'], s ? 'same photo set' : 'magnetic section'); }
const NEWSEC = { 'archi-linear': 'archi/linear', 'archi-facade': 'archi/facade', 'archi-neon': 'archi/facade', 'archi-outdoor': 'archi/outdoor', 'archi-outdoor-wall': 'archi/outdoor', 'archi-drivers': 'archi/drivers',
  'archi-controller': 'archi/accessories', 'archi-magnetic': 'archi/magnetic', 'archi-magnetic-3': 'archi/magnetic', 'chic-chandeliers': 'chic/chandeliers', 'chic-hero': 'chic/chandeliers', 'chic-crystal': 'chic/crystal',
  'chic-discs': 'chic/chandeliers', 'chic-wall': 'chic/wall', 'chic-modern': 'chic/modern' };
for (const f of ls('new')) { const k = f.replace(/\.\w+$/, ''); put('img/new/' + f, REP[NEWSEC[k]], 'section ' + (NEWSEC[k] || '?')); }
// scene visuals that were made from the old product photos (the studio shelf, the CHIC showroom mosaic); room ambience scenes stay
// the studio shelf: which product each scene picture opens (as written in app.js)
const FEAT = {}; try { const a = fs.readFileSync(SITE + '/js/app.js', 'utf8'); for (const m of a.matchAll(/DSC0*(\d+):\s*"(ARC-\d+)"/g)) FEAT[+m[1]] = m[2]; } catch (e) {}
const slugOfId = id => linkOf(id) || ((dups.find(d => d[0].id === id) || [])[1] || {}).slug || null;
// a product hidden because it is listed twice: links to it open the listing that kept the 3D
const LK = {}; dups.forEach(([p, t]) => { const k = links.find(l => l[1].slug === t.slug); if (k) { LK['#/p/' + p.id] = '#/p/' + k[0].id; LK['#/p/' + encodeURIComponent(p.id)] = '#/p/' + encodeURIComponent(k[0].id); } });
// room / ambience pictures (banners, brand cards, section tiles): the owner asked for these to go too. ARCHI WAY's (way-*) stay.
const SCENE = { 'spot-living': 'archi/spot', 'spot-boutique': '08578_twin-white-oval-frame-raised-black-cones-black-clips', 'mag-kitchen': 'archi/magnetic',
  'linear-corridor': 'archi/linear', 'facade-villa': 'archi/facade', 'garden': 'archi/outdoor', 'sec-drivers': 'archi/drivers', 'sec-accessories': 'archi/accessories',
  'chic-lobby': 'chic/chandeliers', 'chic-dining': '01449_gold-hammered-disc-small-ring-chandelier-8-discs-3-wires', 'chic-crystal2': 'chic/crystal', 'chic-floor': 'chic/floor', 'chic-wall': 'chic/wall' };
const DISC = '01449_gold-hammered-disc-small-ring-chandelier-8-discs-3-wires';
const LEAF = '01487_gold-ring-u-crystal-bar-chandelier-canopy';
const CHICM = { discs: have.has(DISC) ? DISC : null, leaf: have.has(LEAF) ? LEAF : null };
for (const f of ls('scenes')) {
  let m = f.match(/^feat-DSC0*(\d+)\./i);
  if (m) { const id = FEAT[+m[1]], s = (id && slugOfId(id)) || byFrame(+m[1]); put('img/scenes/' + f, s || REP['archi/spot'], id && slugOfId(id) ? 'the 3D of ' + id + ', which this picture opens' : s ? 'same photo set' : 'ARCHI spot section'); continue; }
  if (SCENE[f.replace(/\.\w+$/, '')]) { const k = f.replace(/\.\w+$/, ''), v = SCENE[k]; const sl = have.has(v) ? v : REP[v]; put('img/scenes/' + f, sl, 'room picture: ' + (have.has(v) ? v : v)); continue; }
  m = f.match(/^chic-m-([a-z]+)\./);
  if (m) { const s = CHICM[m[1]] || REP[NEWSEC['chic-' + m[1]]] || REP['chic/chandeliers']; put('img/scenes/' + f, s, 'showroom piece visual'); }
}

// design pictures (made for ARCHIC) take the place of the room pictures they were made for, once they are on the server
const DESIGN_DIR = '/var/www/archic-3d/designs/';
const DESIGN = { 'img/scenes/spot-boutique.jpg': 'archi-spot.jpg', 'img/scenes/mag-kitchen.jpg': 'archi-magnetic.jpg', 'img/scenes/linear-corridor.jpg': 'archi-linear.jpg',
  'img/scenes/facade-villa.jpg': 'archi-facade.jpg', 'img/scenes/garden.jpg': 'archi-outdoor.jpg',
  'img/scenes/sec-drivers.jpg': 'archi-drivers.jpg', 'img/scenes/sec-accessories.jpg': 'archi-accessories.jpg',
  // CHIC range tiles: each piece in a room, from its own 3D model
  'img/scenes/chic-dining.jpg': 'chic-chandeliers.jpg', 'img/scenes/chic-crystal2.jpg': 'chic-crystal.jpg', 'img/scenes/chic-wall.jpg': 'chic-wall.jpg',
  'img/scenes/chic-floor.jpg': 'chic-floor.jpg', 'img/scenes/chic-lobby.jpg': 'chic-modern.jpg',
  // CHIC showroom mosaic: each piece hung in the showroom, from its own 3D model
  'img/scenes/chic-m-discs.jpg': 'show-discs.jpg', 'img/scenes/chic-m-leaf.jpg': 'show-leaf.jpg', 'img/scenes/chic-m-crystal.jpg': 'show-crystal.jpg',
  'img/scenes/chic-m-modern.jpg': 'show-modern.jpg', 'img/scenes/chic-m-wall.jpg': 'show-wall.jpg', 'img/scenes/chic-m-hero.jpg': 'show-hero.jpg',
  // the studio shelf: each product installed in a ceiling, cut in section, from its own 3D model
  'img/scenes/feat-DSC08453.jpg': 'studio-deep-cone.jpg', 'img/scenes/feat-DSC08456.jpg': 'studio-deep-cone-below.jpg', 'img/scenes/feat-DSC08469.jpg': 'studio-wide-flange.jpg',
  'img/scenes/feat-DSC08477.jpg': 'studio-deep-frame-white.jpg', 'img/scenes/feat-DSC08578.jpg': 'studio-twin-oval.jpg', 'img/scenes/feat-DSC08529.jpg': 'studio-cob-engine.jpg' };
for (const k in DESIGN) { try { const wp = DESIGN[k].replace(/\.jpg$/, '.webp'); if (fs.existsSync(DESIGN_DIR + wp)) DESIGN[k] = wp; const st = fs.statSync(DESIGN_DIR + DESIGN[k]); images[k] = '/3d/designs/' + DESIGN[k] + '?v=' + Math.round(st.mtimeMs / 1000).toString(36); imgWhy.push(k + ' -> design ' + DESIGN[k]); } catch (e) {} }

// ---- report
const L = []; const nm = p => (p.n && (p.n.en || p.n.ar)) || '';
L.push('ARCHIC: site products <-> 3D', 'site lighting products: ' + site.length + '   3D models: ' + three.length, '');
L.push('LINKED (' + links.length + ')'); links.forEach(([p, t, how]) => L.push('  ' + p.id.padEnd(14) + ' -> ' + t.slug + '   [' + how + ']' + (confirmed(t) || !t.code ? '' : '   (Zoho code to confirm: ' + t.code + ')')));
L.push('', 'SAME PRODUCT LISTED TWICE ON THE SITE: hidden, the first one keeps the 3D (' + dups.length + ')'); dups.forEach(([p, t]) => L.push('  ' + p.id.padEnd(14) + nm(p) + '  = ' + t.slug));
L.push('', 'DOUBTFUL, NOT LINKED (' + doubt.length + ')'); doubt.forEach(d => L.push('  ' + d[0] + ': ' + d[1]));
L.push('', 'NEW ON THE SITE: 3D models not on the site yet (' + added.length + ')'); added.forEach(a => L.push('  ' + a.id.padEnd(16) + a.b + '/' + a.s + '  ' + a.n.en));
L.push('', 'HIDDEN: site products with no 3D yet (' + hiddenIds.length + ')'); hiddenIds.forEach(p => L.push('  ' + p.id.padEnd(14) + (p.b + '/' + p.s).padEnd(20) + nm(p)));
L.push('', 'PICTURES ELSEWHERE ON THE SITE (' + imgWhy.length + ')'); imgWhy.forEach(x => L.push('  ' + x));
fs.writeFileSync(path.join(OUT, 'report.txt'), L.join('\n'));
const dupIds = new Set(dups.map(d => d[0].id));
fs.writeFileSync(path.join(OUT, 'no3d.json'), JSON.stringify(hiddenIds.filter(p => !dupIds.has(p.id)).map(p => ({ id: p.id, code: p.code, section: p.b + '/' + p.s, en: (p.n || {}).en || '', ar: (p.n || {}).ar || '', sp: p.sp || {} })), null, 1));

const patch = { products: P, added, images, links: LK };
fs.writeFileSync(path.join(OUT, 'patch.json'), JSON.stringify(patch));
console.log('linked', links.length, 'doubtful', doubt.length, 'added', added.length, 'hidden', hiddenIds.length);

// ---- apply
if (APPLY || PUBLISH) {
  const bk = '/root/archic-data-backup-' + new Date().toISOString().replace(/[:.]/g, '-');
  fs.mkdirSync(bk, { recursive: true });
  for (const f of ['draft.json', 'live.json']) fs.copyFileSync(SITE + '/data/' + f, bk + '/' + f);
  const merge = f => { const c = JSON.parse(fs.readFileSync(SITE + '/data/' + f, 'utf8')); c.products = Object.assign({}, c.products || {}, P); c.added = added; c.images = Object.assign({}, c.images || {}, images); c.links = Object.assign({}, c.links || {}, LK); fs.writeFileSync(SITE + '/data/' + f, JSON.stringify(c, null, 1)); };
  merge('draft.json'); if (PUBLISH) merge('live.json');
  console.log('backup: ' + bk + '   written: draft.json' + (PUBLISH ? ' + live.json' : ''));
}
