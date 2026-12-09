"""MG10: 90 deg L corner for the 20 mm winged (recessed) track, wings and contact tabs as in the drawing.
arm = SIZE column value (outer size of the body); the cross-section is the matching track drawing."""
from products.b_mg import corner_cc, corner_cw

SERIES = 'MG'
RIG = {"height": 47, "light": False, "aperture": {"y": 0, "r": 10}, "explode": {"tabs": [0, -15, 0]}}
VARIANTS = {'MG10': dict(arm=100)}


def build(arm=80):
    return corner_cc('MG2', arm, plate='tabs')
