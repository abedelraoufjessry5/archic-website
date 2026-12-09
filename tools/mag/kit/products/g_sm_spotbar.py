"""SIMON Classic SM150 20 mm magnetic linear spotlight 16W, L218 x W22 x H42, black.
Picture: black bar with a row of 8 short round tubes standing on it (open ends with lenses), track adapter centred
underneath (about 1/2 of the bar). Heights split from the picture proportions."""
import numpy as np
from lib import grp
from products._g_common import box, head, shift

SERIES = 'SM'
RIG = {"height": 42, "light": True, "aperture": {"y": 0, "r": 9}, "explode": {"emit": [0, 10, 0], "adapter": [0, -15, 0]}}
VARIANTS = {'SM150': dict()}


def build():
    L, W, H = 218, 22, 42
    n, ht, hb = 8, 16, 18
    ah = H - ht - hb
    pitch = L / n
    parts, lenses = [], []
    for x in -L / 2 + pitch * (np.arange(n) + 0.5):
        b, lz = head(20, ht + 1, 6, seg=32)
        shift(b + [lz], [x, -ht - 1, 0]); parts += b; lenses.append(lz)
    bar = box([L, hb, W], [0, -ht - hb / 2, 0], 'black')
    ad = box([L * 0.5, ah, 14], [0, -ht - hb - ah / 2, 0], 'black')
    return [bar] + parts + grp(lenses, 'emit') + grp([ad], 'adapter')
