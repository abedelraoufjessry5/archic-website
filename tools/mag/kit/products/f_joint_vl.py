"""MGU6B vertical L joint 25*25*30 mm: horizontal leg with 2 pins out, vertical leg with 2 pins up (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 30, "light": False, "aperture": {"y": 0, "r": 12}, "explode": {"pins": [0, 6, 0]}}
VARIANTS = {'MGU6B': {}}
def build():
    W, P = 25.0, 8.0
    base = box(-W / 2, W / 2, -30, -25, -4.5, 12.5, 'black')          # horizontal leg (z -4.5..12.5) + pins to z=-12.5
    vert = box(-W / 2, W / 2, -30, -P, 7.5, 12.5, 'black')            # vertical leg, pins to y=0
    pins = []
    for x in (-8, 8):
        pins += pin([x, -27.5, -4.5], [0, 0, -1], P, 1.1)
        pins += pin([x, -P, 10], [0, 1, 0], P, 1.1)
    return [base, vert] + grp(pins, 'pins')
