"""MG8 / MG131: 90 deg inside corner (ceiling to wall) for the 20 mm 27x52 track (same drawing). Joining plate out of each end.
arm = SIZE column value (outer size of the body); the cross-section is the matching track drawing."""
from products.b_mg import corner_cc, corner_cw

SERIES = 'MG'
RIG = {"height": 80, "light": False, "aperture": {"y": 0, "r": 10}, "explode": {"tabs": [0, -15, 0]}}
VARIANTS = {'MG8': dict(arm=80), 'MG131': dict(arm=80)}


def build(arm=80):
    return corner_cw('MG1', arm, tabs='one')
