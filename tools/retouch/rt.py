"""ARCHIC photo retouch helpers.

Rules: the originals are never written. Every result goes to /home/claude/retouch/out/.
The product's shape must not change. Prefer, in this order:
  1. removing things (alpha -> 0) that are not the product,
  2. restoring the product from the REAL camera photo (raw JPG) where the cut-out erased it,
  3. inpainting (LaMa) only small areas such as tape, dust or a speck, never to invent a part.

Usage:
    import sys; sys.path.insert(0, '/home/claude/retouch'); from rt import *
    im = load(1449)                          # catalog cut-out, RGBA numpy uint8 (full res)
    box = check_box_to_cat('01449_...', view=3, box=[x0,y0,x1,y1])   # review box -> catalog px
    preview(im, box, 'p.jpg', pad=80)        # zoomed crop on grey, to LOOK at with Read
    im2 = remove_floating(im, box)           # drop alpha islands lying inside box
    raw = raw_in_cat(1449)                   # real photo warped onto the catalog canvas (RGB)
    im2 = inpaint(im2, mask)                 # LaMa fill of RGB where mask (bool HxW) is True
    save(1449, im2, note='removed 2 stray specks')   # writes out/DSC01449.png + web copy
    before_after(1449, [box], 'ba.jpg')      # original vs retouched, full + zoomed crops
"""
import os, json, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import cv2

UP = '/mnt/user-data/uploads'
OUT = '/home/claude/retouch/out'
os.makedirs(OUT, exist_ok=True); os.makedirs(f'{OUT}/web', exist_ok=True); os.makedirs(f'{OUT}/ba', exist_ok=True)
BG = (236, 235, 231)


def cat_path(n):
    for d in ['ARCHIC - New Cutouts/Catalog', 'ARCHIC - Local Cutouts/Catalog']:
        p = f'{UP}/{d}/DSC{n:05d}.png'
        if os.path.exists(p): return p


def web_path(n):
    for d in ['ARCHIC - New Cutouts--Web', 'Web']:
        p = f'{UP}/{d}/DSC{n:05d}.png'
        if os.path.exists(p): return p


def raw_path(n):
    for d in ['ايتمات ارجي جديد', 'ارجي ايتمات']:
        p = f'{UP}/{d}/DSC{n:05d}.JPG'
        if os.path.exists(p): return p


def load(n):
    return np.asarray(Image.open(cat_path(n)).convert('RGBA')).copy()


def current(n):
    """latest retouched version if any, else the original catalog cut-out"""
    p = f'{OUT}/DSC{n:05d}.png'
    return np.asarray(Image.open(p).convert('RGBA')).copy() if os.path.exists(p) else load(n)


_meta = None
def meta(slug):
    global _meta
    if _meta is None:
        _meta = {}
        for f in sorted(glob.glob('/home/claude/real/defects/d*.json')):
            if f.endswith('_out.json'): continue
            for it in json.load(open(f)): _meta[it['slug']] = it
    return _meta[slug]


def check_box_to_cat(slug, view, box):
    """review box (that view's 600x600 coords) -> catalog pixel box [x0,y0,x1,y1]"""
    n = meta(slug)['frames'][view - 1]
    web = Image.open(web_path(n)).convert('RGBA')
    a = web.getchannel('A').point(lambda v: 255 if v > 18 else 0)
    bx = a.getbbox() or (0, 0) + web.size
    w, h = bx[2] - bx[0], bx[3] - bx[1]
    s = min(900 * 0.84 / w, 900 * 0.84 / h)
    vw, vh = max(1, round(w * s)), max(1, round(h * s))
    ox, oy = (900 - vw) // 2, (900 - vh) // 2
    k = Image.open(cat_path(n)).size[0] / web.size[0]
    out = []
    for i, v in enumerate(box):
        v900 = v * 1.5
        if i % 2 == 0: out.append(((v900 - ox) / s + bx[0]) * k)
        else: out.append(((v900 - oy) / s + bx[1]) * k)
    H, W = Image.open(cat_path(n)).size[1], Image.open(cat_path(n)).size[0]
    return [int(max(0, min(W, out[0]))), int(max(0, min(H, out[1]))), int(max(0, min(W, out[2]))), int(max(0, min(H, out[3])))]


def frame_of(slug, view):
    return meta(slug)['frames'][view - 1]


def on_bg(rgba, bg=BG):
    im = Image.fromarray(rgba, 'RGBA'); b = Image.new('RGB', im.size, bg); b.paste(im, (0, 0), im); return b


def preview(rgba, box=None, path='/tmp/preview.jpg', pad=80, maxw=1400, mark=True):
    """crop around box (or whole image) composited on grey; draws the box in red. Look at it with Read."""
    im = on_bg(rgba)
    if box:
        x0, y0, x1, y1 = box
        c = (max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad))
        im = im.crop(c)
        if mark:
            ImageDraw.Draw(im).rectangle([x0 - c[0], y0 - c[1], x1 - c[0], y1 - c[1]], outline=(230, 30, 30), width=2)
    if im.width > maxw: im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    elif im.width < 600: im = im.resize((600, round(im.height * 600 / im.width)), Image.NEAREST)
    im.save(path, quality=90); return path


def components(rgba, thr=18):
    a = (rgba[..., 3] > thr).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(a, connectivity=8)
    return n, lab, st


def remove_floating(rgba, box, thr=8, keep_largest=True):
    """Set alpha 0 for every alpha island that lies fully inside box and is not the largest island
    (the product body). Returns new array and prints what was removed."""
    out = rgba.copy()
    n, lab, st = components(rgba, thr)
    if n <= 1: return out
    big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    x0, y0, x1, y1 = box; removed = 0
    for i in range(1, n):
        if keep_largest and i == big: continue
        x, y, w, h, area = st[i]
        if x >= x0 and y >= y0 and x + w <= x1 and y + h <= y1:
            out[..., 3][lab == i] = 0; removed += area
    print('removed px', removed)
    return out


def erase(rgba, mask):
    """alpha -> 0 where mask is True (use for leftover background or non-product objects)"""
    out = rgba.copy(); out[..., 3][mask] = 0; return out


_reg = {}
def raw_in_cat(n, debug=False):
    """Real camera photo warped into the catalog canvas (RGB uint8, same size as the catalog PNG).
    Registration: SIFT matches between the cut-out's opaque pixels and the raw JPG, similarity transform."""
    if n in _reg: return _reg[n]
    cat = load(n); raw = cv2.imread(raw_path(n))[:, :, ::-1]
    sc = 1200 / max(cat.shape[:2]); sr = 1600 / max(raw.shape[:2])
    c_small = cv2.resize(cat[..., :3], None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
    m_small = cv2.resize((cat[..., 3] > 128).astype(np.uint8) * 255, None, fx=sc, fy=sc)
    r_small = cv2.resize(raw, None, fx=sr, fy=sr, interpolation=cv2.INTER_AREA)
    sift = cv2.SIFT_create(4000)
    k1, d1 = sift.detectAndCompute(cv2.cvtColor(c_small, cv2.COLOR_RGB2GRAY), cv2.erode(m_small, np.ones((5, 5), np.uint8)))
    k2, d2 = sift.detectAndCompute(cv2.cvtColor(r_small, cv2.COLOR_RGB2GRAY), None)
    mt = cv2.BFMatcher().knnMatch(d1, d2, k=2)
    good = [m for m, nn in mt if m.distance < 0.75 * nn.distance]
    p1 = np.float32([k1[m.queryIdx].pt for m in good]) / sc
    p2 = np.float32([k2[m.trainIdx].pt for m in good]) / sr
    M, inl = cv2.estimateAffinePartial2D(p2, p1, method=cv2.RANSAC, ransacReprojThreshold=4)
    warped = cv2.warpAffine(raw, M, (cat.shape[1], cat.shape[0]), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
    op = cat[..., 3] > 250
    err = np.abs(warped[op].astype(float) - cat[..., :3][op].astype(float)).mean()
    print(f'raw registration DSC{n:05d}: {len(good)} matches, {int(inl.sum())} inliers, mean abs diff on product {err:.1f}')
    _reg[n] = warped
    return warped


def inpaint(rgba, mask, pad=96, maxside=768, feather=3):
    """LaMa inpaint of RGB inside mask (bool HxW). Alpha unchanged unless you change it.
    Works on a crop around the mask; result blended back with a small feather."""
    import torch, fcntl
    torch.set_num_threads(2)
    global _lama
    lk = open('/tmp/lama.lock', 'w'); fcntl.flock(lk, fcntl.LOCK_EX)   # one inpaint at a time (2 CPUs, 7GB RAM)
    if '_lama' not in globals():
        _lama = torch.jit.load('/home/claude/models/big-lama.pt', map_location='cpu').eval()
    out = rgba.copy()
    ys, xs = np.where(mask)
    if len(xs) == 0: return out
    H, W = mask.shape
    x0, x1 = max(0, xs.min() - pad), min(W, xs.max() + pad + 1)
    y0, y1 = max(0, ys.min() - pad), min(H, ys.max() + pad + 1)
    crop = on_bg(rgba[y0:y1, x0:x1])  # transparent parts shown as backdrop grey
    cm = mask[y0:y1, x0:x1].astype(np.uint8)
    s = min(1.0, maxside / max(crop.size))
    w, h = int(round(crop.width * s / 8) * 8) or 8, int(round(crop.height * s / 8) * 8) or 8
    ci = np.asarray(crop.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255
    mi = cv2.resize(cm, (w, h), interpolation=cv2.INTER_NEAREST)
    mi = cv2.dilate(mi, np.ones((5, 5), np.uint8))
    with torch.no_grad():
        r = _lama(torch.from_numpy(ci).permute(2, 0, 1)[None], torch.from_numpy(mi.astype(np.float32))[None, None])[0]
    r = (r.permute(1, 2, 0).numpy() * 255).clip(0, 255).astype(np.uint8)
    fcntl.flock(lk, fcntl.LOCK_UN); lk.close()
    r = cv2.resize(r, (x1 - x0, y1 - y0), interpolation=cv2.INTER_LANCZOS4)
    md = cv2.dilate(cm, np.ones((3, 3), np.uint8)).astype(np.float32)
    if feather: md = cv2.GaussianBlur(md, (0, 0), feather); md = np.clip(md * 1.5, 0, 1)
    md = md[..., None]
    out[y0:y1, x0:x1, :3] = (r * md + out[y0:y1, x0:x1, :3] * (1 - md)).astype(np.uint8)
    return out


def save(n, rgba, note=''):
    """write retouched catalog-res PNG and its web-size copy; log the note"""
    im = Image.fromarray(rgba, 'RGBA'); im.save(f'{OUT}/DSC{n:05d}.png', optimize=False)
    ws = Image.open(web_path(n)).size
    im.resize(ws, Image.LANCZOS).save(f'{OUT}/web/DSC{n:05d}.png')
    log = f'{OUT}/notes.json'
    d = json.load(open(log)) if os.path.exists(log) else {}
    d[f'DSC{n:05d}'] = note; json.dump(d, open(log, 'w'), ensure_ascii=False, indent=1)
    return f'{OUT}/DSC{n:05d}.png'


def before_after(n, boxes, path=None, pad=120):
    """original | retouched: full image row + one zoomed row per box"""
    a, b = load(n), current(n)
    path = path or f'{OUT}/ba/DSC{n:05d}.jpg'
    A, B = on_bg(a), on_bg(b)
    rows = []
    W = 1400
    def pair(ia, ib):
        h = round(ia.height * (W / 2) / ia.width)
        r = Image.new('RGB', (W, h + 6), 'white')
        r.paste(ia.resize((W // 2 - 3, h), Image.LANCZOS), (0, 0)); r.paste(ib.resize((W // 2 - 3, h), Image.LANCZOS), (W // 2 + 3, 0))
        return r
    rows.append(pair(A, B))
    for bx in boxes:
        x0, y0, x1, y1 = bx
        c = (max(0, x0 - pad), max(0, y0 - pad), min(A.width, x1 + pad), min(A.height, y1 + pad))
        rows.append(pair(A.crop(c), B.crop(c)))
    Ht = sum(r.height for r in rows) + 40
    sheet = Image.new('RGB', (W, Ht), 'white'); d = ImageDraw.Draw(sheet)
    d.text((10, 10), f'DSC{n:05d}   BEFORE (left)  |  AFTER (right)', fill=(0, 0, 0))
    y = 40
    for r in rows: sheet.paste(r, (0, y)); y += r.height
    sheet.save(path, quality=88); return path
