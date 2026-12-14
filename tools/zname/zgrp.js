// List order on archic.co (js/app.js __rk): by company (Simon, ARCHI, CHIC, ARCHI WAY), then by kind; inside each kind the chosen
// pieces first (top), then real photos, factory pictures (fp), Simon tiles, 3D last. Replaces the __rk line; bumps site-3d.js?v=53 -> 55.
// node zgrp.js -> dry run; --publish -> backup /root/zgrp-backup-*/ (app.js, index.html), write. Undo: copy both back.
const fs = require('fs');
const GO = process.argv.includes('--publish');
const A = '/opt/archic/js/app.js', I = '/opt/archic/index.html';
let a = fs.readFileSync(A, 'utf8'), h = fs.readFileSync(I, 'utf8');
const re = /^function __rk\(p\) \{.*\}$/m, m = a.match(/^function __rk\(p\) \{.*\}$/gm) || [];
if (m.length !== 1) { console.log('STOP __rk lines', m.length); process.exit(1); }
const NEW = 'var ' + "__SG = [\"Downlights & spots\", \"Track lights\", \"Floodlights & outdoor\", \"LED strips, T5 & panels\", \"Lamps, frames & holders\", \"Smart home\", \"Wiring devices & protection\"], __AS = [\"spot\", \"facade\", \"outdoor\", \"linear\", \"magnetic\", \"drivers\", \"accessories\"], __CS = [\"chandeliers\", \"wall\", \"floor\", \"crystal\"]; " + '\n' + "function __grp(p) { var i; if (/^SIMON-/.test(String(p.id || \"\"))) { i = __SG.indexOf(p.g); return i < 0 ? 9 : i; } if (p.b === \"archi\") { i = __AS.indexOf(p.s); return 10 + (i < 0 ? 9 : i); } if (p.b === \"chic\") { i = __CS.indexOf(p.s); return 20 + (i < 0 ? 9 : i); } return 30; }" + '\nfunction __rk(p) { ' + "var s = String(p.src || \"\"), r = p.top ? 5 - p.top / 1e5 : p.fp ? 2.5 : (p.real || /\\/3d\\/magpics\\//.test(s)) ? 3 : /\\/3d\\/real\\/simon\\/[a-z]+\\.webp/.test(s) ? 1.5 : /\\/3d\\/_t\\//.test(s) ? 1 : (s || p.img) ? 2 : 0; return (100 - __grp(p)) * 10 + r;" + ' }';
a = a.replace(re, () => NEW);
const v0 = '/3d/site-3d.js?v=53', v1 = '/3d/site-3d.js?v=55', nh = h.split(v0).length - 1;
if (nh !== 1) { console.log('STOP index.html found', nh); process.exit(1); }
h = h.replace(v0, v1);
if (GO) {
  const bk = '/root/zgrp-backup-' + new Date().toISOString().replace(/[:.]/g, '-'); fs.mkdirSync(bk, { recursive: true });
  fs.copyFileSync(A, bk + '/app.js'); fs.copyFileSync(I, bk + '/index.html'); fs.writeFileSync(A, a); fs.writeFileSync(I, h);
  console.log('WRITTEN, backup ' + bk);
} else console.log('dry run OK: old __rk found, index.html', nh, '| new:', NEW.length, 'chars');
