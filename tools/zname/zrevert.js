// Put listed products back to how they were in an older data backup, for the picture keys only (real, src, fp, rdir).
// node zrevert.js ids.json /root/<backup-dir>            -> dry run
// node zrevert.js ids.json /root/<backup-dir> --publish  -> backs up data/ first, then writes draft.json + live.json
// Undo: copy draft.json + live.json back from the backup folder it prints, then restart archic.
const fs = require('fs');
const SITE = '/opt/archic', IDS = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), OLD = process.argv[3], GO = process.argv.includes('--publish');
const KEYS = ['real', 'src', 'fp', 'rdir'];
let bk = '';
if (GO) {
  bk = '/root/zrevert-backup-' + new Date().toISOString().replace(/[:.]/g, '-');
  fs.mkdirSync(bk, { recursive: true });
  for (const f of ['draft.json', 'live.json']) fs.copyFileSync(SITE + '/data/' + f, bk + '/' + f);
}
for (const f of ['draft.json', 'live.json']) {
  const p = SITE + '/data/' + f, c = JSON.parse(fs.readFileSync(p, 'utf8')), o = JSON.parse(fs.readFileSync(OLD + '/' + f, 'utf8'));
  const cur = {}, old = {}; (c.added || []).forEach(a => cur[a.id] = a); (o.added || []).forEach(a => old[a.id] = a);
  let n = 0, miss = [];
  for (const id of IDS) {
    const tgt = cur[id] || (c.products[id] = c.products[id] || {});
    const src = old[id] || (o.products || {})[id];
    if (!src) { miss.push(id); continue; }
    for (const k of KEYS) { if (k in src) tgt[k] = src[k]; else delete tgt[k]; }
    n++;
  }
  if (GO) fs.writeFileSync(p, JSON.stringify(c, null, 1));
  console.log(f, 'reverted', n, '| not in old backup', miss.length, miss.slice(0, 8).join(' '));
}
console.log(GO ? 'WRITTEN, backup ' + bk : 'dry run, nothing written');
