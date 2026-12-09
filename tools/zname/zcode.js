// Show each listed site product under its real Zoho code ("" = no code shown: the ARC-xxx studio photos that have no Zoho item).
// node zcode.js zoho_codes.json            -> dry run
// node zcode.js zoho_codes.json --publish  -> backs up data/, writes draft.json + live.json
const fs = require('fs');
const SITE = '/opt/archic', MAP = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), GO = process.argv.includes('--publish');
let bk = '';
if (GO) {
  bk = '/root/zcode-backup-' + new Date().toISOString().replace(/[:.]/g, '-');
  fs.mkdirSync(bk, { recursive: true });
  for (const f of ['draft.json', 'live.json']) fs.copyFileSync(SITE + '/data/' + f, bk + '/' + f);
}
for (const f of ['draft.json', 'live.json']) {
  const p = SITE + '/data/' + f, c = JSON.parse(fs.readFileSync(p, 'utf8'));
  c.products = c.products || {};
  const byId = {}; (c.added || []).forEach(a => { byId[a.id] = a; });
  let a = 0, o = 0, blank = 0;
  for (const id of Object.keys(MAP)) {
    const code = MAP[id]; if (!code) blank++;
    if (byId[id]) { byId[id].code = code; a++; }
    else { c.products[id] = Object.assign({}, c.products[id], { code }); o++; }
  }
  if (GO) fs.writeFileSync(p, JSON.stringify(c, null, 1));
  console.log(f, 'added items', a, '| catalogue items', o, '| codes left blank', blank);
}
console.log(GO ? 'WRITTEN, backup ' + bk : 'dry run, nothing written');
