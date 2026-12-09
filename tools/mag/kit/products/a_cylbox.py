"""LF04: cylinder driver box for the ring tracks, Ф55*200 (box only). Small hole near the top edge and one in the bottom centre (drawing)."""
from lib import grp
from products._a_common import ycyl, FIN

SERIES = 'LF'
RIG = {"height": 200, "light": False, "hang": True, "aperture": {"y": -200, "r": 27.5}, "explode": {}}
VARIANTS = {'LF04B': dict(finish='black'), 'LF04GD': dict(finish='gold')}

def build(finish='black'):
    R, H = 27.5, 200.0
    return [ycyl(-H, 0, R, FIN[finish], 64),
            ycyl(-0.2, 0.25, 1.6, 'black_in', 16, x=R - 5.0),          # small hole at the top edge
            ycyl(-H - 0.25, -H + 0.2, 2.6, 'black_in', 16)]             # hole in the bottom centre
