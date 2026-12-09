"""MG21: small bent metal clip, flat base with two holes and raised long edges (picture)."""
from products.b_acc import *

SERIES = 'MG'
RIG = {"height": 6, "light": False, "aperture": {"y": 0, "r": 10}, "explode": {}}
VARIANTS = {'MG21': dict()}


def build():
    L, W, t, h = 36, 20, 1.5, 5
    base = plate_poly(L, W - 2 * t, [-8, 8], x0=-L / 2, r=2.2)
    p = flat(base, -h, t, 'grey_dark')
    for s in (1, -1):
        p.append(rbox([L, h, t], [0, -h / 2, s * (W / 2 - t / 2)], 'grey_dark'))
    return p
