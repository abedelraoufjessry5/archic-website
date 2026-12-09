"""MGU12: tube spot head D36 on a stem with a block adapter, size D36*90*145 mm (head 90, total 145). Head modelled straight."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 145, "light": True, "aperture": {"y": 0, "r": 13}, "explode": {"emit": [0, 12, 0], "adapter": [0, -20, 0]}}
VARIANTS = {c: {} for c in ('MGU12B', 'MGU12B3', 'MGU12B4')}
def build():
    R = 18.0
    head = lathe([(0, -90), (R - 1, -90), (R, -89), (R, 0), (R - 2.5, 0), (R - 3, -3), (11, -14), (0, -14)], 'black', seg=48)
    inner = lathe([(R - 3, -3), (11, -14)], 'black_in', seg=48)
    lens = cyl([0, -14, 0], [0, -13.2, 0], 11, 'lens', 32)
    stem = cyl([0, -130, 0], [0, -90, 0], 6, 'black', 20)
    ad = [box(-24, 24, -145, -130, -12, 12, 'black'), box(-20, 20, -131, -128, -9, 9, 'black')]
    return [head, inner, stem] + grp([lens], 'emit') + grp(ad, 'adapter')
