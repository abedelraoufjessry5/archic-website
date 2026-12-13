// Products flagged top:1 go first in every product list (section pages and search), above studio/showroom photos.
// Patches /opt/archic/js/app.js: the two sort ranks get "top ? 3". Backs it up first; refuses if the text is not found.
// node ztop.js            -> dry run
// node ztop.js --publish  -> backup to /root/ztop-backup-*/app.js, then write
// Undo: cp /root/ztop-backup-*/app.js /opt/archic/js/app.js
const fs = require('fs');
const F = '/opt/archic/js/app.js', GO = process.argv.includes('--publish');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('.top ? 3')) { console.log('already patched'); process.exit(0); }
const R = [
  ['((y.studio || y.shot) ? 2', '(y.top ? 3 : (y.studio || y.shot) ? 2'],
  ['((x.studio || x.shot) ? 2', '(x.top ? 3 : (x.studio || x.shot) ? 2'],
  ['const rank = p => (p.studio || p.shot) ? 2', 'const rank = p => p.top ? 3 : (p.studio || p.shot) ? 2'],
];
for (const [a, b] of R) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.log('STOP: found', n, 'times:', a); process.exit(1); }
  s = s.replace(a, b);
}
if (GO) {
  const bk = '/root/ztop-backup-' + new Date().toISOString().replace(/[:.]/g, '-');
  fs.mkdirSync(bk, { recursive: true }); fs.copyFileSync(F, bk + '/app.js');
  fs.writeFileSync(F, s); console.log('WRITTEN, backup ' + bk);
} else console.log('dry run OK, 3 replacements ready');
