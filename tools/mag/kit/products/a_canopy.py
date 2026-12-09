"""LF14: ceiling plate (iron), Ф60*30: round cup with a short stem underneath (picture)."""
from products._a_common import ycyl, FIN

SERIES = 'LF'
RIG = {"height": 65, "light": False, "hang": True, "aperture": {"y": -65, "r": 30}, "explode": {}}
VARIANTS = {'LF14B': dict(finish='black'), 'LF14GD': dict(finish='gold')}

def build(finish='black'):
    f = FIN[finish]
    return [ycyl(-30, 0, 30.0, f, 64),            # cup Ф60 x 30 (SIZE)
            ycyl(-65, -30, 5.5, f, 24)]           # stem: Ф11 x 35 from the picture proportions
