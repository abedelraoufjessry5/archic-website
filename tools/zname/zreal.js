// Real product photos: each listed product's picture becomes its own real photo (/3d/real/<m3d>/1.webp) and it gets
// `real` = how many real views it has, so its page opens on the photos with the 3D one tab away.
// node zreal.js real_src.json            -> dry run
// node zreal.js real_src.json --publish  -> backs up data/, writes draft.json + live.json
// Run after map3d.js / zname.js / zcode.js (map3d.js --publish would put the 3D pictures back).
const fs = require('fs');
const SITE = '/opt/archic', MAP = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), GO = process.argv.includes('--publish');
let bk = '';
if (GO) {
  bk = '/root/zreal-backup-' + new Date().toISOString().replace(/[:.]/g, '-');
  fs.mkdirSync(bk, { recursive: true });
  for (const f of ['draft.json', 'live.json']) fs.copyFileSync(SITE + '/data/' + f, bk + '/' + f);
}
for (const f of ['draft.json', 'live.json']) {
  const p = SITE + '/data/' + f, c = JSON.parse(fs.readFileSync(p, 'utf8'));
  c.products = c.products || {};
  const byId = {}; (c.added || []).forEach(a => { byId[a.id] = a; });
  let a = 0, o = 0;
  for (const id of Object.keys(MAP)) {
    const { src, real } = MAP[id];
    if (byId[id]) { byId[id].src = src; byId[id].real = real; a++; }
    else { c.products[id] = Object.assign({}, c.products[id], { src, real }); o++; }
  }
  if (GO) fs.writeFileSync(p, JSON.stringify(c, null, 1));
  console.log(f, 'added items', a, '| catalogue items', o);
}
console.log(GO ? 'WRITTEN, backup ' + bk : 'dry run, nothing written');
