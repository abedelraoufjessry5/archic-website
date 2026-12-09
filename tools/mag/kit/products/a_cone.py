"""LF32B: magnetic module Ф90*102, 7W 24° COB: cone shade with a dark round opening in the wide face, adapter at the narrow end (picture).
Light face up."""
from lib import grp, lathe
from products._a_common import ycyl, window, FIN

SERIES = 'LF'
RIG = {"height": 102, "light": True, "aperture": {"y": -6, "r": 16}, "explode": {"emit": [0, 12, 0]}}
VARIANTS = {'LF32B': dict(finish='black')}

def build(finish='black'):
    f = FIN[finish]
    shade = lathe([(0, -77), (15, -77), (45, -1.5), (44, 0), (19, 0), (19, -6), (0, -6)], f, 64)
    parts = [shade, ycyl(-6, 0.1, 19, 'black_in', 48), ycyl(-102, -77, 12.5, f, 40), window(12.5, -90, 9, 11, 0)]
    return parts + grp([ycyl(-6.5, -5.9, 16, 'lens', 40)], 'emit')
