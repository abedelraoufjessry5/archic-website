# Same as cut.py, but the mask is found on a copy where the flat backdrop is evened out and the
# product's difference from it is boosted (white product on light-grey backdrop). Output pixels are the original photo's.
import numpy as np, cv2
from PIL import Image, ImageOps
import cut as C
def flat_boost(rgb, rough):
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32)
    h, w = g.shape; ys, xs = np.mgrid[0:h, 0:w]; xn, yn = xs / w, ys / h
    bgm = cv2.erode((rough < 40).astype(np.uint8), np.ones((15, 15), np.uint8)) > 0
    terms = [np.ones_like(xn), xn, yn, xn*yn, xn**2, yn**2, xn**2*yn, xn*yn**2, xn**3, yn**3]
    A = np.stack([t[bgm] for t in terms], 1); coef, *_ = np.linalg.lstsq(A, g[bgm], rcond=None)
    bg = sum(c * t for c, t in zip(coef, terms))
    d = g - bg
    e = np.clip(128 + d * 4, 0, 255).astype(np.uint8)
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB)
    return np.dstack([e, e, np.clip(128 + (lab[..., 2].astype(np.int16) - 128) * 3, 0, 255).astype(np.uint8)])
def cut(n, out, dbg=None):
    im = ImageOps.exif_transpose(Image.open(C.SRC % n)).convert('RGB'); W, H = im.size
    sm = im.resize((W // 4, H // 4), Image.LANCZOS); m = C.mask(sm); ys, xs = np.where(m > 128)
    x0, x1, y0, y1 = xs.min() * 4, xs.max() * 4, ys.min() * 4, ys.max() * 4
    pad = int(max(x1 - x0, y1 - y0) * .08)
    x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad)
    crop = im.crop((x0, y0, x1, y1)); s = 1600 / max(crop.size)
    cw = np.array(crop.resize((round(crop.width * s), round(crop.height * s)), Image.LANCZOS))
    rough = C.mask(Image.fromarray(cw))
    rough = np.maximum(rough, cv2.dilate(rough, np.ones((41, 41), np.uint8)))
    enh = flat_boost(cw, rough)
    if dbg: Image.fromarray(enh).save(dbg)
    a = C.mask(Image.fromarray(enh))
    a = cv2.resize(a, crop.size, interpolation=cv2.INTER_CUBIC)
    b = (a > 128).astype(np.uint8); n_, lab, st, _ = cv2.connectedComponentsWithStats(b, 8)
    keep = np.zeros_like(b); big = st[1:, cv2.CC_STAT_AREA].max()
    for i in range(1, n_):
        if st[i, cv2.CC_STAT_AREA] > big * .004: keep[lab == i] = 1
    a = (a * cv2.dilate(keep, np.ones((9, 9), np.uint8))).astype(np.uint8)
    rgba = np.dstack([np.array(crop), a]); ys, xs = np.where(a > 20)
    p = Image.fromarray(rgba, 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    k = 1040 / max(p.size); p = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
    c = Image.new('RGBA', (1200, 1200), (0, 0, 0, 0)); c.paste(p, ((1200 - p.width) // 2, (1200 - p.height) // 2), p)
    c.save(out, 'WEBP', quality=90, method=5); return c
