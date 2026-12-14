# Real-ESRGAN general x4v3 (SRVGGNetCompact): sharpens/upscales without changing the shape. Denoise strength blends the plain and the denoise weights.
import torch, torch.nn as nn, torch.nn.functional as F, numpy as np, cv2, sys, os, json, time
torch.set_num_threads(2)
class SRVGG(nn.Module):
    def __init__(s, nf=64, nc=32, up=4):
        super().__init__(); s.up = up; b = [nn.Conv2d(3, nf, 3, 1, 1), nn.PReLU(nf)]
        for _ in range(nc): b += [nn.Conv2d(nf, nf, 3, 1, 1), nn.PReLU(nf)]
        b += [nn.Conv2d(nf, 3 * up * up, 3, 1, 1)]; s.body = nn.ModuleList(b); s.ps = nn.PixelShuffle(up)
    def forward(s, x):
        o = x
        for l in s.body: o = l(o)
        return s.ps(o) + F.interpolate(x, scale_factor=s.up, mode='nearest')
def load(dn=0.5):
    a = torch.load('rg.pth', map_location='cpu')['params']; b = torch.load('rgw.pth', map_location='cpu')['params']
    net = SRVGG(); net.load_state_dict({k: dn * a[k] + (1 - dn) * b[k] for k in a}); return net.eval()
NET = None
def upscale(bgr, dn=0.5):
    global NET
    if NET is None: NET = load(dn)
    x = torch.from_numpy(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)).permute(2, 0, 1).float().div(255)[None]
    with torch.inference_mode(): y = NET(x).clamp(0, 1)[0]
    return cv2.cvtColor((y.permute(1, 2, 0).numpy() * 255 + .5).astype(np.uint8), cv2.COLOR_RGB2BGR)
def to_bgr(im):
    if im.ndim == 2: return cv2.cvtColor(im, cv2.COLOR_GRAY2BGR), None
    if im.shape[2] == 4:
        a = im[:, :, 3]; f = a[:, :, None] / 255.; return (im[:, :, :3] * f + 255 * (1 - f)).astype(np.uint8), a
    return im, None
if __name__ == '__main__':
    src = json.load(open('sources.json')); os.makedirs('up', exist_ok=True)
    codes = sys.argv[1:] or list(src)
    done = {}
    for c in codes:
        f = src[c]['file']; key = os.path.basename(f)
        if key in done: continue
        out = 'up/' + os.path.splitext(key)[0] + '.png'
        if os.path.exists(out): done[key] = out; continue
        im = cv2.imread(f, cv2.IMREAD_UNCHANGED); bgr, a = to_bgr(im); h, w = bgr.shape[:2]
        t = time.time()
        if max(h, w) >= 1400: up = bgr  # already big enough
        else: up = upscale(bgr)
        if a is not None:
            a2 = cv2.resize(a, (up.shape[1], up.shape[0]), interpolation=cv2.INTER_CUBIC); up = np.dstack([up, a2])
        cv2.imwrite(out, up); done[key] = out
        print(c, (w, h), '->', up.shape[1::-1], round(time.time() - t, 1), 's', flush=True)
