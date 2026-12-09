"""Agent b: helpers for MG accessories (connectors, plates, end caps, in-track power supplies). Not a product file."""
import math
import numpy as np, trimesh
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
from lib import tv, rbox, cyl, grp, MATS, mat
from products.b_mg import flat, R, plate_poly, tube

MATS.setdefault('b_wire_red', mat('b_wire_red', (190, 40, 30), 0.5))
MATS.setdefault('b_wire_blue', mat('b_wire_blue', (40, 80, 190), 0.5))


def block(L, W, H, x=0.0, name='black'):
    """Connector block lying along X, bottom at y=-H, top at 0, with two small contact marks on top."""
    p = [rbox([L, H, W], [x, -H / 2, 0], name)]
    for dx in (-L * 0.18, L * 0.12):
        p.append(rbox([3.0, 0.4, 2.2], [x + dx, 0.1, 0], 'grey'))
    return p


def arc_pts(p0, p1, bulge, axis=1, n=14):
    p0, p1 = np.array(p0, float), np.array(p1, float); out = []
    for i in range(n + 1):
        t = i / n; q = p0 + (p1 - p0) * t; q[axis] += bulge * math.sin(math.pi * t); out.append(q)
    return out


def ring(cx, cz, r, w, y, name='grey'):
    a = Point(cx, cz).buffer(r + w / 2, 32).difference(Point(cx, cz).buffer(r - w / 2, 32))
    for k in range(4):                      # four short gaps, as printed in the picture
        ang = math.pi / 4 + k * math.pi / 2
        a = a.difference(R(cx + r * math.cos(ang) - w, cz + r * math.sin(ang) - w, cx + r * math.cos(ang) + w, cz + r * math.sin(ang) + w))
    return flat(a, y, 0.3, name)


def cap(poly, t, ring_at, ring_r, pins, name='black'):
    """Flat end cap: outer face up (+Y), ring printed on it; tabs/pins on the inner face (below)."""
    parts = flat(poly, -t, t, name) + ring(ring_at[0], ring_at[1], ring_r, 1.0, 0.0)
    for kind, x, z in pins:
        if kind == 'tab': parts.append(rbox([4, 4, 2], [x, -t - 2, z], name))
        else: parts.append(cyl([x, -t, z], [x, -t - 4, z], 1.2, name, 10))
    return grp(parts, 'body')


def poly_from_steps(steps, scale, L):
    """steps: [(x0, x1, y0, y1)] in picture pixels -> polygon in mm, centred."""
    g = unary_union([R(a * scale, -d * scale, b * scale, -c * scale) for a, b, c, d in steps])
    minx, minz, maxx, maxz = g.bounds
    from shapely import affinity
    return affinity.translate(g, -(minx + maxx) / 2, -(minz + maxz) / 2)
