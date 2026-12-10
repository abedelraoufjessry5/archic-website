# From the picked real frames, make the site views and a 3-view strip per product.
# Real photos only: each view is the original cut-out, cropped to the product and scaled. Nothing is drawn or changed.
import json, os, glob
from PIL import Image, ImageFilter, ImageDraw

ROOT = '/home/claude/real'
import sys
ONLY = set(json.load(open(sys.argv[1]))) if len(sys.argv) > 1 else None
OVR = {'02036_beige-flat-y-splitter-cable-two-5pin-connectors-one-bare-leg': [2038, 2036], '02055_light-grey-flat-flex-strip-coil-grey-cable': [2057, 2055]}  # view 3 (DSC02037) is cut off by the photo frame itself
DIRS = ['/home/claude/retouch/out/web', '/mnt/user-data/uploads/ARCHIC - New Cutouts--Web', '/mnt/user-data/uploads/Web']  # retouched copies first
sets = {s['slug']: s for s in json.load(open(f'{ROOT}/sets.json'))}
picks = {}
for f in sorted(glob.glob(f'{ROOT}/picks/*.json')): picks.update(json.load(open(f)))
for s in sets.values():                     # a single photo needs no choice
    if len(s['frames']) == 1: picks.setdefault(s['slug'], s['frames'])

def src(n):
    for d in DIRS:
        p = f'{d}/DSC{n:05d}.png'
        if os.path.exists(p): return p

def cut(n):
    im = Image.open(src(n)).convert('RGBA')
    a = im.getchannel('A').point(lambda v: 255 if v > 18 else 0)
    return im.crop(a.getbbox() or (0, 0) + im.size)

def fit(im, W, H, m=0.08):
    s = min(W * (1 - 2 * m) / im.width, H * (1 - 2 * m) / im.height)
    return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)

HANG = {'chandeliers', 'crystal', 'pendant', 'linear-pendant'}
os.makedirs(f'{ROOT}/views', exist_ok=True); os.makedirs(f'{ROOT}/strips', exist_ok=True)
def one(item):
    slug, fr = item
    if slug not in sets or not fr: return None
    if ONLY is not None and slug not in ONLY: return slug, len([n for n in fr if src(n)][:3])
    fr = OVR.get(slug, fr)
    fr = [n for n in fr if src(n)][:3]
    if not fr: return None
    od = f'{ROOT}/views/{slug}'; os.makedirs(od, exist_ok=True)
    strip = f'{ROOT}/strips/ARCHIC-3-views-{slug.split("_")[0]}.jpg'
    if os.path.exists(f'{od}/{len(fr)}.webp') and os.path.exists(strip): return slug, len(fr)
    ims = [cut(n) for n in fr]
    for i, im in enumerate(ims, 1):
        c = Image.new('RGBA', (900, 900), (0, 0, 0, 0)); v = fit(im, 900, 900)
        c.paste(v, ((900 - v.width) // 2, (900 - v.height) // 2), v)
        c.save(f'{od}/{i}.webp', 'WEBP', quality=84, method=4)
    # strip: light seamless backdrop, soft contact shadow only under items that stand or sit
    W, H = 900 * len(ims), 1000
    bg = Image.new('RGB', (W, H), (243, 242, 239))
    sec = sets[slug]['sec'].split('/')[1]
    for i, im in enumerate(ims):
        v = fit(im, 900, 1000, 0.1); x = i * 900 + (900 - v.width) // 2; y = (1000 - v.height) // 2
        if sec not in HANG:
            sh = Image.new('L', (W // 4, H // 4), 0); ImageDraw.Draw(sh).ellipse([(x + v.width * .12) / 4, (y + v.height - 14) / 4, (x + v.width * .88) / 4, (y + v.height + 18) / 4], fill=70)
            sh = sh.filter(ImageFilter.GaussianBlur(4)).resize((W, H), Image.BILINEAR); bg.paste((120, 118, 112), (0, 0), sh)
        bg.paste(v, (x, y), v)
    bg.save(strip, quality=88)
    return slug, len(ims)
from multiprocessing import Pool
with Pool(8) as P: manifest = dict(r for r in P.map(one, list(picks.items())) if r)
manifest.update({k: len(v) for k, v in OVR.items()})
json.dump(manifest, open(f'{ROOT}/views/real.json', 'w'), separators=(',', ':'))
print('products with real views', len(manifest), ' 3 views', sum(1 for v in manifest.values() if v == 3))
