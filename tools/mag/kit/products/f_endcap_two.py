"""MGU35B: end cap for single belt, 34*18*14 mm, two parts: base with 3 holes and two end tabs, and a channel cover (picture)."""
from shapely.geometry import Point
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 14, "light": False, "aperture": {"y": 0, "r": 9}, "explode": {"cap": [0, 14, 0]}}
VARIANTS = {'MGU35B': {}}
def build():
    pl = rrect(34, 18, 1.0)
    for x, z in ((-5, -3), (5, -3), (0, 4)): pl = pl.difference(Point(x, z).buffer(1.6, quad_segs=6))
    base = [slab(pl, -14, -11, 'black')] + [box(s * 17 - (3 if s > 0 else 0), s * 17 + (3 if s < 0 else 0), -11, -6, -6, 6, 'black') for s in (-1, 1)]
    cover = [box(-17, 17, -2.5, 0, -9, 9, 'black'), box(-17, 17, -10.5, -2.5, -9, -7, 'black'), box(-17, 17, -10.5, -2.5, 7, 9, 'black')]
    return base + grp(cover, 'cap')
