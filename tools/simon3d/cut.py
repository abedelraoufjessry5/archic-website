# Official Simon product photos on white -> transparent cut-outs (background flood-filled from the borders), webp.
import sys, os, numpy as np, cv2
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'): continue
    im = np.asarray(Image.open(os.path.join(src, f)).convert('RGB')).copy()
    h, w = im.shape[:2]
    near = (im.astype(int).min(2) > 238) & ((im.astype(int).max(2) - im.astype(int).min(2)) < 14)
    m = np.zeros((h + 2, w + 2), np.uint8); bg = np.zeros((h, w), np.uint8)
    nm = near.astype(np.uint8)
    n, lab = cv2.connectedComponents(nm, connectivity=4)
    border = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    for b in border: bg[lab == b] = 255
    a = 255 - bg
    a = cv2.GaussianBlur(cv2.erode(a, np.ones((2, 2), np.uint8)), (0, 0), 0.8)
    out = Image.fromarray(np.dstack([im, a]), 'RGBA'); bb = out.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    out = out.crop(bb); out.thumbnail((700, 700), Image.LANCZOS)
    out.save(os.path.join(dst, f[:-4] + '.webp'), 'WEBP', quality=88)
    print(f, out.size)
