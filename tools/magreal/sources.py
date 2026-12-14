# Pick one source picture per code: native embedded picture where the match is sure, the 600 dpi page crop where the row is a flat raster strip,
# and the crop the 3D was built from where the price list only has a thumbnail (Simon Ultra).
import json, cv2, shutil
m = json.load(open('map.json')); L = json.load(open('/home/claude/magpics/locate.json'))
IDX = {'LF01B': 2, 'LF01GD': 0, 'LF34B': 0, 'LF34GD': 0, 'LF35B': 0, 'LF35GD': 0, 'LF05B': 1, 'LF06B': 1, 'MG78': 0, 'MS55': 0}
FILE = {'LF12GD': 'emb/LF_Loft_Track_Magnetic_GOLD-2-x72.png', 'LF13GD': 'emb/LF_Loft_Track_Magnetic_GOLD-2-x72.png'}
P600 = ['MS16'] + [c for c, v in m.items() if c.startswith('MGU') and not v['cands']]
REF = ['MG15', 'SM179'] + [c for c, v in m.items() if c.startswith('SMU') and not v['cands']]
src = {}
for c, v in m.items():
    if c in FILE: f, k = FILE[c], 'emb'
    elif c in IDX: f, k = v['cands'][IDX[c]]['file'], 'emb'
    elif c in P600:
        b = L[c]; big = cv2.imread('/home/claude/magpics/p600_' + b['page'] + '.png'); x0, y0, x1, y1 = b['box']
        f = f'src/{c}_p600.png'; cv2.imwrite(f, big[y0:y1, x0:x1]); k = 'p600'
    elif c in REF: f, k = '/home/claude/mag/pics/%s.png' % c, 'ref'
    elif v['cands'] and v['cands'][0]['sim'] >= .6: f, k = v['cands'][0]['file'], 'emb'
    else: print('UNSET', c); continue
    im = cv2.imread(f, cv2.IMREAD_UNCHANGED); ref = cv2.imread('/home/claude/mag/pics/%s.png' % c)
    src[c] = dict(file=f, kind=k, size=[im.shape[1], im.shape[0]], ref_size=[ref.shape[1], ref.shape[0]])
json.dump(src, open('sources.json', 'w'), indent=0)
from collections import Counter
print(len(src), Counter(v['kind'] for v in src.values()))
bigger = [c for c, v in src.items() if v['kind'] == 'emb' and max(v['ref_size']) > 1.4 * max(v['size'])]
print('ref much bigger than native:', len(bigger), bigger[:20])
