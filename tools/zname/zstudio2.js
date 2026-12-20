// Product-page studio note: drop "reference name given by ARCHIC; code on request" when the product has a real code.
// node zstudio2.js            -> dry run;   node zstudio2.js --publish -> backs up app.js, writes it.
const fs = require('fs'), F = '/opt/archic/js/app.js', GO = process.argv.includes('--publish');
let s = fs.readFileSync(F, 'utf8');
const re = /\(\$\{p\.studio\}\)\. ([^`$"]+?)`/g;
let n = 0;
const out = s.replace(re, (m, tail) => { n++; return '(${p.studio}).${p.code ? "" : " ' + tail + '"}`'; });
console.log('notes patched', n);
if (n !== 2) { console.log('expected 2, nothing written'); process.exit(1); }
new (require('vm').Script)(out);
if (GO) { const bk = '/root/zstudio2-backup-' + Date.now(); fs.mkdirSync(bk); fs.copyFileSync(F, bk + '/app.js'); fs.writeFileSync(F, out); console.log('WRITTEN, backup', bk); }
else console.log('dry run');
