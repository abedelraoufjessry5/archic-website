"""MG page 3, rows 42-45: linear light with a tilting light bar, for the 20 mm magnetic track, SIZE L x W22 x H84.
Picture/drawing: fixed black housing on top with the track adapter (about 100 mm) centred, a black light bar below it
of the same length, turned on its long axis (shown tilted), light strip on its light side, end plate at the right end.
The 685 mm version shows an extra raised block on top of the right end.
Modelled light side up: the light bar on top (tilted 25 deg as pictured), housing and adapter below."""
import math, trimesh
from lib import rbox, grp, tv
from products._c_common import adapter

SERIES = 'MG'
RIG = {"height": 94, "light": True, "aperture": {"y": -4, "r": 11}, "explode": {"emit": [0, 10, 0], "adapter": [0, -15, 0]}}
VARIANTS = {c: dict(length=L, end_block=(L > 600)) for L, cs in ((334, ('MG92', 'MG93', 'MG145')),
                                                                 (685, ('MG94', 'MG95', 'MG146'))) for c in cs}

def build(length=334, end_block=False):
    W, H = 22, 84                      # from SIZE
    Hu, Hb, Tb, tilt = 28, 50, 22, 25  # housing height, bar height x thickness (drawing proportions), tilt as pictured
    Lb = length - 6
    # light bar, built upright (light face on top at y=0), then turned about its long (x) axis at its back-bottom edge
    bar = rbox([Lb, Hb - 3, Tb], [-3, -(Hb - 3) / 2 - 3, 0], 'black')
    lens = rbox([Lb - 2, 3, Tb - 1], [-3, -1.5, 0], 'opal')
    T = trimesh.transformations.rotation_matrix(math.radians(-tilt), [1, 0, 0], [0, -Hb, 0])
    for m in (bar, lens): m.apply_transform(T)
    top = max(bar.bounds[1][1], lens.bounds[1][1])
    y_house = -(H - Hu)                            # housing top face (towards the bar)
    shift = (y_house - 1) - min(bar.bounds[0][1], lens.bounds[0][1])
    for m in (bar, lens): m.apply_translation([0, shift, 0])
    zc = (min(bar.bounds[0][2], lens.bounds[0][2]) + max(bar.bounds[1][2], lens.bounds[1][2])) / 2
    for m in (bar, lens): m.apply_translation([0, 0, -zc])
    y0 = max(bar.bounds[1][1], lens.bounds[1][1])
    for m in (bar, lens): m.apply_translation([0, -y0, 0])
    y_house -= y0
    house = rbox([length - 6, Hu, W], [-3, y_house - Hu / 2, 0], 'black')
    plate = rbox([3, Hu + 24, W], [length / 2 - 1.5, y_house - Hu / 2 + 12, 0], 'black')     # right end plate
    parts = [house, plate, bar] + grp([lens], 'emit')
    ad = [adapter(100, 10, 14, y_top=y_house - Hu)]
    if end_block:
        ad.append(adapter(40, 10, 14, y_top=y_house - Hu, x=length / 2 - 20))
    return parts + grp(ad, 'adapter')
