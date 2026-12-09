"""MGU10 / MGU21: grille linear light L*32*20 mm: two modules with 2 rows x 6 round cells each (24 cells, picture),
on a slightly longer base."""
from shapely.geometry import Point
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 20, "light": True, "aperture": {"y": 0, "r": 14}, "explode": {"emit": [0, 10, 0]}}
VARIANTS = {}
for c in ('MGU10B', 'MGU10B3', 'MGU10B4'): VARIANTS[c] = dict(length=240, finish='black')
VARIANTS['MGU10W3'] = dict(length=240, finish='white')
for c in ('MGU21B', 'MGU21B3', 'MGU21B4'): VARIANTS[c] = dict(length=468, finish='black')
def build(length=240, finish='black'):
    L, W = length, 32.0
    base = box(-L / 2, L / 2, -20, -12, -W / 2, W / 2, finish)
    Lt = L - 12; half = Lt / 2; pitch = half / 6; r = min(4.0, 0.21 * pitch * 2)
    parts = [base]; emit = []
    for sx in (-1, 1):
        x0, x1 = (-half, -0.4) if sx < 0 else (0.4, half)
        poly = rrect(x1 - x0, W - 2, 0.0, cx=(x0 + x1) / 2)
        for i in range(6):
            cx = x0 + pitch * (i + 0.5) if sx < 0 else x0 + pitch * (i + 0.5) - 0.4
            for cz in (-6.5, 6.5):
                poly = poly.difference(Point(cx, cz).buffer(r, quad_segs=6))
                emit.append(cyl([cx, -3.4, cz], [cx, -3.0, cz], r * 0.8, 'lens', 16))
        parts.append(slab(poly, -2, 0, finish))
        parts.append(box(x0, x1, -12, -2, -(W - 2) / 2, (W - 2) / 2, finish))
        parts.append(box(x0, x1, -2.6, -2.0, -(W - 2) / 2 + 0.5, (W - 2) / 2 - 0.5, 'black_in'))
    return parts + grp(emit, 'emit')
