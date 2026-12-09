"""SIMON Classic SM139 20 mm magnetic track wireless audio speaker 20W, D65 x 75 mm, black.
Picture: rectangular track adapter on top, a short neck, a black round speaker body (axis horizontal) whose front face
carries a blue ring. Adapter size from the picture proportions. Modelled turned over (adapter at the bottom)."""
from lib import grp, lathe
from products._g_common import box, flip, shift, ymax, rot

SERIES = 'SM'
RIG = {"height": 107, "light": False, "aperture": {"y": 0, "r": 32}, "explode": {"adapter": [0, -15, 0]}}
VARIANTS = {'SM139': dict()}


def build():
    D, L = 65, 75
    R = D / 2
    Ad, Ah, Aw = 100, 26, 22                        # adapter: about 1.5 x the body diameter long (picture)
    neck = 6
    # installed orientation: adapter on top (y from 0 down to -Ah), body below, axis along +z (front faces +z)
    ad = box([Ad, Ah, Aw], [0, -Ah / 2, 0], 'black')
    nk = lathe([(0, -Ah), (8, -Ah), (8, -Ah - neck - 2), (0, -Ah - neck - 2)], 'black', seg=24)
    yc = -Ah - neck - R
    shell = lathe([(0, -L / 2), (R, -L / 2), (R, L / 2), (0, L / 2)], 'black', seg=64)
    ring = lathe([(R * 0.55, L / 2 + 0.2), (R * 0.68, L / 2 + 0.2)], 'g_bluering', seg=64)
    body = [shell, ring]
    rot(body, 90, [1, 0, 0]); shift(body, [0, yc, 0])
    parts = [ad, nk] + body
    grp([ad], 'adapter')
    flip(parts); shift(parts, [0, -ymax(parts), 0])
    return parts
