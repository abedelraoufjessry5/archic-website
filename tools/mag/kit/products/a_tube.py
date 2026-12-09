"""LF18/LF19: magnetic module, straight cylinder Ф30*125 (7W) / Ф40*125 (12W), 30°, recessed lens.
Light face up (y=0); the adapter end with its window is at the bottom (y=-125)."""
from lib import grp
from products._a_common import ycyl, window, FIN

SERIES = 'LF'
RIG = {"height": 125, "light": True, "aperture": {"y": -8, "r": 12}, "explode": {"emit": [0, 12, 0]}}
VARIANTS = {
    'LF18B': dict(D=30, finish='black', rig={"aperture": {"y": -8, "r": 12}}),
    'LF19B': dict(D=40, finish='black', rig={"aperture": {"y": -8, "r": 17}}),
    'LF18GD': dict(D=30, finish='gold', rig={"aperture": {"y": -8, "r": 12}}),
    'LF19GD': dict(D=40, finish='gold', rig={"aperture": {"y": -8, "r": 17}}),
}

def build(D=30, finish='black', rig=None):
    R, L = D / 2.0, 125.0; f = FIN[finish]
    parts = [ycyl(-L, -8, R, f, 64), ycyl(-8, 0, R, f, 64),
             ycyl(-8, 0.15, R - 1.6, 'black_in', 48),                 # dark recess around the lens
             window(R, -L + 14, D * 0.3, 12, 0)]                       # adapter window (picture)
    return parts + grp([ycyl(-8.6, -7.9, R - 3.0, 'lens', 40)], 'emit')
