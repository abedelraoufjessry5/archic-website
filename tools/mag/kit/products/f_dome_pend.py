"""MGU46B3: dome pendant D200*120 mm, black outside, white inside, hanging from two straps (picture). Light at the bottom."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 180, "light": True, "hang": True, "aperture": {"y": 0, "r": 98}, "explode": {"emit": [0, -12, 0], "belt": [0, 20, 0]}}
VARIANTS = {'MGU46B3': {}}
def build():
    a, b = 100.0, 120.0
    out = [(a * math.cos(math.radians(t)), b * math.sin(math.radians(t))) for t in range(0, 91, 5)]
    inn = [((a - 1.5) * math.cos(math.radians(t)), (b - 1.5) * math.sin(math.radians(t))) for t in range(0, 91, 5)]
    shell = lathe(out, 'black', seg=72)
    inner = lathe(inn, 'white_in', seg=72)
    rim = lathe([(a - 1.5, 0), (a, 0)], 'black', seg=72)
    straps = [box(s * 18 - 7, s * 18 + 7, b - 2, b + 60, -1.5, 1.5, 'f_olive') for s in (-1, 1)]
    return [shell, rim] + grp([inner], 'emit') + grp(straps, 'belt')
