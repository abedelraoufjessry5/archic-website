"""AW206 Recessed round socket (Zoho "European Socket 16A", KS60-043).
Traced from photos/AW206*.jpg: round cut-out in the plate with the socket insert's rim ring, a round recessed well
with two round pin holes and a brass earth clip at the top and at the bottom; ARCH print bottom right.
Circles measured on the reference photo (px boxes below); ring / well colours and the brass clip outlines come from
each finish's own photo. Well depth, wall and the side profile are not visible: kept plain (see notes/c.md)."""
import numpy as np
from shapely.geometry import Point
from shapely.ops import unary_union
from way_lib import plate
from products._c import Ctx, cmat, extrude, is_brass, largest

NAME = 'recessed-round-socket'
IDS = ['AW206DG', 'AW206WH', 'AW206GD', 'AW206BK']
RIG = {'height': 86, 'light': False, 'explode': {}}

REF = 'AW206GD'
OUTER = (210, 207, 513, 509)     # plate cut-out / insert rim, outer edge
INNER = (237, 236, 486, 484)     # recessed well edge
PINS = [(284, 333, 323, 372), (398, 333, 437, 372)]
WELL_Z = -8.0                    # not visible: plain flat floor 8 mm behind the face (inside the plate depth)


def clip_px(a, L):
    """brass clip pixels: strongly yellow (blue < half of red) - the bronze-coloured GD well is not"""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r - b > 60) & (b < 0.5 * r) & (r > 90) & (g > 0.55 * r)


def circ(M, b):
    (x0, y0), (x1, y1) = M(b[0], b[1]), M(b[2], b[3])
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    r = (abs(x1 - x0) + abs(y1 - y0)) / 4
    return Point(cx, cy).buffer(r, resolution=48)


def build(fin):
    ref = Ctx(REF); own = Ctx('AW206' + fin)
    outer = circ(ref.M, OUTER); inner = circ(ref.M, INNER)
    pins = [circ(ref.M, b) for b in PINS]
    ring = outer.difference(inner)
    ring_rgb = own.rel(own.sample(ring, erode_px=2))
    # brass earth clips (own photo), inside the well
    clips = [p for p in own.trace(inner.buffer(-0.2), clip_px, min_area=8, fill=True, blur=1.0)
             if p.area > 0.8 and abs(p.centroid.x - inner.centroid.x) < 4.0]
    # one clip at the top, one at the bottom (as in every photo): keep the largest blob of each half
    top = [p for p in clips if p.centroid.y > inner.centroid.y]; bot = [p for p in clips if p.centroid.y <= inner.centroid.y]
    clips = [largest(h) for h in (top, bot) if h]
    floor = inner.difference(unary_union(pins))
    well_rgb = own.rel(own.sample(floor.difference(unary_union(clips).buffer(1.0)) if clips else floor, erode_px=4))
    parts = []
    parts += extrude(outer.buffer(0.5).difference(inner), -1.0, -0.4, cmat(ring_rgb, 0.45, tag='ring'))    # insert rim face
    wall_m = cmat(well_rgb, 0.55, tag='well')
    parts += extrude(inner.buffer(0.6).difference(inner), WELL_Z, -1.0, wall_m)                          # well wall
    parts += extrude(floor, WELL_Z - 0.5, WELL_Z, wall_m)                                                  # well floor
    for p in pins:
        parts += extrude(p, WELL_Z - 1.0, WELL_Z - 0.5, 'c_hole')
    parts += extrude(clips, WELL_Z, -2.5, 'way_brass')       # clip seen face-on; its depth is not visible -> plain block
    return plate(fin, holes=[outer]) + parts + own.mark()
