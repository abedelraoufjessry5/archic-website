"""MGU2B straight belt joint 30*30*5 mm: black PVC bar across the belt, two pins out of each side (picture)."""
from products._f_joint import joint
SERIES = 'MGU'
RIG = {"height": 5, "light": False, "aperture": {"y": 0, "r": 15}, "explode": {"pins": [0, 6, 0]}}
VARIANTS = {'MGU2B': {}}
def build():
    return joint([('x+', 5), ('x-', 5)], w=30, P=10, s=11, core=(10, 30))
