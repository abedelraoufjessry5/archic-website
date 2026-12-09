"""MGU28: tube light D26*L345 mm, 270 deg opal round a black back strip, black ends (picture)."""
from products._f_util import *
SERIES = 'MGU'
RIG = {"height": 26, "light": True, "aperture": {"y": 0, "r": 13}, "explode": {"emit": [0, 12, 0]}}
VARIANTS = {c: {} for c in ('MGU28B', 'MGU28B3', 'MGU28B4')}
def build():
    R, L = 13.0, 345.0; h = L / 2 - 3
    op = lathe([(R, -h), (R, h)], 'opal', seg=48, a0=math.radians(45), a1=math.radians(315))
    bk = lathe([(R, -h), (R, h)], 'black', seg=12, a0=math.radians(-45), a1=math.radians(45))
    T = trimesh.transformations.rotation_matrix(-math.pi / 2, [0, 0, 1])
    for m in (op, bk): m.apply_transform(T); m.apply_translation([0, -R, 0])
    ends = [cyl([s * h, -R, 0], [s * L / 2, -R, 0], R + 0.3, 'black', 32) for s in (-1, 1)]
    return [bk] + ends + grp([op], 'emit')
