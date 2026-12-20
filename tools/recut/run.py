# Cut every job's picked frames from the raw DSC photos (no drawing, no generation: backdrop removed only).
import json, os, sys, time, numpy as np, cv2
from PIL import Image, ImageOps
from rembg import remove, new_session
S = new_session('isnet-general-use')
D = ['/mnt/user-data/uploads/ايتمات ارجي جديد/DSC%05d.JPG', '/mnt/user-data/uploads/ارجي ايتمات/DSC%05d.JPG']
def mask(im): return np.array(remove(im, session=S, only_mask=True, post_process_mask=False))
def path(f):
    for d in D:
        if os.path.exists(d % f) and os.path.getsize(d % f) > 100000: return d % f
def cut(src, out):
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB'); W, H = im.size
    sm = im.resize((W // 4, H // 4), Image.LANCZOS); m = mask(sm); ys, xs = np.where(m > 128)
    if len(xs) == 0: return 'empty'
    x0, x1, y0, y1 = xs.min() * 4, xs.max() * 4, ys.min() * 4, ys.max() * 4
    pad = int(max(x1 - x0, y1 - y0) * .06)
    x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad)
    crop = im.crop((x0, y0, x1, y1)); s = 2048 / max(crop.size)
    cw = crop.resize((round(crop.width * s), round(crop.height * s)), Image.LANCZOS) if s < 1 else crop
    a = cv2.resize(mask(cw), crop.size, interpolation=cv2.INTER_CUBIC)
    b = (a > 128).astype(np.uint8); n_, lab, st, _ = cv2.connectedComponentsWithStats(b, 8)
    if n_ < 2: return 'empty'
    keep = np.zeros_like(b); big = st[1:, cv2.CC_STAT_AREA].max()
    for i in range(1, n_):
        if st[i, cv2.CC_STAT_AREA] > big * .004: keep[lab == i] = 1
    a = (a * cv2.dilate(keep, np.ones((9, 9), np.uint8))).astype(np.uint8)
    ys, xs = np.where(a > 20); rgba = np.dstack([np.array(crop), a])
    p = Image.fromarray(rgba, 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    src_px = max(p.size)
    k = 1040 / max(p.size); p = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
    c = Image.new('RGBA', (1200, 1200), (0, 0, 0, 0)); c.paste(p, ((1200 - p.width) // 2, (1200 - p.height) // 2), p)
    c.save(out, 'WEBP', quality=90, method=4); return src_px
jobs = json.load(open('jobs.json')); done = json.load(open('done.json')) if os.path.exists('done.json') else {}
pending = [(i, n, f) for i, j in jobs.items() for n, f in enumerate(j['frames'], 1) if f'{i}/{n}' not in done and f > 5000]
t0 = time.time()
while pending and time.time() - t0 < 3 * 3600:
    nxt = []
    for i, n, f in pending:
        src = path(f)
        if not src: nxt.append((i, n, f)); continue
        os.makedirs(f'out/{i}', exist_ok=True)
        try: r = cut(src, f'out/{i}/{n}.webp')
        except Exception as e: r = 'ERR ' + str(e)[:80]
        done[f'{i}/{n}'] = {'frame': f, 'r': r}; json.dump(done, open('done.json', 'w'))
        print(i, n, f, r, flush=True)
    if len(nxt) == len(pending): time.sleep(20)
    pending = nxt
print('ALL DONE', len(done), flush=True)
