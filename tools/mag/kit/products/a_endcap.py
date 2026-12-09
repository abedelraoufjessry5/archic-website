"""LF17: end cap for the single track (one pair), PC, 32*10*7.5. Picture: flat face plate with two panels and an E-shaped tongue behind."""
from lib import rbox
from products._a_common import FIN

SERIES = 'LF'
RIG = {"height": 32, "light": False, "aperture": {"y": 0, "r": 5}, "explode": {}}
VARIANTS = {'LF17B': dict(finish='black'), 'LF17GD': dict(finish='gold')}

def build(finish='black'):
    f = FIN[finish]; H, W, D, T = 32.0, 10.0, 7.5, 2.0       # height, width, total depth, face plate thickness
    parts = [rbox([T, H, W], [-D / 2 + T / 2, -H / 2, 0], f)]
    for yc in (-H * 0.27, -H * 0.73):                        # the two shallow panels on the face
        parts.append(rbox([0.3, H * 0.4, W * 0.75], [-D / 2 - 0.1, yc, 0], 'black_in' if finish == 'black' else f))
    for yc, h in ((-2.0, 4.0), (-H / 2, 5.0), (-H + 2.0, 4.0)):   # E tongue: three prongs
        parts.append(rbox([D - T, h, W * 0.8], [T / 2, yc, 0], f))
    parts.append(rbox([D - T - 3.0, H, 2.0], [T / 2 + 1.5, -H / 2, -W * 0.4 + 1.0], f))   # spine of the E
    return parts
