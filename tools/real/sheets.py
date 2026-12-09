# Contact sheets: one image per photo set, every real frame numbered, so a reviewer can pick front / angled / side.
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = '/home/claude/real'
DIRS = ['/mnt/user-data/uploads/ARCHIC - New Cutouts--Web', '/mnt/user-data/uploads/Web']
three = {t['slug']: t for t in json.load(open('/home/claude/web3d/out/_map_in.json'))['three']}
site = json.load(open('/home/claude/zcmp/site.json'))

def path_of(n):
    for d in DIRS:
        p = f'{d}/DSC{n:05d}.png'
        if os.path.exists(p): return p
    return None

sets = {}
for p in site:
    t = three.get(p.get('m3d') or '')
    if not t or not t['frames']: continue
    s = sets.setdefault(t['slug'], {'slug': t['slug'], 'ids': [], 'name': t['t_en'], 'sec': p['b'] + '/' + p['s'], 'frames': t['frames']})
    s['ids'].append(p['id'])
json.dump(list(sets.values()), open(f'{ROOT}/sets.json', 'w'), ensure_ascii=False, indent=1)

try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
except Exception: F = ImageFont.load_default()
os.makedirs(f'{ROOT}/sheets', exist_ok=True)
done = missing = 0
for s in sets.values():
    out = f"{ROOT}/sheets/{s['slug']}.jpg"
    paths = [(n, path_of(n)) for n in s['frames'] if path_of(n)]   # a few frames were never cut out: use the rest
    if not paths: missing += 1; continue
    if os.path.exists(out) and '--force' not in sys.argv: done += 1; continue
    T, cols = 380, min(4, len(paths))
    rows = (len(paths) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * T, rows * T + 60), (236, 236, 232))
    d = ImageDraw.Draw(sheet)
    d.text((10, 12), (s['name'] + '  |  ' + s['sec'])[:70], fill=(40, 40, 40), font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22) if hasattr(F, 'path') else F)
    for i, (n, p) in enumerate(paths):
        im = Image.open(p).convert('RGBA'); im.thumbnail((T - 20, T - 20))
        x, y = (i % cols) * T, (i // cols) * T + 60
        sheet.paste(im, (x + (T - im.width) // 2, y + (T - im.height) // 2), im)
        d.rectangle([x + 6, y + 6, x + 130, y + 48], fill=(20, 20, 20))
        d.text((x + 14, y + 8), str(n), fill=(255, 220, 90), font=F)
    sheet.save(out, quality=82); done += 1
print('sets', len(sets), 'sheets', done, 'waiting for photos', missing)
