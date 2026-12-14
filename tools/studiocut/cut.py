# Cut a real studio photo (raw DSC, 6000x4000) into a transparent 1200x1200 webp. The photo itself is kept; only the backdrop is removed.
import sys, numpy as np, cv2
from PIL import Image, ImageOps
from rembg import remove, new_session
import os
S = new_session('isnet-general-use')
SRC = '/mnt/user-data/uploads/ارجي ايتمات/DSC%s.JPG'
def mask(im):
    return np.array(remove(im, session=S, only_mask=True, post_process_mask=False))
def cut(n, out):
    im = ImageOps.exif_transpose(Image.open(SRC % n)).convert('RGB')
    W, H = im.size
    sm = im.resize((W // 4, H // 4), Image.LANCZOS)
    m = mask(sm); ys, xs = np.where(m > 128)
    x0, x1, y0, y1 = xs.min() * 4, xs.max() * 4, ys.min() * 4, ys.max() * 4
    pad = int(max(x1 - x0, y1 - y0) * .06)
    x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad)
    crop = im.crop((x0, y0, x1, y1))
    s = 2048 / max(crop.size); cw = crop.resize((round(crop.width * s), round(crop.height * s)), Image.LANCZOS) if s < 1 else crop
    a = mask(cw)
    a = cv2.resize(a, crop.size, interpolation=cv2.INTER_CUBIC)
    # keep the biggest parts only (drop specks on the backdrop)
    b = (a > 128).astype(np.uint8); n_, lab, st, _ = cv2.connectedComponentsWithStats(b, 8)
    keep = np.zeros_like(b)
    big = st[1:, cv2.CC_STAT_AREA].max() if n_ > 1 else 0
    for i in range(1, n_):
        if st[i, cv2.CC_STAT_AREA] > big * .004: keep[lab == i] = 1
    a = (a * cv2.dilate(keep, np.ones((9, 9), np.uint8))).astype(np.uint8)
    rgba = np.dstack([np.array(crop), a])
    ys, xs = np.where(a > 20); bb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    p = Image.fromarray(rgba, 'RGBA').crop(bb)
    k = 1040 / max(p.size); p = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
    c = Image.new('RGBA', (1200, 1200), (0, 0, 0, 0)); c.paste(p, ((1200 - p.width) // 2, (1200 - p.height) // 2), p)
    c.save(out, 'WEBP', quality=90, method=5)
    print(n, 'crop', crop.size, '->', out)
if __name__ == '__main__':
    import os
    jobs = {'ARC-064': ['08574', '08575', '08577'], '3D-08591': ['08591', '08593', '08595']}
    for pid, fr in jobs.items():
        os.makedirs(f'out/{pid}', exist_ok=True)
        for i, n in enumerate(fr, 1): cut(n, f'out/{pid}/{i}.webp')
