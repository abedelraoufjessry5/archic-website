"""MGU36B: ceiling bracket to hold the belt, 50*36.5*7 mm: black rectangular frame with a slit along one short side (picture)."""
from shapely.geometry import box as sb
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 7, "light": False, "aperture": {"y": 0, "r": 18}, "explode": {}}
VARIANTS = {'MGU36B': {}}
def build():
    fr = sb(-18.25, -25, 18.25, 25).difference(sb(-14.25, -21, 14.25, 17))
    fr = fr.difference(sb(-14.25, 19.2, 18.3, 20.6))          # slit in the bottom bar, open on one side
    return [slab(fr, -7, 0, 'black')]
