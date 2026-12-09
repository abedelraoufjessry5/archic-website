"""LF33B / LF32GD: magnetic module Ф205*283, 15W 110°: thin round disc with opal face on a long stem with adapter (picture).
Light face up: disc on top, adapter at the bottom."""
from lib import grp
from products._a_common import ycyl, window, FIN

SERIES = 'LF'
RIG = {"height": 283, "light": True, "aperture": {"y": 0, "r": 98}, "explode": {"emit": [0, 15, 0]}}
VARIANTS = {'LF33B': dict(finish='black'), 'LF32GD': dict(finish='gold')}

def build(finish='black'):
    f = FIN[finish]; R, T = 102.5, 12.0
    parts = [ycyl(-T, -0.5, R, f, 96),
             ycyl(-283, -253, 10.5, f, 40), window(10.5, -270, 8, 12, 0),   # adapter
             ycyl(-253, -T, 3.0, f, 16)]                                     # stem
    return parts + grp([ycyl(-0.6, 0.0, R - 3.0, 'opal', 96)], 'emit')
