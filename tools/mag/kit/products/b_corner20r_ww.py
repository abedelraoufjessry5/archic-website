"""MG12: wall-to-wall inside connector for the 20 mm winged track, open side on the inside of the corner.
arm = SIZE column value (outer size of the body); the cross-section is the matching track drawing."""
from products.b_mg import corner_cc, corner_cw

SERIES = 'MG'
RIG = {"height": 100, "light": False, "aperture": {"y": 0, "r": 10}, "explode": {"tabs": [0, -15, 0]}}
VARIANTS = {'MG12': dict(arm=100)}


def build(arm=80):
    return corner_cw('MG2', arm, tabs='two')
