"""SIMON Ultra SMU27B magnetic geometric ambient light 7W, D120 x 180 mm, 240 deg, black.
Picture: white opal globe (D120) with a black cap over its upper part, cap tilted to one side, a short round stem up to
the track adapter block. The track drawn in the picture is not part of this product and is left out.
Hangs: adapter at the top (y=0), globe below. Stem and adapter sizes from the picture proportions."""
from lib import grp, lathe, cyl, ball
from products._g_common import box, rot, shift
import math

SERIES = 'SMU'
RIG = {"height": 180, "light": True, "hang": True, "aperture": {"y": -150, "r": 50}, "explode": {"emit": [0, -15, 0], "adapter": [0, 15, 0]}}
VARIANTS = {'SMU27B': dict()}


def build():
    D, H = 120, 180
    R = D / 2
    yc = -H + R                                        # globe centre
    globe = lathe([(R * math.sin(math.radians(a)), -R * math.cos(math.radians(a))) for a in range(0, 181, 6)], 'opal', seg=64)
    cap = lathe([(R * 1.01 * math.sin(math.radians(a)), R * 1.01 * math.cos(math.radians(a))) for a in range(0, 76, 5)], 'black', seg=64)
    rot([cap], 25, [0, 0, 1])
    xg = R * math.sin(math.radians(25))               # globe sits off to one side so the cap top is under the stem (picture)
    shift([globe, cap], [xg, yc, 0])
    al, ah, aw = 45, 16, 24
    stem = cyl([0, -ah, 0], [0, yc + R * math.cos(math.radians(25)) - 2, 0], 10, 'black', 24)   # vertical stem (picture)
    ad = box([al, ah, aw], [0, -ah / 2, 0], 'black')
    return [cap, stem] + grp([globe], 'emit') + grp([ad], 'adapter')
