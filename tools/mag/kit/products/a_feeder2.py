"""LF36: Feeder with 1.5 m cable for double layer, Ф30*140 (picture: proportions of neck, windows and seams)."""
from products._a_holder import holder

SERIES = 'LF'
RIG = {"height": 140, "light": False, "aperture": {"y": 0, "r": 15}, "explode": {"cable": [0, 25, 0]}}
VARIANTS = {'LF36B': dict(finish='black'), 'LF36GD': dict(finish='gold')}

def build(finish='black'):
    return holder(L=140, neck=(9.0, 12), grooves=[-45, -90], windows=[(-35, 10, 18, True), (-118, 10, 18, True)], cable=True, finish=finish)
