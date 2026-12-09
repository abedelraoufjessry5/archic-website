"""MGU34B: end cap for single belt, 32*10*8 mm: black sleeve with an opening at one end and a slot along the underside (picture)."""
from shapely.geometry import box as sb
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 8, "light": False, "aperture": {"y": 0, "r": 5}, "explode": {}}
VARIANTS = {'MGU34B': {}}
def build():
    sec = sb(-5, -8, 5, 0).buffer(0)
    sec = sec.difference(sb(-3.6, -6.4, 3.6, -1.4)).difference(sb(-1.0, -8.1, 1.0, -6.3))
    pts = list(sec.exterior.coords)[:-1]
    return [extrude_x(pts, 32, 'black')]
