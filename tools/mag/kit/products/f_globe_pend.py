"""MGU48: globe pendant D150 mm, light tan globe with a small black top cap, hanging from two straps (picture). Light at the bottom."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 215, "light": True, "hang": True, "aperture": {"y": 75, "r": 75}, "explode": {"emit": [0, -15, 0], "belt": [0, 20, 0]}}
VARIANTS = {'MGU48B3': {}, 'MGU48B4': {}}
def build():
    R = 75.0
    globe = lathe([(R * math.sin(math.radians(a)), R - R * math.cos(math.radians(a))) for a in range(0, 181, 5)], 'f_tan', seg=72)
    cap = cyl([0, 2 * R - 4, 0], [0, 2 * R + 3, 0], 29, 'black', 48)
    straps = [box(s * 18 - 6, s * 18 + 6, 2 * R + 3, 2 * R + 65, -1.5, 1.5, 'f_olive') for s in (-1, 1)]
    return [cap] + grp([globe], 'emit') + grp(straps, 'belt')
