// The ARC family label said "Photographed in Baghdad" for every ARC piece, also the 3D-only ones and the ones now on factory
// pictures. Label -> "ARCHI collection" / "مجموعة ARCHI" in js/studio-refs.js + js/studio-refs2.js. (The studio note on the 9
// factory-picture pieces is removed separately: node zphotos.js studio_off.json --publish.)
// node zstudio.js -> dry run; --publish -> backup /root/zstudio-backup-*/, write. Undo: copy the two files back.
const fs = require('fs');
const GO = process.argv.includes('--publish'), F = ['/opt/archic/js/studio-refs.js', '/opt/archic/js/studio-refs2.js'];
const A = 'n:{en:"Photographed in Baghdad",ar:"مصوّرة في بغداد"}', B = 'n:{en:"ARCHI collection",ar:"مجموعة ARCHI"}';
const out = F.map(f => { const s = fs.readFileSync(f, 'utf8'), n = s.split(A).length - 1; return [f, s, n]; });
for (const [f, , n] of out) { console.log(f, 'found', n); if (n < 1) { console.log('STOP'); process.exit(1); } }
if (GO) {
  const bk = '/root/zstudio-backup-' + new Date().toISOString().replace(/[:.]/g, '-'); fs.mkdirSync(bk, { recursive: true });
  for (const [f, s] of out) { fs.copyFileSync(f, bk + '/' + f.split('/').pop()); fs.writeFileSync(f, s.split(A).join(B)); }
  console.log('WRITTEN, backup ' + bk);
} else console.log('dry run');
