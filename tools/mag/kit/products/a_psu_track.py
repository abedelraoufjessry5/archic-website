"""LF34/LF35: on-track 48V power supply, 34*60*245 / 34*60*295 mm. Box with a slot along the top and two round contact pads near the ends (picture)."""
from lib import grp, rbox
from products._a_common import ycyl, FIN

SERIES = 'LF'
RIG = {"height": 64, "light": False, "aperture": {"y": 0, "r": 17}, "explode": {"pads": [0, 12, 0]}}
VARIANTS = {'LF34B': dict(L=245, finish='black'), 'LF35B': dict(L=295, finish='black'),
            'LF34GD': dict(L=245, finish='gold'), 'LF35GD': dict(L=295, finish='gold')}

def build(L=245, finish='black'):
    f = FIN[finish]; W, H = 34.0, 60.0
    C = 10.0                                                                            # open channel along the top (picture)
    parts = [rbox([L, H - C, W], [0, -(H + C) / 2, 0], f),
             rbox([L, C, 3.0], [0, -C / 2, W / 2 - 1.5], f), rbox([L, C, 3.0], [0, -C / 2, -W / 2 + 1.5], f),
             rbox([L - 2, 0.6, W - 8], [0, -C + 0.3, 0], 'black_in'),
             rbox([0.6, 7, 7], [L / 2 + 0.05, -16, 0], 'black_in'),                     # two openings on one end face
             rbox([0.6, 7, 7], [L / 2 + 0.05, -40, 0], 'black_in')]
    pads = [ycyl(0, 4.0, 15.0, f, 40, x=sx * (L / 2 - 22)) for sx in (-1, 1)]
    return parts + grp(pads, 'pads')
