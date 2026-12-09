"""MGU3B L belt joint 45*45*5 mm: L-shaped black body, two pins out of each arm end (picture)."""
from products._f_joint import joint
SERIES = 'MGU'
RIG = {"height": 5, "light": False, "aperture": {"y": 0, "r": 20}, "explode": {"pins": [0, 6, 0]}}
VARIANTS = {'MGU3B': {}}
def build():
    return joint([('x-', 24.5), ('z+', 24.5)], w=25)
