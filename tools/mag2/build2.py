# Per source picture: repair the dotted 1-bit transparency some PDF pictures carry, upscale x4 (Real-ESRGAN general), cut the product out,
# centre it on a transparent 1200x1200 canvas -> final/<CODE>.webp. Logs how each one was cut to build.json.
import json, os, sys, cv2, numpy as np
from PIL import Image
import sys as _s; _s.path.insert(0,'/home/claude/sr2'); import rrdb
_NET=rrdb.load('/home/claude/sr2/anime6b.pth',6)
def upscale(bgr):
    return cv2.cvtColor(rrdb.run(_NET, cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)), cv2.COLOR_RGB2BGR)
sys.path.insert(0, '/home/claude/simonpics'); os.chdir('/home/claude/magpx')
from rembg import remove, new_session
sess = new_session('isnet-general-use')
src = json.load(open('sources.json')); os.makedirs('final2', exist_ok=True); os.makedirs('cut', exist_ok=True)
SIDE, PAD = 1200, 80
def fix_alpha(im):
    # 1-bit dithered transparency: take the smooth middle of the dither band, fill dots inside, and extend the product colours
    # a few px outwards so the upscaler never sees the black/white seam; the smooth mask is applied after upscaling.
    a0 = (im[:, :, 3] > 127).astype(np.uint8); rgb = im[:, :, :3].copy(); h, w = a0.shape
    a = (cv2.GaussianBlur(a0.astype(np.float32), (0, 0), 1.6) > 0.5).astype(np.uint8)
    inv = (1 - a).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(inv, connectivity=4)
    for i in range(1, n):
        x, y, bw, bh, ar = st[i]
        if ar <= 30 and x > 0 and y > 0 and x + bw < w and y + bh < h: a[lab == i] = 1
    band = cv2.dilate(a, np.ones((9, 9), np.uint8)) & (1 - a)
    keep = cv2.erode(((a == 1) & (a0 == 1)).astype(np.uint8), np.ones((3, 3), np.uint8)) == 1  # edge ring is dithered: rebuild it from inside
    todo = ((a == 1) & ~keep) | (band == 1)
    if todo.any():
        rgb[~keep] = 0
        rgb = cv2.inpaint(rgb, todo.astype(np.uint8) * 255, 3, cv2.INPAINT_TELEA)
    return rgb, a, cv2.dilate(a, np.ones((9, 9), np.uint8))
def flood_mask(bgr, tol):
    a = bgr.astype(int); h, w, _ = a.shape
    bg = np.median(np.array([a[1, 1], a[1, w - 2], a[h - 2, 1], a[h - 2, w - 2]]), axis=0)
    near = (np.abs(a - bg).sum(axis=2) <= tol).astype(np.uint8)
    n, lab = cv2.connectedComponents(near, connectivity=4)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    return ((~(np.isin(lab, list(border)) & (near == 1))).astype(np.uint8) * 255)
FORCE = json.load(open('force.json')) if os.path.exists('force.json') else {}
BOX = json.load(open('box.json')) if os.path.exists('box.json') else {}
os.makedirs('upc2', exist_ok=True)
log = {}
cache = {}
codes = sys.argv[1:] or list(src)
for c in codes:
    f = src[c]['file']
    if f + str(BOX.get(c)) not in cache or c in FORCE:
        im = cv2.imread(f, cv2.IMREAD_UNCHANGED)
        if im.ndim == 2: im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
        bx = BOX.get(c)
        if bx: h0, w0 = im.shape[:2]; im = im[int(bx[1] * h0):int(bx[3] * h0), int(bx[0] * w0):int(bx[2] * w0)]
        if src[c]['kind'] == 'ref' and im.shape[2] == 3:  # Simon Ultra crops carry a grid of white dots from a dithered cut: take them out
            med = cv2.medianBlur(im, 3); d = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(int) - cv2.cvtColor(med, cv2.COLOR_BGR2GRAY).astype(int)
            im = np.where((d > 35)[:, :, None], med, im)
        own = im.shape[2] == 4 and (im[:, :, 3] < 128).mean() > 0.02
        if own:
            rgb, a, ext = fix_alpha(im); f3 = ext[:, :, None].astype(np.float32)
            bgr = (rgb * f3 + 255 * (1 - f3)).astype(np.uint8)
        else: bgr = im[:, :, :3]; a = None
        ck = 'upc2/' + c + '.png' if (bx or src[c]['kind'] == 'ref') else 'upc2/' + os.path.basename(f)
        if os.path.exists(ck): up = cv2.imread(ck)
        else:
            up = upscale(bgr) if max(bgr.shape[:2]) < 1400 else bgr; cv2.imwrite(ck, up)
        H, W = up.shape[:2]
        mode = FORCE.get(c, '')
        if own:
            a3 = cv2.cvtColor((a * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR)
            al = cv2.cvtColor(upscale(a3), cv2.COLOR_BGR2GRAY); al = cv2.resize(al, (W, H), interpolation=cv2.INTER_CUBIC)
            al = np.clip((al.astype(np.float32) - 128) * 2.2 + 128, 0, 255).astype(np.uint8); how = 'own alpha (SR)'
        else:
            small = up if max(H, W) <= 1600 else cv2.resize(up, None, fx=1600 / max(H, W), fy=1600 / max(H, W), interpolation=cv2.INTER_AREA)
            ml = np.asarray(remove(Image.fromarray(cv2.cvtColor(small, cv2.COLOR_BGR2RGB)), session=sess, post_process_mask=True).getchannel('A'))
            ml = cv2.resize(ml, (W, H), interpolation=cv2.INTER_LINEAR)
            fm = flood_mask(up, int(mode.split(':')[1]) if mode.startswith('flood:') else 24)
            mlc, flc = (ml > 128).mean(), (fm > 128).mean()
            if mode == 'ml': al, how = ml, 'ml (forced)'
            elif mode.startswith('flood'): al, how = cv2.GaussianBlur(fm, (5, 5), 0), 'flood (forced)'
            elif mode == 'whole': al, how = np.full((H, W), 255, np.uint8), 'whole (forced)'
            elif 0.01 < flc < 0.85 and ((ml > 128) & (fm > 128)).sum() >= 0.85 * max(1, (ml > 128).sum()):
                al, how = cv2.GaussianBlur(fm, (5, 5), 0), 'flood'
            else: al, how = ml, 'ml'
        if src[c]['kind'] == 'ref':  # ragged cut on the dotted Simon Ultra crops: smooth the outline
            al = cv2.GaussianBlur(al, (0, 0), 6); al = cv2.GaussianBlur(((al > 140) * 255).astype(np.uint8), (0, 0), 1.2)
        n, lab, st, _ = cv2.connectedComponentsWithStats((al > 128).astype(np.uint8), connectivity=8)
        if n > 2:
            big = st[1:, 4].max(); keep = np.zeros(n, bool); keep[1:] = st[1:, 4] >= 0.004 * big
            km = cv2.dilate(keep[lab].astype(np.uint8), np.ones((7, 7), np.uint8)); al = (al * km).astype(np.uint8)
        rgba = Image.fromarray(np.dstack([cv2.cvtColor(up, cv2.COLOR_BGR2RGB), al]), 'RGBA')
        bb = rgba.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
        rgba = rgba.crop(bb)
        cache[f + str(bx)] = (rgba, how, bgr.shape[1::-1])
    rgba, how, s0 = cache[f + str(BOX.get(c))]
    r = rgba.copy(); k = (SIDE - 2 * PAD) / max(r.size); r = r.resize((max(1, round(r.width * k)), max(1, round(r.height * k))), Image.LANCZOS)  # fill the frame both ways
    cv = Image.new('RGBA', (SIDE, SIDE), (0, 0, 0, 0)); cv.paste(r, ((SIDE - r.width) // 2, (SIDE - r.height) // 2), r)
    cv.save(f'final2/{c}.webp', 'WEBP', quality=90)
    log[c] = dict(src=f, kind=src[c]['kind'], native=list(s0), how=how, product_px=[r.width, r.height])
    print(c, how, s0, '->', r.size, flush=True)
json.dump(log, open('build2.json', 'w'), indent=0)
