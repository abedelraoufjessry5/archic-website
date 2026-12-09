"""LF09: Holder (no conductor), Ф30*75 (picture: proportions of neck, windows and seams)."""
from products._a_holder import holder

SERIES = 'LF'
RIG = {"height": 75, "light": False, "aperture": {"y": 0, "r": 15}, "explode": {"cable": [0, 25, 0]}}
VARIANTS = {'LF09B': dict(finish='black'), 'LF09GD': dict(finish='gold')}

def build(finish='black'):
    return holder(L=75, neck=(7.5, 24), ring=(13.0, 4), windows=[(-50, 7, 22, False)], finish=finish)
