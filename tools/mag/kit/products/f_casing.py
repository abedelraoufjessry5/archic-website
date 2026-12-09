"""MGU43B: casing for the power supply, surface on the ceiling, 250*90*45 mm: black rounded-end (stadium) box (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 45, "light": False, "aperture": {"y": 0, "r": 45}, "explode": {}}
VARIANTS = {'MGU43B': {}}
def build():
    return [slab(rrect(250, 90, 44.9), -45, 0, 'black')]
