"""MC01: power supply 100W DC48V, L188*W22*H44 (MC list). Picture: long black box with a narrower track-insert strip along its top,
a blue band near one end and a lead coming out of the top at the other end. Shown as in the picture (strip on top)."""
from lib import rbox, cyl, MATS, mat
SERIES = 'MC'
MATS.setdefault('blue', mat('wire_blue', (30, 60, 170), 0.5))
RIG = {"height": 44, "light": False, "aperture": {"y": 0, "r": 4}, "explode": {}}
VARIANTS = {'MC01': {}}

def build():
    L, W, H = 188.0, 22.0, 44.0
    hb = 30.0                                     # lower box / top strip split from the picture proportion
    p = [rbox([L, hb, W], [0, -H + hb / 2, 0], 'black'),
         rbox([L, H - hb, 12], [0, -(H - hb) / 2, 0], 'black'),
         rbox([3, hb + 0.4, W + 0.4], [-L / 2 + 22, -H + hb / 2, 0], 'blue'),
         cyl([L / 2 - 6, 0, 0], [L / 2 - 6, 30, 0], 2.2, 'black', 12)]
    return p
