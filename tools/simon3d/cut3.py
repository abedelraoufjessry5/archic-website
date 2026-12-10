# Cut-out with an ML matting model (isnet-general-use) for white products on light-grey backdrops.
# Usage: cut3.py src.png dst.webp [crop x0,y0,x1,y1]
import sys, numpy as np
from PIL import Image
from rembg import remove, new_session
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
if len(sys.argv) > 3: im = im.crop(tuple(map(int, sys.argv[3].split(','))))
s = new_session('isnet-general-use')
out = remove(im, session=s, post_process_mask=True)
a = np.asarray(out.getchannel('A')); out = Image.fromarray(np.dstack([np.asarray(im), a]), 'RGBA')
bb = out.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox(); out = out.crop(bb); out.thumbnail((700, 700), Image.LANCZOS)
out.save(dst, 'WEBP', quality=88); print(dst, out.size)
