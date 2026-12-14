# Zoho supplier pictures -> upscale x4 (Real-ESRGAN general, shape unchanged) -> cut out -> 1200x1200 transparent webp in final/<id>/<n>.webp
import sys, os, glob, json, cv2, numpy as np
from PIL import Image
sys.path.insert(0, '/home/claude/magpx'); os.chdir('/home/claude/magpx'); from sr import upscale; os.chdir('/home/claude/zohopics')
from rembg import remove, new_session
sess = new_session('isnet-general-use'); SIDE, PAD = 1200, 80
FORCE = {'3D-CM130G_1': 'ml', '3D-CM062G_1': 'ml', '3D-WM008B_1': 'ml', 'WW005GR3_1': 'ml', '3D-CM127G_1': 'ml', '3D-CM039B_1': 'ml'}
LARGEST = lambda k: k.startswith(('ARC-102', 'ARC-105', '3D-DL001W', '3D-DL006W'))
def flood_mask(bgr, tol):
    a = bgr.astype(int); h, w, _ = a.shape
    bg = np.median(np.array([a[1, 1], a[1, w - 2], a[h - 2, 1], a[h - 2, w - 2]]), axis=0)
    near = (np.abs(a - bg).sum(axis=2) <= tol).astype(np.uint8)
    n, lab = cv2.connectedComponents(near, connectivity=4)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    return ((~(np.isin(lab, list(border)) & (near == 1))).astype(np.uint8) * 255)
log = {}
for f in sorted(glob.glob('src/*.png')):
    k = os.path.basename(f)[:-4]; sid, n = k.rsplit('_', 1)
    bgr = cv2.imread(f); up = upscale(bgr); H, W = up.shape[:2]
    small = up if max(H, W) <= 1600 else cv2.resize(up, None, fx=1600 / max(H, W), fy=1600 / max(H, W), interpolation=cv2.INTER_AREA)
    ml = cv2.resize(np.asarray(remove(Image.fromarray(cv2.cvtColor(small, cv2.COLOR_BGR2RGB)), session=sess, post_process_mask=True).getchannel('A')), (W, H))
    fm = flood_mask(up, 30)
    if FORCE.get(k) == 'ml': al, how = ml, 'ml'
    elif 0.01 < (fm > 128).mean() < 0.85 and ((ml > 128) & (fm > 128)).sum() >= 0.85 * max(1, (ml > 128).sum()): al, how = cv2.GaussianBlur(fm, (5, 5), 0), 'flood'
    else: al, how = ml, 'ml'
    n_, lab, st, _ = cv2.connectedComponentsWithStats((al > 128).astype(np.uint8), connectivity=8)
    if n_ > 2:
        big = st[1:, 4].max(); keep = np.zeros(n_, bool)
        keep[1:] = (st[1:, 4] == big) if LARGEST(k) else (st[1:, 4] >= 0.004 * big)
        km = cv2.dilate(keep[lab].astype(np.uint8), np.ones((7, 7), np.uint8)); al = (al * km).astype(np.uint8)
    rgba = Image.fromarray(np.dstack([cv2.cvtColor(up, cv2.COLOR_BGR2RGB), al]), 'RGBA'); rgba = rgba.crop(rgba.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    kk = (SIDE - 2 * PAD) / max(rgba.size); r = rgba.resize((max(1, round(rgba.width * kk)), max(1, round(rgba.height * kk))), Image.LANCZOS)
    cv = Image.new('RGBA', (SIDE, SIDE), (0, 0, 0, 0)); cv.paste(r, ((SIDE - r.width) // 2, (SIDE - r.height) // 2), r)
    os.makedirs(f'final/{sid}', exist_ok=True); cv.save(f'final/{sid}/{n}.webp', 'WEBP', quality=90)
    log[k] = dict(how=how, native=list(bgr.shape[1::-1])); print(k, how, bgr.shape[1::-1], flush=True)
json.dump(log, open('zbuild.json', 'w'), indent=0)
