"""Helpers shared by agent c product files (not a product: no VARIANTS)."""
import math
import numpy as np, trimesh
from shapely.geometry import Polygon
from lib import tv, rbox, cyl, grp, lathe, arc, chain, MATS


def extrude_x(poly_zy, length, name, x0=None):
    """Cross-section drawn in the (z, y) plane (mm) pulled along X, centred on x=0 (or starting at x0)."""
    m = trimesh.creation.extrude_polygon(Polygon(poly_zy), length)       # polygon in XY, along +Z
    V = m.vertices.copy()
    x = V[:, 2] - (length / 2 if x0 is None else -x0)
    m = trimesh.Trimesh(np.c_[x, V[:, 1], V[:, 0]], m.faces[:, ::-1], process=False)   # swap X<->Z, keep winding outward
    return tv(m, name)


def round_rect(w, y0, y1, r_top=0.0, r_bot=0.0, n=8):
    """(z, y) outline: width w centred on z=0, from y0 (bottom) to y1 (top), with rounded top/bottom corners."""
    h = w / 2; pts = []
    if r_bot > 0:
        pts += arc(-h + r_bot, y0 + r_bot, r_bot, 180, 270, n) + arc(h - r_bot, y0 + r_bot, r_bot, 270, 360, n)
    else:
        pts += [(-h, y0), (h, y0)]
    if r_top > 0:
        pts += arc(h - r_top, y1 - r_top, r_top, 0, 90, n) + arc(-h + r_top, y1 - r_top, r_top, 90, 180, n)
    else:
        pts += [(h, y1), (-h, y1)]
    return chain(pts)


def adapter(length=100, h=10, w=14, y_top=0.0, x=0.0, name='black'):
    """Plain magnetic track adapter block (the drawings show a 100 mm long plate on top of the fitting)."""
    return rbox([length, h, w], [x, y_top - h / 2, 0], name)


def tube(x, z, r_out, r_in, y0, y1, recess, mat='black'):
    """Open round tube from y0 to y1 (y1 = light end), inner black wall and a lens disc `recess` mm inside."""
    outer = lathe([(0.0, y0), (r_out, y0), (r_out, y1), (r_in, y1)], mat, seg=40)
    inner = lathe([(r_in, y1), (r_in, y1 - recess)], 'black_in', seg=40)
    lens = cyl([0, y1 - recess - 0.6, 0], [0, y1 - recess, 0], r_in, 'lens', 32)
    for m in (outer, inner, lens): m.apply_translation([x, 0, z])
    return [outer, inner], lens
