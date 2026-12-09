"""ARCHI WAY product 3D pages from the shared viewer template: out_web/<ID>/index.html + model.glb"""
import json, os, re, shutil, html, sys
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = '/home/claude/web3d/out'
tpl = open(os.path.join(WEB, '02148_black-magnetic-track-linear-bar-opal-strip/index.html'), encoding='utf-8').read()
prods = {p['id']: p for p in json.load(open(os.path.join(HERE, 'products.json'), encoding='utf-8'))}
dst = os.path.join(HERE, 'web'); os.makedirs(dst, exist_ok=True)
e = lambda s: html.escape(s or '', quote=True)
ids = sys.argv[1:] or sorted(prods)
for pid in ids:
    p = prods[pid]; glb = os.path.join(HERE, 'out', pid + '.glb')
    if not os.path.exists(glb): print('no glb', pid); continue
    rig = json.load(open(os.path.join(HERE, 'out', pid + '.rig.json'), encoding='utf-8'))
    rig.update({'light': False, 'clips': [], 'stand': True, 'face': True})
    code = p.get('zoho_code') or pid
    name_en = re.sub(r'^\S+\s+', '', p.get('zoho_name') or '') or p['name_en']
    name_ar = p['name_ar']
    s = tpl
    s = re.sub(r'<title>.*?</title>', f'<title>ARCHIC {e(name_en)} · 3D</title>', s, flags=re.S)
    s = re.sub(r'<b data-en="[^"]*" data-ar="[^"]*">[^<]*</b>', f'<b data-en="{e(name_en)}" data-ar="{e(name_ar)}">{e(name_en)}</b>', s, count=1)
    s = re.sub(r'<span data-en="[^"]*" data-ar="[^"]*">[^<]*</span>', f'<span data-en="{e(code)} · drag to turn, scroll to zoom" data-ar="{e(code)} · اسحب للتدوير، مرّر للتكبير">{e(code)} · drag to turn, scroll to zoom</span>', s, count=1)
    s = re.sub(r'aria-label="3D model: [^"]*"', f'aria-label="3D model: {e(name_en)}, {e(code)}. Drag to rotate."', s, count=1)
    s = re.sub(r'(<aside id="info"[^>]*>)<p data-en="[^"]*" data-ar="[^"]*">[^<]*</p>', lambda m: m.group(1) + f'<p data-en="{e(p.get("desc_en") or name_en)}" data-ar="{e(name_ar)}">{e(p.get("desc_en") or name_en)}</p>', s, count=1)
    s = re.sub(r'window\.__ARCHIC_RIG=\{.*?\};</script>', 'window.__ARCHIC_RIG=' + json.dumps(rig, ensure_ascii=False).replace('</', '<\\/') + ';</script>', s, count=1, flags=re.S)
    s = s.replace('../viewer.js?v=fd015190', '../viewer-way.js?v=071cd6b3')
    d = os.path.join(dst, pid); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(s); shutil.copy(glb, os.path.join(d, 'model.glb'))
print('pages', len(os.listdir(dst)))
