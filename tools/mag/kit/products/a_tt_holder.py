"""LF11: Holder for double layer track, track to track, no conductor, Ф30*112 (picture: proportions of neck, windows and seams)."""
from products._a_holder import holder

SERIES = 'LF'
RIG = {"height": 112, "light": False, "aperture": {"y": 0, "r": 15}, "explode": {"cable": [0, 25, 0]}}
VARIANTS = {'LF11B': dict(finish='black'), 'LF11GD': dict(finish='gold')}

def build(finish='black'):
    return holder(L=112, grooves=[-37, -75], windows=[(-18, 7, 20, False), (-94, 7, 20, False)], finish=finish)
