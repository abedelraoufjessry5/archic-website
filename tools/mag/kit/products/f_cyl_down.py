"""MGU13: round surface cylinder D54*75 mm; picture shows a white body, black inner cone and white lens."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 75, "light": True, "aperture": {"y": 0, "r": 22}, "explode": {"emit": [0, 12, 0]}}
VARIANTS = {c: {} for c in ('MGU13B', 'MGU13B3', 'MGU13B4')}
def build():
    R = 27.0
    shell = lathe([(0, -75), (R - 1, -75), (R, -74), (R, -0.6), (R - 0.6, 0), (24, 0), (24, -2)], 'white', seg=64)
    cone = lathe([(24, -2), (24, -6), (13, -16), (0, -16)], 'black_in', seg=64)
    lens = lathe([(0, -15.4), (8, -15.6), (13, -15.4)], 'lens', seg=48)
    dot = cyl([0, -15.6, 0], [0, -14.4, 0], 5, 'white', 24)
    return [shell, cone, dot] + grp([lens], 'emit')
