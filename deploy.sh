#!/bin/bash
# ARCHIC 3D: install /3d/ as static files beside the site. Safe: backs up nginx config, tests before reload, restores on failure.
set -e
SRC_URL="$1"; DEST=/var/www/archic-3d; NG=${NGDIR:-/etc/nginx}
TMP=$(mktemp -d); cd "$TMP"
echo "== download"; curl -fsSL "$SRC_URL" -o 3d.tgz; ls -la 3d.tgz
mkdir x && tar xzf 3d.tgz -C x; R=$(dirname "$(find x -name products.json | head -1)"); echo "root: $R ($(ls "$R" | wc -l) entries)"
[ -f "$R/index.html" ] && [ -f "$R/viewer.js" ] || { echo "bad archive"; exit 1; }
mkdir -p /var/www; [ -d "$DEST" ] && mv "$DEST" "$DEST.old.$(date +%s)"; cp -r "$R" "$DEST"; chmod -R a+rX "$DEST"
F=$(grep -RlE "server_name[^;]*archic\.co" "$NG/sites-enabled/" | head -1); F=$(readlink -f "$F"); echo "nginx file: $F"
if ! grep -q "location \^~ /3d/" "$F"; then
  cp "$F" "/root/nginx-before-3d-$(date +%s).conf"; cp "$F" "$TMP/orig.conf"
  python3 - "$F" <<'PY'
import sys,re
p=sys.argv[1]; s=open(p).read()
blk='''    location ^~ /3d/ {
        alias /var/www/archic-3d/;
        index index.html;
        types { text/html html; application/javascript js; model/gltf-binary glb; image/webp webp; image/jpeg jpg jpeg; image/png png; application/json json; }
        gzip on; gzip_types application/javascript model/gltf-binary application/json;
        add_header Cache-Control "public, max-age=300";
    }
'''
import os
if os.path.exists('/etc/nginx/snippets/archic-headers.conf'):
    blk=blk.replace('        add_header Cache-Control','        include snippets/archic-headers.conf;\n        add_header Cache-Control')
m=list(re.finditer(r'\n([ \t]*)server_name[ \t]+archic\.co;[^\n]*\n',s))
if len(m)!=1: print('could not find exactly one "server_name archic.co;" line, found',len(m)); sys.exit(1)
res=s[:m[0].end()]+blk+s[m[0].end():]
open(p,'w').write(res)
print('inserted into the archic.co server block')
PY
  if ${NGINX_TEST:-nginx -t}; then ${NGINX_RELOAD:-systemctl reload nginx}; echo "nginx reloaded"; else cp "$TMP/orig.conf" "$F"; echo "nginx test failed - restored"; exit 1; fi
else echo "nginx already has /3d/"; fi
echo "== done: https://archic.co/3d/"
