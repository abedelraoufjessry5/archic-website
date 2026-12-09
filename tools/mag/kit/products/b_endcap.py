"""MG17 / MG18: plain rectangular end caps (35 mm / 20 mm); MG136 / MG137: stepped end caps (35 mm / 20 mm);
MG129: square end cap (20 mm). Outline proportions measured from each code's picture, ring as printed,
tabs/pins on the inner face as in the drawings. Sizes are not given in the list (only the outline ratio is used)."""
from products.b_acc import *

SERIES = 'MG'
RIG = {"height": 6, "light": False, "aperture": {"y": 0, "r": 10}, "explode": {}}
VARIANTS = {'MG17': dict(kind='rect', L=76, W=40, rx=0.62),
            'MG18': dict(kind='rect', L=50, W=28, rx=0.65),
            'MG136': dict(kind='MG136'), 'MG137': dict(kind='MG137'),
            'MG129': dict(kind='sq', rig={"height": 6})}
STEPS = {   # picture pixel columns (x0, x1) -> rows (y0, y1)
    'MG136': ([(12, 26, 83, 189), (25, 119, 62, 211), (118, 256, 29, 244), (255, 341, 18, 255), (340, 398, 33, 242)], 76 / 386, 0.13),
    'MG137': ([(12, 101, 25, 236), (100, 233, 8, 255), (232, 391, 22, 239)], 50 / 379, 0.82),
}


def build(kind='rect', L=50, W=28, rx=0.6, rig=None):
    t = 2.0
    if kind == 'rect':
        poly = R(-L / 2, -W / 2, L / 2, W / 2)
        rc = (-L / 2 + L * rx, 0); rr = W * 0.2
    elif kind == 'sq':
        L, W = 28, 30
        poly = R(-L / 2, -W / 2, L / 2, W / 2); rc = (0, 0); rr = 6
    else:
        steps, sc, rx = STEPS[kind]
        poly = poly_from_steps(steps, sc, None)
        minx, minz, maxx, maxz = poly.bounds; L, W = maxx - minx, maxz - minz
        rc = (minx + L * rx, 0); rr = W * 0.17
    pins = [('tab', -L * 0.25, W * 0.3), ('tab', L * 0.25, -W * 0.3), ('pin', -L * 0.3, -W * 0.3), ('pin', L * 0.3, W * 0.3)]
    return cap(poly, t, rc, rr, pins, 'grey' if kind == 'sq' else 'black')
