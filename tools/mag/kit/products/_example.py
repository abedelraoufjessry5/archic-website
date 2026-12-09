"""EXAMPLE ONLY (not built): how a product file looks. Copy it to products/<agent>_<shape>.py and edit."""
import math
import numpy as np, trimesh
from shapely.geometry import Polygon
from lib import tv, rbox, cyl, grp, lathe, MATS

SERIES = 'MG'
# rig for the product page viewer (mm, model coordinates). light False for tracks, connectors, power supplies.
RIG = {"height": 30, "light": True, "aperture": {"y": 0, "r": 10}, "explode": {"emit": [0, 12, 0]}}
# one entry per order code: the parameters build() gets. Colour variants of one shape = several codes here.
VARIANTS = {
    'EXAMPLE1': dict(length=300, finish='black'),
    'EXAMPLE2': dict(length=600, finish='black'),
}

def extrude_x(poly_yz, length, name):
    """A cross-section drawn in the (z, y) plane (mm, z across, y up) pulled along X, centred on x=0."""
    m = trimesh.creation.extrude_polygon(Polygon(poly_yz), length)       # along +Z
    m.apply_transform(trimesh.transformations.rotation_matrix(math.pi / 2, [0, 1, 0]))   # Z -> X
    m.apply_translation([-length / 2, 0, 0]); return tv(m, name)

def build(length=300, finish='black'):
    W, H = 22, 30                                               # from the SIZE column / drawing, never guessed
    body = extrude_x([(-W / 2, -H), (W / 2, -H), (W / 2, -2), (-W / 2, -2)], length, finish)
    lens = rbox([length - 4, 2, W - 4], [0, -1, 0], 'opal', rad=0.6)      # light face at y=0, facing +Y
    return [body] + grp([lens], 'emit')
