"""MGU7B / MGU8B / MGU24B: square body 32*31 mm (width*height), grey main section with a black end section (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 31, "light": False, "aperture": {"y": 0, "r": 16}, "explode": {"cap": [-40, 0, 0]}}
VARIANTS = {'MGU7B': dict(length=282), 'MGU8B': dict(length=352), 'MGU24B': dict(length=422)}
def build(length=282):
    L = length; e = 0.36 * L                     # black end section ~36% of the length, as in the picture
    main = box(-L / 2 + e + 0.6, L / 2, -31, 0, -16, 16, 'f_gpu')
    end = box(-L / 2, -L / 2 + e, -31, 0, -16, 16, 'black')
    return [main] + grp([end], 'cap')
