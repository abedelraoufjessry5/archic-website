"""MG20: flat black joining plate with four holes (picture + drawing)."""
from products.b_acc import *

SERIES = 'MG'
RIG = {"height": 2, "light": False, "aperture": {"y": 0, "r": 10}, "explode": {}}
VARIANTS = {'MG20': dict()}


def build():
    L, W = 100, 22
    pl = plate_poly(L, W, [-L / 2 + L * f for f in (0.14, 0.38, 0.62, 0.86)], x0=-L / 2, r=2.0, rr=1.5)
    return flat(pl, -2, 2, 'black')
