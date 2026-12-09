"""MG78/MG79/MG153 (L246) and MG80/MG81/MG154 (L360): 20 mm track grille light, W22 x H42, one row of round cells
on the rounded light face, plain adapter. Section and adapter position from the list drawing (22mm / 42mm / length)."""
import math
import numpy as np, trimesh
from lib import tv, grp, arc
from products._d_common import extrude_x, cut, ycyl, box

SERIES = 'MG'
RIG = {"height": 52, "light": True, "aperture": {"y": 0, "r": 11}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {
    'MG78': dict(length=246, cells=12), 'MG79': dict(length=246, cells=12), 'MG153': dict(length=246, cells=12),
    'MG80': dict(length=360, cells=18), 'MG81': dict(length=360, cells=18), 'MG154': dict(length=360, cells=18),
}

def build(length=246, cells=12):
    W, H, R = 22.0, 42.0, 11.0                 # drawing: 22mm wide, 42mm high, rounded light side (end cap)
    sec = [(-W / 2, -H), (W / 2, -H)] + arc(0, -R, R, 0, 180, 16)
    body = extrude_x(sec, length, 'black')
    pitch = (length - 8) / cells; d = 9.0
    xs = [-(cells - 1) * pitch / 2 + i * pitch for i in range(cells)]
    holes = [ycyl(x, 0, -5.0, 2.0, d / 2) for x in xs]
    groove = [box([length - 10, 2.5, 2.0], [0, -12.5, W / 2])]          # strip beside the cells (visible side in the picture)
    body = cut(body, holes + groove, 'black')
    floor = [tv(ycyl(x, 0, -5.0, -4.6, d / 2 - 0.2), 'black_in') for x in xs]       # holes read dark in the picture
    lens = [tv(ycyl(x, 0, -4.6, -4.3, d / 2 - 2.0), 'lens') for x in xs]
    ad = tv(box([105, 10, 12], [0, -H - 5, 0]), 'black')                  # adapter on the back, centred (drawing)
    return [body] + floor + grp(lens, 'emit') + grp([ad], 'adapter')
