"""Agent d shared helpers (not a product file)."""
import math
import numpy as np, trimesh
from shapely.geometry import Polygon
from lib import tv, rbox, cyl, grp, lathe, MATS, arc

def extrude_x(poly_zy, length, name):
    """Cross-section drawn in (z, y) (mm), pulled along X, centred on x=0."""
    m = trimesh.creation.extrude_polygon(Polygon(poly_zy), length)
    m.apply_transform(trimesh.transformations.rotation_matrix(math.pi / 2, [0, 1, 0]))
    m.apply_translation([-length / 2, 0, 0])
    return tv(m, name)

def cut(mesh, cutters, name):
    m = mesh.difference(trimesh.util.concatenate(cutters), engine='manifold') if cutters else mesh
    return tv(m, name)

def ycyl(x, z, y0, y1, r, sec=24):
    c = trimesh.creation.cylinder(radius=r, height=abs(y1 - y0), sections=sec)
    c.apply_transform(trimesh.transformations.rotation_matrix(math.pi / 2, [1, 0, 0]))
    c.apply_translation([x, (y0 + y1) / 2, z]); return c

def box(ext, pos):
    b = trimesh.creation.box(extents=ext); b.apply_translation(pos); return b

def flip_x(parts):
    """Turn a hanging model (track up) over: y -> -y, z -> -z."""
    R = trimesh.transformations.rotation_matrix(math.pi, [1, 0, 0])
    for p in parts: p.apply_transform(R)
    return parts

def shift_y(parts, dy):
    for p in parts: p.apply_translation([0, dy, 0])
    return parts

def ymax(parts): return max(p.bounds[1][1] for p in parts)
