"""MG6 / MG130: 90 deg ceiling-to-ceiling L corner for the 20 mm 27x52 track (same picture/drawing). L joining plate with holes in the base slot.
arm = SIZE column value (outer size of the body); the cross-section is the matching track drawing."""
from products.b_mg import corner_cc, corner_cw

SERIES = 'MG'
RIG = {"height": 53, "light": False, "aperture": {"y": 0, "r": 10}, "explode": {"plate": [0, -15, 0]}}
VARIANTS = {'MG6': dict(arm=80), 'MG130': dict(arm=80)}


def build(arm=80):
    return corner_cc('MG1', arm, plate='L')
