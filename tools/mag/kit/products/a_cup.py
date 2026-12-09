"""LF26: magnetic module Ф60*125, 12W 30°: wide cylinder with a rounded shoulder up to a narrow neck (adapter), deep recessed lens.
Light face up; neck/adapter at the bottom."""
from lib import grp, lathe, arc, chain
from products._a_common import ycyl, window, FIN

SERIES = 'LF'
RIG = {"height": 125, "light": True, "aperture": {"y": -14, "r": 24}, "explode": {"emit": [0, 14, 0]}}
VARIANTS = {'LF26B': dict(finish='black'), 'LF26GD': dict(finish='gold')}

def build(finish='black'):
    f = FIN[finish]; R, L, RN = 30.0, 125.0, 14.5                    # neck Ф29 (picture: ~0.48 of Ф60)
    import math
    sh = [(RN + (R - RN) * math.cos(math.radians(t)), -72 - 18 * math.sin(math.radians(t))) for t in range(90, -1, -10)]
    prof = [(0, -L), (RN, -L), (RN, -90)] + sh[1:] + [(R, 0), (R - 1.5, 0), (R - 1.5, -14), (0, -14)]
    body = [lathe(prof, f, 64), ycyl(-14, 0.1, R - 1.6, 'black_in', 48), window(RN, -L + 15, 9, 13, 0)]
    return body + grp([ycyl(-14.5, -13.9, R - 5, 'lens', 48)], 'emit')
