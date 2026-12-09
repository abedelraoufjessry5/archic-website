"""LF05/LF06: surface (ceiling) 48V power supply box, 90*35*255 mm. Plain box read as W90 x H35 (same order as LF34 34*60 = W*H), dark open end."""
from lib import grp, rbox
from products._a_common import FIN

SERIES = 'LF'
RIG = {"height": 35, "light": False, "aperture": {"y": 0, "r": 45}, "explode": {}}
VARIANTS = {'LF05B': dict(finish='black'), 'LF06B': dict(finish='black'),
            'LF05GD': dict(finish='gold'), 'LF06GD': dict(finish='gold')}

def build(finish='black'):
    L, W, H = 255.0, 90.0, 35.0
    return [rbox([L, H, W], [0, -H / 2, 0], FIN[finish]),
            rbox([0.6, H - 4, W - 4], [-L / 2 - 0.05, -H / 2, 0], 'black_in')]
