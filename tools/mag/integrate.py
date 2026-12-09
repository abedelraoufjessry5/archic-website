"""Turn the agents' magnetic work into site material.
    python3 integrate.py pages     -> web/<CODE>/index.html + model.glb (product 3D pages, same viewer as the other products)
    python3 integrate.py thumbs    -> web/_t/<CODE>.webp (card) and web/_t/big/<CODE>.jpg, rendered from each page
    python3 integrate.py data      -> mag.json: the products to add under ARCHI > Magnetic (no prices), + web/magpics/<CODE>.webp
Rows come from data/*.json. A code without a model is still listed, with its price-list picture."""
import json, os, re, sys, glob, html, shutil, asyncio
ROOT = os.path.dirname(os.path.abspath(__file__)); WEB = os.path.join(ROOT, 'web'); os.makedirs(WEB, exist_ok=True)
TPL = open('/home/claude/web3d/out/02148_black-magnetic-track-linear-bar-opal-strip/index.html', encoding='utf-8').read()
e = lambda s: html.escape(s or '', quote=True)

def rows():
    R = []
    for f in sorted(glob.glob(os.path.join(ROOT, 'data', '*.json'))):
        try: R += json.load(open(f, encoding='utf-8'))
        except Exception as x: print('bad json', f, x)
    seen, out = set(), []
    for r in R:
        c = (r.get('code') or '').strip()
        if c and c not in seen: seen.add(c); out.append(r)
    return out
def has_model(r): return bool(r.get('model')) and os.path.exists(os.path.join(ROOT, 'out', r['model'], 'model.glb')) and str(r.get('status', 'ok')).startswith('ok')

def pages():
    shutil.copy('/home/claude/web3d/out/viewer.js', os.path.join(WEB, 'viewer.js'))
    n = 0
    for r in rows():
        if not has_model(r): continue
        code, m = r['code'], r['model']; d = os.path.join(WEB, code); os.makedirs(d, exist_ok=True)
        rig = json.load(open(os.path.join(ROOT, 'out', m, 'rig.json'))); rig.update({'id': code, 'name': code, 'zoho': None, 'frames': []})
        s = TPL
        s = re.sub(r'<title>.*?</title>', f'<title>ARCHIC {e(r["name_en"])} · 3D</title>', s, flags=re.S)
        s = re.sub(r'<b data-en="[^"]*" data-ar="[^"]*">[^<]*</b>', f'<b data-en="{e(r["name_en"])}" data-ar="{e(r["name_ar"])}">{e(r["name_en"])}</b>', s, count=1)
        s = re.sub(r'<span data-en="[^"]*" data-ar="[^"]*">[^<]*</span>', f'<span data-en="{e(code)} · drag to turn, scroll to zoom" data-ar="{e(code)} · اسحب للتدوير، مرّر للتكبير">{e(code)} · drag to turn, scroll to zoom</span>', s, count=1)
        s = re.sub(r'aria-label="3D model: [^"]*"', f'aria-label="3D model: {e(r["name_en"])}, {e(code)}. Drag to rotate."', s, count=1)
        s = re.sub(r'(<aside id="info"[^>]*>)<p data-en="[^"]*" data-ar="[^"]*">[^<]*</p>', lambda q: q.group(1) + f'<p data-en="{e(r.get("desc_en"))}" data-ar="{e(r.get("desc_ar"))}">{e(r.get("desc_en"))}</p>', s, count=1)
        s = re.sub(r'window\.__ARCHIC_RIG=\{.*?\};</script>', 'window.__ARCHIC_RIG=' + json.dumps(rig, ensure_ascii=False).replace('</', '<\\/') + ';</script>', s, count=1, flags=re.S)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(s); shutil.copy(os.path.join(ROOT, 'out', m, 'model.glb'), os.path.join(d, 'model.glb')); n += 1
    print('pages', n)

async def _thumbs(codes):
    from playwright.async_api import async_playwright
    from PIL import Image
    os.makedirs(os.path.join(WEB, '_t', 'big'), exist_ok=True)
    async def worker(b, q):
        pg = await b.new_page(viewport={'width': 900, 'height': 900})
        while q:
            c = q.pop()
            try:
                await pg.goto(f'http://127.0.0.1:8777/{c}/?capture=1&bg=navy'); await pg.wait_for_function('window.__ready===true', timeout=60000)
                await pg.evaluate('window.__pose&&window.__pose({yaw:0.55})'); await pg.wait_for_timeout(300)
                p = os.path.join(WEB, '_t', 'big', c + '.png'); await pg.screenshot(path=p)
                im = Image.open(p).convert('RGB'); im.save(os.path.join(WEB, '_t', 'big', c + '.jpg'), quality=84); im.resize((520, 520)).save(os.path.join(WEB, '_t', c + '.webp'), quality=82); os.remove(p)
            except Exception as x: print('FAIL', c, str(x)[:90], flush=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        q = list(codes); await asyncio.gather(*[worker(b, q) for _ in range(2)]); await b.close()
def thumbs():
    import subprocess, time
    srv = subprocess.Popen(['python3', '-m', 'http.server', '8777'], cwd=WEB, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        todo = [r['code'] for r in rows() if has_model(r) and os.path.exists(os.path.join(WEB, r['code'], 'index.html')) and not os.path.exists(os.path.join(WEB, '_t', r['code'] + '.webp'))]
        print('thumbs to make', len(todo)); asyncio.run(_thumbs(todo))
    finally: srv.terminate()

SPK = {'power': 'power', 'cct': 'cct', 'beam': 'beam', 'voltage': 'voltage', 'dimensions': 'dimensions', 'finish': 'finish', 'installation': 'type', 'led': 'led', 'ip': 'ip', 'driver': 'driver'}
FIN = {'black': 'Black', 'white': 'White', 'gold': 'Gold', 'grey': 'Grey', 'gray': 'Grey'}
def data():
    from PIL import Image
    os.makedirs(os.path.join(WEB, 'magpics'), exist_ok=True); out = []
    for r in rows():
        code = r['code']; sp = {}
        for k, v in (r.get('sp') or {}).items():
            k2 = SPK.get(k)
            if not k2 or v in (None, '', '~'): continue
            v = str(v).strip(); sp[k2] = FIN.get(v.lower(), v) if k2 == 'finish' else v
        extra = [str((r.get('sp') or {}).get(k)) for k in ('material', 'cri') if (r.get('sp') or {}).get(k)]
        d_en, d_ar = r.get('desc_en') or '', r.get('desc_ar') or ''
        o = {'id': code, 'code': code, 'f': r.get('series') or re.match(r'[A-Z]+', code).group(0), 'b': 'archi', 's': 'magnetic', 'g': r.get('group') or 'Accessories',
             'n': {'en': r.get('name_en') or code, 'ar': r.get('name_ar') or r.get('name_en') or code}, 'd': {'en': d_en, 'ar': d_ar}, 'sp': sp, 'req': True}
        if has_model(r) and os.path.exists(os.path.join(WEB, '_t', code + '.webp')): o['src'] = '/3d/_t/' + code + '.webp'; o['m3d'] = code
        else:
            pic = os.path.join(ROOT, r.get('pic') or ('pics/' + code + '.png'))
            if os.path.exists(pic): Image.open(pic).convert('RGB').save(os.path.join(WEB, 'magpics', code + '.webp'), quality=85); o['src'] = '/3d/magpics/' + code + '.webp'
        out.append(o)
    json.dump(out, open(os.path.join(ROOT, 'mag.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('products', len(out), 'with 3D', sum(1 for o in out if o.get('m3d')), 'picture only', sum(1 for o in out if not o.get('m3d')))

if __name__ == '__main__':
    {'pages': pages, 'thumbs': thumbs, 'data': data}[sys.argv[1]]()
