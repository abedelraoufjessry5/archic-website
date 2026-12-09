"""MS corners (include the splicing), L60*W60*H24, black. Pictures + drawings:
  MS05: horizontal L corner, surface track section (13 wide x 24).
  MS06: horizontal L corner, recessed section (15 wide, side wings to 42 wide).
  MS10: vertical (wall/ceiling) L corner, surface section.   MS11: vertical L corner, recessed section with wings.
Open (slot) side: +Y for horizontal corners, the inside of the L for vertical ones."""
from shapely.geometry import Polygon
from lib import rbox, grp
from products._e_common import extrude_y
SERIES = 'MS'
RIG = {"height": 24, "light": False, "aperture": {"y": 0, "r": 3.5}, "explode": {}}
VARIANTS = {'MS05': dict(kind='h', rec=False), 'MS06': dict(kind='h', rec=True),
            'MS10': dict(kind='v', rec=False, rig={"height": 60}), 'MS11': dict(kind='v', rec=True, rig={"height": 60})}

def Lpoly(o, w, ext=0.0):
    """L in plan with outer corner at (o, o), arm width w, arms reaching +30 (+ext)."""
    e = 30 + ext
    return Polygon([(o, o), (e, o), (e, o + w), (o + w, o + w), (o + w, e), (o, e)])

def ext_poly(poly, h, y0, mat):
    gs = [poly] if poly.geom_type == 'Polygon' else [g for g in poly.geoms if g.area > 0.5]
    return [extrude_y(list(g.exterior.coords)[:-1], h, y0, mat, [list(i.coords)[:-1] for i in g.interiors]) for g in gs]

def build(kind='h', rec=False, rig=None):
    W = 15.0 if rec else 13.0
    o = -30.0
    if kind == 'h':
        outer = Lpoly(o, W)
        inner = Lpoly(o + 1, W - 2, 2)
        opening = Lpoly(o + (W - 7) / 2, 7, 2)
        parts = ext_poly(outer.difference(inner), 23, -24, 'black') + ext_poly(outer, 1, -24, 'black') + \
            ext_poly(outer.difference(opening), 1.2, -1.2, 'black')
        if rec:
            c = o + W / 2
            wing = Lpoly(c - 21, 42).difference(outer)
            parts += ext_poly(wing, 1.5, -11.5, 'black')
        return parts
    # vertical corner: L in the X-Y plane, 24 deep (track height), W wide along Z; slot on the inside of the L
    D = 24.0; parts = []
    for s in (-1, 1):   # side walls
        parts.append(rbox([60, D, 1], [0, o + D / 2, s * (W / 2 - 0.5)], 'black'))
        parts.append(rbox([D, 60 - D, 1], [o + D / 2, o + D + (60 - D) / 2, s * (W / 2 - 0.5)], 'black'))
        lw = (W - 7) / 2           # lips at the open faces
        parts.append(rbox([60 - D, 1.2, lw], [o + D + (60 - D) / 2, o + D - 0.6, s * (W / 2 - lw / 2)], 'black'))
        parts.append(rbox([1.2, 60 - D, lw], [o + D - 0.6, o + D + (60 - D) / 2, s * (W / 2 - lw / 2)], 'black'))
        parts.append(rbox([lw, 1.2, lw], [o + D - 0.6, o + D - 0.6, s * (W / 2 - lw / 2)], 'black'))
    parts.append(rbox([60, 1, W], [0, o + 0.5, 0], 'black'))          # back of the horizontal arm
    parts.append(rbox([1, 60, W], [o + 0.5, 0, 0], 'black'))          # back of the vertical arm
    if rec:   # wings 10 mm behind the open faces, 42 wide
        parts.append(rbox([60 - D + 10, 1.5, 42], [o + D - 10 + (60 - D + 10) / 2, o + D - 10 - 0.75, 0], 'black'))
        parts.append(rbox([1.5, 60 - D + 10, 42], [o + D - 10 - 0.75, o + D - 10 + (60 - D + 10) / 2, 0], 'black'))
    return parts
