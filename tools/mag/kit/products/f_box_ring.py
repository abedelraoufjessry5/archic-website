"""MGU16: 48*35*60 mm: white box with a black ring on top and a grey adapter under it (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 60, "light": True, "aperture": {"y": 0, "r": 14}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {c: {} for c in ('MGU16B', 'MGU16B3', 'MGU16B4')}
def build():
    bx = slab(rrect(48, 35, 1.0), -55, -20, 'white')
    ring = lathe([(13.5, -20), (16, -20), (16, 0), (13.5, 0), (13.5, -20)], 'black', seg=64)
    inner = cyl([0, -20, 0], [0, -13.5, 0], 13.5, 'black_in', 48)
    lens = cyl([0, -13.5, 0], [0, -12.8, 0], 11, 'lens', 40)
    ad = slab(rrect(38, 26, 1.0), -60, -55, 'grey')
    return [bx, ring, inner] + grp([lens], 'emit') + grp([ad], 'adapter')
