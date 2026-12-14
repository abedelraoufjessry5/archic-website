// Magnetic pieces with factory pictures (fp: 1) keep the place they had in the lists before the pictures went up:
// the chosen pieces (top) first, then real photos, Simon tiles, then the 3D pieces with the factory-picture ones among them.
// Patches /opt/archic/js/app.js (__rk) and bumps site-3d.js?v=51 -> 52 in /opt/archic/index.html.
// node zfp.js -> dry run; --publish -> backup /root/zfp-backup-*/ (app.js, index.html), write. Undo: copy both back.
const fs = require('fs');
const GO = process.argv.includes('--publish');
const A = '/opt/archic/js/app.js', I = '/opt/archic/index.html';
let a = fs.readFileSync(A, 'utf8'), h = fs.readFileSync(I, 'utf8');
const x = 'return p.top ? 5 - p.top / 1e5 : (p.real ||', y = 'return p.top ? 5 - p.top / 1e5 : p.fp ? 1 : (p.real ||';
const v0 = '/3d/site-3d.js?v=51', v1 = '/3d/site-3d.js?v=52';
const na = a.split(x).length - 1, nh = h.split(v0).length - 1;
if (a.includes(y)) { console.log('app.js already patched'); } else if (na !== 1) { console.log('STOP app.js found', na); process.exit(1); }
if (nh !== 1 && !h.includes(v1)) { console.log('STOP index.html found', nh); process.exit(1); }
a = a.replace(x, y); h = h.replace(v0, v1);
if (GO) {
  const bk = '/root/zfp-backup-' + new Date().toISOString().replace(/[:.]/g, '-'); fs.mkdirSync(bk, { recursive: true });
  fs.copyFileSync(A, bk + '/app.js'); fs.copyFileSync(I, bk + '/index.html'); fs.writeFileSync(A, a); fs.writeFileSync(I, h);
  console.log('WRITTEN, backup ' + bk);
} else console.log('dry run OK: app.js', na, 'index.html', nh);
