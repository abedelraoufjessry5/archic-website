"""MGU22: round puck head D85, 35 thick, on an arm with a block adapter; total 105 mm (picture). Arm modelled straight."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 105, "light": True, "aperture": {"y": 0, "r": 14}, "explode": {"emit": [0, 12, 0], "adapter": [0, -20, 0]}}
VARIANTS = {c: {} for c in ('MGU22B', 'MGU22B3', 'MGU22B4')}
def build():
    R = 42.5
    puck = lathe([(0, -35), (R - 2, -35), (R, -33), (R, -1), (R - 1, 0), (24, 0), (24, -2), (22, -2), (22, 0), (16, 0), (12, -8), (0, -8)], 'black', seg=72)
    inner = lathe([(16, 0), (12, -8)], 'black_in', seg=48)
    lens = cyl([0, -8, 0], [0, -7.2, 0], 12, 'lens', 32)
    arm = cyl([0, -85, 0], [0, -35, 0], 7, 'black', 20)
    ad = [box(-20, 20, -105, -88, -12, 12, 'black'), box(-12, 12, -88, -85, -9, 9, 'black')]
    return [puck, inner, arm] + grp([lens], 'emit') + grp(ad, 'adapter')
