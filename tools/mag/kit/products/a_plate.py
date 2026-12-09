"""LF39: ceiling plate (aluminium), Ф60*30. Picture shows two parts side by side: a flat cover disc with a centre hole,
and a steel mounting flange with two screw holes and a threaded boss."""
import math
from lib import grp
from shapely.geometry import Point
import trimesh
from lib import tv
from products._a_common import ycyl, FIN

SERIES = 'LF'
RIG = {"height": 19, "light": False, "aperture": {"y": 0, "r": 30}, "explode": {"flange": [40, 0, 0]}}
VARIANTS = {'LF39B': dict(finish='black'), 'LF39GD': dict(finish='gold')}

def ring(ro, ri, y0, y1, name, x=0.0):
    m = trimesh.creation.extrude_polygon(Point(0, 0).buffer(ro, 32).difference(Point(0, 0).buffer(ri, 16)), y1 - y0)
    m.apply_transform(trimesh.transformations.rotation_matrix(-math.pi / 2, [1, 0, 0]))
    m.apply_translation([x, y0, 0]); return tv(m, name)

def build(finish='black'):
    f = FIN[finish]
    disc = [ring(30.0, 8.0, -6, 0, f, x=-34)]                                   # cover disc Ф60, hole ~Ф16
    pl = Point(0, 0).buffer(25.0, 48)
    for a in (90, 270): pl = pl.difference(Point(15 * math.cos(math.radians(a)), 15 * math.sin(math.radians(a))).buffer(3.0, 12))
    m = trimesh.creation.extrude_polygon(pl, 3.0)
    m.apply_transform(trimesh.transformations.rotation_matrix(-math.pi / 2, [1, 0, 0])); m.apply_translation([34, -3, 0])
    flange = [tv(m, 'steel'), ring(8.0, 5.0, -19, -3, 'steel', x=34)]           # flange Ф50 + threaded boss Ф16
    return disc + grp(flange, 'flange')
