"""MGU25B: driver connector box 55*32*17 mm with a 30 cm wire (picture: black box with a stepped base, cable out of the side)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 17, "light": False, "aperture": {"y": 0, "r": 16}, "explode": {"cable": [30, 0, 0]}}
VARIANTS = {'MGU25B': {}}
def build():
    top = slab(rrect(55, 32, 1.0), -13, 0, 'black')
    low = slab(rrect(51, 28, 0.5), -17, -13, 'black')
    pts = [[27.5, -6, 0]] + [[27.5 + 95 * math.sin(t), -6 + 95 * (1 - math.cos(t)), -20 * math.sin(t)] for t in [i * math.pi / 2 / 10 for i in range(1, 11)]]
    pts += [[pts[-1][0], pts[-1][1] + y, pts[-1][2]] for y in (60, 110)]   # about 300 mm of cable in all
    return [top, low] + grp(cable(pts, 2.2), 'cable')
