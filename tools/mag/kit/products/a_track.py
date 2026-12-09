"""LF01: magnetic loft track 13*19 mm (suspended), double-sided H section from the list drawing."""
import math
from shapely.geometry import box as sbox
from shapely.ops import unary_union
from lib import grp, rbox
from products._a_common import extrude_x, FIN

SERIES = 'LF'
RIG = {"height": 19, "light": False, "aperture": {"y": 0, "r": 4}, "explode": {}}
VARIANTS = {
    'LF01B': dict(length=600, finish='black'),     # real length 3000 mm: 600 mm piece of the section
    'LF01GD': dict(length=1000, finish='gold'),    # real length 1000 mm
}

W, H = 13.0, 19.0          # SIZE column / drawing
T = 1.2                     # wall

def section():
    s = [sbox(-W / 2, -H, -W / 2 + T, 0), sbox(W / 2 - T, -H, W / 2, 0)]            # side walls
    for y in (0.0, -H):                                                              # lips, top and bottom slot (opening ~8)
        y0, y1 = (y - 1.0, y) if y == 0 else (y, y + 1.0)
        s += [sbox(-W / 2, y0, -3.9, y1), sbox(3.9, y0, W / 2, y1)]
    s += [sbox(-W / 2, -9.0, W / 2, -8.3), sbox(-W / 2, -10.7, W / 2, -10.0)]         # double centre web
    return unary_union(s)

def build(length=600, finish='black'):
    parts = [extrude_x(section(), length, FIN[finish])]
    # four conductors 2.45*0.6 (two in each channel, on the inner wall faces)
    for sx in (-1, 1):
        for yc in (-4.2, -14.8):
            parts.append(rbox([length - 1, 2.45, 0.6], [0, yc, sx * (W / 2 - T - 0.3)], 'copper'))
    return parts
