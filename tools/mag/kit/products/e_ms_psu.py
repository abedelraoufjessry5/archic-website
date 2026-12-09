"""MS22: on-track power supply for MS track, 100W, input 180-265Vac, output DC48V 2.1A, L150*W48*H25mm, black.
Picture/drawing: rounded box 150 x 48 x 25 hung under a track adapter (~67 mm) on a short round pivot. Shown as installed (adapter on top)."""
from lib import rbox, cyl, grp
SERIES = 'MS'
RIG = {"height": 25 + 9 + 8, "light": False, "aperture": {"y": 0, "r": 4}, "explode": {"adapter": [0, 15, 0]}}
VARIANTS = {'MS22': {}}

def build():
    L, W, H = 150.0, 48.0, 25.0
    p = [rbox([L, H, W], [0, -H / 2 - 17, 0], 'black')]
    p.append(cyl([-10, -17, 0], [-10, -8, 0], 7, 'black', 24))
    ad = [rbox([67, 8, 9], [-10, -4, 0], 'black')]
    return p + grp(ad, 'adapter')
