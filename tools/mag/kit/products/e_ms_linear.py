"""MS linear lights for MS track, black, 3000K/4000K, CRI>90 (MS list rows 1, 2, 7):
  MS24: 9W, 105 deg, LED 2835, L290*H19*W10mm, opal strip.   MS25: 18W, 105 deg, 2835, L570*H19*W10mm, opal strip.
  MS30: 9W, 60 deg, LED 3030, L290*H19*W10mm, 28 square cells (drawing).
Drawing: bar 10 x 10 with an adapter block (~40 mm long) under each end, total height 19."""
from lib import rbox, grp
from products._e_common import cells_row
SERIES = 'MS'
RIG = {"height": 19, "light": True, "aperture": {"y": 0, "r": 3.5}, "explode": {"emit": [0, 10, 0], "adapter": [0, -12, 0]}}
VARIANTS = {'MS24': dict(L=290, face='opal'), 'MS25': dict(L=570, face='opal'), 'MS30': dict(L=290, face='cells')}

def build(L=290, face='opal'):
    p = [rbox([L, 10, 10], [0, -5, 0], 'black')]
    if face == 'opal':
        emit = [rbox([L - 8, 0.4, 6.5], [0, 0.0, 0], 'opal')]
        cb = []
    else:
        cb, emit = cells_row(28, (L - 12) / 28, 6.0, 0.0)
    ad = [rbox([40, 9, 6], [s * (L / 2 - 20), -14.5, 0], 'black') for s in (-1, 1)]
    return p + cb + grp(emit, 'emit') + grp(ad, 'adapter')
