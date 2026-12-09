"""MG9: 90 deg L-joint for the 35 mm winged (recessed) track.
arm = SIZE column value (outer size of the body); the cross-section is the matching track drawing."""
from products.b_mg import corner_cc, corner_cw

SERIES = 'MG'
RIG = {"height": 72, "light": False, "aperture": {"y": 0, "r": 10}, "explode": {"tabs": [0, -15, 0]}}
VARIANTS = {'MG9': dict(arm=100)}


def build(arm=80):
    return corner_cc('MG4', arm, plate='tabs')
