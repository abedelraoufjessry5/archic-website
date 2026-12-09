"""Agent a helpers (LF loft magnetic range). Not a product file (underscore: build.py skips it)."""
import math
import numpy as np, trimesh
from shapely.geometry import Polygon, box as sbox
from shapely.ops import unary_union
from lib import tv, rbox, cyl, grp, lathe, MATS

FIN = {'black': 'black', 'gold': 'gold'}

def extrude_x(poly, length, name):
    """shapely Polygon (or point list) in (z, y) pulled along X, centred on x=0."""
    P = poly if isinstance(poly, Polygon) else Polygon(poly)
    m = trimesh.creation.extrude_polygon(P, length)
    m.apply_transform(trimesh.transformations.rotation_matrix(math.pi / 2, [0, 1, 0]))
    m.apply_translation([-length / 2, 0, 0]); return tv(m, name)

def ycyl(y0, y1, r, name, sec=48, x=0.0, z=0.0):
    """vertical cylinder from y0 to y1."""
    return cyl([x, y0, z], [x, y1, z], r, name, sec)

def tube_lathe(rows, name, seg=64):
    """rows: [(r, y), ...] outer silhouette from top to bottom; closed with the axis at both ends."""
    prof = [(0.0, rows[0][1])] + list(rows) + [(0.0, rows[-1][1])]
    return lathe(prof, name, seg)

def window(r, yc, w, h, ang_deg, name='black_in', depth=2.0):
    """dark rectangular window on a vertical cylinder of radius r, centred at height yc, facing angle ang (deg, 0 = +X)."""
    b = trimesh.creation.box(extents=[depth, h, w]); b.apply_translation([r - depth / 2 + 0.35, yc, 0])
    b.apply_transform(trimesh.transformations.rotation_matrix(math.radians(-ang_deg), [0, 1, 0]))
    return tv(b, name)

def groove(r, y, name='black_in', h=0.6):
    """thin dark ring line on a cylinder (seam between segments)."""
    return ycyl(y - h / 2, y + h / 2, r + 0.12, name, 64)

def sweep_tube(pts, r, name, sec=10):
    """cable: chain of short cylinders through pts."""
    out = []
    for a, b in zip(pts[:-1], pts[1:]):
        out.append(cyl(a, b, r, name, sec))
    for p in pts[1:-1]:
        s = trimesh.creation.icosphere(subdivisions=1, radius=r); s.apply_translation(p); out.append(tv(s, name))
    return out

def bez3(p0, p1, p2, p3, n=16):
    p0, p1, p2, p3 = map(np.array, (p0, p1, p2, p3))
    return [((1 - t) ** 3) * p0 + 3 * ((1 - t) ** 2) * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3 for t in np.linspace(0, 1, n)]
