"""MGU31B: connector for ultrathin track and belt, 38.5*36*10.5 mm: black base block with a thinner top plate (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 10.5, "light": False, "aperture": {"y": 0, "r": 17}, "explode": {"plate": [0, 10, 0]}}
VARIANTS = {'MGU31B': {}}
def build():
    base = slab(rrect(38.5, 36, 1.0), -10.5, -3.5, 'black')
    top = slab(rrect(34, 32, 1.0), -3.5, 0, 'black')
    return [base] + grp([top], 'plate')
