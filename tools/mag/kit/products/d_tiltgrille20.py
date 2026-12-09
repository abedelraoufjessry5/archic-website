"""MG86/87/155 (L118, 6 cells), MG88/89/156 (L226, 12 cells), MG90/91/157 (L334, 18 cells): 20 mm track grille light
with a box mount and a grille head hung under it at an angle, as in the picture and drawing (H84 drawn from the mount top
to the head bottom, adapter above it). Head end rounded at the pivot side, cells in one row on the angled face."""
import math
import numpy as np, trimesh
from lib import tv, grp, arc
from products._d_common import extrude_x, cut, ycyl, box, flip_x, shift_y, ymax

SERIES = 'MG'
RIG = {"height": 100, "light": True, "aperture": {"y": -10, "r": 11}, "explode": {"emit": [0, 12, 0], "adapter": [0, -15, 0]}}
VARIANTS = {
    'MG86': dict(length=118, cells=6, ad_len=100), 'MG87': dict(length=118, cells=6, ad_len=100), 'MG155': dict(length=118, cells=6, ad_len=100),
    'MG88': dict(length=226, cells=12, ad_len=118), 'MG89': dict(length=226, cells=12, ad_len=118), 'MG156': dict(length=226, cells=12, ad_len=118),
    'MG90': dict(length=334, cells=18, ad_len=118), 'MG91': dict(length=334, cells=18, ad_len=118), 'MG157': dict(length=334, cells=18, ad_len=118),
}
TILT = 38.0   # head angle read from the drawing (cell face seen at about this slope)

def build(length=118, cells=6, ad_len=100):
    W, HM, HD, R = 22.0, 37.0, 44.0, 11.0          # width 22 (SIZE), mount 37 and head 44 scaled from the H84 drawing
    # hanging orientation first (track at top, y up)
    ad = tv(box([ad_len, 17, 12], [0, 8.5, 0]), 'black')                     # adapter above the mount (drawing)
    mount = tv(box([length - 4, HM, W], [0, -HM / 2, 0]), 'black')
    plates = [tv(box([2, HM, W], [s * (length / 2 - 1), -HM / 2, 0]), 'black') for s in (-1, 1)]
    # head: rounded end up (pivot), flat cell face down; local section in (z, y) with pivot at (0, 0)
    sec = [(-W / 2, -(HD - R)), (W / 2, -(HD - R))] + arc(0, 0, R, 0, 180, 16)
    head = extrude_x(sec, length, 'black')
    pitch = (length - 6) / cells; d = 14.0
    xs = [-(cells - 1) * pitch / 2 + i * pitch for i in range(cells)]
    yf = -(HD - R)
    head = cut(head, [ycyl(x, 0, yf - 1, yf + 5, d / 2) for x in xs], 'black')
    floor = [tv(ycyl(x, 0, yf + 4.6, yf + 5.0, d / 2 - 0.2), 'black_in') for x in xs]   # holes read dark in the picture
    lens = [tv(ycyl(x, 0, yf + 4.3, yf + 4.6, d / 2 - 3.0), 'lens') for x in xs]
    hp = [head] + floor + lens
    Rm = trimesh.transformations.rotation_matrix(math.radians(TILT), [1, 0, 0])   # cell face turns toward +z (front)
    for p in hp: p.apply_transform(Rm); p.apply_translation([0, -HM - 2 - R, 0])
    parts = [ad, mount] + plates + hp
    grp([ad], 'adapter'); grp(lens, 'emit'); grp([head] + floor, 'head')
    flip_x(parts); shift_y(parts, -ymax(parts)); _centre(parts)                                  # light face up, top at y=0
    return parts

def _centre(parts):
    lo = [min(p.bounds[0][i] for p in parts) for i in range(3)]; hi = [max(p.bounds[1][i] for p in parts) for i in range(3)]
    for p in parts: p.apply_translation([-(lo[0] + hi[0]) / 2, 0, -(lo[2] + hi[2]) / 2])
    return parts
