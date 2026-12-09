"""LF37: Connector without cable for double layer, Ф30*140 (picture: proportions of neck, windows and seams)."""
from products._a_holder import holder

SERIES = 'LF'
RIG = {"height": 140, "light": False, "aperture": {"y": 0, "r": 15}, "explode": {"cable": [0, 25, 0]}}
VARIANTS = {'LF37B': dict(finish='black'), 'LF37GD': dict(finish='gold')}

def build(finish='black'):
    return holder(L=140, neck=(8.0, 16), ring=(13.5, 4), grooves=[-58, -96], windows=[(-40, 10, 18, True), (-120, 10, 18, True)], top_hole=True, finish=finish)
