"""MGU18: pendant D69*160 mm, grey body with a gold band and gold inner bezel, hanging on a cable (picture). Light at the bottom."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 260, "light": True, "hang": True, "aperture": {"y": 0, "r": 22}, "explode": {"emit": [0, -12, 0]}}
VARIANTS = {c: {} for c in ('MGU18GR', 'MGU18GR3', 'MGU18GR4')}
def build():
    R = 34.5
    body = lathe([(24, 0), (R - 2, 0), (R, 2), (R, 140), (R - 4, 152), (R - 12, 158.5), (0, 160)], 'f_taupe', seg=64)
    band = lathe([(R, 80), (R + 2.5, 81.5), (R + 2.5, 88.5), (R, 90)], 'gold', seg=64)
    bezel = lathe([(24, 0), (16, 16), (0, 16)], 'gold', seg=64)
    lens = cyl([0, 15.2, 0], [0, 16, 0], 15, 'lens', 32)
    wire = cyl([0, 160, 0], [0, 260, 0], 1.6, 'black', 10)
    return [body, band, bezel, wire] + grp([lens], 'emit')
