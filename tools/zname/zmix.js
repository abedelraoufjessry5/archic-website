// Magnetic pieces with factory pictures go right after the chosen pieces, in a mixed order (fp = place 1..342 from mag_mix.json):
// rank = 2.5 - fp/1e5, so: chosen pieces (top) > real photos (3) > magnetic mix > Simon tiles (1.5) > 3D (1).
// Patches /opt/archic/js/app.js and bumps site-3d.js?v=53 -> 54 in /opt/archic/index.html.
// node zmix.js -> dry run; --publish -> backup /root/zmix-backup-*/ (app.js, index.html), write. Undo: copy both back.
const fs = require('fs');
const GO = process.argv.includes('--publish');
const A = '/opt/archic/js/app.js', I = '/opt/archic/index.html';
let a = fs.readFileSync(A, 'utf8'), h = fs.readFileSync(I, 'utf8');
const x = 'p.fp ? 1 :', y = 'p.fp ? 2.5 - p.fp / 1e5 :', v0 = '/3d/site-3d.js?v=53', v1 = '/3d/site-3d.js?v=54';
const na = a.split(x).length - 1, nh = h.split(v0).length - 1;
if (na !== 1) { console.log('STOP app.js found', na); process.exit(1); }
if (nh !== 1) { console.log('STOP index.html found', nh); process.exit(1); }
a = a.replace(x, y); h = h.replace(v0, v1);
if (GO) {
  const bk = '/root/zmix-backup-' + new Date().toISOString().replace(/[:.]/g, '-'); fs.mkdirSync(bk, { recursive: true });
  fs.copyFileSync(A, bk + '/app.js'); fs.copyFileSync(I, bk + '/index.html'); fs.writeFileSync(A, a); fs.writeFileSync(I, h);
  console.log('WRITTEN, backup ' + bk);
} else console.log('dry run OK: app.js', na, 'index.html', nh);
