"""MGU1B ultra-thin flat belt 30*5 mm (3000 mm): black strip, two light conductor stripes on the top face (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 5, "light": False, "aperture": {"y": 0, "r": 15}, "explode": {}}
VARIANTS = {'MGU1B': dict(length=600)}   # real length 3000 mm -> 600 mm piece
def build(length=600):
    body = box(-length / 2, length / 2, -5, 0, -15, 15, 'black')
    st = [box(-length / 2, length / 2, -0.4, 0.15, s * 12.6 - 1, s * 12.6 + 1, 'white') for s in (-1, 1)]
    return [body] + st
