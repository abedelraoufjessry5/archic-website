"""MGU45: linear light L265*W34*H60 mm: black body with an opal light face, small adapters at both ends on the back (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 60, "light": True, "aperture": {"y": 0, "r": 15}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {'MGU45B3': {}, 'MGU45B4': {}}
def build():
    L, W, f = 265.0, 34.0, 1.5
    frame = slab(rrect(L, W, 0.8).difference(rrect(L - 2 * f, W - 2 * f)), -1.5, 0, 'black')
    body = box(-L / 2, L / 2, -50, -1.5, -W / 2, W / 2, 'black')
    opal = box(-L / 2 + f, L / 2 - f, -1.5, -0.4, -W / 2 + f, W / 2 - f, 'opal')
    ad = [box(s * L / 2 - (22 if s > 0 else 0), s * L / 2 + (22 if s < 0 else 0), -60, -50, -12, 12, 'black') for s in (-1, 1)]
    return [frame, body] + grp([opal], 'emit') + grp(ad, 'adapter')
