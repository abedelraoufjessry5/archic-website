"""Agent e shared helpers (no VARIANTS: not a product)."""
import math
import numpy as np, trimesh
from shapely.geometry import Polygon
from lib import tv, rbox, cyl, grp, lathe, MATS

def extrude_x(poly_zy, length, name, holes=None):
    """Cross-section in the (z, y) plane pulled along X, centred on x=0."""
    m = trimesh.creation.extrude_polygon(Polygon(poly_zy, holes), length)
    m.apply_transform(trimesh.transformations.rotation_matrix(math.pi / 2, [0, 1, 0]))
    m.apply_translation([-length / 2, 0, 0])
    # rotation maps polygon x->-z? keep sign consistent: mirror z back
    m.vertices[:, 2] *= -1; m.invert() if False else None
    m.fix_normals()
    return tv(m, name)

def extrude_y(poly_xz, h, y0, name, holes=None):
    """Plan polygon in (x, z) extruded upward from y0 by h."""
    m = trimesh.creation.extrude_polygon(Polygon(poly_xz, holes), h)
    m.apply_transform(trimesh.transformations.rotation_matrix(-math.pi / 2, [1, 0, 0]))
    m.vertices[:, 2] *= -1; m.fix_normals()
    m.apply_translation([0, y0, 0]); return tv(m, name)

def cells_row(n, pitch, size, y, x0=0.0, z=0.0, axis='x'):
    """n square cells on a face at height y: dark cavity + LED square (emit)."""
    body, emit = [], []
    for i in range(n):
        c = x0 + (i - (n - 1) / 2) * pitch
        p = [c, y + 0.05, z] if axis == 'x' else [x0, y + 0.05, c]
        body.append(rbox([size, 0.2, size], p, 'black_in'))
        q = [p[0], y + 0.18, p[2]]
        emit.append(rbox([size * 0.45, 0.1, size * 0.45], q, 'led'))
    return body, emit

def round_cells(n, pitch, r, y, axis='x'):
    body, emit = [], []
    for i in range(n):
        c = (i - (n - 1) / 2) * pitch
        b = cyl([c, y, 0], [c, y + 0.2, 0], r, 'black_in', 24); body.append(b)
        emit.append(cyl([c, y + 0.2, 0], [c, y + 0.3, 0], r * 0.4, 'led', 16))
    return body, emit
