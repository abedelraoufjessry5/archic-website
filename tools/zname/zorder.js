// Order of the added products (the Simon range): the ids in ORDER go first, in that order; every other added product
// keeps its place after them. Lists sort photo-first and keep this order inside each tier, so this sets which Simon
// pieces open the lists. node zorder.js simon_order.json  -> dry run;  --publish -> backup to /root/zorder-backup-*, write.
// Undo: copy draft.json + live.json back from the backup folder it prints, then restart archic.
const fs = require('fs');
const SITE = '/opt/archic', ORDER = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), GO = process.argv.includes('--publish');
let bk = '';
if (GO) { bk = '/root/zorder-backup-' + new Date().toISOString().replace(/[:.]/g, '-'); fs.mkdirSync(bk, { recursive: true });
  for (const f of ['draft.json', 'live.json']) fs.copyFileSync(SITE + '/data/' + f, bk + '/' + f); }
for (const f of ['draft.json', 'live.json']) {
  const p = SITE + '/data/' + f, c = JSON.parse(fs.readFileSync(p, 'utf8')), added = c.added || [];
  const by = new Map(added.map(a => [a.id, a])), first = ORDER.map(id => by.get(id)).filter(Boolean), set = new Set(first);
  const missing = ORDER.filter(id => !by.has(id));
  c.added = first.concat(added.filter(a => !set.has(a)));
  if (c.added.length !== added.length) throw new Error('count changed');
  if (GO) fs.writeFileSync(p, JSON.stringify(c, null, 1));
  console.log(f, 'ordered', first.length, '| not found', missing.length, '| added total', c.added.length, '| first', c.added.slice(0, 4).map(a => a.id).join(' '));
}
console.log(GO ? 'WRITTEN, backup ' + bk : 'dry run, nothing written');
