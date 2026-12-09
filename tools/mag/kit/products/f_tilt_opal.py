"""MGU19: linear head with opal face on a base, small tabs at the base ends (picture). L140, W35 from the size column;
height follows the picture proportion (the size column's 105 does not fit the picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 60, "light": True, "aperture": {"y": 0, "r": 15}, "explode": {"emit": [0, 12, 0], "adapter": [0, -20, 0]}}
VARIANTS = {c: {} for c in ('MGU19B', 'MGU19B3', 'MGU19B4')}
def build():
    L, W, f = 140.0, 35.0, 2.0
    frame = slab(rrect(L, W, 0.8).difference(rrect(L - 2 * f, W - 2 * f)), -1.5, 0, 'black')
    head = box(-L / 2, L / 2, -30, -1.5, -W / 2, W / 2, 'black')
    opal = box(-L / 2 + f, L / 2 - f, -1.5, -0.4, -W / 2 + f, W / 2 - f, 'opal')
    base = box(-L / 2, L / 2, -54, -31, -W / 2, W / 2, 'black')
    tabs = [box(s * L / 2 - (14 if s > 0 else 0), s * L / 2 + (14 if s < 0 else 0), -60, -54, -9, 9, 'black') for s in (-1, 1)]
    return [frame, head, base] + grp([opal], 'emit') + grp(tabs, 'adapter')
