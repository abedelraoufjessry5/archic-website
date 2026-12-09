"""MGU33B: BT-AD1 adapter without pin board, 38.5*36*10.5 mm: two black plates with a gap and a side latch (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 10.5, "light": False, "aperture": {"y": 0, "r": 17}, "explode": {"lid": [0, 10, 0]}}
VARIANTS = {'MGU33B': {}}
def build():
    low = slab(rrect(38.5, 36, 1.5), -10.5, -7, 'black')
    core = slab(rrect(32, 30, 1.0), -7, -3.5, 'black')
    top = slab(rrect(36, 34, 2.0), -3.5, 0, 'black')
    latch = box(17, 21, -8, -1, 4, 12, 'black')
    return [low, core, latch] + grp([top], 'lid')
