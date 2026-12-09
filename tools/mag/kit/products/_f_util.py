"""Agent f (MGU list) shared helpers. Units mm, Y up."""
import math
import numpy as np, trimesh
from shapely.geometry import Polygon, Point, box as sbox
from shapely import affinity
from lib import tv, rbox, cyl, grp, lathe, MATS, mat

# extra materials, only for agent f's products
MATS.setdefault('f_olive', mat('f_belt_olive', (78, 86, 62), 0.8))
MATS.setdefault('f_taupe', mat('f_grey_taupe', (92, 86, 86), 0.45, 0.3))
MATS.setdefault('f_tan', mat('f_globe_tan', (214, 188, 160), 0.5))
MATS.setdefault('f_yellow', mat('f_plug_yellow', (236, 190, 40), 0.5))
MATS.setdefault('f_red', mat('f_wire_red', (200, 30, 30), 0.5))
MATS.setdefault('f_blue', mat('f_wire_blue', (30, 60, 200), 0.5))
MATS.setdefault('f_gpu', mat('f_dark_grey_box', (78, 80, 84), 0.5, 0.2))


def rrect(w, d, r=0.0, cx=0.0, cz=0.0):
    """rounded rectangle footprint in (x, z)."""
    if r <= 0: return sbox(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2)
    return sbox(cx - w / 2 + r, cz - d / 2 + r, cx + w / 2 - r, cz + d / 2 - r).buffer(r, quad_segs=6)


def slab(poly_xz, y0, y1, name):
    """Extrude a footprint polygon (x, z) between heights y0 < y1."""
    p = affinity.scale(poly_xz, 1, -1, origin=(0, 0))
    m = trimesh.creation.extrude_polygon(p, y1 - y0)
    m.apply_transform(trimesh.transformations.rotation_matrix(-math.pi / 2, [1, 0, 0]))
    m.apply_translation([0, y0, 0]); return tv(m, name)


def extrude_x(poly_zy, length, name, x0=None):
    """Cross-section (z across, y up) pulled along X, centred on x=0 (or starting at x0)."""
    m = trimesh.creation.extrude_polygon(Polygon(poly_zy), length)
    m.apply_transform(trimesh.transformations.rotation_matrix(math.pi / 2, [0, 1, 0]))
    m.apply_translation([-length / 2 if x0 is None else x0 + 0.0, 0, 0])
    if x0 is not None:
        b = m.bounds; m.apply_translation([x0 - b[0][0], 0, 0])
    return tv(m, name)


def box(x0, x1, y0, y1, z0, z1, name):
    return rbox([x1 - x0, y1 - y0, z1 - z0], [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], name)


def pin(p0, d, L, r, name='steel'):
    """Pin from p0 along unit direction d, length L, with a cone tip."""
    p0 = np.array(p0, float); d = np.array(d, float); d /= np.linalg.norm(d)
    body = cyl(p0, p0 + d * (L - 1.5 * r), r, name, 10)
    c = trimesh.creation.cone(radius=r, height=1.5 * r * 1.6, sections=10)
    T = trimesh.geometry.align_vectors([0, 0, 1], d); T[:3, 3] = p0 + d * (L - 1.5 * r)
    c.apply_transform(T)
    return [body, tv(c, name)]


def cable(points, r, name='black'):
    pts = [np.array(p, float) for p in points]
    out = [cyl(a, b, r, name, 10) for a, b in zip(pts[:-1], pts[1:])]
    for p in pts[1:-1]:
        s = trimesh.creation.icosphere(subdivisions=1, radius=r); s.apply_translation(p); out.append(tv(s, name))
    return out


def arcpts(c, r, a0, a1, n, plane='xy'):
    o = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        if plane == 'xy': o.append([c[0] + r * math.cos(a), c[1] + r * math.sin(a), c[2]])
        else: o.append([c[0] + r * math.cos(a), c[1], c[2] + r * math.sin(a)])
    return o
