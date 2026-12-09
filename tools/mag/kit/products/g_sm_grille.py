"""SIMON Classic 20 mm magnetic linear grille lights, black, W22, 2-CCT.
SM151 L172 x H25 (10W): 12 square cells in a row (picture). SM152 L341 x H25 (20W): a row of about 32 small cells (picture).
SM153 L246 x H42 (10W) and SM154 L360 x H42 (15W) adjustable: one shared picture, about 20 round cells along a narrower
top section with a step below it, on a short adapter block at the middle.
Track adapter centred underneath (about 1/3 of the bar on SM151/SM152)."""
import numpy as np
from lib import grp, cyl
from products._g_common import box

SERIES = 'SM'
RIG = {"height": 25, "light": True, "aperture": {"y": 0, "r": 8}, "explode": {"emit": [0, 10, 0], "adapter": [0, -15, 0]}}
VARIANTS = {
    'SM151': dict(L=172, H=25, Hb=18, n=12, cell='square', A=(80, 14)),
    'SM152': dict(L=341, H=25, Hb=18, n=32, cell='square', A=(100, 14)),
    'SM153': dict(L=246, H=42, Hb=28, n=20, cell='round', A=(70, 16), step=True, rig={"height": 42}),
    'SM154': dict(L=360, H=42, Hb=28, n=20, cell='round', A=(80, 16), step=True, rig={"height": 42}),
}


def build(L=172, H=25, Hb=18, n=12, cell='square', A=(70, 14), step=False, rig=None):
    W = 22
    parts = []
    if step:   # narrower top section carrying the cells, full-width lower section (picture)
        Wt, ht = 16, 9
        parts.append(box([L, ht, Wt], [0, -ht / 2, -(W - Wt) / 2], 'black'))
        parts.append(box([L, Hb - ht, W], [0, -ht - (Hb - ht) / 2, 0], 'black'))
        zc, cw = -(W - Wt) / 2, Wt
    else:
        parts.append(box([L, Hb, W], [0, -Hb / 2, 0], 'black'))
        zc, cw = 0.0, W
    pitch = (L - 6) / n
    xs = -L / 2 + 3 + pitch * (np.arange(n) + 0.5)
    cells, leds = [], []
    for x in xs:
        if cell == 'square':
            s = min(pitch - 2.0, cw - 5)
            cells.append(box([s, 0.4, s], [x, 0.1, zc], 'grey_dark'))
            leds.append(cyl([x, 0.3, zc], [x, 0.45, zc], s * 0.28, 'lens', 16))
        else:
            d = min(pitch - 2.0, cw - 5)
            cells.append(cyl([x, -0.1, zc], [x, 0.3, zc], d / 2, 'grey_dark', 20))
            leds.append(cyl([x, 0.3, zc], [x, 0.45, zc], d * 0.25, 'lens', 16))
    ah = H - Hb
    ad = box([A[0], ah, A[1]], [0, -Hb - ah / 2, 0], 'black')
    return parts + cells + grp(leds, 'emit') + grp([ad], 'adapter')
