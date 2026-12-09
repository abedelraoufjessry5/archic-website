"""MG16: flexible connector, two connector blocks joined by a black cable (picture + drawing)."""
from products.b_acc import *

SERIES = 'MG'
RIG = {"height": 45, "light": False, "aperture": {"y": 0, "r": 7}, "explode": {}}
VARIANTS = {'MG16': dict()}


def build():
    L, W, H, span = 40, 14, 12, 150
    p = block(L, W, H, x=-span / 2) + block(L, W, H, x=span / 2)
    pts = arc_pts([-span / 2 + L / 2, -H / 2, 0], [span / 2 - L / 2, -H / 2, 0], 32, axis=1)
    p += tube(pts, 2.4, 'black')
    return p
