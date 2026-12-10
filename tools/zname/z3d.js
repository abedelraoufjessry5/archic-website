// Hide weak real photos: the listed products go back to their 3D model (src = 3D picture, real = 0).
// node z3d.js ids.json            -> dry run
// node z3d.js ids.json --publish  -> backs up data/, writes draft.json + live.json
const fs = require('fs');
const SITE = '/opt/archic', IDS = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), GO = process.argv.includes('--publish');
let bk = '';
if (GO) {
  bk = '/root/z3d-backup-' + new Date().toISOString().replace(/[:.]/g, '-');
  fs.mkdirSync(bk, { recursive: true });
  for (const f of ['draft.json', 'live.json']) fs.copyFileSync(SITE + '/data/' + f, bk + '/' + f);
}
for (const f of ['draft.json', 'live.json']) {
  const p = SITE + '/data/' + f, c = JSON.parse(fs.readFileSync(p, 'utf8'));
  c.products = c.products || {};
  const byId = {}; (c.added || []).forEach(a => { byId[a.id] = a; });
  let n = 0, miss = [];
  for (const [id, m3d] of Object.entries(IDS)) {
    const t = byId[id] || c.products[id];
    if (!t) { miss.push(id); continue; }
    const tp = '/var/www/archic-3d/_t/' + m3d + '.webp';
    if (!fs.existsSync(tp)) { miss.push(id + ' (no 3D picture)'); continue; }
    t.src = '/3d/_t/' + m3d + '.webp'; t.real = 0; n++;
    if (!byId[id]) c.products[id] = t;
  }
  if (GO) fs.writeFileSync(p, JSON.stringify(c, null, 1));
  console.log(f, 'to 3D', n, miss.length ? 'skipped: ' + miss.join(', ') : '');
}
console.log(GO ? 'WRITTEN, backup ' + bk : 'dry run, nothing written');
