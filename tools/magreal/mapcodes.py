# For each code: find its row on the page by the code text, take the embedded picture(s) in that row, and check against the crop the 3D model was built from.
import fitz, json, glob, os, cv2, numpy as np, re
rows = []
for f in sorted(glob.glob('/home/claude/mag/data/*.json')):
    d = json.load(open(f)); rows += d if isinstance(d, list) else d.get('rows', [])
emb = json.load(open('emb.json'))
docs = {os.path.basename(p)[:-4]: fitz.open(p) for p in glob.glob('/home/claude/mag/pages200/*.pdf')}
words = {}  # code -> [(pdf, page, x0,y0,x1,y1)]
for name, doc in docs.items():
    for pno, page in enumerate(doc, 1):
        for w in page.get_text('words'):
            t = re.sub(r'[^A-Za-z0-9]', '', w[4]).upper()
            words.setdefault(t, []).append((name, pno, *w[:4]))
def sig(img):
    if img is None: return None
    if img.ndim == 3 and img.shape[2] == 4:
        a = img[:, :, 3:4].astype(np.float32) / 255; img = (img[:, :, :3] * a + 255 * (1 - a)).astype(np.uint8)
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY) if img.ndim == 3 else img
    m = g < 235; ys, xs = np.where(m)
    if len(xs) < 30: return None
    g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return cv2.resize(g, (96, 96), interpolation=cv2.INTER_AREA).astype(np.float32)
def ncc(a, b):
    if a is None or b is None: return 0
    a = a - a.mean(); b = b - b.mean(); return float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-6))
cache = {}
res = {}
for r in rows:
    c = r['code']; hits = words.get(c.upper(), [])
    ref = sig(cv2.imread('/home/claude/mag/' + r['pic'], cv2.IMREAD_UNCHANGED)) if r.get('pic') else None
    cands = []
    for (name, pno, x0, y0, x1, y1) in hits:
        yc = (y0 + y1) / 2
        for e in emb:
            if e['pdf'] != name or e['page'] != pno or e['w'] > 3000: continue
            bx0, by0, bx1, by1 = e['bbox']
            dy = 0 if by0 - 4 <= yc <= by1 + 4 else min(abs(yc - by0), abs(yc - by1))
            if dy > 40: continue
            if e['file'] not in cache: cache[e['file']] = sig(cv2.imread(e['file'], cv2.IMREAD_UNCHANGED))
            cands.append(dict(file=e['file'], dy=round(dy, 1), w=e['w'], h=e['h'], sim=round(ncc(ref, cache[e['file']]), 3), bbox=e['bbox']))
    cands.sort(key=lambda d: (-d['sim'], d['dy']))
    res[c] = dict(hits=len(hits), cands=cands[:4])
json.dump(res, open('map.json', 'w'), indent=0)
good = [c for c, v in res.items() if v['cands'] and v['cands'][0]['sim'] >= 0.6]
print('codes', len(res), 'no text hit', sum(1 for v in res.values() if not v['hits']), 'no image', sum(1 for v in res.values() if v['hits'] and not v['cands']), 'good>=0.6', len(good))
bad = [(c, v['hits'], v['cands'][0]['sim'] if v['cands'] else None) for c, v in res.items() if c not in good]
print(len(bad)); print(bad[:80])
