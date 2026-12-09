"""MG128: Magnetic track 20 mm, slim 27x28 profile (drawing 27/28). Real length 1000 mm, modelled at 1000 mm (under 1200 mm)."""
import os
from products.b_mg import section_parts

SERIES = 'MG'
RIG = {"height": 28, "light": False, "aperture": {"y": 0, "r": 9.3}, "explode": {}}
VARIANTS = {'MG128': dict(length=1000)}


def build(length=1000):
    if os.environ.get('B_QA'): length = 120          # short piece only for compare.py views
    return section_parts('MG128', -length / 2, length / 2)
