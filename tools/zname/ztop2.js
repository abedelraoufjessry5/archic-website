// List order on archic.co (section pages and search, js/app.js): the chosen pieces first in their own order (top: 1, 2, 3...),
// then real photos, then the Simon tiles, then the pieces shown only in 3D, last. Replaces the earlier "top ? 3" rank.
// node ztop2.js -> dry run; --publish -> backup /root/ztop2-backup-*/app.js, write. Undo: copy that app.js back.
const fs = require('fs');
const F = '/opt/archic/js/app.js', GO = process.argv.includes('--publish');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('function __rk(')) { console.log('already patched'); process.exit(0); }
const R = [
  ['(y.top ? 3 : (y.studio || y.shot) ? 2 : y.src ? 1 : 0)', '__rk(y)'],
  ['(x.top ? 3 : (x.studio || x.shot) ? 2 : x.src ? 1 : 0)', '__rk(x)'],
  ['const rank = p => p.top ? 3 : (p.studio || p.shot) ? 2 : p.src ? 1 : 0;', 'const rank = __rk;'],
];
for (const [a, b] of R) { const n = s.split(a).length - 1; if (n !== 1) { console.log('STOP: found', n, 'times:', a); process.exit(1); } s = s.replace(a, b); }
s += '\n/* list order: the chosen pieces (top, in their order) first, then real photos, then the Simon tiles, then the pieces shown only in 3D */\n' +
  'function __rk(p) { var s = String(p.src || ""); return p.top ? 5 - p.top / 1e5 : (p.real || /\\/3d\\/magpics\\//.test(s)) ? 3 : /\\/3d\\/real\\/simon\\/[a-z]+\\.webp/.test(s) ? 1.5 : /\\/3d\\/_t\\//.test(s) ? 1 : (s || p.img) ? 2 : 0; }\n';
if (GO) { const bk = '/root/ztop2-backup-' + new Date().toISOString().replace(/[:.]/g, '-'); fs.mkdirSync(bk, { recursive: true }); fs.copyFileSync(F, bk + '/app.js'); fs.writeFileSync(F, s); console.log('WRITTEN, backup ' + bk); }
else console.log('dry run OK, 3 replacements + __rk ready');
