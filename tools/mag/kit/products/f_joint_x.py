"""MGU5B X belt joint 60*60*5 mm: cross-shaped black body, two pins out of each of the 4 ends (picture)."""
from products._f_joint import joint
SERIES = 'MGU'
RIG = {"height": 5, "light": False, "aperture": {"y": 0, "r": 25}, "explode": {"pins": [0, 6, 0]}}
VARIANTS = {'MGU5B': {}}
def build():
    return joint([('x-', 22), ('x+', 22), ('z+', 22), ('z-', 22)], w=25)
