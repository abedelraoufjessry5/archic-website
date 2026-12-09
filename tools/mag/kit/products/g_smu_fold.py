"""SIMON Ultra SMU11B magnetic foldable grille light 10W, 140 x 30 x 105 mm, 30 deg, black.
Picture: box housing on the track side with two small contacts on top, a light bar hinged below it and turned on its
long axis, a row of 6 round lens cells along the light face. Modelled turned over (light bar on top, tilted as pictured)."""
import numpy as np
from lib import grp, cyl
from products._g_common import box, rot, shift, ymax

SERIES = 'SMU'
RIG = {"height": 109, "light": True, "aperture": {"y": -6, "r": 12}, "explode": {"emit": [0, 10, 0], "contacts": [0, -12, 0]}}
VARIANTS = {'SMU11B': dict()}


def build():
    L, W, H = 140, 30, 105
    Hu, tilt, n = 48, 20.0, 6
    Tb = W
    Hb = (H - Hu - 2 - Tb * np.sin(np.radians(tilt))) / np.cos(np.radians(tilt))
    bar = box([L - 4, Hb, Tb], [0, -Hb / 2, 0], 'black')
    pitch = (L - 10) / n; d = min(pitch - 3, Tb - 6)
    xs = -L / 2 + 5 + pitch * (np.arange(n) + 0.5)
    cells = [cyl([x, -0.1, 0], [x, 0.3, 0], d / 2, 'grey_dark', 24) for x in xs]
    lens = [cyl([x, 0.3, 0], [x, 0.45, 0], d * 0.32, 'lens', 16) for x in xs]
    top = [bar] + cells + lens
    rot(top, tilt, [1, 0, 0], [0, -Hb, -Tb / 2])
    zc = (min(p.bounds[0][2] for p in top) + max(p.bounds[1][2] for p in top)) / 2
    shift(top, [0, 0, -zc])
    lo = min(p.bounds[0][1] for p in top)
    shift(top, [0, -ymax(top), 0]); lo = min(p.bounds[0][1] for p in top)
    yh = lo - 2
    house = box([L, Hu, W], [0, yh - Hu / 2, 0], 'black')
    plate = box([3, Hu + 20, W], [-L / 2 + 1.5, yh - Hu / 2 + 10, 0], 'black')    # hinge side plate (picture, left)
    contacts = [box([10, 4, 8], [s * (L / 2 - 22), yh - Hu - 2, 0], 'grey') for s in (-1, 1)]
    return [house, plate, bar] + cells + grp(lens, 'emit') + grp(contacts, 'contacts')
