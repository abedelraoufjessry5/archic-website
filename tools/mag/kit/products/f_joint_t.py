"""MGU4B T belt joint 60*45*5 mm: T-shaped black body, two pins out of each of the 3 ends (picture)."""
from products._f_joint import joint
SERIES = 'MGU'
RIG = {"height": 5, "light": False, "aperture": {"y": 0, "r": 25}, "explode": {"pins": [0, 6, 0]}}
VARIANTS = {'MGU4B': {}}
def build():
    return joint([('x-', 22), ('x+', 22), ('z+', 24.5)], w=25)
