"""MGU11: grille head with 5 square cells on a base (picture: head pivots on the base; base has a grey plate and end tabs).
Size 140*35*105 mm. Modelled with the head straight (cells up)."""
from shapely.geometry import Point
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 105, "light": True, "aperture": {"y": 0, "r": 17}, "explode": {"emit": [0, 12, 0], "adapter": [0, -20, 0]}}
VARIANTS = {c: {} for c in ('MGU11B', 'MGU11B3', 'MGU11B4')}
def build():
    L, W = 140.0, 35.0
    n, cw = 5, 22.0; pitch = (L - 8) / n
    face = rrect(L, W, 1.5)
    for i in range(n):
        cx = -L / 2 + 4 + pitch * (i + 0.5); face = face.difference(rrect(cw, cw, 0.0, cx=cx))
    parts = [slab(face, -3, 0, 'black'), box(-L / 2, L / 2, -75, -3, -W / 2, W / 2, 'black')]
    emit = []
    for i in range(n):
        cx = -L / 2 + 4 + pitch * (i + 0.5)
        parts.append(box(cx - cw / 2, cx + cw / 2, -12, -11.4, -cw / 2, cw / 2, 'black_in'))
        emit.append(cyl([cx, -11.4, 0], [cx, -10.6, 0], 5.5, 'lens', 16))
    base = [box(-L / 2, L / 2, -102, -75.6, -W / 2, W / 2, 'black'),
            box(-50, 50, -105, -102, -15.5, 15.5, 'grey')]
    for s in (-1, 1): base.append(box(s * L / 2 - (12 if s > 0 else 0), s * L / 2 + (12 if s < 0 else 0), -105, -102, -10, 10, 'black'))
    return parts + grp(emit, 'emit') + grp(base, 'adapter')
