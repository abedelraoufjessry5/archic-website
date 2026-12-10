"""QC sheet: for given frames, every defect box from jobs.json (plus changed-pixel bbox) before | after, compact."""
import sys, json
sys.path.insert(0, '/home/claude/retouch')
from rt import *

jobs = json.load(open('/home/claude/retouch/jobs.json'))

def changed_boxes(n, min_area=30):
    a, b = load(n), current(n)
    d = (np.abs(a.astype(int) - b.astype(int)).sum(-1) > 6).astype(np.uint8)
    d = cv2.dilate(d, np.ones((25, 25), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(d)
    return [[int(x), int(y), int(x + w), int(y + h)] for x, y, w, h, ar in st[1:] if ar >= min_area]

def sheet(frames, path, W=1300, pad=90):
    rows = []
    for n in frames:
        A, B = on_bg(load(n)), on_bg(current(n))
        boxes = changed_boxes(n)
        # merge with job boxes so we also see untouched defects
        for d in jobs.get(str(n), {}).get('defects', []): boxes.append(d['cat_box'])
        # full view small
        t = Image.new('RGB', (W, 30), (30, 30, 30)); ImageDraw.Draw(t).text((8, 8), f'DSC{n:05d}  {jobs.get(str(n), {}).get("slug", "")[:70]}   before | after', fill='white'); rows.append(t)
        h = 420; fa = A.copy(); fa.thumbnail((W // 2 - 4, h)); fb = B.copy(); fb.thumbnail((W // 2 - 4, h))
        r = Image.new('RGB', (W, max(fa.height, fb.height) + 4), 'white'); r.paste(fa, (0, 0)); r.paste(fb, (W // 2 + 2, 0)); rows.append(r)
        seen = []
        for bx in boxes:
            x0, y0, x1, y1 = bx
            c = (max(0, x0 - pad), max(0, y0 - pad), min(A.width, x1 + pad), min(A.height, y1 + pad))
            if any(abs(c[0] - s[0]) < 40 and abs(c[1] - s[1]) < 40 for s in seen): continue
            seen.append(c)
            ca, cb = A.crop(c), B.crop(c)
            s = min((W // 2 - 4) / ca.width, 360 / ca.height, 4)
            ca = ca.resize((max(1, int(ca.width * s)), max(1, int(ca.height * s))), Image.LANCZOS); cb = cb.resize(ca.size, Image.LANCZOS)
            r = Image.new('RGB', (W, ca.height + 6), 'white'); r.paste(ca, (0, 0)); r.paste(cb, (W // 2 + 2, 0)); rows.append(r)
    H = sum(r.height for r in rows)
    out = Image.new('RGB', (W, H), 'white'); y = 0
    for r in rows: out.paste(r, (0, y)); y += r.height
    out.save(path, quality=85); print(path, out.size)

if __name__ == '__main__':
    sheet([int(x) for x in sys.argv[2:]], sys.argv[1])
