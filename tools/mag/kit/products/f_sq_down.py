"""MGU14: square surface body 55*55*75 mm; picture shows a white body, black round inner cone and white lens."""
from shapely.geometry import Point
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 75, "light": True, "aperture": {"y": 0, "r": 22}, "explode": {"emit": [0, 12, 0]}}
VARIANTS = {c: {} for c in ('MGU14B', 'MGU14B3', 'MGU14B4')}
def build():
    S = 55.0
    top = slab(rrect(S, S, 3).difference(Point(0, 0).buffer(24, quad_segs=16)), -6, 0, 'white')
    body = slab(rrect(S, S, 3), -75, -6, 'white')
    cone = lathe([(24, 0), (24, -6), (13, -16), (0, -16)], 'black_in', seg=64)
    lens = lathe([(0, -15.4), (8, -15.6), (13, -15.4)], 'lens', seg=48)
    dot = cyl([0, -15.6, 0], [0, -14.4, 0], 5, 'white', 24)
    return [top, body, cone, dot] + grp([lens], 'emit')
