"""SIMON Classic 20 mm magnetic foldable lights, W22 x H84, black.
SM145 L348 (12W): fixed black housing with the track adapter centred under it, a light bar above it turned on its long
axis (shown tilted), white opal face along the bar. SM156 L226 (12W) / SM157 L334 (18W): same build, the bar carries
a row of round grille cells (12 and 20 in the pictures). Modelled light side up: bar on top (tilted 25 deg as pictured)."""
import numpy as np
from lib import grp, cyl
from products._g_common import box, rot, shift, ymax

SERIES = 'SM'
RIG = {"height": 84, "light": True, "aperture": {"y": -4, "r": 10}, "explode": {"emit": [0, 10, 0], "adapter": [0, -15, 0]}}
VARIANTS = {
    'SM145': dict(L=348, kind='opal', n=0),
    'SM156': dict(L=226, kind='grille', n=12),
    'SM157': dict(L=334, kind='grille', n=20),
}


def build(L=348, kind='opal', n=0):
    W, H = 22, 84
    ah, Hu, tilt = 10, 28, 25.0           # adapter and housing heights, tilt as pictured
    Tb = W
    Hb = (H - ah - Hu - 2 - Tb * np.sin(np.radians(tilt))) / np.cos(np.radians(tilt))
    # light bar built upright: top face at y=0, bottom at -Hb, across z = -Tb/2..Tb/2
    bar = box([L - 4, Hb, Tb], [0, -Hb / 2, 0], 'black')
    face = []
    if kind == 'opal':
        face.append(box([L - 8, 1.0, Tb - 3], [0, 0.4, 0], 'opal'))
        cells = []
    else:
        pitch = (L - 10) / n; d = min(pitch - 1.5, Tb - 4)
        xs = -L / 2 + 5 + pitch * (np.arange(n) + 0.5)
        cells = [cyl([x, -0.1, 0], [x, 0.3, 0], d / 2, 'grey_dark', 20) for x in xs]
        face = [cyl([x, 0.3, 0], [x, 0.45, 0], d * 0.3, 'lens', 16) for x in xs]
    top = [bar] + cells + face
    rot(top, tilt, [1, 0, 0], [0, -Hb, -Tb / 2])
    lo = min(p.bounds[0][1] for p in top)
    y_h = -(H - ah - Hu)                                  # housing top
    shift(top, [0, (y_h - 2) - lo + 2 - 0, 0])
    zc = (min(p.bounds[0][2] for p in top) + max(p.bounds[1][2] for p in top)) / 2
    shift(top, [0, 0, -zc])
    y0 = ymax(top); shift(top, [0, -y0, 0]); y_h -= y0 - 0
    house = box([L - 4, Hu, W], [0, y_h - Hu / 2, 0], 'black')
    plates = [box([2, Hu + 14, W], [s * (L / 2 - 1), y_h - Hu / 2 + 7, 0], 'black') for s in (-1, 1)]
    ad = box([L * 0.4, ah, 14], [0, y_h - Hu - ah / 2, 0], 'black')
    return [house] + plates + top[:1] + cells + grp(face, 'emit') + grp([ad], 'adapter')
