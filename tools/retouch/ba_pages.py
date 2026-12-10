"""Owner-facing before/after pages: per frame, full view + zoom on the fixed area, BEFORE | AFTER."""
import sys, json, os
sys.path.insert(0, '/home/claude/retouch')
from rt import *
from PIL import ImageFont

jobs = json.load(open('/home/claude/retouch/jobs.json'))
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f_t, f_s = ImageFont.truetype(F, 24), ImageFont.truetype(F, 20)
W = 1300

def union(bxs):
    return [min(b[0] for b in bxs), min(b[1] for b in bxs), max(b[2] for b in bxs), max(b[3] for b in bxs)]

def card(n):
    A, B = on_bg(load(n)), on_bg(current(n))
    j = jobs[str(n)]
    nums = ','.join(str(d['n']) for d in j['defects'])
    rows = []
    t = Image.new('RGB', (W, 40), (30, 30, 30)); d = ImageDraw.Draw(t)
    d.text((12, 7), f"#{nums}   {j['slug'].split('_')[0]}  (DSC{n:05d})", fill='white', font=f_t)
    d.text((W // 2 + 12, 9), 'قبل  |  بعد' if False else 'BEFORE  |  AFTER', fill=(200, 200, 200), font=f_s)
    rows.append(t)
    # full: crop both to union of their alpha bboxes, so the product fills the frame
    ab = union([Image.fromarray(load(n)[..., 3]).point(lambda v: 255 if v > 18 else 0).getbbox(),
                Image.fromarray(current(n)[..., 3]).point(lambda v: 255 if v > 18 else 0).getbbox()])
    p = 40; ab = [max(0, ab[0] - p), max(0, ab[1] - p), min(A.width, ab[2] + p), min(A.height, ab[3] + p)]
    fa, fb = A.crop(ab), B.crop(ab)
    if n == 1493:
        bb = Image.fromarray(current(n)[..., 3]).point(lambda v: 255 if v > 18 else 0).getbbox()
        bb = [bb[0] - 40, bb[1] - 40, bb[2] + 40, bb[3] + 40]; fb = B.crop(bb)
        fb2 = Image.new('RGB', fa.size, BG); k = min(fa.width / fb.width, fa.height / fb.height); fb = fb.resize((int(fb.width * k), int(fb.height * k)), Image.LANCZOS)
        fb2.paste(fb, ((fa.width - fb.width) // 2, (fa.height - fb.height) // 2)); fb = fb2
    s = min((W // 2 - 6) / fa.width, 340 / fa.height)
    sz = (int(fa.width * s), int(fa.height * s))
    r = Image.new('RGB', (W, sz[1] + 8), 'white'); r.paste(fa.resize(sz, Image.LANCZOS), (0, 4)); r.paste(fb.resize(sz, Image.LANCZOS), (W // 2 + 3, 4)); rows.append(r)
    # zoom on defects
    if j['defects'] and n != 1493:
        u = union([d['cat_box'] for d in j['defects']]); pad = max(60, int(0.25 * max(u[2] - u[0], u[3] - u[1])))
        c = (max(0, u[0] - pad), max(0, u[1] - pad), min(A.width, u[2] + pad), min(A.height, u[3] + pad))
        za, zb = A.crop(c), B.crop(c)
        s = min((W // 2 - 6) / za.width, 420 / za.height, 3)
        sz = (int(za.width * s), int(za.height * s))
        r = Image.new('RGB', (W, sz[1] + 8), 'white'); r.paste(za.resize(sz, Image.LANCZOS), (0, 4)); r.paste(zb.resize(sz, Image.LANCZOS), (W // 2 + 3, 4)); rows.append(r)
    H = sum(x.height for x in rows) + 14
    out = Image.new('RGB', (W, H), 'white'); y = 0
    for x in rows: out.paste(x, (0, y)); y += x.height
    return out

def pages(frames, prefix, per=4):
    os.makedirs(os.path.dirname(prefix), exist_ok=True)
    cards = [card(n) for n in frames]
    outs = []
    for i in range(0, len(cards), per):
        cs = cards[i:i + per]; H = sum(c.height for c in cs)
        pg = Image.new('RGB', (W, H), 'white'); y = 0
        for c in cs: pg.paste(c, (0, y)); y += c.height
        p = f'{prefix}_{i // per + 1:02d}.jpg'; pg.save(p, quality=86); outs.append(p)
    print(outs); return outs

if __name__ == '__main__':
    pages([int(x) for x in sys.argv[2:]], sys.argv[1])
