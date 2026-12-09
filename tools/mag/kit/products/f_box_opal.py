"""MGU17: 48*35*60 mm: black box with a frosted round diffuser on top, black adapter under it (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 60, "light": True, "aperture": {"y": 0, "r": 17}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {c: {} for c in ('MGU17B', 'MGU17B3', 'MGU17B4')}
def build():
    bx = slab(rrect(48, 35, 1.0), -55, -20, 'black')
    opal = lathe([(0, -20), (17, -20), (17, -1), (16, 0), (0, 0)], 'opal', seg=64)
    ad = slab(rrect(38, 26, 1.0), -60, -55, 'black')
    return [bx] + grp([opal], 'emit') + grp([ad], 'adapter')
