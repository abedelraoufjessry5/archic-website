"""MS16: connecting plate for recessed track (fixed on the side, connects track A to B), L70xW9.5xH1.0mm, 6 punched tabs (picture).
MS17: connecting plate for track (fixed on the side), L60xW9.5xH1.4mm, 4 round holes (picture/drawing). Steel finish as pictured."""
import math
from shapely.geometry import Point
from lib import rbox
from products._e_common import extrude_y
SERIES = 'MS'
RIG = {"height": 1.4, "light": False, "aperture": {"y": 0, "r": 4}, "explode": {}}
VARIANTS = {'MS16': dict(kind='tabs'), 'MS17': dict(kind='holes', rig={"height": 1.4})}

def build(kind='tabs', rig=None):
    if kind == 'holes':
        L, W, T = 60.0, 9.5, 1.4
        outer = [(-L / 2, -W / 2), (L / 2, -W / 2), (L / 2, W / 2), (-L / 2, W / 2)]
        holes = [list(Point(x, 0).buffer(1.6, 16).exterior.coords)[:-1][::-1] for x in (-22.5, -7.5, 7.5, 22.5)]
        return [extrude_y(outer, T, -T, 'steel', holes)]
    L, W, T = 70.0, 9.5, 1.0
    p = [rbox([L, T, W], [0, -T / 2, 0], 'steel')]
    for i in range(6):                     # 6 punched tongues, slightly raised
        x = (i - 2.5) * 10.5
        p.append(rbox([2.2, 0.6, 3.6], [x, 0.3, 0], 'grey'))
    return p
