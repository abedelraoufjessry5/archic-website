"""MG3: Magnetic track 35 mm, 38x79 profile (drawing 38/35/50/79). Real length 1000 mm, modelled at 1000 mm (under 1200 mm)."""
import os
from products.b_mg import section_parts

SERIES = 'MG'
RIG = {"height": 79, "light": False, "aperture": {"y": 0, "r": 17.5}, "explode": {}}
VARIANTS = {'MG3': dict(length=1000)}


def build(length=1000):
    if os.environ.get('B_QA'): length = 120          # short piece only for compare.py views
    return section_parts('MG3', -length / 2, length / 2)
