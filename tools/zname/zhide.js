// Hide listed site products (their Zoho stock line is disabled). Pages stay in the data with hidden: true, so it can be undone.
// node zhide.js hide_disabled.json            -> dry run
// node zhide.js hide_disabled.json --publish  -> backs up data/, writes draft.json + live.json
// node zhide.js hide_disabled.json --unhide --publish -> shows them again
const fs = require('fs');
const SITE = '/opt/archic', IDS = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), GO = process.argv.includes('--publish'), UN = process.argv.includes('--unhide');
let bk = '';
if (GO) {
  bk = '/root/zhide-backup-' + new Date().toISOString().replace(/[:.]/g, '-');
  fs.mkdirSync(bk, { recursive: true });
  for (const f of ['draft.json', 'live.json']) fs.copyFileSync(SITE + '/data/' + f, bk + '/' + f);
}
for (const f of ['draft.json', 'live.json']) {
  const p = SITE + '/data/' + f, c = JSON.parse(fs.readFileSync(p, 'utf8'));
  c.products = c.products || {};
  const byId = {}; (c.added || []).forEach(a => { byId[a.id] = a; });
  let a = 0, o = 0;
  for (const id of IDS) {
    const t = byId[id] || (c.products[id] = Object.assign({}, c.products[id]));
    if (UN) delete t.hidden; else t.hidden = true;
    byId[id] ? a++ : o++;
  }
  if (GO) fs.writeFileSync(p, JSON.stringify(c, null, 1));
  console.log(f, UN ? 'shown' : 'hidden', '| added items', a, '| catalogue items', o);
}
console.log(GO ? 'WRITTEN, backup ' + bk : 'dry run, nothing written');
