# Official Simon photos on a light/grey or gradient backdrop -> transparent cut-outs.
# Background = flood fill from every border pixel with a small floating tolerance (follows gradients),
# then the alpha edge is softened a little. Usage: cut2.py src.png dst.webp [tol] [crop x0,y0,x1,y1]
import sys, numpy as np, cv2
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
tol = int(sys.argv[3]) if len(sys.argv) > 3 else 3
im = np.asarray(Image.open(src).convert('RGB')).copy()
if len(sys.argv) > 4:
    x0, y0, x1, y1 = map(int, sys.argv[4].split(',')); im = im[y0:y1, x0:x1].copy()
h, w = im.shape[:2]
work = cv2.bilateralFilter(im, 5, 20, 5)
mask = np.zeros((h + 2, w + 2), np.uint8)
flags = 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8)
pts = [(x, 0) for x in range(0, w, 3)] + [(x, h - 1) for x in range(0, w, 3)] + [(0, y) for y in range(0, h, 3)] + [(w - 1, y) for y in range(0, h, 3)]
for (x, y) in pts:
    if mask[y + 1, x + 1]: continue
    cv2.floodFill(work, mask, (x, y), 0, (tol,) * 3, (tol,) * 3, flags)
bg = mask[1:-1, 1:-1]
fg = (bg == 0).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
keep = np.zeros_like(fg)
if n > 1:
    big = st[1:, cv2.CC_STAT_AREA].max()
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= max(400, big * 0.02): keep[lab == i] = 1
# fill holes inside the product (closed interior areas that matched the backdrop colour)
ff = keep.copy() * 255; hm = np.zeros((h + 2, w + 2), np.uint8); cv2.floodFill(ff, hm, (0, 0), 128)
keep[ff == 0] = 1
a = cv2.GaussianBlur(cv2.erode(keep * 255, np.ones((2, 2), np.uint8)), (0, 0), 0.8)
out = Image.fromarray(np.dstack([im, a]), 'RGBA')
bb = out.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
out = out.crop(bb); out.thumbnail((700, 700), Image.LANCZOS)
out.save(dst, 'WEBP', quality=88); print(dst, out.size)
