# Join two viewport captures of one generated image: top at 0, bottom aligned to the image's last row.
# usage: stitch.py top.jpg bottom.jpg out.png [H] [W]
import sys, numpy as np
from PIL import Image
H = int(sys.argv[4]) if len(sys.argv) > 4 else 1024
W = int(sys.argv[5]) if len(sys.argv) > 5 else 1536
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)[:, :W]
b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)[:, :W]
vh = a.shape[0]; off = H - vh
d = np.abs(a[off:] - b[:vh - off]).mean()
out = np.zeros((H, W, 3), np.uint8); out[:vh] = a; out[vh:] = b[vh - off:]
Image.fromarray(out).save(sys.argv[3]); print('overlap diff', round(d, 2), out.shape)
