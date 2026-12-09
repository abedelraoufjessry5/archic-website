"""MG2: Magnetic track 20 mm with plaster wings (drawing 63/23/31/11/25/47). Real length 1000 mm, modelled at 1000 mm (under 1200 mm)."""
import os
from products.b_mg import section_parts

SERIES = 'MG'
RIG = {"height": 47, "light": False, "aperture": {"y": 0, "r": 11.5}, "explode": {}}
VARIANTS = {'MG2': dict(length=1000)}


def build(length=1000):
    if os.environ.get('B_QA'): length = 120          # short piece only for compare.py views
    return section_parts('MG2', -length / 2, length / 2)
