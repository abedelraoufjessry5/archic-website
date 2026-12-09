"""SIMON Ultra SMU14B magnetic surface square spotlight 8W, 55 x 55 x 75 mm, 24 deg, black.
Picture: black square body, round opening in the light face with a black cone reflector, white lens at the centre.
Back (track side) not shown: kept plain."""
from lib import grp, lathe
import math
from products._g_common import box

SERIES = 'SMU'
RIG = {"height": 75, "light": True, "aperture": {"y": 0, "r": 23}, "explode": {"emit": [0, 12, 0]}}
VARIANTS = {'SMU14B': dict()}


def build():
    import trimesh
    from shapely.geometry import Polygon, Point, box as sbox
    from lib import tv
    S, H = 55, 75
    Ro, dep = 23.5, 21.0
    # top part: square with the round opening, open down to the reflector (picture)
    sec = sbox(-S / 2, -S / 2, S / 2, S / 2).difference(Point(0, 0).buffer(Ro, 48))
    m = trimesh.creation.extrude_polygon(sec, dep)
    m.apply_transform(trimesh.transformations.rotation_matrix(-math.pi / 2, [1, 0, 0]))   # extrude along +y
    m.apply_translation([0, -dep, 0])
    top = tv(m, 'black')
    body = box([S, H - dep, S], [0, -dep - (H - dep) / 2, 0], 'black')
    cone = lathe([(Ro, -0.4), (12.5, -12), (0, -12.5)], 'black_in', seg=64)
    lens = lathe([(0, -7.5), (6, -8.2), (10, -10), (12.2, -11.8)], 'opal', seg=48)
    return [top, body, cone] + grp([lens], 'emit')
