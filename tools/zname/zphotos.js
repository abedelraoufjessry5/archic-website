// Give listed products their real photos: MAP {id: {src, real, rdir?}}. rdir = photo folder under /3d/real/ for products
// with no 3D model (the Simon range); products that have a 3D model use their m3d folder and keep the 3D tab.
// node zphotos.js map.json            -> dry run
// node zphotos.js map.json --publish  -> backs up data/, writes draft.json + live.json
// Undo: copy draft.json + live.json back from the backup folder it prints, then restart archic.
const fs = require('fs');
const SITE = '/opt/archic', MAP = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), GO = process.argv.includes('--publish');
let bk = '';
if (GO) {
  bk = '/root/zphotos-backup-' + new Date().toISOString().replace(/[:.]/g, '-');
  fs.mkdirSync(bk, { recursive: true });
  for (const f of ['draft.json', 'live.json']) fs.copyFileSync(SITE + '/data/' + f, bk + '/' + f);
}
for (const f of ['draft.json', 'live.json']) {
  const p = SITE + '/data/' + f, c = JSON.parse(fs.readFileSync(p, 'utf8'));
  c.products = c.products || {};
  const byId = {}; (c.added || []).forEach(a => { byId[a.id] = a; });
  let a = 0, o = 0;
  for (const id of Object.keys(MAP)) {
    const v = MAP[id];
    if (byId[id]) { Object.assign(byId[id], v); a++; }
    else { c.products[id] = Object.assign({}, c.products[id], v); o++; }
  }
  if (GO) fs.writeFileSync(p, JSON.stringify(c, null, 1));
  console.log(f, 'added items', a, '| catalogue items', o);
}
console.log(GO ? 'WRITTEN, backup ' + bk : 'dry run, nothing written');
