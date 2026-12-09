"""35 mm track box lights, W34 x H50.5 (drawing: 50.5 body, 100 mm adapter centred on top).
MG22/MG104/MG161 (L265, 12W) and MG23/MG105/MG162 (L530, 24W): white diffuser face (picture).
MG24/MG107/MG163 (L135, 10W, 5 cells) and MG25/MG108/MG164 (L270, 20W, 10 cells): square grille cells (picture)."""
import math
import numpy as np, trimesh
from lib import tv, grp
from products._d_common import cut, box

SERIES = 'MG'
RIG = {"height": 58.5, "light": True, "aperture": {"y": 0, "r": 15}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {}
for c in ('MG22', 'MG104', 'MG161'): VARIANTS[c] = dict(length=265, cells=0)
for c in ('MG23', 'MG105', 'MG162'): VARIANTS[c] = dict(length=530, cells=0)
for c in ('MG24', 'MG107', 'MG163'): VARIANTS[c] = dict(length=135, cells=5)
for c in ('MG25', 'MG108', 'MG164'): VARIANTS[c] = dict(length=270, cells=10)

def build(length=265, cells=0):
    W, H = 34.0, 50.5
    body = tv(box([length, H, W], [0, -H / 2, 0]), 'black')
    ad = tv(box([100, 8, 16], [0, -H - 4, 0]), 'black')              # adapter 100 mm (drawing), centred
    if cells == 0:
        rim = 1.5
        body = cut(body, [box([length - 2 * rim, 2.0, W - 2 * rim], [0, -0.5, 0])], 'black')
        opal = tv(box([length - 2 * rim, 0.8, W - 2 * rim], [0, -1.1, 0]), 'opal')
        return [body] + grp([opal], 'emit') + grp([ad], 'adapter')
    wall, end, depth = 3.0, 3.0, 17.0                                    # cell band ~17 mm deep (drawing)
    pitch = (length - 2 * end + wall) / cells; op = pitch - wall
    xs = [-(cells - 1) * pitch / 2 + i * pitch for i in range(cells)]
    body = cut(body, [box([op, depth + 1, W - 2 * wall], [x, -depth / 2 + 0.5, 0]) for x in xs], 'black')
    floor = [tv(box([op, 0.4, W - 2 * wall], [x, -depth + 0.2, 0]), 'black_in') for x in xs]
    lens = [tv(box([min(op - 8, 14), 0.6, 9], [x, -depth + 0.7, 0]), 'lens') for x in xs]   # small LED lens deep in each cell
    return [body] + floor + grp(lens, 'emit') + grp([ad], 'adapter')
