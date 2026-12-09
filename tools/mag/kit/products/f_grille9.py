"""MGU44: grille light L265*W34*H60 mm: black body, a row of round cells on the light face, small adapters at both ends
on the back (picture)."""
from shapely.geometry import Point
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 60, "light": True, "aperture": {"y": 0, "r": 15}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {'MGU44B3': {}, 'MGU44B4': {}}
def build():
    L, W, n = 265.0, 34.0, 9; pitch = (L - 10) / n
    face = rrect(L, W, 1.0); emit = []; parts = []
    for i in range(n):
        cx = -L / 2 + 5 + pitch * (i + 0.5); face = face.difference(Point(cx, 0).buffer(9, quad_segs=8))
        emit.append(cyl([cx, -8, 0], [cx, -7.3, 0], 6, 'lens', 24))
        parts.append(cyl([cx, -8.6, 0], [cx, -8, 0], 9, 'black_in', 24))
    parts += [slab(face, -3, 0, 'black'), box(-L / 2, L / 2, -50, -3, -W / 2, W / 2, 'black')]
    ad = [box(s * L / 2 - (22 if s > 0 else 0), s * L / 2 + (22 if s < 0 else 0), -60, -50, -12, 12, 'black') for s in (-1, 1)]
    return parts + grp(emit, 'emit') + grp(ad, 'adapter')
