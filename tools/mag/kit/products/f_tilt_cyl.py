"""MGU15: round tilting spot, size D54*63*98 mm: round base and a D54 head (63 long) on top, black (picture). Head modelled straight."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 98, "light": True, "aperture": {"y": 0, "r": 20}, "explode": {"emit": [0, 12, 0], "base": [0, -20, 0]}}
VARIANTS = {c: {} for c in ('MGU15B', 'MGU15B3', 'MGU15B4')}
def build():
    R = 27.0
    head = lathe([(0, -63), (R - 4, -63), (R, -58), (R, 0), (20, 0), (20, -3), (12, -10), (0, -10)], 'black', seg=64)
    inner = lathe([(20, -3), (12, -10)], 'black_in', seg=48)
    lens = cyl([0, -10, 0], [0, -9.2, 0], 12, 'lens', 32)
    base = [lathe([(0, -98), (R - 2, -98), (R - 1, -97), (R - 1, -66), (R - 3, -64), (0, -64)], 'black', seg=64),
            cyl([0, -64.5, 0], [0, -63, 0], 21, 'grey_dark', 48)]
    return [head, inner] + grp([lens], 'emit') + grp(base, 'base')
