"""LF22: magnetic module Ф40*125, 7W 105°, cylinder with a frosted opal end (picture). Light face up."""
from lib import grp, lathe, arc, chain
from products._a_common import ycyl, window, FIN

SERIES = 'LF'
RIG = {"height": 125, "light": True, "aperture": {"y": 0, "r": 20}, "explode": {"emit": [0, 15, 0]}}
VARIANTS = {'LF22B': dict(finish='black'), 'LF22GD': dict(finish='gold')}

def build(finish='black'):
    R, L, OP = 20.0, 125.0, 21.0                                       # opal part ~1/6 of the length (picture)
    f = FIN[finish]
    body = [ycyl(-L, -OP, R, f, 64), window(R, -L + 14, 12, 12, 0)]
    opal = lathe(chain([(0, 0)], arc(R - 4, -4, 4, 90, 0, 6), [(R, -OP), (0, -OP)]), 'opal', 64)
    return body + grp([opal], 'emit')
