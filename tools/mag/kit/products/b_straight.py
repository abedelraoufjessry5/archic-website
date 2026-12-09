"""MG15: straight connector, two connector blocks joined end to end by a short neck (picture + drawing)."""
from products.b_acc import *

SERIES = 'MG'
RIG = {"height": 12, "light": False, "aperture": {"y": 0, "r": 7}, "explode": {}}
VARIANTS = {'MG15': dict()}


def build():
    L, W, H, g = 48, 14, 12, 8
    p = block(L, W, H, x=-(L + g) / 2) + block(L, W, H, x=(L + g) / 2)
    p.append(rbox([g + 2, 7, 7], [0, -H / 2, 0], 'black'))
    return p
