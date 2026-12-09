"""MGU9 / MGU20 / MGU26: flat linear light, frame + opal face, L*32*11 mm (picture: thin frame round a white opal)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 11, "light": True, "aperture": {"y": 0, "r": 14}, "explode": {"emit": [0, 10, 0]}}
VARIANTS = {}
for c in ('MGU9B', 'MGU9B3', 'MGU9B4', 'MGU9B6'): VARIANTS[c] = dict(length=300, finish='black')
VARIANTS['MGU9W3'] = dict(length=300, finish='white')
for c in ('MGU20B', 'MGU20B3', 'MGU20B4'): VARIANTS[c] = dict(length=600, finish='black')
for c in ('MGU26B', 'MGU26B3', 'MGU26B4'): VARIANTS[c] = dict(length=900, finish='black')
def build(length=300, finish='black'):
    L, W, H, f = length, 32.0, 11.0, 2.0
    frame = slab(rrect(L, W, 1.0).difference(rrect(L - 2 * f, W - 2 * f)), -1.5, 0, finish)
    body = box(-L / 2, L / 2, -H, -1.5, -W / 2, W / 2, finish)
    opal = box(-L / 2 + f, L / 2 - f, -1.5, -0.4, -W / 2 + f, W / 2 - f, 'opal')
    return [frame, body] + grp([opal], 'emit')
