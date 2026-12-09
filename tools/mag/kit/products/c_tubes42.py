"""MG page 3, rows 50-53: multi-head spot bar for the 20 mm magnetic track, SIZE L x W22 x H42.
Picture/drawing: black rectangular body with a row of round black tubes (4 on the 110 mm, 8 on the 218 mm) standing out
of the light side, track adapter on top. Drawing proportions: body about 23 mm, tubes about 19 mm (together the 42 mm),
tube diameter about 20 mm. Modelled light side up: tube mouths at y=0, body and adapter below."""
from lib import rbox, grp
from products._c_common import adapter, tube

SERIES = 'MG'
RIG = {"height": 52, "light": True, "aperture": {"y": -5, "r": 8.5}, "explode": {"emit": [0, 10, 0], "adapter": [0, -15, 0]}}
VARIANTS = {c: dict(length=L, n=n) for L, n, cs in ((110, 4, ('MG124', 'MG126', 'MG149')),
                                                    (218, 8, ('MG125', 'MG127', 'MG150'))) for c in cs}

def build(length=110, n=4):
    W, H, Ht, R = 22, 42, 19, 10            # W, H from SIZE; tube length / radius from drawing proportions
    body = rbox([length, H - Ht, W], [0, -Ht - (H - Ht) / 2, 0], 'black')
    pitch = length / n; parts = [body]; lenses = []
    for i in range(n):
        x = -length / 2 + pitch * (i + 0.5)
        shell, lens = tube(x, 0, R, R - 1.5, -Ht - 0.5, 0, 5)
        parts += shell; lenses.append(lens)
    return parts + grp(lenses, 'emit') + grp([adapter(100, 10, 14, y_top=-H)], 'adapter')
