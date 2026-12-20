# From the catalogue cut-outs (2455px, his set): trim, fit the product to 1040px in a 1200 canvas,
# lift the exposure so whites read white (one gain for all channels, no shape change), light sharpen.
import json, os, sys, numpy as np
from PIL import Image, ImageFilter
C = '/mnt/user-data/uploads/ARCHIC - New Cutouts/Catalog/DSC%05d.png'
jobs = json.load(open('jobs.json'))
os.makedirs('out_cat', exist_ok=True); res = json.load(open('cat_done.json')) if os.path.exists('cat_done.json') else {}
def one(src, out):
    im = Image.open(src).convert('RGBA'); a = np.array(im.getchannel('A'))
    import cv2
    b = (a > 40).astype(np.uint8); n_, lab, st, _ = cv2.connectedComponentsWithStats(b, 8)
    if n_ > 2:
        big = st[1:, cv2.CC_STAT_AREA].max(); keep = np.zeros_like(b)
        for q in range(1, n_):
            if st[q, cv2.CC_STAT_AREA] >= big * .003: keep[lab == q] = 1
        a = (a * cv2.dilate(keep, np.ones((7, 7), np.uint8))).astype(np.uint8); im.putalpha(Image.fromarray(a))
    ys, xs = np.where(a > 12)
    if len(xs) < 100: return 'empty'
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); srcpx = max(im.size)
    k = 1040 / max(im.size); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    arr = np.array(im).astype(np.float32); al = arr[..., 3]
    lum = (0.299 * arr[..., 0] + 0.587 * arr[..., 1] + 0.114 * arr[..., 2])[al > 200]
    p97 = float(np.percentile(lum, 97)) if lum.size else 255
    gain = float(np.clip(242 / max(p97, 1), 1.0, 1.5))
    arr[..., :3] = np.clip(arr[..., :3] * gain, 0, 255)
    im = Image.fromarray(arr.astype(np.uint8), 'RGBA')
    rgb = im.convert('RGB').filter(ImageFilter.UnsharpMask(radius=1.0, percent=45, threshold=2)); rgb.putalpha(im.getchannel('A')); im = rgb
    c = Image.new('RGBA', (1200, 1200), (0, 0, 0, 0)); c.paste(im, ((1200 - im.width) // 2, (1200 - im.height) // 2), im)
    c.save(out, 'WEBP', quality=90, method=4); return [round(gain, 2), int(srcpx)]
for i, j in jobs.items():
    for n, f in enumerate(j['frames'], 1):
        key = f'{i}/{n}'
        if key in res or f > 5000: continue
        src = C % f
        if not os.path.exists(src): continue
        os.makedirs(f'out_cat/{i}', exist_ok=True)
        try: res[key] = one(src, f'out_cat/{i}/{n}.webp')
        except Exception as e: res[key] = 'ERR ' + str(e)[:60]
json.dump(res, open('cat_done.json', 'w')); print(len(res))
