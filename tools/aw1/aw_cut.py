# ARCHI WAY switch photos: one isnet pass on a reduced copy, mask applied to the full photo, exposure lifted (one gain), 1200 canvas.
import json, os, sys, numpy as np, cv2
from PIL import Image, ImageOps, ImageFilter
from rembg import remove, new_session
S = new_session('isnet-general-use'); D = '/mnt/user-data/uploads/بلك سيويج ارجي/DSC%05d.JPG'
fr = json.load(open('/home/claude/aw_frames_order.json')); os.makedirs('cut', exist_ok=True)
for f in fr:
    out = f'cut/{f}.webp'
    if os.path.exists(out): continue
    try:
        im = ImageOps.exif_transpose(Image.open(D % f)).convert('RGB'); W, H = im.size
        sm = im.resize((W * 1100 // max(W, H), H * 1100 // max(W, H)), Image.LANCZOS)
        m = np.array(remove(sm, session=S, only_mask=True, post_process_mask=False))
        b = (m > 128).astype(np.uint8); n_, lab, st, _ = cv2.connectedComponentsWithStats(b, 8)
        if n_ < 2: print(f, 'empty', flush=True); continue
        big = st[1:, cv2.CC_STAT_AREA].max(); keep = np.zeros_like(b)
        for q in range(1, n_):
            if st[q, cv2.CC_STAT_AREA] >= big * .01: keep[lab == q] = 1
        m = (m * cv2.dilate(keep, np.ones((5, 5), np.uint8))).astype(np.uint8)
        a = cv2.resize(m, (W, H), interpolation=cv2.INTER_CUBIC)
        ys, xs = np.where(a > 20); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        rgb = np.array(im)[y0:y1, x0:x1].astype(np.float32); al = a[y0:y1, x0:x1]
        lum = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2])[al > 200]
        gain = float(np.clip(242 / max(np.percentile(lum, 97), 1), 1.0, 1.5)); rgb = np.clip(rgb * gain, 0, 255).astype(np.uint8)
        p = Image.fromarray(np.dstack([rgb, al]), 'RGBA'); k = 1040 / max(p.size)
        p = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
        r = p.convert('RGB').filter(ImageFilter.UnsharpMask(radius=1.0, percent=40, threshold=2)); r.putalpha(p.getchannel('A'))
        c = Image.new('RGBA', (1200, 1200), (0, 0, 0, 0)); c.paste(r, ((1200 - r.width) // 2, (1200 - r.height) // 2), r)
        c.save(out, 'WEBP', quality=90, method=4); print(f, round(gain, 2), flush=True)
    except Exception as e: print(f, 'ERR', e, flush=True)
print('ALL DONE', flush=True)
