// The rest of the Simon range we carry (active Simon lines in Zoho Books, codes and names exactly as there, no prices):
// replaces every added product of family SIX with simon_items.json, and gives the two Simon GU10 lamp listings their Zoho code Si294W.
// node zsimon.js simon_items.json            -> dry run
// node zsimon.js simon_items.json --publish  -> backs up data/, writes draft.json + live.json
const fs = require('fs');
const SITE = '/opt/archic', ITEMS = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), GO = process.argv.includes('--publish');
const GU10 = { code: 'Si294W', n: { en: 'Si294W GU10 7W 3CCT（3000k/4000k/6500k)', ar: 'Si294W GU10 7W 3CCT（3000k/4000k/6500k)' } };
let bk = '';
if (GO) {
  bk = '/root/zsimon-backup-' + new Date().toISOString().replace(/[:.]/g, '-');
  fs.mkdirSync(bk, { recursive: true });
  for (const f of ['draft.json', 'live.json']) fs.copyFileSync(SITE + '/data/' + f, bk + '/' + f);
}
for (const f of ['draft.json', 'live.json']) {
  const p = SITE + '/data/' + f, c = JSON.parse(fs.readFileSync(p, 'utf8'));
  c.products = c.products || {}; c.added = c.added || [];
  const before = c.added.filter(a => a.f === 'SIX').length;
  c.added = c.added.filter(a => a.f !== 'SIX').concat(ITEMS);
  let g = 0;
  for (const id of ['ARC-055', 'ARC-107']) { const a = c.added.find(x => x.id === id); if (a) { Object.assign(a, GU10); g++; } else { c.products[id] = Object.assign({}, c.products[id], GU10); g++; } }
  if (GO) fs.writeFileSync(p, JSON.stringify(c, null, 1));
  console.log(f, 'Simon items: was', before, 'now', ITEMS.length, '| GU10 listings coded', g, '| added total', c.added.length);
}
console.log(GO ? 'WRITTEN, backup ' + bk : 'dry run, nothing written');
