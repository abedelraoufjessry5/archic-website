"""MGU40B: BT-AD1 adapter 38.5*36*10.5 mm with a cable and red/blue wire ends for an external power supply (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 10.5, "light": False, "aperture": {"y": 0, "r": 17}, "explode": {"cable": [-20, 0, 0]}}
VARIANTS = {'MGU40B': {}}
def build():
    low = slab(rrect(38.5, 36, 1.5), -10.5, -7, 'black')
    core = slab(rrect(32, 30, 1.0), -7, -3.5, 'black')
    top = slab(rrect(36, 34, 2.0), -3.5, 0, 'black')
    c = cable([[-19, -5, 0], [-170, -5, 0]], 2.6)
    w = [cyl([-170, -5, -1.2], [-200, -5, -1.2], 0.9, 'f_red', 8), cyl([-170, -5, 1.2], [-200, -5, 1.2], 0.9, 'f_blue', 8),
         cyl([-200, -5, -1.2], [-205, -5, -1.2], 0.5, 'copper', 6), cyl([-200, -5, 1.2], [-205, -5, 1.2], 0.5, 'copper', 6)]
    return [low, core, top] + grp(c + w, 'cable')
