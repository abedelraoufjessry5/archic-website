"""LF07: Feeder with 1.5 m cable, Ф30*75 (picture: proportions of neck, windows and seams)."""
from products._a_holder import holder

SERIES = 'LF'
RIG = {"height": 75, "light": False, "aperture": {"y": 0, "r": 15}, "explode": {"cable": [0, 25, 0]}}
VARIANTS = {'LF07B': dict(finish='black'), 'LF07GD': dict(finish='gold')}

def build(finish='black'):
    return holder(L=75, neck=(9.0, 20), windows=[(-47, 11, 16, True)], cable=True, finish=finish)
