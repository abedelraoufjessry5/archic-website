"""Helpers shared by agent g product files (SIMON Classic / Ultra magnetic). Not a product: no VARIANTS."""
import math
import numpy as np, trimesh
from shapely.geometry import Polygon
from lib import tv, rbox, cyl, grp, lathe, arc, chain, ball, MATS, mat

# extra materials for agent g (added to the shared dict under g_ names only)
MATS.setdefault('g_brown', mat('wire_brown', (120, 70, 40), 0.5))
MATS.setdefault('g_blue', mat('wire_blue', (40, 80, 190), 0.5))
MATS.setdefault('g_yg', mat('wire_yellow_green', (170, 190, 50), 0.5))
MATS.setdefault('g_bluering', mat('blue_ring', (50, 70, 220), 0.4))
MATS.setdefault('g_grey', mat('ultra_grey', (52, 54, 58), 0.5, 0.2))


def box(ext, pos, mat='black'):
    return rbox(list(ext), list(pos), mat)


def extrude_x(poly_zy, length, mat, x0=None):
    """Cross-section in the (z, y) plane pulled along X, centred on x=0 (or starting at x0)."""
    m = trimesh.creation.extrude_polygon(Polygon(poly_zy), length)
    V = m.vertices.copy()
    x = V[:, 2] - (length / 2 if x0 is None else -x0)
    m = trimesh.Trimesh(np.c_[x, V[:, 1], V[:, 0]], m.faces[:, ::-1], process=False)
    return tv(m, mat)


def flip(parts):
    """Turn the whole product over (installed orientation -> light face up): rotate 180 deg about X."""
    R = trimesh.transformations.rotation_matrix(math.pi, [1, 0, 0])
    for p in parts: p.apply_transform(R)
    return parts


def ymax(parts): return max(p.bounds[1][1] for p in parts)
def ymin(parts): return min(p.bounds[0][1] for p in parts)


def shift(parts, d):
    for p in parts: p.apply_translation(d)
    return parts


def path(points, r, mat, sec=10):
    """Cable: cylinders between points with small balls at the joints."""
    out = []
    for a, b in zip(points[:-1], points[1:]):
        out.append(cyl(a, b, r, mat, sec))
    for p in points[1:-1]:
        out.append(ball(p, r, mat))
    return out


def head(D, L, rec, mat='black', seg=48, D_back=None, L_back=0.0):
    """Round spot head along +y: back end y=0, open (light) end y=L, lens `rec` mm inside.
    Optional narrower back section (D_back over length L_back). Returns (body parts, lens)."""
    r = D / 2; t = 1.6
    if D_back:
        rb = D_back / 2
        prof = [(0, 0), (rb, 0), (rb, L_back), (r, L_back), (r, L), (r - t, L), (r - t, L - rec), (0, L - rec)]
    else:
        prof = [(0, 0), (r, 0), (r, L), (r - t, L), (r - t, L - rec), (0, L - rec)]
    shell = lathe(prof, mat, seg=seg)
    inner = lathe([(r - t - 0.02, L - rec), (r - t - 0.02, L - 0.2)], 'black_in', seg=seg)
    lens = lathe([(0, L - rec + 0.3), (r - t - 0.05, L - rec + 0.3)], 'lens', seg=seg)
    return [shell, inner], lens


def rot(parts, ang_deg, axis, point=(0, 0, 0)):
    R = trimesh.transformations.rotation_matrix(math.radians(ang_deg), axis, point)
    for p in parts: p.apply_transform(R)
    return parts
