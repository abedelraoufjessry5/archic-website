"""MG page 3, rows 32-37: slim straight linear light for the 20 mm magnetic track, SIZE L x W22 x H25.
Picture: plain black bar, lighter diffuser band along the light side, flat track adapter plate centred on top.
Drawing: bar with one line at about 40 % of its height from the light side (diffuser), adapter about 100 mm long."""
from lib import rbox, grp
from products._c_common import adapter

SERIES = 'MG'
RIG = {"height": 33, "light": True, "aperture": {"y": 0, "r": 11}, "explode": {"emit": [0, 10, 0], "adapter": [0, -15, 0]}}
VARIANTS = {c: dict(length=L) for L, cs in ((200, ('MG69', 'MG70', 'MG140')), (340, ('MG71', 'MG72', 'MG141')),
                                            (678, ('MG73', 'MG74', 'MG142'))) for c in cs}

def build(length=200):
    W, H, D = 22, 25, 9            # W, H from SIZE; D = diffuser band depth (drawing line)
    body = rbox([length, H - D, W], [0, -D - (H - D) / 2, 0], 'black')
    caps = [rbox([1.5, D, W], [s * (length / 2 - 0.75), -D / 2, 0], 'black') for s in (-1, 1)]
    opal = rbox([length - 3, D, W - 0.4], [0, -D / 2, 0], 'opal')
    return [body] + caps + grp([opal], 'emit') + grp([adapter(100, 8, 14, y_top=-H)], 'adapter')
