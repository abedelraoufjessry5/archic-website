"""MGU41B / MGU42B: power supply 154*80*25 mm (220Vac in, DC48V out): dark grey box, cable with a yellow plug on one
end and a cable with a small terminal block on the other (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 25, "light": False, "aperture": {"y": 0, "r": 40}, "explode": {"cables": [0, 10, 0]}}
VARIANTS = {'MGU41B': {}, 'MGU42B': {}}
def build():
    bx = slab(rrect(154, 80, 4), -25, 0, 'f_gpu')
    c1 = cable([[-77, -10, 30], [-130, -10, 30]], 2.0) + [box(-150, -130, -15, -5, 25, 35, 'f_yellow')]
    c2 = cable([[77, -10, -30], [115, -10, -30]], 2.0) + [box(115, 129, -15, -5, -35, -25, 'grey')]
    c2 += [box(118 + 3.5 * i, 120.5 + 3.5 * i, -5, -4.4, -34, -26, m) for i, m in enumerate(('f_red', 'f_blue', 'copper'))]
    return [bx] + grp(c1 + c2, 'cables')
