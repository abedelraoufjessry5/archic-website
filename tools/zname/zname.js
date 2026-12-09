// Set each listed site product's name (English and Arabic) to its current Zoho Books name.
// node zname.js zoho_names.json            -> dry run: counts only
// node zname.js zoho_names.json --publish  -> backs up data/, writes draft.json + live.json
const fs = require('fs');
const SITE = '/opt/archic', MAP = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), GO = process.argv.includes('--publish');
const ids = Object.keys(MAP);
let bk = '';
if (GO) {
  bk = '/root/zname-backup-' + new Date().toISOString().replace(/[:.]/g, '-');
  fs.mkdirSync(bk, { recursive: true });
  for (const f of ['draft.json', 'live.json']) fs.copyFileSync(SITE + '/data/' + f, bk + '/' + f);
}
for (const f of ['draft.json', 'live.json']) {
  const p = SITE + '/data/' + f, c = JSON.parse(fs.readFileSync(p, 'utf8'));
  c.products = c.products || {};
  const byId = {}; (c.added || []).forEach(a => { byId[a.id] = a; });
  let inAdded = 0, over = 0;
  for (const id of ids) {
    const n = { en: MAP[id], ar: MAP[id] };
    if (byId[id]) { byId[id].n = n; inAdded++; }
    else { c.products[id] = Object.assign({}, c.products[id], { n }); over++; }
  }
  if (GO) fs.writeFileSync(p, JSON.stringify(c, null, 1));
  console.log(f, 'added items renamed', inAdded, '| catalogue items renamed', over);
}
console.log(GO ? 'WRITTEN, backup ' + bk : 'dry run, nothing written');
