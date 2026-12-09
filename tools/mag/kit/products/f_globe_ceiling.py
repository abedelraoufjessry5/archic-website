"""MGU27: opal globe D120 with a black top cap, short stem and block adapter (picture). Hangs below the belt."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 168, "light": True, "hang": True, "aperture": {"y": 60, "r": 60}, "explode": {"emit": [0, -15, 0], "adapter": [0, 20, 0]}}
VARIANTS = {c: {} for c in ('MGU27B', 'MGU27B3', 'MGU27B4')}
def build():
    R = 60.0
    globe = lathe([(R * math.sin(math.radians(a)), R - R * math.cos(math.radians(a))) for a in range(0, 181, 6)], 'opal', seg=64)
    cap = lathe([((R + 1) * math.sin(math.radians(a)), R - (R + 1) * math.cos(math.radians(a))) for a in range(125, 181, 5)], 'black', seg=64)
    stem = cyl([0, 2 * R, 0], [0, 2 * R + 30, 0], 7, 'black', 20)
    ad = [box(-20, 20, 2 * R + 30, 2 * R + 40, -9, 9, 'black'), box(-12, 12, 2 * R + 40, 2 * R + 48, -9, 9, 'black')]
    return [cap, stem] + grp([globe], 'emit') + grp(ad, 'adapter')
